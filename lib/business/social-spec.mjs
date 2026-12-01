import { fail, integer, text } from '../validation-core.mjs';
import { BUSINESS_TIME_ZONE, instant } from './dates.mjs';
import { canonicalJSON, hash } from './commands.mjs';
import { metaBudgetUnits } from '../social/meta.mjs';
import { normalizeSocialOfferRef } from '../social/offer-ref.mjs';
import { socialPlacementMatches, unsupportedSocialDisclosure } from '../social/piece-compatibility.mjs';
import { SOCIAL_COUNTRY_CODES } from '../social/market-countries.mjs';
import { SOCIAL_PRIMARY_METRIC } from './social-metrics.mjs';
import { SOCIAL_DURATION_DAYS, socialDurationEnd } from '../social/experiment-schedule.mjs';

const objective = (campaignObjective, optimizationGoal, destinationType = null) => Object.freeze({ campaignObjective, optimizationGoal, destinationType, billingEvent: 'IMPRESSIONS', bidStrategy: 'LOWEST_COST_WITHOUT_CAP', specialAdCategories: Object.freeze([]) });
export const SOCIAL_OBJECTIVE_CONFIG = Object.freeze({
  whatsapp: objective('OUTCOME_ENGAGEMENT', 'CONVERSATIONS', 'WHATSAPP'),
  traffic: objective('OUTCOME_TRAFFIC', 'LINK_CLICKS', 'WEBSITE'),
  reach: objective('OUTCOME_AWARENESS', 'REACH'),
  engagement: objective('OUTCOME_ENGAGEMENT', 'POST_ENGAGEMENT')
});
const FIELDS = ['name', 'connectionId', 'assetId', 'mode', 'objective', 'platforms', 'caption', 'headline', 'destinationUrl', 'whatsappNumber', 'whatsappGreeting', 'marketCountries', 'audience', 'placements', 'budgetMinor', 'currency', 'publishAt', 'startAt', 'endAt', 'durationDays', 'observationDays', 'targetCostMinor', 'aiDisclosure', 'integrationMethod', 'timeZone', 'offerRef', 'experiment'];
const EXPERIMENT_VARIABLES = ['copy', 'image', 'audience', 'placement', 'combination'];
const PLATFORMS = ['facebook', 'instagram'];
// https://developers.facebook.com/documentation/ads-commerce/marketing-api/audiences/reference/placement-targeting
const API_PLACEMENTS = Object.freeze({ facebook_feed: 'feed', facebook_reels: 'facebook_reels', instagram_feed: 'stream', instagram_reels: 'reels' });
const PLACEMENTS = Object.keys(API_PLACEMENTS);
const COUNTRIES = new Set(SOCIAL_COUNTRY_CODES);
const sensitive = /\b(diabet\w*|c[aá]ncer|obes\w*|depress\w*|depres\w*|anxiety|ansiedad|pregnan\w*|embaraz\w*|hiv|vih|aids|sida|asthma|asma|hypertension|hipertensi[oó]n|customer list|lista de clientes|custom audience|publico personalizado|público personalizado)\b/iu;
function object(value, label, keys) {
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) fail(`${label}: se esperaba un objeto.`);
  if (Object.keys(value).some(key => !keys.includes(key))) fail(`${label}: contiene campos no permitidos.`);
  return value;
}
function choice(value, choices, label) { if (!choices.includes(value)) fail(`${label}: valor no válido.`); return value; }
function set(value, choices, label, max = choices.length) {
  if (!Array.isArray(value) || value.length > max) fail(`${label}: lista no válida.`);
  return [...new Set(value.map(item => choice(item, choices, label)))].sort((a, b) => typeof a === 'number' ? a - b : a.localeCompare(b, 'en'));
}
export function normalizeSocialMarketCountries(value) {
  return set(value, SOCIAL_COUNTRY_CODES, 'Países del mercado');
}

