'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './AdvertisingWorkspace.module.css';

const ROOT = '/api/admin/social';
const COUNTS = [1,3,5,9,13,15,17,21];
const VARIABLES = { image:'Imagen', copy:'Texto', audience:'Público', placement:'Dónde se muestra', combination:'Una combinación' };
const METRICS = { linkClicks:'clics en el enlace', reach:'personas alcanzadas', interactions:'interacciones', conversations:'conversaciones' };
const stateText = { queued:'En cola', sending:'Preparando la imagen', blocked:'No se envió', uncertain:'Envío incierto; puede haber un cargo', duplicate:'Imagen repetida; no cuenta como opción', succeeded:'Procesando el archivo' };
const ready = option => option.state === 'succeeded' && option.image?.state === 'ready';
const pending = option => ['queued','sending'].includes(option.state) || option.state === 'succeeded' && ['processing','uploading'].includes(option.image?.state);
const consent = { version:2, cost:true, externalProcessing:true, noCustomerData:true, humanReview:true };

export function ApprovedAdQuestions({ experiment, preview = false }) {
  if (!experiment?.ads?.length) return null;
  return <section className={styles.stack} aria-label="Preguntas por anuncio">
    <h3>Preguntas por anuncio</h3>
    {experiment.ads.map(ad => {
      const { criterion, effective } = ad;
      const reference = experiment.ads.find(option => option.optionId === criterion.referenceOptionId);
      const names = { copy:'texto', image:'imagen', audience:'público', placement:'ubicación' };
      return <article key={ad.optionId} className={styles.card}>
        <h4>{ad.title}{ad.optionId === experiment.referenceOptionId && ' · Referencia'}</h4>
        {preview && <><p>Así saldrá el anuncio</p>{effective.assetType === 'image' && effective.assetId && <img className={styles.cardThumb} width={72} height={72} alt="" loading="lazy" src={`${ROOT}/assets/${effective.assetId}/content`}/>}<p>{effective.caption}</p></>}
        {reference ? <p>¿{ad.title} conseguirá al menos {criterion.marginPercent} % más {METRICS[criterion.metric]} {criterion.unit === 'per_equal_spend' ? 'por igual inversión' : 'por cada 1.000 impresiones'} que {reference.title}?</p>
          : <p>{criterion.target == null ? 'Falta una meta medible para este anuncio.' : `¿Conseguirá ${criterion.operator === 'lte' ? 'como máximo' : 'al menos'} ${criterion.target} ${METRICS[criterion.metric]} en el plazo acordado?`}</p>}
        {reference && <><p>Qué cambia: {ad.differences.map(key => names[key]).join(', ') || 'Nada; revisa la selección'}. Qué queda igual: {Object.keys(names).filter(key => !ad.differences.includes(key)).map(key => names[key]).concat('fechas').join(', ')}.</p>
          {ad.differences.length > 1 && <p>{ad.differences.includes('image') && 'También cambia la imagen. '}El resultado corresponde al conjunto, no a una causa aislada.</p>}</>}
        <p>Por qué probarlo: {ad.reason}</p>{ad.sources?.map(source => <small key={source.label}>{source.label} · {new Date(source.at).toLocaleDateString('es-CO')}</small>)}
      </article>;
    })}
  </section>;
}

