// Test-only transport at the network boundary of the compiled Next server.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:https';
import { mock } from 'node:test';
import next from 'next';
import sharp from 'sharp';
import { getAssistantSettings, saveAssistantSettings } from '../../lib/assistant/settings.mjs';
import { openStore } from '../../lib/db/index.mjs';
import { insertRow } from '../../lib/business/commands.mjs';
import { processSocialTurn } from '../../lib/business/social-jobs.mjs';
import { processSocialGenerationTurn } from '../../lib/business/social-generation.mjs';
import { processSocialAssetTurn } from '../../lib/business/social-media.mjs';
import { saveCredentials } from '../../lib/social/credentials.mjs';
import { configureSocialTestRuntime } from '../social-runtime-fixture.mjs';
import { createMetaPublishingProvider } from '../social-meta-provider.mjs';

const origin = new URL(process.env.APP_URL);
const db = new URL(process.env.DATABASE_URL);
const control = process.env.OFFICIAL_META_E2E_KEY;
assert.equal(origin.hostname, 'localhost');
assert.equal(origin.protocol, 'https:');
assert.equal(db.hostname, '127.0.0.1');
assert.equal(db.pathname, '/allnutrition_test');
assert.equal(process.env.DATABASE_URL, process.env.TEST_DATABASE_URL);
assert.equal(process.env.TEST_ALLOW_DATABASE_RESET, 'allnutrition_test');
assert.match(control, /^[a-f0-9]{64}$/);
assert(process.env.INTEGRATION_SECRETS_DIR && process.env.SOCIAL_BROWSER_CONTROL_DIR);
const port = Number(origin.port);
const connectionId = '00000000-0000-4000-8000-000000000077';
const provider = createMetaPublishingProvider();
provider.state.reportAdMetrics = true;
const wallNow = Date.now.bind(Date);
let virtualClock = false;
const metaHosts = new Set(['graph.facebook.com','graph-video.facebook.com','rupload.facebook.com']);
const localFetch = globalThis.fetch;
const imagePrompts = new Set();
let imagePosts = 0, blockedOpenAIRequests = 0;
async function imageTransport(url, { method, body }) {
  assert.match(String(url), /^https:\/\/api\.openai\.com\/v1\/images\/(generations|edits)$/);
  assert.equal(method, 'POST');
  const prompt = body instanceof FormData ? body.get('prompt') : JSON.parse(body).prompt;
  assert.equal(typeof prompt,'string');
  imagePrompts.add(prompt);
  const png = await sharp({create:{width:400,height:500,channels:3,background:{r:10*++imagePosts%256,g:60,b:110}}}).png().toBuffer();
  return Response.json({data:[{b64_json:png.toString('base64')}]});
}
globalThis.fetch = (input, options) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (metaHosts.has(url.hostname)) return provider.fetchImpl(url, options);
  if (['localhost','127.0.0.1'].includes(url.hostname)) return localFetch(input, options);
  if (url.hostname === 'api.openai.com') blockedOpenAIRequests++;
  throw new Error('Outbound HTTP disabled in official Meta acceptance fixture');
};
const store = await openStore();
assert.equal((await store.db.get('SELECT current_database() AS name')).name, 'allnutrition_test');
try {
  const { runtime } = await configureSocialTestRuntime(store,{env:process.env,settings:{appId:'42',browserEnabled:false}});
  const now = new Date().toISOString();
  await insertRow(store,'social_connections',{id:connectionId,provider:'meta',integration_method:'api',state:'connected',version:1,created_at:now,updated_at:now,
    data:JSON.stringify({name:'Cuenta oficial de pruebas',currency:'COP',timeZone:'America/Bogota',sessionEpoch:0,
      capabilities:{adsPublish:true,insights:true},identities:{userId:'100',pageId:'200',businessId:'500',adAccountId:'act_400'}})});
  await saveCredentials(store,connectionId,{accessToken:'synthetic-official-test-token',userId:'100'},{runtime});
} catch (error) { await store.close(); throw error; }