export function assertSocialMarketCoverage(marketCountries, audience) {
  const markets = marketCountries === undefined ? [] : normalizeSocialMarketCountries(marketCountries);
  if (!markets.length) fail('Elige y confirma al menos un país del mercado antes de continuar.', 409);
  if (!audience) return;
  const whole = normalizeSocialMarketCountries(audience.countries ?? []);
  const local = new Set([...(audience.regions ?? []), ...(audience.cities ?? [])].map(ref => ref.context?.countryCode));
  if (whole.some(code => local.has(code))) fail('No superpongas un país completo con sus regiones o ciudades.');
  const covered = new Set([...whole, ...local]);
  if (covered.size !== markets.length || markets.some(code => !covered.has(code))) fail('La audiencia debe cubrir exactamente los mercados elegidos, sin ampliar su ubicación.', 409);
}
const money = (value, label) => integer(value, label, 0, Number.MAX_SAFE_INTEGER);
function cityRadius(value, unit) {
  // City radii are not the smaller custom-location radii in Meta Basic Targeting.
  choice(unit, ['kilometer', 'mile'], 'Unidad del radio');
  return integer(value, 'Radio explícito de ciudad', unit === 'mile' ? 10 : 17, unit === 'mile' ? 50 : 80);
}
function referenceIdentity(context) {
  const { radius: _radius, distanceUnit: _unit, ...identity } = context;
  return identity;
}
const identifier = (value, label) => value == null || value === '' ? null : text(value, label, 100, true);
const normalizedText = (value, label, max) => text(value, label, max).normalize('NFC');
function identityContext(connection) {
  if (!connection) return { integrationMethod: null, identities: {}, currency: null, timeZone: null, connectionContext: null };
  const integrationMethod = choice(connection.integrationMethod, ['api', 'browser'], 'Vía de conexión');
  const identities = {};
  for (const key of ['userId', 'businessId', 'pageId', 'instagramId', 'adAccountId']) if (connection.identities?.[key] != null) identities[key] = text(connection.identities[key], 'Identidad de conexión', 100, true);
  const currency = connection.currency == null ? null : text(connection.currency, 'Moneda de cuenta', 3, true);
  const timeZone = connection.timeZone == null ? null : text(connection.timeZone, 'Zona de cuenta', 100, true);
  return { integrationMethod, identities, currency, timeZone, connectionContext: hash({ id: connection.id, integrationMethod, identities, currency, timeZone }) };
}
function reference(value, group) {
  object(value, 'Referencia de segmentación', ['key', 'source', 'providerId', 'label', 'context']);
  const source = choice(value.source, ['api', 'browser'], 'Fuente de segmentación');
  const key = text(value.key, 'Clave de segmentación', 200, true);
  let label = normalizedText(value.label, 'Etiqueta de segmentación', 200);
  if (!label) fail('La referencia requiere una etiqueta verificable.');
  let providerId, context;
  if (source === 'api') {
    providerId = text(value.providerId, 'ID Meta de segmentación', 100, true);
    if (!/^\d+$/.test(providerId)) fail('El ID Meta de segmentación no es válido.');
    const type = group === 'interests' ? 'interest' : group === 'regions' ? 'region' : 'city';
    const kind = type === 'interest' ? 'interest' : 'location';
    if (key !== `api:${kind}:${providerId}`) fail('La clave de segmentación no corresponde al ID Meta.');
    if (type === 'interest') {
      object(value.context, 'Contexto del interés', ['type', 'path']);
      if (value.context.type !== type || !Array.isArray(value.context.path) || value.context.path.length > 20) fail('Contexto de interés no válido.');
      context = { type, path: value.context.path.map(part => normalizedText(part, 'Ruta del interés', 200)) };
    } else {
      object(value.context, 'Contexto geográfico', ['type', 'countryCode', 'region', 'regionId', ...(type === 'city' ? ['radius', 'distanceUnit'] : [])]);
      if (value.context.type !== type || !COUNTRIES.has(value.context.countryCode)) fail('Contexto geográfico no válido.');
      const regionId = value.context.regionId == null ? null : text(value.context.regionId, 'ID región', 100, true);
      if (regionId !== null && !/^\d+$/.test(regionId)) fail('ID de región no válido.');
      context = { type, countryCode: value.context.countryCode, region: normalizedText(value.context.region, 'Región', 200), regionId };
      if (type === 'city' && (value.context.radius !== undefined || value.context.distanceUnit !== undefined)) {
        context.radius = cityRadius(value.context.radius, value.context.distanceUnit);
        context.distanceUnit = value.context.distanceUnit;
      }
    }
  } else {
    if (value.providerId != null) fail('La referencia nativa no inventa ni reutiliza un ID Meta.');
    providerId = null;
    label = label.normalize('NFKC').replace(/\s+/g, ' ');
    const type = group === 'interests' ? 'interest' : group === 'regions' ? 'region' : 'city';
    object(value.context, 'Contexto nativo', ['type', 'countryCode', 'region', 'scope', ...(type === 'city' ? ['radius', 'distanceUnit'] : [])]);
    const visible = value.context;
    if (visible.type !== type || !/^[a-f0-9]{64}$/.test(key)) fail('Referencia de navegador no verificable.');
    const scope = normalizedText(visible.scope, 'Ámbito visible', 200).normalize('NFKC').replace(/\s+/g, ' ');
    if (!scope) fail('Falta el ámbito nativo verificable.');
    if (type === 'interest') {
      if (visible.countryCode !== null || visible.region !== null) fail('La taxonomía del interés no es un ámbito geográfico.');
      context = { type, countryCode: null, region: null, scope };
    } else {
      if (!COUNTRIES.has(visible.countryCode)) fail('Falta el país verificable del ámbito nativo.');
      const region = normalizedText(visible.region, 'Región visible', 200).normalize('NFKC').replace(/\s+/g, ' ');
      if (!region) fail('Falta la jerarquía regional visible.');
      context = { type, countryCode: visible.countryCode, region, scope };
      if (type === 'city' && (visible.radius !== undefined || visible.distanceUnit !== undefined)) {
        context.radius = cityRadius(visible.radius, visible.distanceUnit);
        context.distanceUnit = visible.distanceUnit;
      }
    }
  }
  if (group === 'interests' && sensitive.test(`${label} ${canonicalJSON(context)}`)) fail('No se permite segmentación por condiciones de salud ni listas de clientes.');
  return { key, source, providerId, label, context };
}
function audience(value) {
  object(value, 'Audiencia', ['countries', 'regions', 'cities', 'ageMin', 'ageMax', 'genders', 'interests']);
  const countries = value.countries === undefined ? [] : normalizeSocialMarketCountries(value.countries);
  const result = { countries };
  for (const group of ['regions', 'cities', 'interests']) {
    const refs = value[group] ?? [];
    if (!Array.isArray(refs) || refs.length > 100) fail('Demasiadas referencias de segmentación.');
    result[group] = refs.map(ref => reference(ref, group)).sort((a, b) => a.key.localeCompare(b.key, 'en'));
    if (new Set(result[group].map(ref => ref.key)).size !== refs.length) fail('La segmentación contiene referencias duplicadas.');
  }
  result.ageMin = integer(value.ageMin ?? 18, 'Edad mínima', 18, 65);
  result.ageMax = integer(value.ageMax ?? 65, 'Edad máxima', 18, 65);
  if (result.ageMax < result.ageMin) fail('La edad máxima debe ser mayor o igual a la mínima.');
  result.genders = set(value.genders ?? [], [1, 2], 'Géneros');
  return result;
}
function url(value) {
  const input = text(value, 'URL de destino', 2048);
  if (!input) return '';
  let parsed; try { parsed = new URL(input); } catch { fail('URL de destino no válida.'); }
  if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) fail('URL de destino no válida.');
  return parsed.href;
}

