import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { appendFileSync, chownSync, createReadStream, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const uid = 1000, gid = 1000;
const wireSha = /^[a-f0-9]{40}$/, imageId = /^sha256:[a-f0-9]{64}$/;
const services = ['web', 'scheduler', 'social-browser-worker', 'social-browser', 'db'];
const files = ['compose.yaml', 'compose.nginx.yaml', 'deploy/pg_hba.conf', 'deploy/postgres-entrypoint.sh', 'deploy/social-browser-seccomp.json'];
const env = { PATH: '/usr/local/bin:/usr/bin:/bin', HOME: '/root', LANG: 'C.UTF-8', DOCKER_HOST: 'unix:///var/run/docker.sock' };
let stage = 'isolation';
class GuestFailure extends Error {}
const progressPath = '/run/allnutrition-audit-progress';
const casesPath = '/run/allnutrition-audit-cases';
const desktopCase = /^playwright:desktop:[1-9]\d{0,5}:case:[a-z0-9-]{1,96}\.spec\.mjs:[1-9]\d{0,6}:[a-f0-9]{16}:(?:started|passed|failed|timedOut|skipped|interrupted)$/;
const caseReporter = `
import { createHash } from 'node:crypto';
import { writeSync } from 'node:fs';
import { basename } from 'node:path';
export default class {
  report(test, status) {
    const { file, line } = test.location;
    if (!/^[a-z0-9-]{1,96}\\.spec\\.mjs$/.test(basename(file))) return;
    const id = createHash('sha256').update(test.id).digest('hex').slice(0, 16);
    writeSync(3, 'playwright:desktop:' + process.env.AUDIT_PLAYWRIGHT_RUN + ':case:' + basename(file) + ':' + line + ':' + id + ':' + status + '\\n');
  }
  onTestBegin(test) { this.report(test, 'started'); }
  onTestEnd(test, result) { this.report(test, result.status); }
}
`;
const profiles = new Set();
const playwrightProgress = `
import cp from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { syncBuiltinESMExports } from 'node:module';
function summarize(result, options) {
  const exit = Number.isInteger(result.status) ? result.status : 'none';
  const signal = ['SIGTERM','SIGKILL','SIGABRT','SIGSEGV','SIGINT'].includes(result.signal) ? result.signal : result.signal ? 'other' : 'none';
  const error = ['ETIMEDOUT','ENOBUFS','ENOENT','EACCES','EBADF','ENOMEM','EAGAIN'].includes(result.error?.code) ? result.error.code : result.error ? 'other' : 'none';
  let report = 'missing', counts = 'na';
  const file = options.env?.PLAYWRIGHT_JSON_OUTPUT_FILE;
  if (file) {
    try {
      const path = resolve(options.cwd ?? process.cwd(), file);
      const info = statSync(path);
      if (!info.isFile()) report = 'invalid';
      else if (info.size > 32 * 1024 * 1024) report = 'oversized';
      else {
        const data = JSON.parse(readFileSync(path, 'utf8'));
        const values = ['expected','unexpected','flaky','skipped'].map(key => data?.stats?.[key]);
        if (!values.every(n => Number.isInteger(n) && n >= 0 && n < 1000000) || !Array.isArray(data.errors)) report = 'invalid';
        else {
          report = 'valid';
          counts = [...values, Math.min(data.errors.length, 999999)].join(',');
        }
      }
    } catch (cause) {
      if (cause.code !== 'ENOENT') report = 'invalid';
    }
  }
  const stderr = String(result.stderr ?? '');
  const hint = /No tests found/.test(stderr) ? 'no-tests'
    : /Executable doesn.t exist|Host system is missing dependencies/.test(stderr) ? 'browser-unavailable'
    : /ENOSPC|No space left on device/.test(stderr) ? 'disk-full'
    : /Cannot find module|Cannot find package|ERR_MODULE_NOT_FOUND/.test(stderr) ? 'module-not-found'
    : /SyntaxError/.test(stderr) ? 'syntax'
    : stderr.trim() ? 'other' : 'none';
  return [exit, signal, error, report, counts, hint].join(':');
}
if (process.argv[1]?.endsWith('/scripts/verify-docker.mjs')) {
  const spawnSync = cp.spawnSync;
  let invocation = 0;
  cp.spawnSync = (bin, args, options) => {
    const flag = Array.isArray(args) ? args.indexOf('--project') : -1;
    const profile = flag >= 0 ? args[flag + 1] : null;
    if (bin !== 'node' || args?.[0] !== 'node_modules/@playwright/test/cli.js' || args[1] !== 'test' || !['desktop', 'mobile'].includes(profile))
      return spawnSync(bin, args, options);
    const run = String(++invocation);
    const event = 'AUDIT_PLAYWRIGHT ' + profile + ' ' + run + ' ';
    process.stdout.write(event + 'started\\n');
    const result = profile === 'desktop'
      ? spawnSync(bin, args.map(arg => arg === '--reporter=json' ? arg + ',' + process.env.AUDIT_CASE_REPORTER : arg),
        { ...options, env: { ...options.env, AUDIT_PLAYWRIGHT_RUN: run }, stdio: [...options.stdio, 3] })
      : spawnSync(bin, args, options);
    process.stdout.write(event + (result.status === 0 && !result.error ? 'exit-ok' : 'exit-failed') + '\\n');
    process.stdout.write(event + 'summary:' + summarize(result, options) + '\\n');
    return result;
  };
  syncBuiltinESMExports();
}
`;
function progress(value) {
  writeFileSync(`${progressPath}.tmp`, `${[value, ...profiles].join('\n')}\n`, { mode: 0o600 });
  renameSync(`${progressPath}.tmp`, progressPath);
}
function enter(value) {
  stage = value;
  progress(value);
}

async function verify(argv, cwd, environment, workspace) {
  const preload = Buffer.from(playwrightProgress).toString('base64');
  const reporter = join(workspace, 'case-reporter.mjs');
  writeFileSync(reporter, caseReporter, { mode: 0o600, flag: 'wx' });
  chownSync(reporter, uid, gid);
  writeFileSync(casesPath, '', { mode: 0o600, flag: 'wx' });
  const child = spawn('setpriv', argv, { cwd, env: { ...environment, AUDIT_CASE_REPORTER: reporter, NODE_OPTIONS: `--import=data:text/javascript;base64,${preload}` }, stdio: ['ignore', 'pipe', 'ignore', 'pipe'] });
  const caseLines = createInterface({ input: child.stdio[3], crlfDelay: Infinity });
  let caseCount = 0;
  caseLines.on('line', line => {
    if (caseCount < 4096 && desktopCase.test(line)) {
      appendFileSync(casesPath, `${line}\n`);
      caseCount++;
    }
  });
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  lines.on('line', line => {
    // Do not retain output from tests, containers, or commands.
    const profile = /^AUDIT_PLAYWRIGHT (desktop|mobile) ([1-9]\d{0,5}) (started|exit-ok|exit-failed|summary:(?:\d{1,3}|none):(?:SIGTERM|SIGKILL|SIGABRT|SIGSEGV|SIGINT|other|none):(?:ETIMEDOUT|ENOBUFS|ENOENT|EACCES|EBADF|ENOMEM|EAGAIN|other|none):(?:valid|missing|invalid|oversized):(?:na|\d{1,6}(?:,\d{1,6}){4}):(?:no-tests|browser-unavailable|disk-full|module-not-found|syntax|other|none))$/.exec(line);
    if (profile) {
      profiles.add(`playwright:${profile[1]}:${profile[2]}:${profile[3]}`);
      progress('verification');
      return;
    }
    const passed = /^APROBADO: (playwright:[a-z][a-z0-9:-]{0,95}|gate:[a-z-]{1,48}|full:(?:contracts|playwright))$/.exec(line)?.[1];
    if (passed) progress(`verification:passed:${passed}`);
    else if (/^tests\/[a-z0-9-]{1,96}(?:\.test)?\.mjs$/.test(line)) progress(`verification:returned:${line}`);
  });
  let timedOut = false;
  const deadline = setTimeout(() => {
    timedOut = true;
    child.kill('SIGKILL');
    child.stdout.destroy();
    child.stdio[3].destroy();
  }, 4.5 * 60 * 60_000);
  try {
    const [status] = await once(child, 'close');
    if (timedOut) throw new GuestFailure('exec-timeout');
    if (status !== 0) throw new GuestFailure('command-failed');
  } catch (error) {
    if (error instanceof GuestFailure) throw error;
    throw new GuestFailure(error.code === 'ENOENT' ? 'exec-missing' : 'exec-error');
  } finally {
    clearTimeout(deadline);
    lines.close();
    caseLines.close();
  }
}
function command(bin, argv, { timeout = 120_000, capture = false, cwd, environment = env, reportFailure = false, captureError = false } = {}) {
  const result = spawnSync(bin, argv, { cwd, env: environment, encoding: 'utf8', maxBuffer: 512 * 1024, stdio: ['ignore', capture ? 'pipe' : 'ignore', captureError ? 'pipe' : 'ignore'], timeout });
  if (result.error) throw new GuestFailure(result.error.code === 'ENOENT' ? 'exec-missing' : result.error.code === 'ETIMEDOUT' ? 'exec-timeout' : 'exec-error');
  if (reportFailure) return result;
  if (result.status !== 0) throw new GuestFailure('command-failed');
  return result.stdout;
}

function mountInput(mount) {
  assert.equal(command('/usr/sbin/blockdev', ['--getro', '/dev/vdb'], { capture: true }).trim(), '1');
  assert.equal(command('/usr/sbin/blkid', ['-s', 'LABEL', '-o', 'value', '/dev/vdb'], { capture: true }).trim(), 'ALLNUTRITION_AUDIT');
  command('mount', ['-t', 'iso9660', '-o', 'ro,nosuid,nodev,noexec', '/dev/vdb', mount]);
}

function pairProof({ status, stdout }) {
  let proof;
  try { proof = JSON.parse(stdout); }
  catch { throw new GuestFailure('invalid-evidence'); }
  if (status === 0 && proof?.accepted === true && proof.zeroOwnedLeftovers === true) {
    return { accepted: true, zeroOwnedLeftovers: true, images: proof.images };
  }
  const message = proof?.failure?.message;
  // Only classifications derived from known native failure messages cross QGA.
  if (typeof message === 'string') {
    if (/^Command failed: .+ \(ETIMEDOUT\); see private diagnostics$/.test(message)) throw new GuestFailure('pair-timeout');
    if (/^Command failed: docker compose \([0-9]+\); see private diagnostics$/.test(message)) throw new GuestFailure('pair-compose');
    if (/^Command failed: docker [a-z-]+ \([0-9]+\); see private diagnostics$/.test(message)) throw new GuestFailure('pair-docker');
    if (/^(?:Missing image identity: |Running image identity mismatch: )/.test(message) || ['Immutable Linux/amd64 node image required', 'PostgreSQL image identity mismatch', 'Loaded image identity changed during pair acceptance'].includes(message)) throw new GuestFailure('pair-identity');
    if (/^Runner (?:sandbox isolation weakened|seccomp differs from product|tmpfs\/shm isolation mismatch|egress must be internal)$/.test(message)) throw new GuestFailure('pair-sandbox');
    if (/^(?:Worker heartbeats|Continued worker heartbeats|Runner key readiness) did not reach required state$/.test(message)) throw new GuestFailure('pair-timeout');
    if (/^Private probe failed in (?:web|scheduler|social-browser(?:-worker)?); see failed-probe diagnostics$/.test(message)) throw new GuestFailure('pair-service');
  }
  throw new GuestFailure(proof?.zeroOwnedLeftovers === false ? 'pair-cleanup' : 'pair-rejected');
}

function loadImage(archive, failure) {
  const result = command('docker', ['image', 'load', '--quiet', '--input', archive],
    { timeout: 30 * 60_000, captureError: true, reportFailure: true });
  if (result.status === 0) return;
  const error = result.stderr;
  if (/no space left on device|disk quota exceeded/i.test(error)) throw new GuestFailure(`${failure}-space`);
  if (/unexpected eof|invalid tar|invalid checksum|failed to decompress|archive\/tar/i.test(error)) throw new GuestFailure(`${failure}-archive`);
  if (/failed to (?:extract|unpack)|snapshotter/i.test(error)) throw new GuestFailure(`${failure}-unpack`);
  throw new GuestFailure(failure);
}

function verifyImage(id) {
  const result = command('docker', ['image', 'inspect', '--format', '{{.Id}} {{.Os}} {{.Architecture}}', id], { capture: true, reportFailure: true });
  if (result.status !== 0) throw new GuestFailure('image-inspect');
  if (result.stdout.trim() !== `${id} linux amd64`) throw new GuestFailure('image-identity');
}
async function hash(path) {
  const digest = createHash('sha256');
  for await (const chunk of createReadStream(path)) digest.update(chunk);
  return digest.digest('hex');
}
function membersEqual(left, right) { return JSON.stringify([...left].sort()) === JSON.stringify([...right].sort()); }

async function auditGuest() {
  enter('isolation');
  assert(process.platform === 'linux' && process.arch === 'x64' && process.getuid() === 0 && process.versions.node.startsWith('24.'));
  assert(!existsSync('/home/allnutrition/app') && !existsSync('/etc/allnutrition-audit/production.env'));
  const account = command('getent', ['passwd', String(uid)], { capture: true }).trim().split(':');
  assert.equal(account[0], 'allnutrition-audit');
  assert.equal(account[3], String(gid));
  const dockerGid = command('getent', ['group', 'docker'], { capture: true }).split(':')[2];
  assert(/^[1-9]\d*$/.test(dockerGid));
  const socket = lstatSync('/run/docker.sock');
  assert(socket.isSocket() && socket.uid === 0 && socket.gid === Number(dockerGid));
  const security = JSON.parse(command('docker', ['info', '--format', '{{json .SecurityOptions}}'], { capture: true }));
  assert(Array.isArray(security) && security.every(option => !/^name=(?:userns|rootless)(?:,|$)/.test(option)));

  const work = mkdtempSync('/tmp/allnutrition-weekly-');
  const mount = join(work, 'input'), writable = join(work, 'run');
  let mounted = false;
  try {
    enter('media');
    mkdirSync(mount, { mode: 0o700 });
    mkdirSync(writable, { mode: 0o700 });
    // The transient domain defines vdb as the only input, readonly and without a share.
    mountInput(mount);
    mounted = true;
    const snapshotPath = join(mount, 'snapshot.json');
    assert(lstatSync(snapshotPath).isFile() && lstatSync(snapshotPath).size < 65_536);
    const { format, mode, manifest, hashes, bundleIds } = JSON.parse(readFileSync(snapshotPath, 'utf8'));
    assert(['pair', 'full'].includes(mode));
    assert(format === 1 && manifest.format === 1 && membersEqual(Object.keys(manifest.services), services));
    assert(Number.isSafeInteger(manifest.schemaVersion) && manifest.schemaVersion > 0 && membersEqual(Object.keys(manifest.configHashes), files));
    const commits = [...new Set([manifest.coveredThrough, manifest.configCommit, ...(mode === 'full' ? Object.values(manifest.services).map(ref => ref.sourceCommit) : [])])];
    const ids = [...new Set(Object.values(manifest.services).map(ref => ref.imageId))];
    assert(commits.every(commit => wireSha.test(commit)) && ids.every(id => imageId.test(id)));
    assert(Array.isArray(bundleIds) && bundleIds.every(id => ids.includes(id)) && (mode === 'pair' || !bundleIds.length));
    const names = [...commits.map(commit => `source-${commit}.tar.gz`), ...ids.filter(id => !bundleIds.includes(id)).map(id => `image-${id.slice(7)}.tar.gz`), ...(bundleIds.length ? ['bundle.tar.gz'] : [])];
    assert(membersEqual(Object.keys(hashes), names));
    for (const name of names) {
      const path = join(mount, name);
      assert(lstatSync(path).isFile() && await hash(path) === hashes[name]);
    }

    enter('images');
    if (bundleIds.length) loadImage(join(mount, 'bundle.tar.gz'), 'bundle-load');
    for (const id of ids) {
      if (!bundleIds.includes(id)) loadImage(join(mount, `image-${id.slice(7)}.tar.gz`), id === manifest.services.db.imageId ? 'db-load' : 'image-load');
      verifyImage(id);
    }
    enter('sources');
    const paths = new Map();
    for (const commit of commits) {
      const archive = join(mount, `source-${commit}.tar.gz`), path = join(writable, commit);
      assert.equal(command('bash', ['-c', 'git get-tar-commit-id < <(gzip -dc "$1")', 'audit', archive], { capture: true }).trim(), commit);
      mkdirSync(path, { mode: 0o700 });
      command('tar', ['--no-same-owner', '-xzf', archive, '-C', path], { timeout: 180_000 });
      paths.set(commit, path);
    }
    const candidate = paths.get(manifest.coveredThrough), config = paths.get(manifest.configCommit);
    for (const name of files) assert.equal(await hash(join(config, name)), manifest.configHashes[name]);
    const manifestPath = join(writable, 'manifest.json'), evidence = join(writable, 'evidence.json'), home = join(writable, 'home');
    writeFileSync(manifestPath, JSON.stringify(manifest), { mode: 0o600, flag: 'wx' });
    mkdirSync(home, { mode: 0o700 });
    command('chown', ['-hR', `${uid}:${gid}`, writable]);
    chownSync(work, uid, gid);
    const serviceSources = Object.fromEntries(Object.entries(manifest.services).map(([name, ref]) => [name, paths.get(ref.sourceCommit)]));
    const builder = 'allnutrition-audit';
    const testEnv = { ...env, HOME: home, CI: 'true', NATIVE_ROOT: writable, BUILDX_BUILDER: builder, RELEASE_CONFIG_ROOT: config, RELEASE_EVIDENCE_FILE: evidence,
      RELEASE_SERVICE_ROOTS: JSON.stringify(serviceSources), PLAYWRIGHT_BROWSERS_PATH: join(writable, 'chromium'), NEXT_TELEMETRY_DISABLED: '1' };
    const execute = (program, argv, timeout, options = {}) => command('setpriv', ['--reuid=1000', '--regid=1000', `--groups=${dockerGid}`, '--no-new-privs', '--', program, ...argv],
      { timeout, cwd: candidate, environment: testEnv, ...options });
    if (mode === 'pair') {
      stage = 'pair';
      return pairProof(execute('node', ['tests/native/browser-acceptance.mjs', 'pair', manifestPath], 900_000, { capture: true, reportFailure: true }));
    }
    enter('npm');
    execute('npm', ['ci'], 600_000);
    enter('chromium');
    execute('npx', ['--no-install', 'playwright', 'install', 'chromium'], 600_000);
    enter('builder');
    execute('docker', ['buildx', 'create', '--name', builder, '--driver', 'docker-container', '--bootstrap'], 600_000);
    enter('verification');
    await verify(['--reuid=1000', '--regid=1000', `--groups=${dockerGid}`, '--no-new-privs', '--', 'node', join(candidate, 'scripts/verify-docker.mjs'), '--deployed', manifestPath], candidate, testEnv, writable);
    enter('evidence');
    assert(lstatSync(evidence).isFile() && lstatSync(evidence).size < 120_000);
    return JSON.parse(readFileSync(evidence, 'utf8'));
  } finally {
    if (mounted) command('umount', [mount]);
    rmSync(work, { recursive: true, force: true });
  }
}

try {
  process.umask(0o077);
  console.log(JSON.stringify(await auditGuest()));
} catch (error) {
  const code = error instanceof GuestFailure ? error.message : error instanceof SyntaxError ? 'invalid-evidence' : 'guard-rejected';
  console.error(`audit-guest:${stage}:${code}`);
  process.exitCode = 1;
}
