import { randomBytes } from 'node:crypto';
import { Readable } from 'node:stream';
import { hash } from '../business/commands.mjs';
import { SOCIAL_OBJECTIVE_CONFIG } from '../business/social-spec.mjs';
import { socialContentDelta } from '../business/social-effective.mjs';
import { metaBudgetUnits, META_CURRENCY_OFFSETS, MetaApiError } from './meta.mjs';
import { createSocialMediaUrl } from './media-http.mjs';
import { socialPermalink } from './evidence.mjs';

// https://developers.facebook.com/documentation/pages-api/posts.md
// https://developers.facebook.com/documentation/video-api/guides/reels-publishing.md
// https://developers.facebook.com/documentation/instagram-platform/content-publishing
// https://developers.facebook.com/documentation/ads-commerce/marketing-api/reference/ad-account/advideos
// https://developers.facebook.com/documentation/ads-commerce/marketing-api/ad-creative/messaging-ads/click-to-whatsapp.md
// https://developers.facebook.com/documentation/ads-commerce/marketing-api/reference/ad-campaign-group
const ID = /^\d+$/;
const POST_ID = /^\d+(?:_\d+)?$/;
const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const HEX = /^[\da-f]{32,64}$/;
const EXPERIMENT_ID = /^(?:[a-f0-9]{64}|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/;
const EXPERIMENT_MEDIA_STEP = /^experiment_(?:image|start_video|upload_video):(\d{1,2})$/;
export const META_EXPERIMENT_ERRORS = Object.freeze({
  aiDisclosure: 'Meta no ofrece una etiqueta de IA verificable para este anuncio en la API oficial. Usa una pieza propia sin IA o elige expresamente una vía que compruebe la etiqueta.',
  groupBudget: 'No se pudo comprobar que Meta acepte el importe del grupo. Reduce los públicos o ubicaciones distintos, o revisa y confirma otro total; no se aumentó el importe.',
  measurements: 'Meta no permitió comprobar la lectura de resultados de todos los anuncios. Revisa los permisos de informes de la cuenta antes de autorizar inversión.',
  schedule: 'Ya no cabe el plazo autorizado. Duplica, reprograma y vuelve a aprobar; no se ampliaron fechas ni importe.',
  funding: 'No se pudo verificar el medio de pago, el saldo requerido o el límite disponible de la cuenta. Revisa Facturación en Meta antes de autorizar inversión.'
});
export function metaExperimentStepOption(spec, step) {
  const match = EXPERIMENT_MEDIA_STEP.exec(step || '');
  if (!match) return null;
  const ad = spec.experiment?.ads[Number(match[1])];
  if (!ad) failSpec();
  return ad;
}
function experimentError(reason, kind, errorCode, provider) {
  const error = provider || new MetaApiError(kind);
  return Object.assign(error, { errorCode, experimentReason: reason, message: META_EXPERIMENT_ERRORS[reason] });
}
const failSpec = () => { throw Object.assign(new MetaApiError('rejected'), { errorCode: 'SPEC_MISMATCH' }); };
const remoteId = value => { if (typeof value !== 'string' || !ID.test(value)) throw new MetaApiError('invalid_response'); return value; };
const same = (a, b) => hash(canonical(a)) === hash(canonical(b));
function specCurrencyOffset(currency) { const offset = META_CURRENCY_OFFSETS[currency]; if (!offset) failSpec(); return offset; }
function readBudgetUnits(value) {
  if (!(typeof value === 'string' && /^\d+$/.test(value) || typeof value === 'number')) return null;
  const units = Number(value);
  return Number.isSafeInteger(units) && units >= 0 ? units : null;
}
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  return value;
}
function assertFields(actual, expected) {
  for (const [key, value] of Object.entries(expected)) {
    const observed = actual[key];
    if (['start_time', 'end_time'].includes(key)) { if (Date.parse(observed) !== Date.parse(value)) failSpec(); }
    else if (typeof value === 'number') { if (Number(observed) !== value) failSpec(); }
    else if (!same(observed ?? null, value)) failSpec();
  }
}
const EFFECTIVE_PLACEMENTS = ['publisher_platforms', 'facebook_positions', 'instagram_positions', 'audience_network_positions', 'messenger_positions', 'threads_positions', 'whatsapp_positions'];
function verifyTargeting(actual, expected) {
  const configured = structuredClone(actual);
  if (!configured || !expected) failSpec();
  // https://developers.facebook.com/docs/graph-api/reference/targeting/
  // Effective fields are not default fields: request and compare them explicitly.
  for (const field of EFFECTIVE_PLACEMENTS) {
    const key = `effective_${field}`, approved = expected[field] || [];
    if (configured[key] == null ? approved.length > 0 : !same(configured[key], approved)) failSpec();
    delete configured[key];
  }
  if (!same(configured, expected)) failSpec();
}
export function initialMetaPublishingStep({ spec, kind, channel }) {
  if (!['image', 'video'].includes(kind) || !['facebook', 'instagram', 'meta_ads'].includes(channel)) failSpec();
  if (spec.experiment) {
    if (spec.mode !== 'paid' || channel !== 'meta_ads') failSpec();
    return 'experiment_campaign';
  }
  if (spec.mode === 'paid') { if (channel !== 'meta_ads') failSpec(); return kind === 'image' ? 'upload_image' : 'start_video'; }
  if (channel === 'meta_ads') failSpec();
  return channel === 'instagram' ? 'create_container' : kind === 'image' ? 'upload_photo' : 'start_video';
}
export function initialMetaControlStep(action, requestId) {
  if (!['activate', 'pause', 'resume'].includes(action) || typeof requestId !== 'string' || !/^[\w:-]{8,100}$/.test(requestId)) failSpec();
  return `${action}:${requestId}`;
}
function technicalName(operation, type) {
  if (!UUID.test(operation.deliveryId || '')) failSpec();
  return `social:${operation.deliveryId}:${type}`;
}
function campaignPayload(spec, operation) {
  const config = SOCIAL_OBJECTIVE_CONFIG[spec.objective];
  if (!config) failSpec();
  return { name: technicalName(operation, 'campaign'), objective: config.campaignObjective, status: 'PAUSED', special_ad_categories: [], buying_type: 'AUCTION', is_adset_budget_sharing_enabled: false };
}
function adsetPayload(spec, operation, refs, { name = technicalName(operation, 'adset'), budgetUnits = metaBudgetUnits(spec.budgetMinor, spec.currency) } = {}) {
  const config = SOCIAL_OBJECTIVE_CONFIG[spec.objective];
  return { name, campaign_id: remoteId(refs.campaignId), status: 'PAUSED', lifetime_budget: budgetUnits, start_time: spec.startAt, end_time: spec.endAt,
    billing_event: config.billingEvent, bid_strategy: config.bidStrategy, optimization_goal: config.optimizationGoal, ...(config.destinationType ? { destination_type: config.destinationType } : {}),
    promoted_object: { page_id: remoteId(spec.identities.pageId), ...(spec.objective === 'whatsapp' ? { whatsapp_phone_number: spec.whatsappNumber } : {}) }, targeting: spec.targeting, placement_soft_opt_out: {}, is_dynamic_creative: false };
}
function storyPayload(spec, refs) {
  const whatsapp = spec.objective === 'whatsapp';
  const link = whatsapp ? 'https://api.whatsapp.com/send' : spec.destinationUrl || `https://www.facebook.com/${spec.identities.pageId}`;
  const callToAction = whatsapp ? { type: 'WHATSAPP_MESSAGE', value: { app_destination: 'WHATSAPP' } } : spec.objective === 'traffic' ? { type: 'LEARN_MORE', value: { link } } : { type: 'NO_BUTTON' };
  const welcome = whatsapp ? { page_welcome_message: JSON.stringify({ type: 'VISUAL_EDITOR', version: 2, landing_screen_type: 'welcome_message', media_type: 'text', text_format: { customer_action_type: 'autofill_message', message: { text: spec.whatsappGreeting, autofill_message: { content: spec.whatsappGreeting } } } }) } : {};
  const story = { page_id: spec.identities.pageId, ...(spec.platforms.includes('instagram') ? { instagram_user_id: spec.identities.instagramId } : {}) };
  if (refs.videoId) story.video_data = { video_id: refs.videoId, message: spec.caption, title: spec.headline, call_to_action: callToAction, ...welcome };
  else story.link_data = { image_hash: refs.imageHash, link, message: spec.caption, name: spec.headline, call_to_action: callToAction, ...welcome };
  return story;
}
// v22+ removed the standard_enhancements bundle. Each transformation must opt out.
// https://developers.facebook.com/documentation/ads-commerce/marketing-api/creative/advantage-creative/get-started
function enhancements(refs) {
  const common = ['inline_comment', 'text_optimizations', 'text_translation', 'description_automation', 'enhance_cta', 'creative_stickers', 'pac_relaxation', 'reveal_details_over_time'];
  const media = refs.videoId ? ['video_auto_crop', 'video_filtering', 'video_uncrop', 'translate_voiceover'] : ['adapt_to_placement', 'image_touchups', 'image_templates', 'image_brightness_and_contrast', 'image_uncrop', 'image_background_gen', 'image_animation', 'image_text_translation'];
  return { creative_features_spec: Object.fromEntries([...common, ...media].map(feature => [feature, { enroll_status: 'OPT_OUT' }])) };
}
function verifyEnhancements(actual, refs) {
  const features = actual?.creative_features_spec, expected = enhancements(refs).creative_features_spec;
  if (!features || Object.keys(expected).some(key => features[key]?.enroll_status !== 'OPT_OUT') || Object.values(features).some(feature => feature?.enroll_status === 'OPT_IN')) failSpec();
}
function checkedMedia(media, spec) {
  if (!media?.handle?.read || !Number.isSafeInteger(media.size) || media.size <= 0 || media.sha256 !== spec.assetHash || media.assetId !== spec.assetId || !['image', 'video'].includes(media.kind) || media.contentType !== (media.kind === 'image' ? 'image/jpeg' : 'video/mp4')) failSpec();
  return media;
}
function mediaStream(media, start, stop) {
  // The caller owns the pinned FD across chunks. Destroying a FileHandle
  // ReadStream closes that FD even with autoClose:false; this iterator does not.
  return Readable.from((async function* () {
    for (let position = start; position < stop;) {
      const chunk = Buffer.allocUnsafe(Math.min(64 * 1024, stop - position));
      const { bytesRead } = await media.handle.read(chunk, 0, chunk.length, position);
      if (!bytesRead) throw new MetaApiError('invalid_response');
      position += bytesRead;
      yield bytesRead === chunk.length ? chunk : chunk.subarray(0, bytesRead);
    }
  })(), { objectMode: false });
}
function multipart(media, fields, field = 'filename', start = 0, stop = media.size) {
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(stop) || start < 0 || stop > media.size || stop <= start) failSpec();
  const boundary = `social-${randomBytes(18).toString('hex')}`;
  const parts = Object.entries(fields).map(([key, value]) => Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${typeof value === 'object' ? JSON.stringify(value) : value}\r\n`));
  parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${field}"; filename="derivative.${media.kind === 'video' ? 'mp4' : 'jpg'}"\r\nContent-Type: ${media.contentType}\r\n\r\n`));
  const end = Buffer.from(`\r\n--${boundary}--\r\n`);
  const body = Readable.from((async function* () { yield* parts; yield* mediaStream(media, start, stop); yield end; })(), { objectMode: false });
  return { body, headers: { 'content-type': `multipart/form-data; boundary=${boundary}`, 'content-length': String(parts.reduce((sum, part) => sum + part.length, stop - start + end.length)) } };
}
function videoOffset(status) {
  const phase = status?.uploading_phase;
  const value = phase?.bytes_transferred ?? phase?.bytes_transfered;
  if (!Number.isSafeInteger(value) || value < 0) throw new MetaApiError('invalid_response');
  return value;
}
function adVideoCursor(result, size) {
  if (!/^\d+$/.test(String(result.start_offset ?? '')) || !/^\d+$/.test(String(result.end_offset ?? ''))) throw new MetaApiError('invalid_response', { uncertain: true });
  const offset = Number(result.start_offset), endOffset = Number(result.end_offset);
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(endOffset) || offset < 0 || endOffset < offset || endOffset > size) throw new MetaApiError('invalid_response', { uncertain: true });
  return { offset, endOffset };
}
function evidence(phase, fields = {}) { return { apiVersion: 'v26.0', adapterVersion: 'meta-api-v1', phase, ...fields }; }
const pending = (phase, refs, progress = {}) => ({ status: 'pending', operationComplete: false, remoteRefs: refs, progress, retryAfter: 60, evidence: evidence(phase) });
const uncertain = phase => ({ status: 'uncertain', evidence: evidence(phase) });
function confirmed(phase, refs, nextStep = null, fields = {}) { return { status: 'confirmed', remoteRefs: refs, nextStep, evidence: evidence(phase), ...fields }; }
const CREATION_STEPS = {
  create_campaign: ['campaigns', 'campaignId', 'create_adset', 'campaign'],
  create_adset: ['adsets', 'adSetId', 'create_creative', 'adset'],
  create_creative: ['adcreatives', 'creativeId', 'create_ad', 'creative'],
  create_ad: ['ads', 'adId', 'verify_prepared', 'ad']
};
const preparedRefs = refs => Object.fromEntries(['campaignId', 'adSetId', 'creativeId', 'adId', 'imageHash', 'videoId'].filter(key => refs[key]).map(key => [key, refs[key]]));