function normalizeExperiment(value, configuration) {
  object(value, 'Prueba', ['variable', 'referenceIndex', 'ads', 'marginPercent', 'target', 'operator']);
  const variable = choice(value.variable, EXPERIMENT_VARIABLES, 'Qué quieres probar');
  if (!Array.isArray(value.ads) || value.ads.length < 1 || value.ads.length > 21) fail('Elige entre 1 y 21 anuncios.');
  const comparison = value.ads.length > 1;
  if (comparison && (value.target != null || value.operator != null) || !comparison && value.referenceIndex != null) fail('Define una referencia para comparar o una meta para un solo anuncio.');
  const referenceIndex = comparison ? integer(value.referenceIndex, 'Anuncio de referencia', 0, value.ads.length - 1) : null;
  const marginPercent = comparison ? integer(value.marginPercent ?? 10, 'Diferencia relevante (%)', 1, 100) : null;
  const target = comparison || value.target == null ? null : integer(value.target, 'Meta del anuncio', 1, Number.MAX_SAFE_INTEGER);
  const operator = comparison ? null : choice(value.operator ?? 'gte', ['gte', 'lte'], 'Operador de la meta');
  const ads = value.ads.map(ad => {
    object(ad, 'Anuncio elegido', ['title', 'headline', 'caption', 'assetId', 'generatedAssetId', 'generatedOptionId', 'reason', 'sources', 'audience', 'placements', 'aiDisclosure']);
    const title = text(ad.title, 'Nombre del anuncio', 100, true).normalize('NFC');
    const aiDisclosure = ad.aiDisclosure ?? null;
    if (aiDisclosure !== null && typeof aiDisclosure !== 'boolean') fail('Declara si la pieza del anuncio contiene IA.');
    if (ad.sources != null && (!Array.isArray(ad.sources) || ad.sources.length > 8)) fail('Fuentes del anuncio no válidas.');
    return {
      title, assetId: identifier(ad.assetId, 'Pieza del anuncio'), generatedAssetId: identifier(ad.generatedAssetId, 'Imagen creada'),
      generatedOptionId: identifier(ad.generatedOptionId, 'Opción guardada'),
      reason: ad.reason == null ? null : text(ad.reason, 'Motivo del anuncio', 250, true),
      sources: (ad.sources ?? []).map(source => {
        object(source, 'Fuente del anuncio', ['label', 'at']);
        return { label: text(source.label, 'Fuente del anuncio', 150, true), at: instant(source.at, 'Fecha de la fuente') };
      }),
      headline: ad.headline == null ? null : normalizedText(ad.headline, 'Título del anuncio', 40),
      caption: ad.caption == null ? null : normalizedText(ad.caption, 'Texto del anuncio', 2200),
      audience: ad.audience == null ? null : audience(ad.audience),
      placements: ad.placements == null ? null : set(ad.placements, PLACEMENTS, 'Ubicaciones del anuncio'),
      aiDisclosure
    };
  });
  if (configuration.mode !== 'paid') fail('El contrato de comparación corresponde a una campaña con presupuesto.');
  return { variable, referenceIndex, marginPercent, target, operator, ads };
}

