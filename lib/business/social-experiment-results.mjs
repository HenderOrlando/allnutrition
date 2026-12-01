import { entity, hash } from './commands.mjs';

const REQUIRED_MS = 72 * 3600 * 1000;
const exact = metric => metric?.status === 'reported' && metric.precision === 'exact' && Number.isSafeInteger(metric.value) && metric.value >= 0 ? metric.value : null;
const instant = value => typeof value === 'string' ? Date.parse(value) : NaN;

// Entries are affirmative remote proofs of simultaneous activity; scheduled times,
// polling gaps and local clicks on Activate cannot create a proof.
export function verifiedSocialActivity(intervals, spec, asOf) {
  const cut = instant(asOf), start = instant(spec.startAt), end = Math.min(instant(spec.endAt), cut);
  if (!Array.isArray(intervals) || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  const ranges = [];
  const expectedSource = spec.integrationMethod === 'api' ? 'meta_api' : spec.integrationMethod === 'browser' ? 'meta_browser' : null;
  for (const interval of intervals) {
    if (!interval || !['meta_api','meta_browser'].includes(interval.source) || interval.campaignActive !== true || interval.groupActive !== true || interval.adActive !== true) continue;
    if (expectedSource && interval.source !== expectedSource) continue;
    const from = instant(interval.from), to = instant(interval.to), verifiedAt = instant(interval.verifiedAt);
    if (!Number.isFinite(from) || !Number.isFinite(to) || !(verifiedAt >= to && verifiedAt <= cut)) continue;
    const bounds = [Math.max(from,start),Math.min(to,end)];
    if (bounds[1] > bounds[0]) ranges.push(bounds);
  }
  ranges.sort((a,b)=>a[0]-b[0]);
  let total = 0, last = start;
  for (const [from,to] of ranges) if (to > last) { total += to - Math.max(from,last); last = to; }
  return total;
}

export function paidSocialAdviceAllowed(spec, deliveries, children, asOf) {
  if (spec?.mode !== 'paid') return true;
  if (spec.experiment) return socialExperimentEligibility(spec, children, asOf).allowed;
  const paid = deliveries.filter(delivery => delivery.channel === 'meta_ads');
  return paid.length > 0 && paid.every(delivery => verifiedSocialActivity(delivery.activityIntervals, spec, asOf) >= REQUIRED_MS);
}

export function socialExperimentEligibility(spec, children, asOf) {
  if (!spec.experiment?.ads?.length) return { allowed:false, remainingMs:null, activeMs:new Map() };
  const activeMs = new Map();
  for (const ad of spec.experiment.ads) {
    const child = children.find(child=>child.optionId === ad.optionId && child.remoteAdId && child.remoteGroupId && child.groupKey === ad.groupKey);
    activeMs.set(ad.optionId, verifiedSocialActivity(child?.activityIntervals, spec, asOf));
  }
  const remainingMs = Math.max(0, REQUIRED_MS - Math.min(...activeMs.values()));
  return { allowed:remainingMs === 0, remainingMs, activeMs };
}

export async function readSocialExperimentChildren(tx, deliveryId) {
  if (!deliveryId) return [];
  return (await tx.db.all(`SELECT * FROM ${tx.t('social_delivery_ads')} WHERE delivery_id=? ORDER BY option_id`,[deliveryId])).map(entity);
}

export async function readSocialExperimentResults(tx, spec, delivery, asOf) {
  if (!spec?.experiment) return null;
  const children = await readSocialExperimentChildren(tx, delivery?.id);
  const readings = delivery ? (await tx.db.all(`SELECT * FROM ${tx.t('social_measurements')} WHERE delivery_id=? AND option_id IS NOT NULL AND fetched_at<=? ORDER BY fetched_at,id`,[delivery.id,asOf])).map(entity) : [];
  return evaluateSocialExperiment(spec, delivery, children, readings, asOf);
}

const compatible = (a,b) => ['periodStart','periodEnd','integrationMethod','adapterVersion','apiVersion','definitionVersion','scope','currency','timeZone','actionReportTime'].every(key => a[key] === b[key])
  && hash(a.attributionSetting ?? null) === hash(b.attributionSetting ?? null);
const ADDITIVE = ['impressions','linkClicks','interactions','conversations','spendMinor'];
function experimentTotals(spec, selected) {
  const rows = spec.experiment.ads.map(ad => selected.get(ad.optionId)), first = rows[0];
  if (!first || !rows.every(row => row?.coverage?.complete && compatible(row,first))) return null;
  const values = {};
  for (const key of ADDITIVE) {
    const signature = first.values[key]?.sourceMetric;
    let sum = 0;
    for (const row of rows) {
      const metric = row.values[key], value = exact(metric);
      if (value === null || !signature || metric.sourceMetric !== signature) { sum = null; break; }
      sum += value;
    }
    if (Number.isSafeInteger(sum)) values[key] = sum;
  }
  return Object.keys(values).length ? { values, from:first.periodStart, to:first.periodEnd, currency:first.currency, optionCount:rows.length } : null;
}
const resultLabels = Object.freeze({ confirmed:'Confirmada en esta prueba', refuted:'Refutada en esta prueba', inconclusive:'Sin conclusión', pending:'Observando' });

export function evaluateSocialExperiment(spec, delivery, children, readings, asOf) {
  if (!spec.experiment) return null;
  const eligibility = socialExperimentEligibility(spec, children, asOf);
  const closed = delivery?.state === 'completed' && delivery.lastConfirmedState === 'completed' && instant(delivery.finalizedAt) <= instant(asOf) && instant(asOf) >= instant(spec.endAt);
  const selected = new Map(), scope = new Map(children.map(child=>[child.optionId,child]));
  for (const reading of readings) {
    const child = scope.get(reading.optionId);
    if (!child || !child.remoteAdId || !child.remoteGroupId || !delivery?.remoteId || reading.deliveryId !== delivery.id || reading.scope !== 'paid' || reading.dimension !== 'aggregate' ||
        reading.query?.window !== 'cumulative' || !(reading.fetchedAt <= asOf) || reading.remoteAdId !== child.remoteAdId || reading.remoteGroupId !== child.remoteGroupId || reading.remoteCampaignId !== delivery.remoteId) continue;
    if (!selected.has(reading.optionId) || selected.get(reading.optionId).fetchedAt <= reading.fetchedAt) selected.set(reading.optionId, reading);
  }
  const ads = spec.experiment.ads.map(option => {
    const id = option.optionId, criterion = option.criterion, reading = selected.get(id), reference = selected.get(criterion.referenceOptionId);
    const observed = exact(reading?.values?.[criterion.metric]), referenceValue = exact(reference?.values?.[criterion.metric]);
    const reported = reading?.values?.[criterion.metric];
    const activeMs = eligibility.activeMs.get(id) || 0;
    const child = scope.get(id);
    const base = { optionId:id, title:option.title, criterion, activeMs, observed, referenceValue, deliveryState:child?.state ?? null,
      reported: Number.isFinite(reported?.value) ? { value:reported.value, displayValue:reported.displayValue, precision:reported.precision, status:reported.status } : null,
      period:reading ? { from:reading.periodStart,to:reading.periodEnd } : null, fetchedAt:reading?.fetchedAt ?? null,
      measurementIds:[reading?.id,reference?.id].filter(Boolean) };
    const outcome = (status,reason, extra={}) => ({...base,status,label:resultLabels[status],reason,...extra});
    if (!eligibility.allowed) return outcome(closed?'inconclusive':'pending','Faltan 72 horas efectivas verificadas por anuncio participante.');
    const usable = row => row?.coverage?.complete && instant(row.evidence?.configurationVerifiedAt) <= instant(asOf)
      && !row.evidence?.configurationDifferences?.length && (!closed || row.periodEnd >= spec.endAt);
    const unresolved = reason => outcome(closed?'inconclusive':'pending',reason);
    if (!usable(reading) || observed === null) return unresolved('Faltan lecturas comparables y con precisión suficiente.');
    if (!criterion.referenceOptionId) {
      if (criterion.target == null) return unresolved('No hay una meta absoluta aprobada.');
      const passed = criterion.operator === 'lte' ? observed <= criterion.target : observed >= criterion.target;
      return closed ? outcome(passed?'confirmed':'refuted', 'La cifra final se contrastó con la meta absoluta.') : outcome('pending','La cifra es provisional hasta el cierre.',{ trend:passed?'above':'below' });
    }
    if (!usable(reference) || referenceValue === null || !compatible(reading,reference) ||
        [criterion.metric,'impressions','spendMinor'].some(key => reading.values[key]?.sourceMetric !== reference.values[key]?.sourceMetric)) return unresolved('Las lecturas no cubren el mismo período y definición.');
    const impressions = exact(reading.values.impressions), baseImpressions = exact(reference.values.impressions), spend = exact(reading.values.spendMinor), baseSpend = exact(reference.values.spendMinor);
    if (impressions < 1000 || baseImpressions < 1000 || !spend || !baseSpend || BigInt(Math.min(spend,baseSpend))*5n < BigInt(Math.max(spend,baseSpend))*4n) return unresolved('Hace falta exposición comparable: 1.000 impresiones por anuncio y al menos 80 % del mayor gasto.');
    if (!referenceValue || criterion.unit === 'per_1000_impressions' && observed + referenceValue < 20) return unresolved('La referencia es cero o no hay suficientes acciones para decidir.');
    const rate = BigInt(observed) * BigInt(criterion.unit === 'per_equal_spend' ? baseSpend : baseImpressions);
    const basis = BigInt(referenceValue) * BigInt(criterion.unit === 'per_equal_spend' ? spend : impressions);
    const margin = BigInt(criterion.marginPercent), relative = 100n * (rate-basis);
    const status = relative >= margin*basis ? 'confirmed' : relative <= -margin*basis ? 'refuted' : 'inconclusive';
    return closed ? outcome(status,status === 'inconclusive' ? 'No se alcanzó la diferencia relevante acordada.' : 'La diferencia superó el margen práctico acordado.') : outcome('pending','Tendencia provisional; aún no cerró la prueba.',{ trend:status });
  });
  return { closed, eligible:eligibility.allowed, remainingMs:eligibility.remainingMs, ads, totals:experimentTotals(spec,selected),
    nextSyncAt:delivery?.nextSyncAt ?? null, metricIncident:delivery?.metricSync?.lastError?.message ?? null };
}