function experimentPlan(spec) {
  const { ads, groups } = spec.experiment;
  if (spec.mode !== 'paid' || !Array.isArray(ads) || !ads.length || ads.length > 21 || !Array.isArray(groups) || !groups.length || groups.length > ads.length) failSpec();
  const byId = new Map(), groupByKey = new Map(), distributionKeys = new Set();
  const units = metaBudgetUnits(spec.budgetMinor, spec.currency), share = Math.floor(units / groups.length), remainder = units % groups.length;
  if (!share) throw experimentError('groupBudget', 'rejected', 'SPEC_MISMATCH');
  for (const ad of ads) {
    const effective = ad.effective;
    if (!EXPERIMENT_ID.test(ad.optionId) || byId.has(ad.optionId) || !effective?.targeting || !Array.isArray(effective.platforms) ||
        !['image', 'video'].includes(effective.assetType) || !/^[a-f0-9]{64}$/.test(effective.assetHash)) failSpec();
    if (effective.aiDisclosure !== false) throw experimentError('aiDisclosure', 'permission', 'PERMISSION_REQUIRED');
    byId.set(ad.optionId, ad);
  }
  let covered = 0;
  for (const [index, group] of groups.entries()) {
    if (!/^[a-f0-9]{64}$/.test(group.groupKey) || index > 0 && groups[index - 1].groupKey >= group.groupKey ||
        group.budgetUnits !== share + Number(index < remainder) || !Array.isArray(group.optionIds) || !group.optionIds.length) failSpec();
    const members = ads.filter(ad => ad.groupKey === group.groupKey);
    if (members.length !== group.optionIds.length || members.some((ad, i) => ad.optionId !== group.optionIds[i])) failSpec();
    const targeting = members[0].effective.targeting, distribution = hash(canonical(targeting));
    if (distributionKeys.has(distribution) || members.some(ad => !same(ad.effective.targeting, targeting))) failSpec();
    distributionKeys.add(distribution);
    groupByKey.set(group.groupKey, group);
    covered += members.length;
  }
  if (covered !== ads.length) failSpec();
  return { ads, groups, byId, groupByKey, instagram: ads.some(ad => ad.effective.platforms.includes('instagram')) };
}
function experimentRefs(refs, plan) {
  const groupIds = refs.experiment?.groups || {}, ads = refs.experiment?.ads || {};
  if (Object.keys(groupIds).some(key => !plan.groupByKey.has(key)) || Object.keys(ads).some(key => !plan.byId.has(key))) failSpec();
  const distinct = ids => { if (new Set(ids).size !== ids.length) failSpec(); };
  distinct(Object.values(groupIds).map(remoteId));
  for (const key of ['adId', 'creativeId']) distinct(Object.values(ads).flatMap(ad => ad[key] ? [remoteId(ad[key])] : []));
  if (refs.remoteId && refs.remoteId !== refs.campaignId || refs.adSetId || refs.adId || refs.creativeId) failSpec();
  return { groups: groupIds, ads };
}
function preparedExperimentRefs(refs) {
  const { groups, ads } = refs.experiment;
  return { campaignId: remoteId(refs.campaignId), selectionHash: hash({ groups, ads: Object.fromEntries(Object.entries(ads).map(([optionId, ad]) => [optionId, preparedRefs(ad)])) }) };
}
function exactChildren(rows, ids) {
  const expected = new Set(ids);
  if (rows.length !== ids.length || expected.size !== ids.length || rows.some(row => !expected.delete(row.id))) failSpec();
}
const isPaused = object => object.status === 'PAUSED' && object.effective_status === 'PAUSED';
const effectiveStatuses = new Set(['ACTIVE', 'PAUSED', 'DELETED', 'ARCHIVED', 'IN_PROCESS', 'WITH_ISSUES', 'PENDING_REVIEW', 'DISAPPROVED', 'PENDING_BILLING_INFO', 'CAMPAIGN_PAUSED', 'ADSET_PAUSED', 'PREAPPROVED', 'PENDING_PROCESSING', 'COMPLETED']);
function checkMetaStatuses(object) {
  if (!effectiveStatuses.has(object.effective_status) || !['ACTIVE', 'PAUSED', 'DELETED', 'ARCHIVED'].includes(object.status)) throw new MetaApiError('invalid_response');
  return object;
}