// Compare what Meta can actually serve, not draft titles, image IDs, or search labels.
function experimentAudienceIdentity(value) {
  const { regions, cities, interests, ...base } = value;
  const reference = ref => [ref.key, ref.context.radius ?? null, ref.context.distanceUnit ?? null];
  return { ...base, regions: regions.map(reference), cities: cities.map(reference), interests: interests.map(reference) };
}

function projectExperiment(experiment, common, assets, now) {
  const variants = experiment.ads.map(ad => {
    const assetId = ad.assetId ?? common.assetId;
    const asset = assets?.get(assetId);
    const generated = ad.generatedAssetId ? assets?.get(ad.generatedAssetId) : null;
    const placements = ad.placements ?? common.placements;
    const platforms = ad.placements ? PLATFORMS.filter(platform => placements.some(value => value.startsWith(`${platform}_`))) : common.platforms;
    const effective = { assetId, assetHash: asset?.sha256 ?? null, assetType: asset?.kind ?? null,
      caption: ad.caption ?? common.caption, headline: ad.headline ?? common.headline, audience: ad.audience ?? common.audience,
      placements, platforms, aiDisclosure: ad.aiDisclosure ?? (assetId === common.assetId ? common.aiDisclosure : asset?.aiDisclosure ?? null) };
    const distribution = { audience: experimentAudienceIdentity(effective.audience), placements, platforms };
    const contrast = {
      copy: [effective.headline, effective.caption],
      image: effective.assetHash ?? assetId,
      audience: distribution.audience, placement: [placements, platforms]
    };
    return { contrast, groupKey: hash(distribution), optionId: ad.generatedOptionId ?? hash({ assetId, ...contrast }), effective,
      title: ad.title, generatedAssetId: ad.generatedAssetId, generatedAssetHash: generated?.sha256 ?? null, reason: ad.reason, sources: ad.sources };
  });
  const reference = variants[experiment.referenceIndex] ?? null;
  const different = new Set();
  const comparison = Boolean(reference);
  const ads = variants.map(({ contrast, ...ad }, index) => {
    const signature = hash(contrast);
    if (now && different.has(signature)) fail('No puedes publicar dos anuncios efectivos idénticos.');
    different.add(signature);
    const baseline = index === experiment.referenceIndex ? variants[index === 0 ? 1 : 0] : reference;
    const changes = baseline ? Object.keys(contrast).filter(key => hash(contrast[key]) !== hash(baseline.contrast[key])) : [];
    return { ...ad, differences: changes, reason: ad.reason || 'Idea por probar',
      criterion: { metric: SOCIAL_PRIMARY_METRIC[common.objective], unit: comparison ? (common.objective === 'reach' ? 'per_equal_spend' : 'per_1000_impressions') : 'count',
        operator: comparison ? 'gte' : experiment.operator, referenceOptionId: baseline?.optionId ?? null,
        target: experiment.target, marginPercent: experiment.marginPercent, deadline: common.endAt } };
  });
  if (now && !comparison && experiment.target == null) fail('Define una meta para evaluar el único anuncio.');
  return { variable: experiment.variable, referenceOptionId: reference?.optionId ?? null, ads };
}