export default function AdvertisingOptions({ api, campaignId, version, mode, initialVariable = 'image', cover, disabled, onSelected, onUseAsset, ensureThread, phase, saved }) {
  const [count, setCount] = useState(3), [variable, setVariable] = useState(initialVariable), [preview, setPreview] = useState(null);
  const [batch, setBatch] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState(''), [accept, setAccept] = useState(false);
  const [selected, setSelected] = useState(() => saved?.ads?.map(ad => ad.optionId) || []), [reference, setReference] = useState(saved?.referenceOptionId || null), [margin, setMargin] = useState(String(saved?.ads?.[0]?.criterion.marginPercent ?? 10)), [target, setTarget] = useState(String(saved?.ads?.[0]?.criterion.target ?? ''));
  const [generated, setGenerated] = useState(null), [expanded, setExpanded] = useState(false);
  const locked = useRef(false), requestId = useRef(null), endpoint = `${ROOT}/campaigns/${campaignId}/options`;
  const selectedSet = new Set(selected);
  const currentPreview = preview?.version === version && preview.count === count && preview.variable === variable ? preview : null;
  const loadId = batch?.requestId;
  const polling = Boolean(batch?.options.some(pending));
  useEffect(() => {
    if (!campaignId) return;
    const controller = new AbortController();
    api(`${endpoint}?latest=1`, { signal:controller.signal }).then(data => {
      if (!controller.signal.aborted && data) setBatch(data);
    }, (cause) => { if (!controller.signal.aborted) setError(cause.message); });
    return () => controller.abort();
  }, [api, campaignId, endpoint]);
  useEffect(() => {
    if (!loadId || !polling) return;
    const controller = new AbortController();
    let timer;
    async function refresh() {
      try {
        const value = await api(`${endpoint}?${new URLSearchParams({ requestId:loadId })}`, { signal:controller.signal });
        if (controller.signal.aborted) return;
        setBatch(value);
        if (!value.options.some(pending)) return;
      } catch (cause) { if (controller.signal.aborted) return; setError(cause.message); }
      timer = setTimeout(refresh, 4000);
    }
    timer = setTimeout(refresh, 4000);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [api, endpoint, loadId, polling]);
  async function task(action) {
    if (locked.current) return;
    locked.current = true; setBusy(true); setError('');
    try { await action(); } catch (cause) { setError(cause.message); } finally { setBusy(false); locked.current = false; }
  }
  const review = () => task(async () => {
    const value = await api(`${endpoint}?${new URLSearchParams({ variable, count:String(count) })}`);
    setPreview(value); setAccept(false); requestId.current = null;
  });
  const start = () => task(async () => {
    if (!currentPreview || !accept) return;
    const thread = ensureThread ? await ensureThread() : await api(`${ROOT}/creative-threads`, { method:'POST', body:JSON.stringify({ campaignId,requestId:crypto.randomUUID() }) });
    requestId.current ??= crypto.randomUUID();
    const value = await api(endpoint, { method:'POST', body:JSON.stringify({ requestId:requestId.current, threadId:thread.id, threadVersion:thread.version,
      version, variable, count, contextHash:currentPreview.contextHash, consent, draftOnly:true }) });
    setBatch(value); setPreview(null); setAccept(false); setSelected([]); setReference(null); setGenerated(null); setExpanded(false);
  });
  const shortlist = batch?.options.filter(ready).slice(0,3).map(option => option.optionId) || [];
  const visible = expanded ? batch?.options : batch?.options.filter((option,index) => shortlist.includes(option.optionId) || selectedSet.has(option.optionId) || shortlist.length === 0 && index < 3);
  const useGeneratedImages = generated ?? ['image','combination'].includes(batch?.variable);
  const choose = (id, checked) => {
    const next = checked ? [...selected,id] : selected.filter(value => value !== id);
    setSelected(next);
    if (!next.includes(reference)) setReference(next[0] ?? null);
  };
  const save = () => task(async () => {
    const options = batch.options.filter(option => selectedSet.has(option.optionId) && ready(option)).map(option => ({ optionId:option.optionId, imageVersion:option.image.version }));
    const optionSelection = { batchId:batch.id, options, referenceOptionId:options.length > 1 ? reference : null, useGeneratedImages,
      ...(options.length > 1 ? { marginPercent:Number(margin) } : { target:Number(target) }) };
    await onSelected(optionSelection);
  });
  if (!campaignId) return <p>Guarda el borrador para preparar opciones sin publicar.</p>;
  return <section className={`${styles.panel} ${styles.stack}`} aria-label="Opciones creativas" aria-busy={busy}>
    <h3>¿Qué quieres comparar?</h3>
    {phase !== 'select' && <>
    <div className={styles.fieldGrid}>
      <label className="field">Cambio a probar<select value={variable} disabled={busy || disabled} onChange={event => { setVariable(event.target.value); setAccept(false); }}>{Object.entries(VARIABLES).map(([key,title]) => <option key={key} value={key}>{title}</option>)}</select></label>
      <label className="field">¿Cuántas opciones quieres ver?<select value={count} disabled={busy || disabled} onChange={event => { setCount(Number(event.target.value)); setAccept(false); }}>{COUNTS.map(value => <option key={value}>{value}</option>)}</select></label>
    </div>
    <button type="button" className="button subtle" disabled={busy || disabled} onClick={review}>Revisar opciones y costo</button>
    </>}
    {error && <p role="alert">{error}</p>}
    {phase !== 'select' && currentPreview && <section className={styles.card} aria-label="Revisar solicitud de imágenes">
      <h4>Antes de pedir las imágenes</h4>
      <p>Se crearán {count} imágenes nuevas en {currentPreview.provider}. El posible cargo variable por generación no forma parte del presupuesto de anuncios.</p>
      {currentPreview.suggestCommonImage && <p>La prueba puede conservar una misma imagen efectiva; las imágenes nuevas se revisan por separado.</p>}
      {currentPreview.disclosureIssue && <p>{currentPreview.disclosureIssue}</p>}
      <details><summary>Datos y fotos que se enviarán</summary><p>{currentPreview.sharedData.brand.name} · {currentPreview.sharedData.offer?.primary?.title}</p>
        {currentPreview.sharedPhotos.map((photo,index) => <img key={index} width={72} height={72} className={styles.cardThumb} src={photo.previewUrl} alt={photo.labels.join(', ')}/>)}
        <p>{currentPreview.sharedData.campaign?.direction}</p>
        {currentPreview.sharedData.campaign?.headline && <p>{currentPreview.sharedData.campaign.headline}</p>}
        {currentPreview.sharedData.campaign?.caption && <p>{currentPreview.sharedData.campaign.caption}</p>}
        {currentPreview.sharedData.offer?.gift && <p>Obsequio: {currentPreview.sharedData.offer.gift.title} · {currentPreview.sharedData.offer.gift.condition}</p>}
        <details><summary>Detalle de los datos y condiciones</summary><pre style={{ whiteSpace:'pre-wrap', overflowWrap:'anywhere' }}>{JSON.stringify(currentPreview.sharedData,null,2)}</pre></details>
      </details>
      {currentPreview.canGenerate ? <><label className={styles.checkRow}><input type="checkbox" checked={accept} disabled={busy || disabled || !currentPreview.availableProvider} onChange={event => setAccept(event.target.checked)}/>Revisé los datos y fotos. Autorizo el posible cargo y generar solo para el borrador.</label>
        <button type="button" className="button primary" disabled={!accept || busy || disabled} onClick={start}>Pedir {count} {count === 1 ? 'imagen' : 'imágenes'}</button></>
        : <p role="status">Hay {currentPreview.available} opciones distintas para este cambio. Elige menos o elige otro cambio antes de autorizar.</p>}
      {currentPreview.providerIssue && <p>{currentPreview.providerIssue}</p>}
    </section>}
    {batch && <>
      <h4>Opciones del lote</h4><p role="status">{batch.generated} de {batch.count} imágenes distintas listas para revisar. La cantidad a publicar se elige aparte.</p>
      <div className={styles.summaryGrid}>{visible?.map(option => <article key={option.optionId} className={styles.card}>
        <h5>{option.title}</h5><p>{option.caption}</p><p>{option.reason} · {option.source}</p>
        {option.image?.previewUrl && <><p>Imagen creada para esta opción</p><img className={styles.previewImage} src={option.image.previewUrl} alt={`Imagen para ${option.title}`} loading="lazy"/></>}
        {!ready(option) && <p>{stateText[option.state] || option.notice}</p>}
        {phase !== 'generate' && mode === 'paid' && <label className={styles.checkRow}><input type="checkbox" disabled={disabled || busy || !ready(option)} checked={selectedSet.has(option.optionId)} onChange={event=>choose(option.optionId,event.target.checked)}/>Elegir {option.title}</label>}
        {mode === 'organic' && onUseAsset && <button type="button" className="button subtle" disabled={busy || disabled || !ready(option)} onClick={() => onUseAsset(option.image)}>Usar esta pieza</button>}
      </article>)}</div>
      {batch.count > 3 && <button type="button" className="button subtle" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? 'Mostrar recomendadas' : 'Ver todas las opciones'}</button>}
      {phase !== 'generate' && mode === 'paid' && selected.length > 0 && <>
        {selected.length < 3 && <p>Recomendamos al menos 3 para comparar; puedes continuar con los que elegiste.</p>}
        {selected.length > 1 ? <div className={styles.fieldGrid}>
          <label className="field">Anuncio de referencia<select value={reference ?? ''} onChange={event => setReference(event.target.value)}>{batch.options.filter(option => selectedSet.has(option.optionId)).map(option => <option key={option.optionId} value={option.optionId}>{option.title}</option>)}</select></label>
          <label className="field">Diferencia relevante (%)<input type="number" min="1" max="100" step="1" value={margin} onChange={event => setMargin(event.target.value)}/></label>
        </div> : <label className="field">Meta final para el anuncio<input type="number" min="1" step="1" value={target} onChange={event => setTarget(event.target.value)}/></label>}
        <label className={styles.checkRow}><input type="checkbox" checked={useGeneratedImages} onChange={event => setGenerated(event.target.checked)}/>Usar las imágenes generadas para publicar, solo si la vía verifica la etiqueta de IA</label>
        <p>Así saldrá el anuncio: {useGeneratedImages ? 'cada opción con su imagen creada' : cover ? `${cover.name}, imagen común en todos` : 'falta elegir un archivo común'}.</p>
        <button type="button" className="button primary" disabled={busy || disabled || (!useGeneratedImages && !cover) || (selected.length === 1 ? !Number.isSafeInteger(Number(target)) || Number(target) < 1 : !Number.isInteger(Number(margin)) || Number(margin) < 1 || Number(margin) > 100)} onClick={save}>Guardar selección</button>
      </>}
    </>}
    {!batch && phase === 'select' && <p>Si quieres comparar propuestas nuevas, vuelve a «Qué quieres probar» y revisa el costo primero.</p>}
  </section>;
}