export function createMetaPublishingAdapter({ client, selected, validateConnection, pageToken, runtime, clock }) {
  async function context(spec, channel, signal, pause = false) {
    const paid = channel === 'meta_ads' && spec.mode === 'paid';
    const needsInstagram = channel === 'instagram' || paid && spec.platforms?.includes('instagram');
    const whatsappAds = paid && spec.objective === 'whatsapp';
    const status = await validateConnection({ signal, purpose: pause ? 'pause' : 'publish', channel, includeInstagram: needsInstagram, whatsappAds });
    for (const key of pause ? ['userId', 'adAccountId'] : ['userId', 'businessId', 'pageId', ...(paid ? ['adAccountId'] : []), ...(needsInstagram ? ['instagramId'] : [])]) {
      if (!spec.identities?.[key] || spec.identities[key] !== status.identities[key] || selected[key] !== status.identities[key]) throw new MetaApiError('account_mismatch');
    }
    const capability = channel === 'meta_ads' ? 'adsPublish' : channel === 'instagram' ? 'instagramPublish' : 'facebookPublish';
    if (!status.capabilities[capability]) throw new MetaApiError('permission');
    if (paid && !pause && (status.currency !== spec.currency || status.timeZone !== spec.timeZone)) failSpec();
    if (whatsappAds && !pause && (!status.capabilities.whatsappAds || status.resources.pages.find(page => page.id === spec.identities.pageId)?.whatsappNumber !== spec.whatsappNumber)) failSpec();
    return { signal, ...(channel === 'meta_ads' ? {} : { accessToken: pageToken(spec.identities.pageId) }) };
  }
  async function readVideo(id, options) { return (await client.get(remoteId(id), { fields: 'id,status,from,description,permalink_url' }, options)); }
  async function readPaidAccount(spec, options, extra = '') {
    const account = await client.get(spec.identities.adAccountId, { fields: `id,currency,business{id}${extra}` }, options);
    if (account.currency !== spec.currency || account.business?.id !== spec.identities.businessId || account.id !== spec.identities.adAccountId) failSpec();
    return account;
  }
  async function readCampaign(spec, operation, refs, options, pause = false) {
    const campaign = await client.get(remoteId(refs.campaignId), { fields: 'id,account_id,name,status,effective_status,objective,special_ad_categories,buying_type,lifetime_budget,daily_budget,is_adset_budget_sharing_enabled' }, options);
    if (campaign.id !== refs.campaignId) throw new MetaApiError('invalid_response');
    if (String(campaign.account_id) !== spec.identities.adAccountId.replace(/^act_/, '')) throw new MetaApiError('account_mismatch');
    if (pause) return campaign;
    const expectedCampaign = campaignPayload(spec, operation); delete expectedCampaign.status;
    assertFields(campaign, expectedCampaign);
    if (Number(campaign.daily_budget || 0) !== 0 || Number(campaign.lifetime_budget || 0) !== 0) failSpec();
    return campaign;
  }
  async function verifyPaidMedia(spec, refs, options) {
    if (refs.imageHash) {
      const images = await client.pages(`${spec.identities.adAccountId}/adimages`, { fields: 'hash', ...(spec.experiment ? { hashes: [refs.imageHash] } : {}) }, options);
      if (!images.some(image => image.hash === refs.imageHash)) failSpec();
    }
    if (refs.videoId) {
      const videos = await client.pages(`${spec.identities.adAccountId}/advideos`, { fields: 'id' }, options);
      if (!videos.some(video => video.id === refs.videoId)) throw new MetaApiError('account_mismatch');
    }
  }
  async function readAdset(spec, operation, refs, options, config) {
    const targetingFields = [...Object.keys(spec.targeting), ...EFFECTIVE_PLACEMENTS.map(field => `effective_${field}`)].join(',');
    const adset = await client.get(remoteId(refs.adSetId), { fields: `id,name,account_id,campaign_id,status,effective_status,lifetime_budget,daily_budget,start_time,end_time,targeting{${targetingFields}},targeting_optimization_types,placement_soft_opt_out,optimization_goal,billing_event,bid_strategy,destination_type,promoted_object,is_dynamic_creative,budget_remaining` }, options);
    if (adset.id !== refs.adSetId) throw new MetaApiError('invalid_response');
    const expectedAdset = adsetPayload(spec, operation, refs, config); delete expectedAdset.status; delete expectedAdset.targeting;
    assertFields(adset, { ...expectedAdset, account_id: spec.identities.adAccountId.replace(/^act_/, '') });
    verifyTargeting(adset.targeting, spec.targeting);
    if (Number(adset.daily_budget || 0) !== 0) failSpec();
    if (adset.targeting_optimization_types?.some(setting => Number(setting.value) !== 0)) failSpec();
    return adset;
  }
  async function readCreative(spec, refs, options, name) {
    const creative = await client.get(remoteId(refs.creativeId), { fields: 'id,name,account_id,object_story_spec,degrees_of_freedom_spec,asset_feed_spec' }, options);
    if (creative.id !== refs.creativeId) throw new MetaApiError('invalid_response');
    const story = structuredClone(creative.object_story_spec);
    if (story?.video_data) delete story.video_data.image_url;
    assertFields(creative, { name, account_id: spec.identities.adAccountId.replace(/^act_/, '') });
    verifyEnhancements(creative.degrees_of_freedom_spec, refs);
    if (!same(story, storyPayload(spec, refs)) || !same(creative.asset_feed_spec, { audios: [] })) failSpec();
    return creative;
  }
  async function readAd(spec, refs, options, name) {
    const ad = await client.get(remoteId(refs.adId), { fields: 'id,name,account_id,campaign_id,adset_id,creative,status,effective_status,ad_review_feedback,issues_info' }, options);
    if (ad.id !== refs.adId) throw new MetaApiError('invalid_response');
    assertFields(ad, { name, account_id: spec.identities.adAccountId.replace(/^act_/, ''), campaign_id: refs.campaignId, adset_id: refs.adSetId });
    if (ad.creative?.id !== refs.creativeId) failSpec();
    return ad;
  }
  async function verifyPaid(spec, operation, refs, options, { partial = false, pause = false } = {}) {
    const account = pause ? null : await readPaidAccount(spec, options);
    const campaign = await readCampaign(spec, operation, refs, options, pause);
    if (pause) return { campaign };
    await verifyPaidMedia(spec, refs, options);
    if (!refs.adSetId) { if (!partial) failSpec(); return { campaign }; }
    exactChildren(await client.pages(`${refs.campaignId}/adsets`, { fields: 'id' }, options), [refs.adSetId]);
    const adset = await readAdset(spec, operation, refs, options);
    if (!refs.creativeId) { if (!partial) failSpec(); return { campaign, adset }; }
    const creative = await readCreative(spec, refs, options, operation.creativeName || technicalName(operation, 'creative'));
    if (!refs.adId) { if (!partial) failSpec(); return { campaign, adset, creative }; }
    exactChildren(await client.pages(`${refs.campaignId}/ads`, { fields: 'id' }, options), [refs.adId]);
    const ad = await readAd(spec, refs, options, technicalName(operation, 'ad'));
    return { campaign, adset, creative, ad, currency: account.currency };
  }
  const groupName = (operation, group) => technicalName(operation, `adset-${group.groupKey}`);
  const optionName = (operation, type, option) => technicalName(operation, `${type}-${option.optionId}`);
  const groupConfig = (operation, group) => ({ name: groupName(operation, group), budgetUnits: group.budgetUnits });
  const variantSpec = (spec, option) => ({ ...spec, ...option.effective });
  const links = (refs, selection, option) => ({ ...selection.ads[option.optionId], campaignId: refs.campaignId, adSetId: selection.groups[option.groupKey] });
  async function listExperimentChildren(refs, selection, options) {
    const [groups, ads] = await Promise.all([
      client.pages(`${refs.campaignId}/adsets`, { fields: 'id' }, options),
      client.pages(`${refs.campaignId}/ads`, { fields: 'id' }, options)
    ]);
    exactChildren(groups, Object.values(selection.groups));
    exactChildren(ads, Object.values(selection.ads).flatMap(ad => ad.adId ? [ad.adId] : []));
  }
  async function readGroup(spec, operation, refs, selection, plan, group, options) {
    const effective = variantSpec(spec, plan.byId.get(group.optionIds[0]));
    const id = remoteId(selection.groups[group.groupKey]);
    const groupRefs = { campaignId: refs.campaignId, adSetId: id };
    const set = checkMetaStatuses(await readAdset(effective, operation, groupRefs, options, groupConfig(operation, group)));
    if (readBudgetUnits(set.lifetime_budget) !== group.budgetUnits) failSpec();
    // A projected targeting read can otherwise hide a foreign configured filter.
    const actual = await client.get(id, { fields: 'id,targeting' }, options);
    if (actual.id !== id || !actual.targeting) failSpec();
    const configured = { ...actual.targeting };
    for (const field of EFFECTIVE_PLACEMENTS) delete configured[`effective_${field}`];
    if (!same(configured, effective.targeting)) failSpec();
    return set;
  }
  async function verifyExperiment(spec, operation, refs, selection, plan, options) {
    await readPaidAccount(spec, options);
    const campaign = checkMetaStatuses(await readCampaign(spec, operation, refs, options));
    if (Object.keys(selection.groups).length !== plan.groups.length || Object.keys(selection.ads).length !== plan.ads.length) failSpec();
    await listExperimentChildren(refs, selection, options);
    const media = { images: new Set(), videos: new Set() };
    for (const option of plan.ads) {
      const child = selection.ads[option.optionId];
      if (!child?.creativeId || !child.adId) failSpec();
      if (option.effective.assetType === 'image' && HEX.test(child.imageHash || '') && !child.videoId) media.images.add(child.imageHash);
      else if (option.effective.assetType === 'video' && !child.imageHash && ID.test(child.videoId || '')) media.videos.add(child.videoId);
      else failSpec();
    }
    for (const [values, edge, field] of [[media.images, 'adimages', 'hash'], [media.videos, 'advideos', 'id']]) {
      if (!values.size) continue;
      const filter = field === 'hash' ? { hashes: [...values] } : {};
      for (const row of await client.pages(`${spec.identities.adAccountId}/${edge}`, { fields: field, ...filter }, options)) values.delete(row[field]);
      if (values.size) failSpec();
    }
    const groups = new Map(), ads = new Map();
    for (const group of plan.groups) groups.set(group.groupKey, await readGroup(spec, operation, refs, selection, plan, group, options));
    for (const option of plan.ads) {
      const childRefs = links(refs, selection, option);
      await readCreative(variantSpec(spec, option), childRefs, options, optionName(operation, 'creative', option));
      ads.set(option.optionId, checkMetaStatuses(await readAd(spec, childRefs, options, optionName(operation, 'ad', option))));
    }
    return { campaign, groups, ads };
  }
  function experimentBudget(spec, observed) {
    let total = 0, remaining = 0, missing = false;
    for (const group of observed.groups.values()) {
      const budget = readBudgetUnits(group.lifetime_budget), available = readBudgetUnits(group.budget_remaining);
      if (available == null) missing = true;
      else if (available > budget) throw new MetaApiError('invalid_response');
      total += budget;
      remaining += available || 0;
    }
    if (total !== metaBudgetUnits(spec.budgetMinor, spec.currency)) failSpec();
    const remainingMinor = remaining * (100 / specCurrencyOffset(spec.currency));
    return { budgetMinor: spec.budgetMinor, remainingMinor: missing ? null : remainingMinor, currency: spec.currency, startAt: spec.startAt, endAt: spec.endAt };
  }
  async function verifyExperimentMeasurements(spec, observed, options) {
    const metric = { traffic: 'inline_link_clicks', reach: 'reach', whatsapp: 'actions', engagement: 'actions' }[spec.objective];
    const account = spec.identities.adAccountId.replace(/^act_/, '');
    for (const ad of observed.ads.values()) {
      let proof;
      try {
        proof = await client.get(`${ad.id}/insights`, {
          fields: `ad_id,adset_id,campaign_id,account_id,account_currency,impressions,spend,${metric}`, date_preset: 'last_7d',
          action_report_time: 'impression', use_unified_attribution_setting: true, limit: 1
        }, options);
      } catch (caught) {
        if (['permission', 'rejected'].includes(caught.kind)) throw experimentError('measurements', caught.kind, 'PERMISSION_REQUIRED', caught);
        throw caught;
      }
      // No data on a paused new ad is expected. A successful scoped query tests
      // access, not delivery or the availability of any future result.
      if (!Array.isArray(proof.data) || proof.data.some(row => row.ad_id !== ad.id || row.adset_id !== ad.adset_id ||
          row.campaign_id !== ad.campaign_id || row.account_id !== account || row.account_currency !== spec.currency)) failSpec();
    }
  }
  async function verifyExperimentFunding(spec, budget, options) {
    // AdAccount.balance is the bill due, not money available. The pinned API
    // documents no available prepaid balance; never infer it from that field.
    const unavailable = () => { throw experimentError('funding', 'permission', 'PERMISSION_REQUIRED'); };
    let account;
    try {
      account = await readPaidAccount(spec, options, ',account_status,is_prepay_account,funding_source,funding_source_details,spend_cap,amount_spent');
    } catch (caught) {
      if (['permission', 'rejected'].includes(caught.kind) && !caught.errorCode) throw experimentError('funding', caught.kind, 'PERMISSION_REQUIRED', caught);
      throw caught;
    }
    const cap = readBudgetUnits(account.spend_cap), spent = readBudgetUnits(account.amount_spent);
    const source = account.funding_source_details;
    if (account.account_status !== 1 || account.is_prepay_account !== false || !ID.test(account.funding_source || '') ||
        /^0+$/.test(account.funding_source) || String(source?.id) !== account.funding_source || ![1, 12, 13, 17].includes(source?.type) || cap == null) unavailable();
    if (cap && (spent == null || cap - spent < metaBudgetUnits(budget.remainingMinor, spec.currency))) unavailable();
  }
  function experimentState(spec, operation, refs, plan, observed) {
    const { campaign, groups, ads } = observed;
    const budget = experimentBudget(spec, observed), states = {};
    const configured = [...groups.values(), ...ads.values()];
    const ended = clock() >= Date.parse(spec.endAt);
    const endConfirmed = ended && [...groups.values()].every(group => group.effective_status === 'COMPLETED') &&
      [...ads.values()].every(ad => ['COMPLETED', 'ADSET_PAUSED'].includes(ad.effective_status));
    const everActivated = Boolean(operation.everActivated) || campaign.status === 'ACTIVE';
    const stopped = isPaused(campaign) && (everActivated || operation.controlIntent?.kind === 'pause' || configured.some(item => item.status === 'ACTIVE'));
    if (!['ACTIVE', 'PAUSED'].includes(campaign.status) || campaign.status === 'PAUSED' && !isPaused(campaign)) failSpec();
    // Configuring only some children is not a valid activation. Never let an
    // ACTIVE parent mask a child that was externally disabled.
    if (campaign.status === 'ACTIVE' && configured.some(item => item.status !== 'ACTIVE')) failSpec();
    if (campaign.status === 'PAUSED' &&
        configured.some(item => !['ACTIVE', 'PAUSED'].includes(item.status) || item.effective_status === 'ACTIVE')) failSpec();
    let rejected = false, allActive = campaign.status === 'ACTIVE' && campaign.effective_status === 'ACTIVE';
    for (const option of plan.ads) {
      const ad = ads.get(option.optionId), group = groups.get(option.groupKey);
      const active = campaign.effective_status === 'ACTIVE' && group.effective_status === 'ACTIVE' && ad.effective_status === 'ACTIVE';
      const failed = [ad, group].some(item => ['DISAPPROVED', 'DELETED', 'ARCHIVED', 'PENDING_BILLING_INFO', 'WITH_ISSUES'].includes(item.effective_status));
      rejected ||= failed;
      allActive &&= active;
      states[option.optionId] = endConfirmed ? 'completed' : failed ? 'failed' : isPaused(campaign) ? stopped ? 'paused' : 'ready' :
        active && !ended && clock() >= Date.parse(spec.startAt) ? 'active' : active && !ended ? 'ready' : 'in_review';
    }
    const state = endConfirmed ? 'completed' : rejected ? 'failed' : isPaused(campaign) ? stopped ? 'paused' : 'ready' :
      allActive && !ended ? clock() < Date.parse(spec.startAt) ? 'scheduled' : 'active' : 'in_review';
    return {
      state, preparedRefs: preparedExperimentRefs(refs), childStates: states,
      evidence: evidence('inspect', { remoteRead: true, specVerified: true, budget, remoteState: campaign.effective_status, everActivated, endConfirmed })
    };
  }
  async function prepareExperiment(spec, operation, refs, plan, options, { media, send, upload } = {}) {
    const step = operation.step;
    const [phase, position] = step.split(':');
    const index = position === undefined ? -1 : Number(position);
    const selection = experimentRefs(refs, plan);
    const current = { ...refs, experiment: { groups: { ...selection.groups }, ads: { ...selection.ads } } };
    const { groups, ads } = current.experiment, account = spec.identities.adAccountId;
    const optionsStep = i => `experiment_${plan.ads[i].effective.assetType === 'image' ? 'image' : 'start_video'}:${i}`;
    const readPhase = ['experiment_verify', 'experiment_wait_video'].includes(phase);
    const write = Boolean(send) && !readPhase;
    const search = async (edge, name, field = 'id') => {
      const rows = await client.pages(`${account}/${edge}`, { fields: `${field},name`, limit: 100, ...(edge === 'adimages' ? { name } : {}) }, options);
      const matches = rows.filter(row => row.name === name);
      if (write && matches.length) failSpec();
      return matches.length === 1 ? matches[0][field] : null;
    };
    const receipt = (nextStep, extra) => confirmed(step, current, nextStep, { evidence: evidence(step.replace(/:/g, '_'), { remoteRead: true }), ...extra });
    if (phase === 'experiment_campaign' && index === -1) {
      if (current.campaignId || Object.keys(groups).length || Object.keys(ads).length) failSpec();
      const accountInfo = await readPaidAccount(spec, options, ',min_daily_budget');
      const min = readBudgetUnits(accountInfo.min_daily_budget);
      // Lifetime budgets here cover at least one full day. The account floor is
      // only a lower bound; Meta also validates the exact lifetime budget on create.
      if (write && (!min || plan.groups.some(group => group.budgetUnits < min))) throw experimentError('groupBudget', 'rejected', 'SPEC_MISMATCH');
      const payload = campaignPayload(spec, operation);
      const recovered = await search('campaigns', payload.name);
      const id = write ? (await send(`${account}/campaigns`, payload)).id : recovered;
      if (!write && !id) return uncertain(step);
      current.campaignId = remoteId(id);
      if (!isPaused(await readCampaign(spec, operation, current, options))) failSpec();
      return receipt('experiment_group:0');
    }
    if (!isPaused(await readCampaign(spec, operation, current, options))) failSpec();
    // On a sent step its expected object may already be on the campaign edge;
    // reconcile it first and then require the exact edge membership.
    if (write) await listExperimentChildren(current, current.experiment, options);
    if (phase === 'experiment_group') {
      const group = plan.groups[index];
      if (!group || groups[group.groupKey] || Object.keys(groups).length !== index) failSpec();
      const groupSpec = variantSpec(spec, plan.byId.get(group.optionIds[0]));
      const config = groupConfig(operation, group), payload = adsetPayload(groupSpec, operation, current, config);
      let id;
      if (write) {
        try { id = (await send(`${account}/adsets`, payload)).id; }
        catch (caught) {
          if (caught.kind === 'rejected') throw experimentError('groupBudget', 'rejected', 'PROVIDER_REJECTED', caught);
          throw caught;
        }
      } else id = await search('adsets', config.name);
      if (!write && !id) return uncertain(step);
      groups[group.groupKey] = remoteId(id);
      if (!isPaused(await readGroup(spec, operation, current, current.experiment, plan, group, options))) failSpec();
      await listExperimentChildren(current, current.experiment, options);
      return receipt(index + 1 < plan.groups.length ? `experiment_group:${index + 1}` : optionsStep(0));
    }
    if (phase === 'experiment_verify' && index === -1) {
      const observed = await verifyExperiment(spec, operation, current, current.experiment, plan, options);
      if (!isPaused(observed.campaign) || [...observed.groups.values(), ...observed.ads.values()].some(item => !isPaused(item))) failSpec();
      await verifyExperimentMeasurements(spec, observed, options);
      current.remoteId = current.campaignId;
      return receipt(null, experimentState(spec, operation, current, plan, observed));
    }
    const option = plan.ads[index];
    if (!option || groups[option.groupKey] == null || Object.keys(groups).length !== plan.groups.length) failSpec();
    const variant = variantSpec(spec, option), child = { ...ads[option.optionId] };
    const nextCreative = `experiment_creative:${index}`;
    if (phase === 'experiment_image' || phase === 'experiment_start_video') {
      if (child.imageHash || child.videoId || variant.assetType !== (phase === 'experiment_image' ? 'image' : 'video')) failSpec();
      if (write) {
        if (checkedMedia(media, variant).kind !== variant.assetType) failSpec();
        // Multiple variants may use exactly the same approved media.
        const known = plan.ads.slice(0, index).find(ad => ad.effective.assetHash === variant.assetHash && ad.effective.assetType === variant.assetType &&
          (variant.assetType === 'image' ? ads[ad.optionId]?.imageHash : ads[ad.optionId]?.videoId));
        if (known) {
          const field = variant.assetType === 'image' ? 'imageHash' : 'videoId';
          ads[option.optionId] = { [field]: ads[known.optionId][field] };
          return receipt(nextCreative);
        }
      }
      if (phase === 'experiment_image') {
        const name = optionName(operation, 'image', option);
        let imageHash;
        if (write) {
          const form = multipart(media, { name });
          const result = await upload(`${account}/adimages`, form.body, form.headers, { name, assetHash: media.sha256, size: media.size });
          const images = Object.values(result.images || {});
          if (images.length !== 1 || !HEX.test(images[0]?.hash || '')) throw new MetaApiError('invalid_response', { uncertain: true });
          imageHash = images[0].hash;
        } else imageHash = await search('adimages', name, 'hash');
        if (!HEX.test(imageHash || '')) return uncertain(step);
        await verifyPaidMedia(spec, { imageHash }, options);
        ads[option.optionId] = { imageHash };
        return receipt(nextCreative);
      }
      // A lost start response never exposes the upload-session id through a read.
      if (!write) return uncertain(step);
      const result = await send(`${account}/advideos`, { upload_phase: 'start', file_size: media.size, title: optionName(operation, 'video', option) });
      const videoId = remoteId(result.video_id), uploadSessionId = remoteId(result.upload_session_id);
      const progress = adVideoCursor(result, media.size);
      if (progress.offset !== 0 || progress.endOffset === 0) throw new MetaApiError('invalid_response', { uncertain: true });
      const video = await readVideo(videoId, options);
      if (video.id !== videoId || !video.status) throw new MetaApiError('invalid_response', { uncertain: true });
      ads[option.optionId] = { videoId, uploadSessionId };
      return receipt(`experiment_upload_video:${index}`, { progress });
    }
    if (phase === 'experiment_upload_video') {
      // Graph does not independently confirm the next resumable byte range.
      if (!write) return uncertain(step);
      checkedMedia(media, variant);
      if (media.kind !== 'video') failSpec();
      const videoId = remoteId(child.videoId), uploadSessionId = remoteId(child.uploadSessionId);
      const progress = adVideoCursor({ start_offset: operation.progress?.offset, end_offset: operation.progress?.endOffset }, media.size);
      if (progress.offset === media.size && progress.endOffset === media.size) return receipt(`experiment_finish_video:${index}`, { progress });
      if (progress.offset === progress.endOffset) failSpec();
      const fields = { upload_phase: 'transfer', upload_session_id: uploadSessionId, start_offset: progress.offset, end_offset: progress.endOffset };
      const form = multipart(media, fields, 'video_file_chunk', progress.offset, progress.endOffset);
      const result = await upload(`${account}/advideos`, form.body, form.headers, { ...fields, videoId, assetHash: media.sha256, size: media.size });
      const next = adVideoCursor(result, media.size);
      if (next.offset !== progress.endOffset || (await readVideo(videoId, options)).id !== videoId) throw new MetaApiError('invalid_response', { uncertain: true });
      const complete = next.offset === media.size && next.endOffset === media.size;
      return receipt(complete ? `experiment_finish_video:${index}` : null, { operationComplete: complete, progress: next });
    }
    if (['experiment_finish_video', 'experiment_wait_video'].includes(phase)) {
      const videoId = remoteId(child.videoId);
      if (write) {
        const result = await send(`${account}/advideos`, { upload_phase: 'finish', upload_session_id: remoteId(child.uploadSessionId), title: optionName(operation, 'video', option) });
        if (result.success !== true) throw new MetaApiError('invalid_response', { uncertain: true });
      }
      const video = await readVideo(videoId, options);
      if (video.id !== videoId) failSpec();
      const status = video.status?.video_status;
      if (['error', 'expired', 'upload_failed'].includes(status)) throw new MetaApiError('rejected');
      if (phase === 'experiment_wait_video') return status === 'ready' ? receipt(nextCreative) : pending(step, current);
      if (!['ready', 'processing'].includes(status)) return uncertain(step);
      return receipt(`experiment_wait_video:${index}`);
    }
    if (phase === 'experiment_creative') {
      if (child.creativeId || child.adId || !(HEX.test(child.imageHash || '') || ID.test(child.videoId || ''))) failSpec();
      const name = optionName(operation, 'creative', option);
      const existing = await search('adcreatives', name);
      const id = write ? (await send(`${account}/adcreatives`, { name, object_story_spec: storyPayload(variant, child), degrees_of_freedom_spec: enhancements(child), asset_feed_spec: { audios: [] } })).id : existing;
      if (!write && !id) return uncertain(step);
      child.creativeId = remoteId(id);
      await readCreative(variant, child, options, name);
      ads[option.optionId] = child;
      return receipt(`experiment_ad:${index}`);
    }
    if (phase === 'experiment_ad') {
      if (!child.creativeId || child.adId) failSpec();
      const name = optionName(operation, 'ad', option);
      const adSetId = remoteId(groups[option.groupKey]);
      const id = write ? (await send(`${account}/ads`, { name, adset_id: adSetId, creative: { creative_id: remoteId(child.creativeId) }, status: 'PAUSED' })).id : await search('ads', name);
      if (!write && !id) return uncertain(step);
      child.adId = remoteId(id);
      const ad = await readAd(spec, { ...child, adSetId, campaignId: current.campaignId }, options, name);
      if (!isPaused(ad)) failSpec();
      ads[option.optionId] = child;
      await listExperimentChildren(current, current.experiment, options);
      return receipt(index + 1 < plan.ads.length ? optionsStep(index + 1) : 'experiment_verify');
    }
    failSpec();
  }
  async function pauseExperiment(spec, operation, refs, options, send) {
    if (operation.channel !== 'meta_ads' || initialMetaControlStep('pause', operation.controlId) !== operation.step) failSpec();
    const observed = await readCampaign(spec, operation, refs, options, true);
    if (isPaused(observed)) return confirmed('pause', refs, null, { state: 'paused', evidence: evidence('pause', { remoteRead: true, remoteState: 'PAUSED' }) });
    if (!send) return uncertain('pause');
    await send(refs.campaignId, { status: 'PAUSED' }, 'campaign');
    const paused = await readCampaign(spec, operation, refs, options, true);
    return isPaused(paused) ? confirmed('pause', refs, null, {
      state: 'paused', evidence: evidence('pause', { remoteRead: true, remoteState: 'PAUSED', everActivated: observed.status === 'ACTIVE' })
    }) : uncertain('pause');
  }
  async function controlExperiment(spec, operation, refs, plan, options, send) {
    const [action] = operation.step.split(':');
    if (initialMetaControlStep(action, operation.controlId) !== operation.step ||
        operation.investmentAccepted !== true || !same(operation.preparedRefs, preparedExperimentRefs(refs))) failSpec();
    const selection = experimentRefs(refs, plan);
    const targets = [...plan.ads.map(option => ({ id: selection.ads[option.optionId]?.adId, option })),
      ...plan.groups.map(group => ({ id: selection.groups[group.groupKey], group })), { id: refs.campaignId }];
    const index = operation.progress?.experimentControlIndex ?? 0, target = targets[index], last = index === targets.length - 1;
    if (!target) failSpec();
    const checkTime = () => {
      if (clock() >= Date.parse(spec.endAt) || (!operation.everActivated || action === 'activate') && clock() > Date.parse(spec.startAt)) {
        throw experimentError('schedule', 'rejected', 'SCHEDULE_MISSED');
      }
    };
    const validBudget = async observed => {
      const accepted = operation.budgetConfirmation, actual = experimentBudget(spec, observed);
      if (!accepted || actual.remainingMinor == null || actual.remainingMinor !== accepted.remainingMinor ||
          actual.budgetMinor !== accepted.originalBudgetMinor || actual.currency !== accepted.currency || actual.startAt !== accepted.startAt ||
          actual.endAt !== accepted.endAt || [...observed.groups.values()].some(group => !readBudgetUnits(group.budget_remaining)) ||
          !operation.everActivated && actual.remainingMinor !== actual.budgetMinor) failSpec();
      checkTime();
      await verifyExperimentFunding(spec, actual, options);
    };
    if (last) {
      const observed = await verifyExperiment(spec, operation, refs, selection, plan, options);
      const children = [...observed.groups.values(), ...observed.ads.values()];
      if (children.some(item => item.status !== 'ACTIVE')) failSpec();
      if (!send) {
        if (observed.campaign.status !== 'ACTIVE') return uncertain(action);
        return confirmed(action, refs, null, experimentState(spec, operation, refs, plan, observed));
      }
      if (!isPaused(observed.campaign) || children.some(item => item.effective_status !== 'CAMPAIGN_PAUSED')) failSpec();
      await validBudget(observed);
      await verifyExperimentMeasurements(spec, observed, options);
      if (!isPaused(await readCampaign(spec, operation, refs, options))) failSpec();
      checkTime();
      await send(remoteId(target.id), { status: 'ACTIVE' }, 'experiment_campaign');
      const result = await verifyExperiment(spec, operation, refs, selection, plan, options);
      if (result.campaign.status !== 'ACTIVE') return uncertain(action);
      return confirmed(action, refs, null, experimentState(spec, operation, refs, plan, result));
    }
    let original;
    if (index === 0 && send) {
      const observed = await verifyExperiment(spec, operation, refs, selection, plan, options);
      if (!isPaused(observed.campaign) || [...observed.groups.values(), ...observed.ads.values()].some(item =>
        item.effective_status === 'ACTIVE' || !['ACTIVE', 'PAUSED'].includes(item.status) ||
        action === 'activate' && item.status !== 'PAUSED')) failSpec();
      await validBudget(observed);
      original = observed.ads.get(target.option.optionId);
    } else {
      if (!isPaused(await readCampaign(spec, operation, refs, options))) failSpec();
      original = target.option ? await readAd(spec, links(refs, selection, target.option), options, optionName(operation, 'ad', target.option)) :
        await readGroup(spec, operation, refs, selection, plan, target.group, options);
    }
    if (send && original.status !== 'ACTIVE') {
      if (original.status !== 'PAUSED') failSpec();
      await send(remoteId(target.id), { status: 'ACTIVE' }, `experiment_child_${index}`);
    }
    const current = await client.get(remoteId(target.id), { fields: 'id,status,effective_status' }, options);
    if (current.id !== target.id) failSpec();
    if (current.status !== 'ACTIVE' || current.effective_status === 'ACTIVE') return uncertain(`${action}:child`);
    return confirmed(action, refs, null, {
      operationComplete: false, progress: { experimentControlIndex: index + 1 },
      evidence: evidence('experiment_child', { remoteRead: true })
    });
  }
  function paidState(observed, everActivated = false) {
    const { campaign, adset, ad } = observed;
    const budgetMinor = adset ? Number(adset.lifetime_budget) * 100 / (specCurrencyOffset(observed.currency)) : null;
    const remainingUnits = readBudgetUnits(adset?.budget_remaining);
    if (remainingUnits != null && remainingUnits > Number(adset.lifetime_budget)) throw new MetaApiError('invalid_response');
    const remainingMinor = Number.isSafeInteger(remainingUnits) && remainingUnits >= 0 ? remainingUnits * 100 / specCurrencyOffset(observed.currency) : null;
    const facts = { remoteRead: true, everActivated: everActivated || campaign.status === 'ACTIVE', ...(adset ? { budget: { budgetMinor, remainingMinor: Number.isSafeInteger(remainingMinor) ? remainingMinor : null, currency: observed.currency, startAt: new Date(adset.start_time).toISOString(), endAt: new Date(adset.end_time).toISOString() } } : {}) };
    const remoteState = ad?.effective_status || campaign.effective_status;
    if (!['ACTIVE', 'PAUSED', 'DELETED', 'ARCHIVED', 'IN_PROCESS', 'WITH_ISSUES', 'PENDING_REVIEW', 'DISAPPROVED', 'PENDING_BILLING_INFO', 'CAMPAIGN_PAUSED', 'ADSET_PAUSED', 'PREAPPROVED', 'PENDING_PROCESSING', 'COMPLETED'].includes(remoteState)) throw new MetaApiError('invalid_response');
    const result = state => ({ state, evidence: evidence('inspect', { ...facts, remoteState }) });
    if (ad?.effective_status === 'DISAPPROVED') return { state: 'failed', evidence: evidence('review', { ...facts, remoteState: 'DISAPPROVED', reason: 'Meta rechazó el anuncio. Consulta la revisión en el administrador de anuncios.', managerUrl: `https://adsmanager.facebook.com/adsmanager/manage/ads?selected_ad_ids=${ad.id}` }) };
    if (adset && Date.parse(adset.end_time) <= clock() && ['COMPLETED', 'ADSET_PAUSED'].includes(ad?.effective_status) && adset.effective_status !== 'ACTIVE') return result('completed');
    if (campaign.status === 'PAUSED') return result(everActivated ? 'paused' : 'ready');
    if (ad?.effective_status === 'PENDING_REVIEW' || ['IN_PROCESS', 'PENDING_BILLING_INFO'].includes(ad?.effective_status)) return result('in_review');
    if (campaign.effective_status === 'ACTIVE' && adset?.effective_status === 'ACTIVE' && ad?.effective_status === 'ACTIVE') return result(Date.parse(adset.start_time) > clock() ? 'scheduled' : 'active');
    return result('in_review');
  }
  async function published(spec, operation, refs, options) {
    if (operation.channel === 'instagram') {
      if (!refs.mediaId) return uncertain('publish');
      const owned = await client.pages(`${spec.identities.instagramId}/media`, { fields: 'id', limit: 100 }, options);
      if (!owned.some(row => row.id === refs.mediaId)) throw new MetaApiError('account_mismatch');
      const media = await client.get(remoteId(refs.mediaId), { fields: 'id,caption,media_type,media_product_type,permalink' }, options);
      if (media.id !== refs.mediaId) throw new MetaApiError('invalid_response');
      const reel = spec.placements?.includes('instagram_reels');
      if (media.caption !== spec.caption || (reel ? media.media_product_type !== 'REELS' || media.media_type !== 'VIDEO' : media.media_type !== 'IMAGE')) failSpec();
      return confirmed('confirm_publication', { ...refs, remoteId: media.id, permalink: socialPermalink(media.permalink) }, null, { state: 'published', evidence: evidence('confirm_publication', { remoteRead: true }) });
    }
    if (refs.videoId) {
      const video = await readVideo(refs.videoId, options);
      const owned = await client.pages(`${spec.identities.pageId}/video_reels`, { fields: 'id' }, options);
      if (video.from?.id !== spec.identities.pageId || video.description !== spec.caption) failSpec();
      if (!owned.some(row => row.id === refs.videoId)) return pending('confirm_publication', refs);
      if (video.status?.publishing_phase?.publish_status !== 'published' || video.status?.publishing_phase?.status !== 'completed') return pending('confirm_publication', refs);
      return confirmed('confirm_publication', { ...refs, remoteId: video.id, permalink: socialPermalink(video.permalink_url) }, null, { state: 'published', evidence: evidence('confirm_publication', { remoteRead: true }) });
    }
    if (!refs.postId) {
      if (!refs.photoId) return uncertain('publish');
      const posts = await client.pages(`${spec.identities.pageId}/published_posts`, { fields: 'id,attachments{target{id}}', limit: 100 }, options);
      const matches = posts.filter(post => post.attachments?.data?.some(attachment => attachment.target?.id === refs.photoId));
      if (matches.length !== 1) return uncertain('publish');
      refs = { ...refs, postId: matches[0].id };
    }
    if (!POST_ID.test(refs.postId)) failSpec();
    const post = await client.get(refs.postId, { fields: 'id,from,is_published,message,permalink_url,attachments{target{id}}' }, options);
    if (post.from?.id !== spec.identities.pageId || post.message !== spec.caption || !post.attachments?.data?.some(attachment => attachment.target?.id === refs.photoId)) failSpec();
    if (post.is_published !== true) return pending('confirm_publication', refs);
    return confirmed('confirm_publication', { ...refs, remoteId: post.id, permalink: socialPermalink(post.permalink_url) }, null, { state: 'published', evidence: evidence('confirm_publication', { remoteRead: true }) });
  }
  async function control(spec, operation, refs, options, send, reconcile = false) {
    const separator = operation.step.indexOf(':'), action = operation.step.slice(0, separator), requestId = operation.step.slice(separator + 1);
    if (initialMetaControlStep(action, requestId) !== operation.step || operation.controlId !== requestId) failSpec();
    if (action !== 'pause' && (!operation.investmentAccepted || !same(operation.preparedRefs, preparedRefs(refs)))) failSpec();
    const observed = await verifyPaid(spec, operation, refs, options, { pause: action === 'pause' });
    if (action === 'pause') {
      if (!reconcile) await send(refs.campaignId, { status: 'PAUSED' }, 'campaign');
      const result = await verifyPaid(spec, operation, refs, options, { pause: true });
      return result.campaign.status === 'PAUSED' && result.campaign.effective_status === 'PAUSED' ? confirmed('pause', refs, null, { state: 'paused', evidence: evidence('pause', { remoteRead: true, remoteState: 'PAUSED' }) }) : reconcile ? uncertain('pause') : pending('pause', refs);
    }
    if (action === 'resume' && !reconcile && operation.progress?.controlStage !== 'confirm') {
      const budget = operation.budgetConfirmation;
      const remaining = readBudgetUnits(observed.adset.budget_remaining);
      if (!budget || !Number.isSafeInteger(remaining) || remaining < 0 || metaBudgetUnits(budget.remainingMinor, spec.currency) !== remaining || budget.originalBudgetMinor !== spec.budgetMinor || budget.currency !== spec.currency || budget.startAt !== spec.startAt || budget.endAt !== spec.endAt || Date.parse(spec.endAt) <= clock()) failSpec();
    }
    const stage = operation.progress?.controlStage || 'ad';
    const stages = ['ad', 'adset', 'campaign', 'confirm'];
    const index = stages.indexOf(stage);
    if (index < 0) failSpec();
    if (stage === 'confirm') return confirmed(action, refs, null, paidState(observed, true));
    const target = refs[stage === 'adset' ? 'adSetId' : `${stage}Id`];
    if (!reconcile) await send(target, { status: 'ACTIVE' }, stage);
    const current = await client.get(target, { fields: 'id,status' }, options);
    if (current.id !== target) throw new MetaApiError('invalid_response');
    if (current.status !== 'ACTIVE') return reconcile ? uncertain(`${action}:${stage}`) : pending(action, refs, { controlStage: stage });
    return confirmed(action, refs, null, { operationComplete: false, progress: { controlStage: stages[index + 1] } });
  }
  async function amend(spec, operation, refs, options, { send, upload, media } = {}) {
    const change = operation.change, phase = operation.progress?.amendStage || 'update', mutating = Boolean(send);
    if (!UUID.test(operation.id || '') || operation.step !== `amend:${operation.id}` || !change ||
        hash(spec) !== change.baseHash || hash(change.spec) !== change.proposedHash || !socialContentDelta(spec, change.spec, change.variable) ||
        spec.aiDisclosure !== false || change.spec.aiDisclosure !== false || refs.remoteId !== change.remoteId) failSpec();
    const proposed = change.spec;
    const proof = (fields = {}) => evidence(`amend:${phase}`, { remoteRead: true, specVerified: true, ...fields });
    if (operation.channel === 'facebook' && spec.mode === 'organic' && change.variable === 'caption') {
      if (!POST_ID.test(refs.postId || '') || refs.remoteId !== refs.postId || !ID.test(refs.photoId || '') || refs.videoId || !spec.placements.includes('facebook_feed')) failSpec();
      const read = async expected => {
        const post = await client.get(refs.postId, { fields: 'id,from,is_published,message,permalink_url,attachments{target{id}}' }, options);
        if (post.id !== refs.postId || post.from?.id !== spec.identities.pageId || post.is_published !== true ||
            post.attachments?.data?.length !== 1 || post.attachments.data[0].target?.id !== refs.photoId || post.message !== expected.caption) failSpec();
        return socialPermalink(post.permalink_url);
      };
      if (mutating) {
        await read(spec);
        await send(refs.postId, { message: proposed.caption }, 'amend:message');
      }
      const permalink = await read(proposed);
      if (!permalink) failSpec();
      return confirmed('amend:message', { ...refs, permalink }, null, { state: 'published', evidence: proof() });
    }
    if (operation.channel !== 'meta_ads' || spec.mode !== 'paid' || Date.parse(spec.endAt) <= clock() && mutating ||
        refs.remoteId !== refs.campaignId || !['caption', 'asset', 'placement'].includes(change.variable)) failSpec();
    const pauseCheck = observed => {
      if (observed.campaign.status !== 'PAUSED' || observed.campaign.effective_status !== 'PAUSED') failSpec();
      return observed;
    };
    const readBase = async () => {
      const observed = pauseCheck(await verifyPaid(spec, operation, refs, options));
      const actual = paidState(observed, Boolean(operation.everActivated)).evidence.budget, accepted = change.budget;
      if (!accepted || actual.budgetMinor !== accepted.budgetMinor || actual.remainingMinor == null || actual.remainingMinor !== accepted.remainingMinor ||
          actual.currency !== accepted.currency || actual.startAt !== accepted.startAt || actual.endAt !== accepted.endAt) failSpec();
      return observed;
    };
    const complete = async (updatedRefs, changedCreative = false) => {
      const observed = pauseCheck(await verifyPaid(proposed, changedCreative ? { ...operation, creativeName: `social:${operation.id}:change-creative` } : operation, updatedRefs, options));
      const state = paidState(observed, Boolean(operation.everActivated));
      return confirmed(`amend:${phase}`, updatedRefs, null, { ...state, preparedRefs: preparedRefs(updatedRefs), evidence: { ...state.evidence, ...proof() } });
    };
    if (change.variable === 'placement') {
      if (phase !== 'update') failSpec();
      if (mutating) {
        await readBase();
        await send(refs.adSetId, { targeting: proposed.targeting }, 'amend:placement');
      }
      return complete(refs);
    }
    const technical = type => `social:${operation.id}:change-${type}`;
    const account = spec.identities.adAccountId;
    const checkpoint = (amendStage, fields) => confirmed(`amend:${phase}`, {}, null, {
      operationComplete: false, evidence: proof(), progress: { amendStage, ...fields }
    });
    if (phase === 'upload') {
      if (change.variable !== 'asset' || proposed.assetType !== 'image') failSpec();
      let imageHash;
      if (mutating) {
        await readBase();
        checkedMedia(media, proposed);
        if (media.kind !== 'image') failSpec();
        const fields = { name: technical('image') };
        const form = multipart(media, fields);
        const result = await upload(`${account}/adimages`, form.body, form.headers, { ...fields, assetHash: media.sha256 }, 'amend:image');
        const images = Object.values(result.images || {});
        if (images.length !== 1 || !HEX.test(images[0]?.hash || '')) throw new MetaApiError('invalid_response', { uncertain: true });
        imageHash = images[0].hash;
      } else {
        const rows = await client.pages(`${account}/adimages`, { fields: 'hash,name' }, options);
        const matches = rows.filter(row => row.name === technical('image') && HEX.test(row.hash || ''));
        if (matches.length !== 1) return uncertain('amend:image');
        imageHash = matches[0].hash;
      }
      return checkpoint('creative', { amendImageHash: imageHash });
    }
    const newMedia = change.variable === 'asset'
      ? { imageHash: operation.progress?.amendImageHash }
      : Object.fromEntries(['imageHash', 'videoId'].filter(key => refs[key]).map(key => [key, refs[key]]));
    if (!(HEX.test(newMedia.imageHash || '') || ID.test(newMedia.videoId || ''))) failSpec();
    const creativeName = technical('creative');
    const verifyCreative = async id => {
      const candidate = await client.get(remoteId(id), { fields: 'id,name,account_id,object_story_spec,degrees_of_freedom_spec,asset_feed_spec' }, options);
      const story = structuredClone(candidate.object_story_spec);
      if (story?.video_data) delete story.video_data.image_url;
      assertFields(candidate, { id, name: creativeName, account_id: account.replace(/^act_/, '') });
      verifyEnhancements(candidate.degrees_of_freedom_spec, newMedia);
      if (!same(story, storyPayload(proposed, newMedia)) || !same(candidate.asset_feed_spec, { audios: [] })) failSpec();
    };
    if (phase === 'creative') {
      let id;
      if (mutating) {
        await readBase();
        const result = await send(`${account}/adcreatives`, { name: creativeName, object_story_spec: storyPayload(proposed, newMedia), degrees_of_freedom_spec: enhancements(newMedia), asset_feed_spec: { audios: [] } }, 'amend:creative');
        id = remoteId(result.id);
      } else {
        const matches = (await client.pages(`${account}/adcreatives`, { fields: 'id,name', limit: 100 }, options)).filter(row => row.name === creativeName);
        if (matches.length !== 1) return uncertain('amend:creative');
        id = remoteId(matches[0].id);
      }
      await verifyCreative(id);
      return checkpoint('attach', { amendCreativeId: id });
    }
    if (phase !== 'attach') failSpec();
    const creativeId = remoteId(operation.progress?.amendCreativeId);
    if (mutating) {
      await verifyCreative(creativeId);
      await readBase();
      await send(refs.adId, { creative: { creative_id: creativeId } }, 'amend:attach');
    }
    const { imageHash: _image, videoId: _video, uploadSessionId: _upload, ...sameObjects } = refs;
    return complete({ ...sameObjects, ...newMedia, creativeId }, true);
  }
  async function executeStep({ operation, spec, media = null, signal, beforeSend }) {
    if (typeof beforeSend !== 'function') failSpec();
    const refs = { ...(operation.remoteRefs || {}) }, step = operation.step;
    if (['sent', 'uncertain'].includes(operation.state)) return inspectDelivery({ delivery: { ...operation, remoteRefs: refs }, operation, spec, signal });
    if (!step.startsWith('pause:') && spec.aiDisclosure === true && (spec.mode === 'paid' || operation.channel === 'facebook' && !spec.placements?.includes('facebook_reels'))) {
      throw Object.assign(new MetaApiError('permission'), { errorCode: 'PERMISSION_REQUIRED', message: 'La API Meta v26 no ofrece una etiqueta de IA verificada para este formato. No se publicará sin la divulgación aceptada.' });
    }
    const plan = spec.experiment && !step.startsWith('pause:') ? experimentPlan(spec) : null;
    const options = await context(plan?.instagram && !spec.platforms.includes('instagram') ? { ...spec, platforms: [...spec.platforms, 'instagram'] } : spec, operation.channel, signal, step.startsWith('pause:'));
    if (!step.startsWith('pause:') && (operation.effectiveSpecHash || operation.specHash) !== hash(spec)) failSpec();
    let acknowledgedWrite = false;
    const send = async (path, payload, phase = step, intent = payload) => {
      await beforeSend({ payloadHash: hash({ specHash: operation.specHash, deliveryId: operation.deliveryId, step, phase, path, intent }), phase });
      const result = await client.post(path, payload, options);
      acknowledgedWrite = true;
      return result;
    };
    const upload = async (path, stream, headers, intent, phase = step) => {
      try {
        await beforeSend({ payloadHash: hash({ specHash: operation.specHash, deliveryId: operation.deliveryId, step, phase, path, intent }), phase });
        const result = await client.upload(path, { body: stream, headers, ...options });
        acknowledgedWrite = true;
        return result;
      } finally { stream.destroy(); }
    };
    if (spec.experiment) {
      try {
        if (step.startsWith('pause:')) return await pauseExperiment(spec, operation, refs, options, send);
        if (operation.channel !== 'meta_ads' || operation.resolution || step.startsWith('amend:')) failSpec();
        if (/^(activate|resume):/.test(step)) return await controlExperiment(spec, operation, refs, plan, options, send);
        return await prepareExperiment(spec, operation, refs, plan, options, { send, upload, media });
      } catch (caught) {
        // A failed verification after a successful POST is not proof of no
        // effect, even when the provider rejected the follow-up read.
        if (acknowledgedWrite) { caught.uncertain = true; caught.effectAbsent = false; }
        throw caught;
      }
    }
    if (step.startsWith('amend:')) return amend(spec, operation, refs, options, { send, upload, media });
    if (/^(activate|pause|resume):/.test(step)) return control(spec, operation, refs, options, send);
    const account = spec.identities.adAccountId, paid = spec.mode === 'paid';
    if (step === 'upload_image' || step === 'upload_photo') {
      checkedMedia(media, spec);
      if (media.kind !== 'image') failSpec();
      const path = step === 'upload_image' ? `${account}/adimages` : `${spec.identities.pageId}/photos`;
      const fields = step === 'upload_image' ? { name: technicalName(operation, 'image') } : { published: false };
      const form = multipart(media, fields, step === 'upload_image' ? 'filename' : 'source');
      const result = await upload(path, form.body, form.headers, { ...fields, assetHash: media.sha256, size: media.size });
      if (paid) {
        const images = Object.values(result.images || {});
        if (images.length !== 1 || !HEX.test(images[0]?.hash || '')) throw new MetaApiError('invalid_response', { uncertain: true });
        const owned = await client.pages(`${account}/adimages`, { fields: 'hash' }, options);
        if (!owned.some(image => image.hash === images[0].hash)) throw new MetaApiError('invalid_response', { uncertain: true });
        return confirmed(step, { ...refs, imageHash: images[0].hash }, 'create_campaign');
      }
      const photoId = remoteId(result.id), photo = await client.get(photoId, { fields: 'id,from' }, options);
      if (photo.id !== photoId || photo.from?.id !== spec.identities.pageId) throw new MetaApiError('account_mismatch', { uncertain: true });
      return confirmed(step, { ...refs, photoId }, 'publish');
    }
    if (step === 'create_container') {
      checkedMedia(media, spec);
      const quota = await client.get(`${spec.identities.instagramId}/content_publishing_limit`, { fields: 'config,quota_usage' }, options);
      const limit = quota.data?.[0];
      if (!limit || !Number.isSafeInteger(limit.quota_usage) || !Number.isSafeInteger(limit.config?.quota_total)) throw new MetaApiError('invalid_response');
      if (limit.quota_usage >= limit.config.quota_total) throw new MetaApiError('rate_limit', { retryAfter: 3600 });
      const body = { caption: spec.caption, is_ai_generated: spec.aiDisclosure, ...(media.kind === 'video' ? { media_type: 'REELS', share_to_feed: true, upload_type: 'resumable' } : { image_url: createSocialMediaUrl({ id: media.assetId, sha256: media.sha256, state: 'ready', kind: 'image' }, { runtime, now: clock() }) }) };
      const result = await send(`${spec.identities.instagramId}/media`, body, step, { caption: spec.caption, aiDisclosure: spec.aiDisclosure, kind: media.kind, assetHash: media.sha256 });
      const container = await client.get(remoteId(result.id), { fields: 'id,status_code' }, options);
      if (container.id !== result.id || !['FINISHED', 'IN_PROGRESS'].includes(container.status_code)) throw new MetaApiError('invalid_response', { uncertain: true });
      return confirmed(step, { ...refs, containerId: remoteId(result.id) }, media.kind === 'video' ? 'upload_video' : 'wait_container');
    }
    if (step === 'start_video') {
      checkedMedia(media, spec);
      if (media.kind !== 'video') failSpec();
      const result = await send(paid ? `${account}/advideos` : `${spec.identities.pageId}/video_reels`, { upload_phase: 'start', ...(paid ? { file_size: media.size, title: technicalName(operation, 'video') } : {}) });
      const videoId = remoteId(result.video_id);
      if (paid) {
        const uploadSessionId = remoteId(result.upload_session_id), progress = adVideoCursor(result, media.size);
        if (progress.offset !== 0 || progress.endOffset === 0) throw new MetaApiError('invalid_response', { uncertain: true });
        const created = await readVideo(videoId, options);
        if (created.id !== videoId || !created.status) throw new MetaApiError('invalid_response', { uncertain: true });
        return confirmed(step, { ...refs, videoId, uploadSessionId }, 'upload_video', { progress });
      }
      const expected = `https://rupload.facebook.com/video-upload/v26.0/${videoId}`;
      if (result.upload_url !== expected && result.upload_url !== `https://rupload.facebook.com/video-upload/${videoId}`) throw new MetaApiError('unsafe_url', { uncertain: true });
      const created = await readVideo(videoId, options);
      if (created.id !== videoId || !created.status) throw new MetaApiError('invalid_response', { uncertain: true });
      return confirmed(step, { ...refs, videoId }, 'upload_video');
    }
    if (step === 'upload_video') {
      checkedMedia(media, spec);
      if (media.kind !== 'video') failSpec();
      if (paid) {
        const progress = adVideoCursor({ start_offset: operation.progress?.offset, end_offset: operation.progress?.endOffset }, media.size);
        if (progress.offset === media.size && progress.endOffset === media.size) return confirmed(step, refs, 'finish_video', { progress });
        if (progress.offset === progress.endOffset) failSpec();
        const fields = { upload_phase: 'transfer', upload_session_id: remoteId(refs.uploadSessionId), start_offset: progress.offset, end_offset: progress.endOffset };
        const form = multipart(media, fields, 'video_file_chunk', progress.offset, progress.endOffset);
        const result = await upload(`${account}/advideos`, form.body, form.headers, { ...fields, assetHash: media.sha256, size: media.size, videoId: refs.videoId });
        const next = adVideoCursor(result, media.size);
        if (next.offset !== progress.endOffset) throw new MetaApiError('invalid_response', { uncertain: true });
        const video = await readVideo(refs.videoId, options);
        if (video.id !== refs.videoId) throw new MetaApiError('invalid_response', { uncertain: true });
        const complete = next.offset === media.size && next.endOffset === media.size;
        return confirmed(step, refs, complete ? 'finish_video' : null, { operationComplete: complete, progress: next });
      }
      let offset = operation.progress?.offset ?? 0;
      if (refs.videoId) offset = videoOffset((await readVideo(refs.videoId, options)).status);
      else if (offset !== 0) return uncertain(step); // IG exposes status_code, not a documented byte offset. Never guess it.
      if (!Number.isSafeInteger(offset) || offset < 0 || offset > media.size) failSpec();
      const next = refs.containerId ? 'wait_container' : 'wait_video';
      if (offset === media.size) return confirmed(step, refs, next, { progress: { offset } });
      const path = `https://rupload.facebook.com/${refs.containerId ? 'ig-api-upload' : 'video-upload'}/v26.0/${remoteId(refs.containerId || refs.videoId)}`;
      const stream = mediaStream(media, offset, media.size);
      const result = await upload(path, stream, { offset: String(offset), file_size: String(media.size), 'content-length': String(media.size - offset) }, { offset, size: media.size, assetHash: media.sha256, videoId: refs.videoId || refs.containerId });
      if (result.success !== true) throw new MetaApiError('invalid_response', { uncertain: true });
      if (refs.videoId) {
        const remoteOffset = videoOffset((await readVideo(refs.videoId, options)).status);
        if (remoteOffset < offset || remoteOffset > media.size) throw new MetaApiError('invalid_response', { uncertain: true });
        return confirmed(step, refs, remoteOffset === media.size ? next : null, { operationComplete: remoteOffset === media.size, progress: { offset: remoteOffset } });
      }
      const container = await client.get(remoteId(refs.containerId), { fields: 'id,status_code' }, options);
      if (!['FINISHED', 'IN_PROGRESS'].includes(container.status_code)) throw new MetaApiError('invalid_response', { uncertain: true });
      return confirmed(step, refs, next);
    }
    if (step === 'finish_video') {
      const result = await send(`${account}/advideos`, { upload_phase: 'finish', upload_session_id: remoteId(refs.uploadSessionId), title: technicalName(operation, 'video') });
      if (result.success !== true) throw new MetaApiError('invalid_response', { uncertain: true });
      const finished = await readVideo(refs.videoId, options);
      if (finished.id !== refs.videoId || !['ready', 'processing'].includes(finished.status?.video_status)) throw new MetaApiError('invalid_response', { uncertain: true });
      return confirmed(step, refs, 'wait_video');
    }
    if (step === 'wait_video') {
      const video = await readVideo(refs.videoId, options);
      if (['error', 'expired', 'upload_failed'].includes(video.status?.video_status)) throw new MetaApiError('rejected');
      if (video.status?.video_status !== 'ready') return pending(step, refs);
      return confirmed(step, refs, paid ? 'create_campaign' : 'publish');
    }
    if (step === 'wait_container') {
      const container = await client.get(remoteId(refs.containerId), { fields: 'id,status_code' }, options);
      if (['ERROR', 'EXPIRED'].includes(container.status_code)) throw new MetaApiError('rejected');
      if (container.status_code !== 'FINISHED') return pending(step, refs);
      return confirmed(step, refs, 'publish');
    }
    if (step === 'publish') {
      if (operation.channel === 'instagram') {
        const result = await send(`${spec.identities.instagramId}/media_publish`, { creation_id: remoteId(refs.containerId) });
        return published(spec, operation, { ...refs, mediaId: remoteId(result.id) }, options);
      }
      if (refs.videoId) {
        const result = await send(`${spec.identities.pageId}/video_reels`, { upload_phase: 'finish', video_state: 'PUBLISHED', video_id: remoteId(refs.videoId), description: spec.caption, is_ai_generated: spec.aiDisclosure });
        if (result.success !== true) throw new MetaApiError('invalid_response', { uncertain: true });
        return published(spec, operation, refs, options);
      }
      const result = await send(`${spec.identities.pageId}/feed`, { message: spec.caption, attached_media: [{ media_fbid: remoteId(refs.photoId) }], published: true });
      if (!POST_ID.test(result.id || '')) throw new MetaApiError('invalid_response', { uncertain: true });
      return published(spec, operation, { ...refs, postId: result.id }, options);
    }
    if (step === 'confirm_publication') return published(spec, operation, refs, options);
    if (step === 'create_campaign') {
      const result = await send(`${account}/campaigns`, campaignPayload(spec, operation));
      const nextRefs = { ...refs, campaignId: remoteId(result.id) };
      const observed = await verifyPaid(spec, operation, nextRefs, options, { partial: true });
      if (observed.campaign.status !== 'PAUSED') failSpec();
      return confirmed(step, nextRefs, 'create_adset');
    }
    if (step === 'create_adset') {
      await verifyPaid(spec, operation, refs, options, { partial: true });
      if ((await client.pages(`${refs.campaignId}/adsets`, { fields: 'id' }, options)).length) failSpec();
      const result = await send(`${account}/adsets`, adsetPayload(spec, operation, refs));
      const nextRefs = { ...refs, adSetId: remoteId(result.id) };
      const observed = await verifyPaid(spec, operation, nextRefs, options, { partial: true });
      if (observed.adset.status !== 'PAUSED') failSpec();
      return confirmed(step, nextRefs, 'create_creative');
    }
    if (step === 'create_creative') {
      await verifyPaid(spec, operation, refs, options, { partial: true });
      // Video Data's optional thumbnail is not copied from a transient FB CDN URL.
      // Use the uploaded video itself, as in the official standalone video example.
      const payload = { name: technicalName(operation, 'creative'), object_story_spec: storyPayload(spec, refs), degrees_of_freedom_spec: enhancements(refs), asset_feed_spec: { audios: [] } };
      const result = await send(`${account}/adcreatives`, payload);
      const nextRefs = { ...refs, creativeId: remoteId(result.id) };
      await verifyPaid(spec, operation, nextRefs, options, { partial: true });
      return confirmed(step, nextRefs, 'create_ad');
    }
    if (step === 'create_ad') {
      if ((await client.pages(`${refs.campaignId}/ads`, { fields: 'id' }, options)).length) failSpec();
      await verifyPaid(spec, operation, refs, options, { partial: true });
      const result = await send(`${account}/ads`, { name: technicalName(operation, 'ad'), adset_id: remoteId(refs.adSetId), creative: { creative_id: remoteId(refs.creativeId) }, status: 'PAUSED' });
      const nextRefs = { ...refs, adId: remoteId(result.id) };
      const observed = await verifyPaid(spec, operation, nextRefs, options);
      if ([observed.campaign, observed.adset, observed.ad].some(object => object.status !== 'PAUSED')) failSpec();
      return confirmed(step, nextRefs, 'verify_prepared');
    }
    if (step === 'verify_prepared') {
      const observed = await verifyPaid(spec, operation, refs, options);
      if ([observed.campaign, observed.adset, observed.ad].some(object => object.status !== 'PAUSED')) failSpec();
      const state = paidState(observed);
      return confirmed(step, { ...refs, remoteId: refs.campaignId }, null, { ...state, preparedRefs: preparedRefs(refs) });
    }
    failSpec();
  }
  async function inspectDelivery({ delivery, operation = null, spec, signal }) {
    const refs = { ...(delivery.remoteRefs || {}), ...(operation?.remoteRefs || {}) };
    const op = operation || { ...delivery, deliveryId: delivery.deliveryId || delivery.id, channel: delivery.channel, step: 'confirm_publication' };
    if (operation && !op.step?.startsWith('pause:') && (op.effectiveSpecHash || op.specHash) !== hash(spec)) failSpec();
    const plan = spec.experiment && !op.step?.startsWith('pause:') ? experimentPlan(spec) : null;
    const selectedSpec = plan?.instagram && !spec.platforms.includes('instagram') ? { ...spec, platforms: [...spec.platforms, 'instagram'] } : spec;
    const options = await context(selectedSpec, op.channel || delivery.channel, signal, op.step?.startsWith('pause:'));
    if (spec.experiment && op.step?.startsWith('pause:')) return pauseExperiment(spec, op, refs, options);
    if (plan) {
      if (op.channel !== 'meta_ads' || op.step.startsWith('amend:')) failSpec();
      if (operation) return /^(activate|resume):/.test(op.step) ? controlExperiment(spec, op, refs, plan, options) : prepareExperiment(spec, op, refs, plan, options);
      const observed = await verifyExperiment(spec, op, refs, experimentRefs(refs, plan), plan, options);
      return confirmed('inspect', { ...refs, remoteId: refs.campaignId }, null, experimentState(spec, op, refs, plan, observed));
    }
    if (op.step?.startsWith('amend:')) return amend(spec, op, refs, options);
    if (operation && /^(activate|pause|resume):/.test(op.step)) return control(spec, op, refs, options, null, true);
    if (!operation) {
      if (spec.mode !== 'paid') return published(spec, op, refs, options);
      const observed = await verifyPaid(spec, op, refs, options);
      return confirmed('inspect', { ...refs, remoteId: refs.campaignId }, null, paidState(observed, Boolean(delivery.everActivated)));
    }
    if (op.step === 'upload_image') {
      const images = await client.pages(`${spec.identities.adAccountId}/adimages`, { fields: 'hash,name' }, options);
      const matches = images.filter(image => image.name === technicalName(op, 'image') && HEX.test(image.hash || ''));
      if (matches.length !== 1) return uncertain(op.step);
      return confirmed(op.step, { ...refs, imageHash: matches[0].hash }, 'create_campaign');
    }
    if (Object.hasOwn(CREATION_STEPS, op.step)) {
      const config = CREATION_STEPS[op.step];
      let recovered;
      if (op.resolution?.kind === 'link' && refs[config[1]]) recovered = { ...refs, [config[1]]: remoteId(refs[config[1]]) };
      else {
        const rows = await client.pages(`${spec.identities.adAccountId}/${config[0]}`, { fields: 'id,name', limit: 100 }, options);
        const matches = rows.filter(row => row.name === technicalName(op, config[3]));
        if (matches.length !== 1) return uncertain(op.step);
        recovered = { ...refs, [config[1]]: remoteId(matches[0].id) };
      }
      await verifyPaid(spec, op, recovered, options, { partial: op.step !== 'create_ad' });
      return confirmed(op.step, recovered, config[2], { evidence: evidence(op.step, { remoteRead: true, ...(op.resolution?.kind === 'link' ? { source: 'operator_verified', operatorVerifiedContent: true, remoteSha256Available: false } : {}) }) });
    }
    if (op.step === 'upload_video' && refs.containerId) {
      const container = await client.get(remoteId(refs.containerId), { fields: 'id,status_code' }, options);
      if (container.status_code === 'FINISHED') return confirmed(op.step, refs, 'wait_container');
      return uncertain(op.step);
    }
    if (op.step === 'upload_video' && spec.mode === 'paid') return uncertain(op.step);
    if (op.step === 'upload_video' && refs.videoId) {
      const video = await readVideo(refs.videoId, options);
      const offset = videoOffset(video.status);
      // A confirmed offset is a receipt for exactly the sent prefix; the next turn resumes that session.
      return confirmed(op.step, refs, null, { operationComplete: false, progress: { offset } });
    }
    if (op.step === 'finish_video' && refs.videoId) {
      const video = await readVideo(refs.videoId, options);
      if (video.status?.video_status === 'ready') return confirmed(op.step, refs, 'wait_video');
      return uncertain(op.step);
    }
    if (['publish', 'confirm_publication'].includes(op.step)) {
      const result = await published(spec, op, refs, options);
      return op.resolution?.kind === 'link' ? { ...result, evidence: { ...result.evidence, source: 'operator_verified', operatorVerifiedContent: true, remoteSha256Available: false } } : result;
    }
    // A lost IG media_publish response cannot be associated using caption/time. A lost
    // container/upload-session creation likewise has no unambiguous identifier.
    return uncertain(op.step);
  }
  async function verifyRemoteLink({ delivery, operation: pendingOperation = null, spec, remoteId: suppliedId = null, permalink = null, acceptContentVerification, signal }) {
    if (spec.experiment) failSpec();
    if (acceptContentVerification !== true || !suppliedId && !permalink) failSpec();
    const refs = { ...(delivery.remoteRefs || {}), ...(pendingOperation?.remoteRefs || {}) };
    const operation = { ...delivery, ...(pendingOperation || {}), deliveryId: pendingOperation?.deliveryId || delivery.deliveryId || delivery.id, channel: delivery.channel };
    if (pendingOperation && (pendingOperation.effectiveSpecHash || pendingOperation.specHash) !== hash(spec)) failSpec();
    const options = await context(spec, delivery.channel, signal);
    if (permalink) permalink = socialPermalink(permalink);
    if (spec.mode === 'paid' && pendingOperation && Object.hasOwn(CREATION_STEPS, pendingOperation.step)) {
      const config = CREATION_STEPS[pendingOperation.step];
      if (!suppliedId || !ID.test(suppliedId) || refs[config[1]] && refs[config[1]] !== suppliedId) failSpec();
      refs[config[1]] = suppliedId;
      await verifyPaid(spec, operation, refs, options, { partial: pendingOperation.step !== 'create_ad' });
      return confirmed('link_remote', refs, config[2], { evidence: evidence('link_remote', { remoteRead: true, source: 'operator_verified', operatorVerifiedContent: true, remoteSha256Available: false }) });
    }
    if (spec.mode === 'paid') {
      if (!suppliedId || !ID.test(suppliedId) || refs.campaignId && refs.campaignId !== suppliedId) failSpec();
      refs.campaignId = suppliedId;
      const sets = await client.pages(`${suppliedId}/adsets`, { fields: 'id' }, options);
      const ads = await client.pages(`${suppliedId}/ads`, { fields: 'id,creative' }, options);
      if (sets.length !== 1 || ads.length !== 1) failSpec();
      refs.adSetId = remoteId(sets[0].id); refs.adId = remoteId(ads[0].id); refs.creativeId = remoteId(ads[0].creative?.id);
      const creative = await client.get(refs.creativeId, { fields: 'id,object_story_spec' }, options);
      const story = creative.object_story_spec;
      if (story?.video_data?.video_id) refs.videoId = remoteId(story.video_data.video_id);
      else if (HEX.test(story?.link_data?.image_hash || '')) refs.imageHash = story.link_data.image_hash;
      else failSpec();
      const observed = await verifyPaid(spec, operation, refs, options);
      const result = paidState(observed, Boolean(delivery.everActivated));
      return confirmed('link_remote', { ...refs, remoteId: suppliedId }, null, { ...result, evidence: { ...result.evidence, source: 'operator_verified', operatorVerifiedContent: true, remoteSha256Available: false }, preparedRefs: preparedRefs(refs) });
    }
    if (delivery.channel === 'instagram') {
      const media = await client.pages(`${spec.identities.instagramId}/media`, { fields: 'id,permalink,media_type,caption', limit: 100 }, options);
      const matches = media.filter(item => (!suppliedId || item.id === suppliedId) && (!permalink || item.permalink === permalink));
      if (matches.length !== 1) failSpec();
      refs.mediaId = remoteId(matches[0].id);
    } else if (spec.placements?.includes('facebook_reels')) {
      if (suppliedId && !ID.test(suppliedId)) failSpec();
      const videos = await client.pages(`${spec.identities.pageId}/video_reels`, { fields: 'id,permalink_url' }, options);
      const matches = videos.filter(item => (!suppliedId || item.id === suppliedId) && (!permalink || item.permalink_url === permalink));
      if (matches.length !== 1) failSpec();
      refs.videoId = remoteId(matches[0].id);
    } else {
      if (suppliedId && !POST_ID.test(suppliedId)) failSpec();
      const posts = await client.pages(`${spec.identities.pageId}/published_posts`, { fields: 'id,permalink_url,attachments{target{id}}', limit: 100 }, options);
      const matches = posts.filter(item => (!suppliedId || item.id === suppliedId) && (!permalink || item.permalink_url === permalink));
      if (matches.length !== 1) failSpec();
      const post = matches[0];
      const targets = post?.attachments?.data?.map(item => item.target?.id).filter(value => ID.test(value || ''));
      if (!targets || targets.length !== 1 || refs.photoId && refs.photoId !== targets[0]) failSpec();
      refs.postId = post.id; refs.photoId = targets[0];
    }
    const result = await published(spec, operation, refs, options);
    if (result.status !== 'confirmed') failSpec();
    return { ...result, evidence: { ...result.evidence, phase: 'link_remote', source: 'operator_verified', operatorVerifiedContent: true, remoteSha256Available: false } };
  }
  return { executeStep, inspectDelivery, verifyRemoteLink };
}