export function normalizeSocialCampaignInput(input, { previous = null, connection = null } = {}) {
  object(input, 'Campaña', FIELDS);
  for (const [field, max] of [['currency', 3], ['timeZone', 100]]) if (Object.hasOwn(input, field) && input[field] != null) text(input[field], field, max);
  const values = { ...Object.fromEntries(FIELDS.filter(key => previous?.[key] !== undefined).map(key => [key, previous[key]])), ...input };
  const context = identityContext(connection);
  const connectionId = identifier(values.connectionId, 'Conexión');
  if (connectionId && connection?.id !== connectionId) fail('La conexión seleccionada no corresponde al contexto.');
  if (!connectionId && connection) fail('El contexto requiere una conexión seleccionada.');
  if (Object.hasOwn(input, 'integrationMethod') && input.integrationMethod != null && input.integrationMethod !== context.integrationMethod) fail('La vía no coincide con la conexión.');
  const mode = choice(values.mode ?? 'organic', ['organic', 'paid'], 'Modalidad');
  const output = {
    name: normalizedText(values.name, 'Nombre', 200), connectionId, assetId: identifier(values.assetId, 'Pieza'), mode,
    objective: choice(values.objective ?? 'reach', Object.keys(SOCIAL_OBJECTIVE_CONFIG), 'Objetivo'),
    platforms: set(values.platforms ?? [], PLATFORMS, 'Redes'),
    caption: normalizedText(values.caption, 'Texto', 2200), headline: normalizedText(values.headline, 'Título', 40),
    destinationUrl: url(values.destinationUrl), whatsappNumber: text(values.whatsappNumber, 'WhatsApp', 16),
    whatsappGreeting: normalizedText(values.whatsappGreeting, 'Bienvenida de WhatsApp', 1024),
    audience: audience(values.audience ?? {}), placements: set(values.placements ?? [], PLACEMENTS, 'Ubicaciones'),
    budgetMinor: money(values.budgetMinor ?? 0, 'Presupuesto'), currency: context.currency,
    publishAt: instant(values.publishAt, 'Publicación', { nullable: true }), startAt: instant(values.startAt, 'Inicio', { nullable: true }), endAt: instant(values.endAt, 'Fin', { nullable: true }),
    observationDays: choice(values.observationDays ?? 7, [7, 14, 28], 'Horizonte de observación'),
    targetCostMinor: values.targetCostMinor == null ? null : money(values.targetCostMinor, 'Costo objetivo'),
    aiDisclosure: values.aiDisclosure ?? null,
    integrationMethod: context.integrationMethod, identities: context.identities,
    timeZone: mode === 'paid' ? context.timeZone : BUSINESS_TIME_ZONE, connectionContext: context.connectionContext
  };
  if (mode === 'paid' && values.durationDays != null) {
    output.durationDays = choice(values.durationDays, SOCIAL_DURATION_DAYS, 'Duración de pauta');
    output.endAt = socialDurationEnd(output.startAt, output.durationDays);
  }
  if (Object.hasOwn(values, 'marketCountries')) output.marketCountries = normalizeSocialMarketCountries(values.marketCountries);
  if (Object.hasOwn(values, 'offerRef')) output.offerRef = normalizeSocialOfferRef(values.offerRef);
  if (values.experiment != null && output.mode === 'paid') {
    const sameScope = !previous || previous.connectionContext === context.connectionContext;
    const experiment = normalizeExperiment(values.experiment, output);
    // Local photos and text are reusable across methods. Account-scoped IDs
    // are not; they must be selected again in the new account.
    const hasScopedOptions = experiment.ads.some(ad => ad.audience && ['regions','cities','interests'].some(key=>ad.audience[key].length));
    if (sameScope || Object.hasOwn(input, 'experiment') || !hasScopedOptions) output.experiment = experiment;
  }
  if (output.aiDisclosure !== null && typeof output.aiDisclosure !== 'boolean') fail('Declara explícitamente si la pieza contiene IA.');
  if (output.whatsappNumber && !/^\+[1-9]\d{6,14}$/.test(output.whatsappNumber)) fail('WhatsApp: usa un número internacional con prefijo +.');
  // The prior context, never a request-supplied context, controls scope migration.
  if (previous && (previous.connectionId !== connectionId || previous.connectionContext !== context.connectionContext)) {
    for (const group of ['regions', 'cities', 'interests']) output.audience[group] = [];
  }
  if (previous && previous.currency !== output.currency) { output.budgetMinor = 0; output.targetCostMinor = null; }
  return output;
}

