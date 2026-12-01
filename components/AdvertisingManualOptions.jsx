'use client';

import { useEffect, useRef, useState } from 'react';
import useDialog from './useDialog';
import AdvertisingSelectionDialog from './AdvertisingSelectionDialog';
import styles from './AdvertisingWorkspace.module.css';

const ROOT = '/api/admin/social/assets';
const LIMIT = 12;
const PLACEMENTS = [
  { value:'facebook_feed', label:'Feed de Facebook' }, { value:'facebook_reels', label:'Reels de Facebook' },
  { value:'instagram_feed', label:'Feed de Instagram' }, { value:'instagram_reels', label:'Reels de Instagram' }
];
const VARIABLES = { copy:'Texto', image:'Imagen', audience:'Público', placement:'Ubicación', combination:'Combinación' };
const newRow = title => ({ key:crypto.randomUUID(), title, headline:null, caption:null, assetId:null, placements:null, audience:null });

function OwnAssetDialog({ api, onSelect, onClose }) {
  const dialog = useRef(null);
  const close = useDialog(dialog,{open:true,onClose});
  const [search,setSearch] = useState(''), [query,setQuery] = useState({q:'',offset:0}), [packet,setPacket] = useState(null), [error,setError] = useState('');
  useEffect(() => {
    const ctl = new AbortController();
    setPacket(null); setError('');
    const params = new URLSearchParams({ state:'ready',limit:String(LIMIT),offset:String(query.offset),...(query.q && {q:query.q}) });
    api(`${ROOT}?${params}`,{signal:ctl.signal}).then(value => { if (!ctl.signal.aborted) setPacket(value); }, caught => { if (!ctl.signal.aborted) setError(caught.message); });
    return () => ctl.abort();
  },[api,query]);
  const offset = delta => setQuery(value => ({...value,offset:value.offset+delta}));
  return <dialog ref={dialog} className={styles.dialog} aria-label="Elegir un archivo propio">
    <section className={styles.stack}>
      <h3 tabIndex={-1} data-dialog-initial-focus>Elegir un archivo propio</h3>
      <form className={styles.actions} onSubmit={event=>{event.preventDefault(); setQuery({q:search.trim(),offset:0});}}>
        <label className="field">Nombre del archivo<input type="search" value={search} maxLength={100} onChange={event=>setSearch(event.target.value)}/></label>
        <button type="submit" className="button subtle">Buscar</button>
      </form>
      {error ? <p role="alert">{error}</p> : !packet ? <p role="status">Cargando archivos…</p> : <>
        <div className={styles.summaryGrid}>{packet.assets.filter(asset=>asset.aiDisclosure !== true).map(asset=><button type="button" className="button subtle" key={asset.id} onClick={()=>{onSelect(asset); close();}}>
          {asset.kind === 'image' && <img className={styles.cardThumb} width={44} height={44} alt="" loading="lazy" src={`${ROOT}/${asset.id}/content`}/>}{asset.name}
        </button>)}</div>
        {!packet.assets.some(asset=>asset.aiDisclosure !== true) && <p role="status">No hay archivos propios listos en esta página.</p>}
        <div className={styles.actions}><button type="button" className="button subtle" disabled={query.offset===0} onClick={()=>offset(-LIMIT)}>Anteriores</button>
          <button type="button" className="button subtle" disabled={query.offset+LIMIT>=packet.total} onClick={()=>offset(LIMIT)}>Siguientes</button></div>
      </>}
      <button type="button" className="button subtle" onClick={close}>Cerrar</button>
    </section>
  </dialog>;
}