const app = next({dev:false,hostname:'localhost',port});
await app.prepare();
const handle = app.getRequestHandler();
const snapshot = () => ({ connectionId, activationCount:provider.state.activationCount,
  objects:[...provider.objects.values()].filter(obj=>['campaign','adset','ad'].includes(obj.type)).map(obj=>({ id:obj.id,type:obj.type,status:obj.status,campaignId:obj.campaign_id,groupId:obj.adset_id,budgetUnits:obj.lifetime_budget })),
  writes:provider.requests.filter(req=>req.method==='POST').map(req=>({path:req.path,status:req.body.status})),
  insights:provider.requests.filter(req=>req.method==='GET'&&req.path.endsWith('/insights')).map(req=>req.path),
  imagePosts, distinctImagePrompts:imagePrompts.size, blockedOpenAIRequests });
let processing = false;
const server = createServer({ key:readFileSync(process.env.OFFICIAL_META_E2E_TLS_KEY), cert:readFileSync(process.env.OFFICIAL_META_E2E_TLS_CERT) }, async (req,res) => {
  try {
    const path = new URL(req.url,origin);
    if (path.pathname !== '/__test_official_meta') return await handle(req,res);
    if (req.headers['x-fixture-key'] !== control || !['GET','POST'].includes(req.method)) { res.writeHead(404).end(); return; }
    let turn;
    if (req.method === 'POST') {
      assert(!processing);
      const now = path.searchParams.get('now') ?? new Date().toISOString();
      assert(Math.abs(Date.parse(now)-wallNow())<2*3600000,'Fixture clock out of bounds');
      if (path.searchParams.has('now')) {
        if (!virtualClock) mock.timers.enable({apis:['Date'],now:Date.parse(now)});
        else mock.timers.setTime(Date.parse(now));
        virtualClock = true;
      }
      processing = true;
      try {
        const action = path.searchParams.get('action');
        if (action === 'configure-images') {
          const admin = await store.db.get(`SELECT u.id,s.token_hash,s.csrf FROM ${store.t('users')} u JOIN ${store.t('sessions')} s ON s.user_id=u.id WHERE u.email=? AND u.active=1 AND s.expires>? ORDER BY s.expires DESC LIMIT 1`, [process.env.ADMIN_EMAIL, Date.now()]);
          assert(admin);
          await saveAssistantSettings(store,{ version:(await getAssistantSettings(store)).version, requestId:randomUUID(), enabled:true,
            provider:'openai',baseUrl:'',model:'gpt-chat-synthetic-unchanged',allowPrivateNetwork:false,apiKey:'synthetic-e2e-never-sent' },
          {user:{id:admin.id},csrf:admin.csrf,sessionTokenHash:admin.token_hash},{verify:async()=>({ok:true})});
          imagePosts = 0;
          blockedOpenAIRequests = 0;
          imagePrompts.clear();
        } else if (action === 'generate-images') {
          // A retry can still find jobs from the previous configuration. They
          // are rejected before the provider call and have no asset to process.
          for (let i=0;i<42;i++) {
            const before = imagePosts;
            const generated = await processSocialGenerationTurn(store,{transport:imageTransport});
            if (!generated.processed) break;
            if (imagePosts === before) continue;
            const asset = await processSocialAssetTurn(store);
            if (!asset.processed) {
              const jobs = await store.db.all(`SELECT state, COUNT(*) AS count FROM ${store.t('social_generation_jobs')} GROUP BY state`);
              assert.fail(`No se almacenó la imagen sintética (${imagePosts} envíos): ${JSON.stringify(jobs)}`);
            }
            assert.equal(asset.errorCode ?? null,null);
          }
        } else {
          assert.equal(action,null);
          turn = await processSocialTurn(store,{now,maxOperations:25,transport:{fetchImpl:provider.fetchImpl}});
        }
      }
      finally { processing = false; }
    }
    res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify({...snapshot(),turn}));
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});
server.listen(port,'127.0.0.1',()=>console.log('Official Meta fixture ready'));
for (const signal of ['SIGINT','SIGTERM']) process.once(signal, () => {
  server.closeAllConnections();
  server.close(async()=>{ await store.close(); process.exit(); });
});