function validateReferences(spec) {
  const { countries, regions, cities, interests } = spec.audience;
  for (const ref of [...regions, ...cities, ...interests]) {
    if (ref.source !== spec.integrationMethod) fail('La referencia pertenece a otra vía de integración.');
    if (ref.source === 'browser' && ref.key !== hash({ label: ref.label, context: referenceIdentity(ref.context), businessId: spec.identities.businessId })) fail('La referencia no pertenece al negocio observado.');
  }
  if (!countries.length && !regions.length && !cities.length) fail('Selecciona al menos un ámbito geográfico.');
  for (const city of cities) cityRadius(city.context.radius, city.context.distanceUnit);
  for (const ref of [...regions, ...cities]) if (countries.includes(ref.context.countryCode)) fail('No superpongas un país con sus regiones o ciudades.');
  if (spec.integrationMethod === 'api') {
    for (const city of cities) if (regions.some(region => region.providerId === city.context.regionId && region.context.countryCode === city.context.countryCode)) fail('No superpongas una región con sus ciudades.');
    if (regions.length && cities.some(city => !city.context.regionId)) fail('Falta la región verificable de la ciudad para descartar superposición.');
  } else {
    for (const city of cities) if (regions.some(region => region.context.countryCode === city.context.countryCode && region.context.region.toLocaleLowerCase('es') === city.context.region.toLocaleLowerCase('es'))) fail('No superpongas una región con sus ciudades.');
  }
}
function apiTargeting(spec) {
  const { countries, regions, cities, interests, ageMin, ageMax, genders } = spec.audience;
  const geo = { location_types: ['home', 'recent'] };
  if (countries.length) geo.countries = countries;
  if (regions.length) geo.regions = regions.map(ref => ({ key: ref.providerId }));
  if (cities.length) geo.cities = cities.map(ref => ({ key: ref.providerId, radius: ref.context.radius, distance_unit: ref.context.distanceUnit }));
  const targeting = { geo_locations: geo, age_min: ageMin, age_max: ageMax, publisher_platforms: spec.platforms, targeting_automation: { advantage_audience: 0 } };
  if (regions.length || cities.length) targeting.targeting_automation.individual_setting = { geo: 0 };
  if (genders.length) targeting.genders = genders;
  if (interests.length) targeting.flexible_spec = [{ interests: interests.map(ref => ({ id: ref.providerId, name: ref.label })) }];
  for (const network of spec.platforms) targeting[`${network}_positions`] = spec.placements.filter(placement => placement.startsWith(`${network}_`)).map(placement => API_PLACEMENTS[placement]).sort();
  return targeting;
}

function campaignSpecification(campaign, connection, asset, assets, now, simulation = false) {
  const localExperiment = !now && !connection && !campaign.connectionId && campaign.experiment;
  if (!localExperiment && (!connection || campaign.connectionId !== connection.id || !simulation && connection.state !== 'connected')) fail('La conexión debe estar vigente.', 409);
  if (campaign.connectionContext !== identityContext(connection).connectionContext) fail('Cambió la identidad, moneda o zona de la conexión: guarda y revisa nuevamente el borrador.', 409);
  const input = Object.fromEntries(FIELDS.filter(key => campaign[key] !== undefined).map(key => [key, campaign[key]]));
  // Only historical reconstruction preserves the old implicit targeting default.
  if (!Object.hasOwn(input, 'marketCountries') && input.audience?.countries === undefined) input.audience = { ...input.audience, countries: ['CO'] };
  const { connectionContext: _context, offerRef: _offerRef, experiment, ...configuration } = normalizeSocialCampaignInput(input, { connection });
  const boundAsset = asset?.id === configuration.assetId && asset.state === 'ready' ? asset : null;
  return { ...configuration, ...(configuration.mode === 'paid' && campaign.audienceMode !== undefined
    ? { audienceMode: choice(campaign.audienceMode, ['automatic', 'manual', 'broad'], 'Origen de audiencia') } : {}),
    ...(campaign.offerHash ? { offerHash: campaign.offerHash } : {}), assetHash: boundAsset?.sha256 ?? null, assetType: boundAsset?.kind ?? null,
    ...(experiment ? { experiment: projectExperiment(experiment, configuration, assets ?? new Map([[boundAsset?.id, boundAsset]]), now) } : {}) };
}
export function buildSocialDraftSpec(campaign, { connection, asset, assets } = {}) {
  const spec = campaignSpecification(campaign, connection, asset, assets);
  return { spec, specHash: hash(spec) };
}