export default function AdvertisingManualOptions({ api, base, cover, saved, stored, disabled, onSave, onDirty }) {
  const [editing,setEditing] = useState(false), [rows,setRows] = useState([]), [reference,setReference] = useState(null), [variable,setVariable] = useState('copy');
  const [margin,setMargin] = useState('10'), [target,setTarget] = useState(''), [picker,setPicker] = useState(null), [busy,setBusy] = useState(false), [error,setError] = useState('');
  const busyRef = useRef(false);
  useEffect(() => () => onDirty(false),[onDirty]);
  const update = (key,patch) => setRows(current=>current.map(row=>row.key===key ? {...row,...patch} : row));
  function start() {
    const existing = stored?.ads?.every(ad=>!ad.generatedOptionId) ? stored : null;
    const next = existing?.ads.map(ad=>({...newRow(ad.title), ...ad})) || [newRow('Anuncio de referencia')];
    setRows(next); setReference(next[existing?.referenceIndex ?? 0].key); setVariable(existing?.variable ?? 'copy');
    setTarget(String(existing?.target ?? '')); setMargin(String(existing?.marginPercent ?? 10)); setEditing(true); onDirty(true);
  }
  function stop() { setEditing(false); setError(''); onDirty(false); }
  function remove(key) {
    const next = rows.filter(row=>row.key!==key); setRows(next);
    if (reference===key) setReference(next[0].key);
  }
  const comparing = rows.length > 1;
  const criterionOk = comparing ? Number.isInteger(Number(margin)) && Number(margin)>=1 && Number(margin)<=100 : Number.isSafeInteger(Number(target)) && Number(target)>=1;
  async function submit(event) {
    event.preventDefault();
    if (busyRef.current || disabled || !criterionOk) return;
    busyRef.current = true; setBusy(true); setError('');
    try {
      const ads = rows.map(({title,headline,caption,assetId,placements,audience,aiDisclosure})=>({title,headline,caption,assetId,placements,audience,aiDisclosure}));
      await onSave({variable,ads,...(comparing ? {referenceIndex:rows.findIndex(row=>row.key===reference),marginPercent:Number(margin)} : {target:Number(target)})});
      stop();
    } catch (caught) { setError(caught.message); }
    finally { busyRef.current=false; setBusy(false); }
  }
  return <section className={`${styles.panel} ${styles.stack}`} aria-label="Anuncios con archivos propios">
    <h3>Preparar con archivos propios</h3>
    <p>Crea tus anuncios sin solicitar imágenes nuevas. Los campos sin cambios conservan los datos de la campaña.</p>
    {!editing ? <button type="button" className="button subtle" disabled={disabled || !cover} onClick={start}>{stored?.ads?.every(ad=>!ad.generatedOptionId) ? 'Editar selección manual' : 'Elegir anuncios manualmente'}</button> : <form onSubmit={submit} className={styles.stack}>
      <fieldset className="editor-fieldset" disabled={disabled || busy}>
        <label className="field">Cambio principal de la selección manual<select value={variable} onChange={event=>setVariable(event.target.value)}>{Object.entries(VARIABLES).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
        {rows.map((row,index)=><section className={styles.card} key={row.key}>
          <h4>Anuncio {index+1}</h4>
          <label className="field">Nombre de la opción<input required maxLength={100} value={row.title} onChange={event=>update(row.key,{title:event.target.value})}/></label>
          {['copy','combination'].includes(variable) && <><label className="field">Encabezado<input maxLength={40} placeholder={base.headline} value={row.headline ?? ''} onChange={event=>update(row.key,{headline:event.target.value || null})}/></label>
            <label className="field">Texto del anuncio<textarea maxLength={2200} placeholder={base.caption} value={row.caption ?? ''} onChange={event=>update(row.key,{caption:event.target.value || null})}/></label></>}
          {['image','combination'].includes(variable) && <div className={styles.actions}>
            {row.assetId ? <>{row.assetKind === 'image' ? <img className={styles.cardThumb} width={72} height={72} alt="Archivo elegido" src={`${ROOT}/${row.assetId}/content`}/> : <span>{row.assetName || 'Archivo propio seleccionado'}</span>}<button type="button" className="button subtle" onClick={()=>update(row.key,{assetId:null})}>Usar archivo común</button></> : <span>Archivo común: {cover?.name}</span>}
            <button type="button" className="button subtle" onClick={event=>{event.currentTarget.focus({preventScroll:true}); setPicker(row.key);}}>Elegir otro archivo</button>
          </div>}
          {row.assetId && row.assetId !== cover?.id && <label className="field">¿Esta pieza contiene IA?
            <select value={row.aiDisclosure == null ? '' : String(row.aiDisclosure)} onChange={event=>update(row.key,{aiDisclosure:event.target.value === '' ? null : event.target.value === 'true'})}><option value="">Por declarar</option><option value="false">No</option><option value="true">Sí</option></select>
          </label>}
          {['audience','combination'].includes(variable) && base.audience && <div className={styles.fieldGrid}>
            <label className="field">Edad mínima<input type="number" min="18" max="65" value={row.audience?.ageMin ?? base.audience.ageMin} onChange={event=>update(row.key,{audience:{...(row.audience??base.audience),ageMin:Number(event.target.value)}})}/></label>
            <label className="field">Edad máxima<input type="number" min="18" max="65" value={row.audience?.ageMax ?? base.audience.ageMax} onChange={event=>update(row.key,{audience:{...(row.audience??base.audience),ageMax:Number(event.target.value)}})}/></label>
          </div>}
          {['placement','combination'].includes(variable) && <AdvertisingSelectionDialog title="Ubicaciones de la opción" triggerLabel="Cambiar ubicaciones" value={row.placements??base.placements} options={PLACEMENTS} onChange={placements=>update(row.key,{placements})}/>}
          {comparing && <><label className={styles.checkRow}><input type="radio" name="manual-reference" checked={reference===row.key} onChange={()=>setReference(row.key)}/>Usar como referencia</label><button type="button" className="button subtle" onClick={()=>remove(row.key)}>Quitar anuncio</button></>}
        </section>)}
        {rows.length<21 && <button type="button" className="button subtle" onClick={()=>setRows(value=>[...value,newRow(`Variante ${value.length}`)])}>Añadir anuncio manual</button>}
        {rows.length<3 && <p>Recomendamos al menos 3 para comparar; puedes continuar con los que elegiste.</p>}
        {comparing ? <label className="field">Diferencia relevante (%)<input required type="number" min="1" max="100" step="1" value={margin} onChange={event=>setMargin(event.target.value)}/></label>
          : <label className="field">Meta final para el anuncio<input required type="number" min="1" step="1" value={target} onChange={event=>setTarget(event.target.value)}/></label>}
        {saved && <p>Guardar sustituye la selección anterior; debes volver a simularla.</p>}
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <div className={styles.actions}><button type="button" className="button subtle" disabled={busy} onClick={stop}>Descartar cambios de la selección</button>
        <button type="submit" className="button primary" disabled={disabled || busy || !criterionOk}>Guardar anuncios manuales</button></div>
    </form>}
    {picker && <OwnAssetDialog api={api} onSelect={asset=>update(picker,{assetId:asset.id===cover?.id ? null : asset.id,assetKind:asset.kind,assetName:asset.name,aiDisclosure:null})} onClose={()=>setPicker(null)}/>}
  </section>;
}
