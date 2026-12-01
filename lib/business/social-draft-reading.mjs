import { fail } from '../validation-core.mjs';
import { entity, hash, stamp } from './commands.mjs';
import { getSocialGenerationBrief } from './social-generation.mjs';
import { getSocialLearnings } from './social-learnings.mjs';
import { getMetaAccountAnalysis } from './social-account-analysis.mjs';
import { resolveSocialOffer } from './social-offers.mjs';
import { assertSocialMarketCoverage, normalizeSocialCampaignInput } from './social-spec.mjs';

const dated = (source, at, why) => ({ source, at, why });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const row = (tx, table, id) => tx.db.get(`SELECT * FROM ${tx.t(table)} WHERE id=?`, [id]).then(entity);
const sameMarkets = (markets, candidate) => hash([...markets].sort()) === hash([...(candidate ?? [])].sort());

function confirmedAudience(campaign) {
  if (!campaign.audienceMode || !campaign.audience) return false;
  try { assertSocialMarketCoverage(campaign.marketCountries, campaign.audience); return true; }
  catch (error) { if (error.status === 400 || error.status === 409) return false; throw error; }
}

async function comparableLearnings(store, campaign) {
  const { connectionId, offerHash, marketCountries } = campaign;
  if (!connectionId || !offerHash || !marketCountries?.length) return [];
  const channel = campaign.mode === 'paid' ? 'meta_ads' : campaign.platforms?.[0];
  if (!channel) return [];
  const { learnings } = await getSocialLearnings(store, { offerHash, mode: campaign.mode, objective: campaign.objective, channel });
  if (!learnings.length) return [];
  const ids = [...new Set(learnings.map(item => item.campaignId))];
  const approved = await store.db.all(`SELECT r.campaign_id,r.approved_at,r.data FROM ${store.t('social_revisions')} r JOIN ${store.t('social_campaigns')} c ON c.id=r.campaign_id WHERE c.connection_id=? AND r.campaign_id IN (${ids.map(() => '?').join(',')}) ORDER BY r.revision`, [connectionId, ...ids]);
  const comparable = new Map();
  for (const revision of approved) {
    const { spec } = JSON.parse(revision.data);
    if (spec.offerHash === offerHash && spec.mode === campaign.mode && spec.objective === campaign.objective && sameMarkets(marketCountries, spec.marketCountries)) comparable.set(revision.campaign_id, { spec, at: revision.approved_at });
  }
  return learnings.flatMap(item => comparable.has(item.campaignId) ? [{ ...item, ...comparable.get(item.campaignId) }] : []);
}

function proposedAudience(campaign, connection, learnings, asOf) {
  if (campaign.mode !== 'paid') return null;
  if (confirmedAudience(campaign)) return { value: campaign.audience, ...dated('Borrador guardado', campaign.updatedAt, 'Se conserva el público que elegiste.') };
  if (!campaign.marketCountries?.length) return { value: null, ...dated('Borrador guardado', campaign.updatedAt, '¿A quién quieres llegar? Confirma primero los países del mercado.') };
  if (connection?.state === 'connected' && !connection.readOnly && !connection.revalidationRequired && connection.capabilities?.adsPublish === true) {
    for (const entry of learnings) {
      const { spec, conclusion, at, optionId } = entry;
      const prior = spec.experiment ? spec.experiment.ads.find(ad => ad.optionId === optionId)?.effective.audience : spec.audience;
      // A report demographic is not targeting. Only a saved, compatible configuration
      // without account-scoped search references can be reused without a fresh lookup.
      if (!['improved','confirmed'].includes(conclusion) || !prior || prior.regions?.length || prior.cities?.length || prior.interests?.length ||
          spec.integrationMethod !== connection.integrationMethod || spec.identities?.adAccountId !== connection.identities?.adAccountId || !sameMarkets(campaign.marketCountries, prior?.countries)) continue;
      return { value: prior, ...dated('Segmentación de la revisión aprobada', at, 'Se usó este público en una prueba comparable. Eso no demuestra que el público causara el resultado.') };
    }
  }
  const value = normalizeSocialCampaignInput({ audience: { countries: campaign.marketCountries } }).audience;
  return { value, ...dated('Mercados confirmados', asOf, 'No hay un público previo comparable y verificable. Empieza con adultos en tus países, sin intereses supuestos, o ajusta la selección.') };
}