export function buildSocialSpec(campaign, { connection, asset, assets, now, simulation = false } = {}) {
  const clock = instant(now ?? new Date().toISOString(), 'Ahora');
  if (!simulation && (connection?.readOnly || connection?.authenticationMethod === 'token')) fail('La conexión de token manual es de solo lectura: no permite publicar, preparar ni activar anuncios.', 409);
  const spec = campaignSpecification(campaign, connection, asset, assets, clock, simulation);
  if (Object.hasOwn(spec, 'marketCountries')) assertSocialMarketCoverage(spec.marketCountries, spec.mode === 'paid' ? spec.audience : null);
  if (!simulation && (campaign.restore_hold || connection.restore_hold)) fail('La campaña requiere reconciliación tras restaurar.', 409);
  if (!simulation && connection.disconnectPending) fail('La conexión está completando su desconexión; no admite nuevas aprobaciones.', 409);
  if (!spec.name || !spec.assetId || !spec.platforms.length) fail('Completa nombre, pieza y redes antes de aprobar.');
  if (!simulation && spec.aiDisclosure === null) fail('Declara explícitamente si la pieza contiene IA antes de aprobar.');
  if (!asset || asset.id !== spec.assetId || asset.state !== 'ready' || !/^[a-f0-9]{64}$/.test(asset.sha256 ?? '') || asset.derivativeSha256 && asset.derivativeSha256 !== asset.sha256) fail('La pieza normalizada debe estar lista y conservar su hash.', 409);
  const alignment = asset.generation?.alignment;
  if (alignment && (alignment.mode !== spec.mode || alignment.objective !== spec.objective || alignment.offerHash !== (spec.offerHash ?? null))) fail('Esta imagen corresponde a otra modalidad, oferta u objetivo. Cambia el archivo o prepara una imagen para este borrador.', 409);
  if (!simulation && asset.aiDisclosure === true && spec.aiDisclosure !== true) fail('Esta pieza fue generada con IA. Declara su uso y revisa el resultado antes de aprobar.', 409);
  if (!['image', 'video'].includes(asset.kind)) fail('Tipo de pieza no compatible.');
  const identities = spec.identities;
  for (const key of ['userId', 'businessId', 'pageId', ...(spec.platforms.includes('instagram') ? ['instagramId'] : []), ...(spec.mode === 'paid' ? ['adAccountId'] : [])]) if (!identities[key]) fail('Falta una identidad verificada de la conexión.');
  if (!simulation && unsupportedSocialDisclosure({ method: spec.integrationMethod, disclosure: spec.aiDisclosure, mode: spec.mode, platforms: spec.platforms, assetKind: asset.kind })) {
    fail('Meta v26 no ofrece un campo verificado de divulgación de IA para fotos de Facebook o creativos de pauta en esta vía. Elige explícitamente una vía que pueda verificar la etiqueta; no se publicará sin ella.', 409);
  }
  const warnings = [];
  const warn = (key, message) => warnings.push({ key, message });
  if (spec.mode === 'paid') {
    if (!simulation && connection.capabilities?.adsPublish !== true) fail('La conexión no tiene permiso para preparar pauta.');
    if (spec.objective === 'traffic' && !spec.destinationUrl) fail('El objetivo de tráfico requiere URL de destino.');
    if (spec.objective === 'whatsapp') {
      const page = connection.resources?.pages?.find(page => page.id === identities.pageId);
      if (!simulation && (connection.capabilities?.whatsappAds !== true || !page?.whatsappNumber || page.whatsappNumber !== spec.whatsappNumber)) fail('WhatsApp debe coincidir con el número vinculado y autorizado de la página.');
      if (!spec.whatsappGreeting) fail('Escribe la bienvenida explícita para la pauta de WhatsApp.');
    }
    if (!spec.currency || !spec.timeZone) fail('Faltan moneda o zona horaria verificadas de la cuenta publicitaria.');
    try { new Intl.DateTimeFormat('en', { timeZone: spec.timeZone }); } catch { fail('Zona horaria de cuenta no válida.'); }
    if (spec.budgetMinor <= 0) fail('La pauta requiere un presupuesto total positivo.');
    metaBudgetUnits(spec.budgetMinor, spec.currency);
    if (spec.targetCostMinor !== null) metaBudgetUnits(spec.targetCostMinor, spec.currency);
    if (!spec.startAt || !spec.endAt || spec.publishAt) fail('La pauta requiere inicio y fin, sin agenda orgánica.');
    if (spec.startAt <= clock || spec.endAt <= spec.startAt || Date.parse(spec.endAt) - Date.parse(spec.startAt) > 90 * 86400000) fail('La pauta requiere inicio futuro, fin posterior y duración máxima de 90 días.');
    validateReferences(spec);
    if (spec.integrationMethod === 'api') {
      spec.targeting = apiTargeting(spec);
      warn('geoPresence', 'Las ubicaciones incluyen residentes y visitantes recientes; la ampliación por interés geográfico se solicita desactivada y debe verificarse antes de activar.');
    }
    warn('lifetimeBudget', 'El presupuesto es para toda la campaña; no se duplica por anuncio ni red. Impuestos y cargos pueden ser adicionales.');
    if (spec.objective === 'traffic') warn('linkClicksNotVisits', 'Tráfico mide clics de enlace, no visitas confirmadas ni ventas.');
  } else {
    for (const platform of spec.platforms) if (connection.capabilities?.[platform === 'facebook' ? 'facebookPublish' : 'instagramPublish'] !== true) fail(`La conexión no permite publicación orgánica en ${platform}.`);
    if (spec.budgetMinor !== 0 || spec.targetCostMinor !== null || spec.startAt || spec.endAt) fail('Orgánico no admite inversión, costo objetivo ni fechas de pauta.');
    if (spec.publishAt && spec.publishAt <= clock) fail('La publicación programada debe tener una fecha futura.');
    warn('organicDistribution', 'Orgánico no compra segmentación: la distribución depende de la página, sus públicos y la red.');
    if (spec.platforms.includes('instagram') && ['traffic', 'whatsapp'].includes(spec.objective)) warn('organicInstagramKpiUnavailable', 'Los enlaces del texto de Instagram no son CTA clicables; consultas, tráfico y costo por resultado no están disponibles para esta publicación.');
  }
  if (!spec.placements.length) fail('Selecciona ubicaciones explícitas.');
  for (const placement of spec.placements) {
    const platform = placement.startsWith('facebook_') ? 'facebook' : 'instagram';
    if (!spec.platforms.includes(platform)) fail('La ubicación no pertenece a las redes seleccionadas.');
    if (!socialPlacementMatches(placement, asset.kind, spec.mode)) fail('La pieza no es compatible con la ubicación: imágenes en feed y videos orgánicos en Reels.');
  }
  for (const platform of spec.platforms) if (!spec.placements.some(placement => placement.startsWith(`${platform}_`))) fail('Cada red seleccionada requiere al menos una ubicación compatible.');
  if (spec.experiment) {
    const media = assets ?? new Map([[asset.id, asset]]);
    for (const ad of spec.experiment.ads) {
      const { assetId, assetHash: _hash, assetType: _type, ...effective } = ad.effective;
      const built = buildSocialSpec({ ...campaign, ...effective, assetId, experiment: undefined }, { connection, asset: media.get(assetId), now: clock, simulation });
      if (built.spec.targeting) ad.effective.targeting = built.spec.targeting;
      if (ad.generatedAssetId) {
        const generated = media.get(ad.generatedAssetId);
        const alignment = generated?.generation?.alignment;
        if (generated?.state !== 'ready' || generated.kind !== 'image' || generated.aiDisclosure !== true ||
            !/^[a-f0-9]{64}$/.test(ad.generatedAssetHash ?? '') || alignment?.mode !== spec.mode ||
            alignment.objective !== spec.objective || alignment.offerHash !== (spec.offerHash ?? null)) fail('La imagen creada no corresponde a este borrador o no está lista.', 409);
      }
    }
    const groups = new Map();
    for (const ad of spec.experiment.ads) {
      if (!groups.has(ad.groupKey)) groups.set(ad.groupKey, []);
      groups.get(ad.groupKey).push(ad.optionId);
    }
    const units = metaBudgetUnits(spec.budgetMinor, spec.currency), share = Math.floor(units / groups.size), remainder = units % groups.size;
    if (!share) fail('El presupuesto no alcanza para repartirlo entre todos los grupos. Reduce públicos o ubicaciones distintos, o cambia el total explícitamente.');
    spec.experiment.groups = [...groups].sort(([a],[b]) => a.localeCompare(b)).map(([groupKey,optionIds],index) => ({
      groupKey, optionIds, budgetUnits:share + Number(index < remainder)
    }));
  }
  return { spec, specHash: hash(spec), warnings };
}

export async function verifySocialApiTargeting(spec, { connector, signal } = {}) {
  if (spec.integrationMethod !== 'api' || spec.mode !== 'paid') return;
  validateReferences(spec);
  if (canonicalJSON(spec.targeting) !== canonicalJSON(apiTargeting(spec))) fail('La segmentación interna no coincide con la configuración aprobada.');
  const groups = ['regions', 'cities', 'interests'];
  if (groups.some(group => spec.audience[group].length) && typeof connector?.searchTargeting !== 'function') fail('El conector no permite comprobar la segmentación oficial.');
  for (const group of groups) for (const ref of spec.audience[group]) {
    const candidates = await connector.searchTargeting({ kind: group === 'interests' ? 'interest' : 'location', q: ref.label, signal });
    const matches = Array.isArray(candidates) ? candidates.filter(candidate => candidate.key === ref.key) : [];
    // Radius is explicit local delivery configuration, not part of the search identity.
    const expected = { ...ref, context: referenceIdentity(ref.context) };
    if (matches.length !== 1 || canonicalJSON(reference(matches[0], group)) !== canonicalJSON(expected)) fail('La referencia de segmentación ya no coincide exactamente con la búsqueda oficial.');
  }
}