export async function readSocialDraft(store, id, actorId, { asOf = stamp() } = {}) {
  if (!UUID.test(id)) fail('Identificador de borrador no válido.');
  const { campaign, connection, offer, offerIssue, totals } = await store.readSnapshot(async tx => {
    const campaign = await row(tx, 'social_campaigns', id);
    if (!campaign) fail('Borrador no encontrado.', 404);
    if (campaign.state !== 'draft' || campaign.applicationMode === 'same') fail('Esta lectura se prepara para un borrador editable.', 409);
    let offer, offerIssue;
    try { offer = await resolveSocialOffer(tx, campaign.offerRef, { requireCondition: true }); }
    catch (error) { if (error.status !== 409) throw error; offerIssue = error.message; }
    const [connection, orders, expenses] = await Promise.all([
      campaign.connectionId ? row(tx, 'social_connections', campaign.connectionId) : null,
      tx.db.get(`SELECT COUNT(*) AS total,MAX(updated_at) AS at FROM ${tx.t('social_order_links')} WHERE campaign_id=?`, [id]),
      tx.db.get(`SELECT COUNT(*) AS total,MAX(updated_at) AS at FROM ${tx.t('social_expense_links')} WHERE campaign_id=?`, [id])
    ]);
    return { campaign, connection, offer, offerIssue, totals: { orders: Number(orders.total), expenses: Number(expenses.total), at: [orders.at, expenses.at].filter(Boolean).sort().at(-1) ?? null } };
  });
  const [brief, learnings, account] = await Promise.all([
    offerIssue ? null : getSocialGenerationBrief(store, { campaignId: id }),
    offerIssue ? [] : comparableLearnings(store, campaign),
    connection ? getMetaAccountAnalysis(store, connection.id, { content: 'campaigns', pageSize: 1 }, actorId) : null
  ]);
  const current = await row(store,'social_campaigns',id);
  if (current?.version !== campaign.version || brief && brief.campaignVersion !== campaign.version) fail('El borrador cambió. Recarga sus datos guardados.', 409);
  const previous = learnings[0];
  const experimentAd = previous?.spec.experiment?.ads.find(ad => ad.optionId === previous.optionId);
  const differences = experimentAd?.differences ?? [];
  const variable = differences.length > 1 ? 'combination' : differences[0] || (previous?.idea?.field === 'caption' ? 'copy' : 'image');
  return {
    version: campaign.version,
    goal: { value: campaign.objective, ...dated('Borrador guardado', campaign.updatedAt, 'Este es el objetivo guardado; no se cambia al consultar.') },
    offer: offer?.offerSnapshot ? { value: offer.offerSnapshot, ...dated('Ficha vigente del negocio', asOf, 'Coincide con la oferta que revisaste en el borrador.') } : null,
    offerIssue: offerIssue ?? null,
    publicConditions: brief ? { value: brief.brief.general, ...dated('Vitrina pública del negocio', asOf, 'Consulta horarios, mensajes y cobertura de envíos antes de prometer condiciones.') } : null,
    audience: proposedAudience(campaign, connection, learnings, asOf),
    comparison: { value: variable, ...dated(previous ? 'Aprendizaje de una prueba comparable' : 'Idea por probar', previous?.period.to || asOf,
      previous?.idea?.text || 'Compara maneras de mostrar el producto y conserva el mismo texto, público y fechas.') },
    account: account?.snapshot ? { at: account.snapshot.updatedAt, stale: account.snapshot.stale, source: 'Lectura guardada de Meta', why: 'Solo consulta; no acredita permiso, público ni alcance.' } : null,
    linked: totals.at ? { value: { orders: totals.orders, expenses: totals.expenses }, ...dated('Vínculos declarados por el negocio', totals.at, 'Son totales vinculados, no ventas atribuidas por Meta.') } : null
  };
}
