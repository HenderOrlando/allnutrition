import { schemas, contentStates, orderStates, paymentStates } from './schema.mjs';
import { BUSINESS_PERIODS, businessDate } from './business/dates.mjs';

export const adminSections = [
 {id:'home',area:'home',group:'Tu negocio',label:'Inicio',icon:'home'},
 {id:'orders',area:'orders',group:'Tu negocio',label:'Pedidos',icon:'receipt'},
 {id:'products',area:'products',group:'Productos',label:schemas.products.label,icon:'box'},
 {id:'cash',area:'cash',group:'Tu negocio',label:'Caja',icon:'wallet'},
 {id:'reports',area:'reports',group:'Tu negocio',label:'Informes',icon:'chart'},
 {id:'advertising',area:'advertising',group:'Tu negocio',label:'Publicidad',icon:'chart'},
 {id:'business',area:'business',group:'Configuración',label:'Configuración',icon:'settings'},
 ...[['combos','box'],['catalogs','grid']].map(([id,icon])=>({id,area:'products',group:'Productos',label:schemas[id].label,icon})),
 {id:'settings',area:'business',group:'Vitrina',label:'Datos y publicación',icon:'settings'},
 ...[['faqs','chat'],['messages','edit'],['shipping','truck']].map(([id,icon])=>({id,area:'business',group:'Vitrina',label:schemas[id].label,icon})),
 {id:'users',area:'business',group:'Configuración',label:'Usuarios',icon:'users'}
];
export const adminAreas = adminSections.filter(section=>section.id===section.area);

const sectionIds = new Set(adminSections.map(section=>section.id));
const contentIds = new Set(Object.keys(schemas));
const publicationValues = new Set(contentStates.map(state=>state.value));
const orderValues = new Set(orderStates.map(state=>state.value));
const paymentValues = new Set(paymentStates.map(state=>state.value));
const tabs = {
 orders:['list','shipments','heka','imports'], cash:['overview','movements','settlements','expenses','payroll'],
 business:['setup','people','accounts','platforms','rules','alerts','social','shipping','assistant'], reports:['overview','sales','shipping','returns','costs','payroll','cash'],
 advertising:['campaigns','assets','results']
};
const shipmentStates = ['label_created','collected','in_transit','out_for_delivery','delivered','incident','return_in_transit','returned','cancelled','unknown'];
const reportStates = new Set([...orderValues,...shipmentStates]);
const reportIssues = new Set(['missing','negative_contribution','positive_contribution','positive_products','positive_sellers','late_deliveries','shipping_returns','shipping_absorbed','costly_returns','comparison_elapsed']);
const orderIssues = new Set(['incident','pending_settlement','missing_data','missing_cost','legacy_review']);
const shipmentIssues = new Set(['orphan','incident','missing_data']);
const alertTypes = new Set(['shipment_label_stale','shipment_no_update','shipment_overdue','shipment_incident','platform_not_updated','settlement_overdue','cash_below_minimum','cash_difference','cash_close_missing','business_data_missing','stock_low']);
const expenseCategories = new Set(['shipping_out','shipping_return','shipping_insurance','platform_fee','commission','salary','bonus','advertising','operating','other']);
const advertisingStates = {
 campaigns:['draft','ready','scheduled','publishing','partial','published','in_review','active','paused','completed','failed','needs_attention','cancelled'],
 assets:['uploading','processing','ready','failed','archived','missing_file'],
 results:[]
};
const socialRecord = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const metaAccount = /^act_\d{1,40}$/;
const metaResource = /^\d{1,40}$/;
const shippingPanels = ['guides','freight','create','customers','novelties','lookups','stickers','journal'];
const localShippingId = /^(?:[a-f0-9]{32}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/i;

function first(params, key) {
 const value = typeof params?.get === 'function' ? params.get(key) : params?.[key];
 return Array.isArray(value) ? value[0] : value;
}
function boundedPage(params) {
 const rawPage = first(params,'page');
 const page = typeof rawPage === 'number' ? rawPage : typeof rawPage === 'string' && /^\d+$/.test(rawPage) ? Number(rawPage) : NaN;
 return Number.isInteger(page) && page >= 1 && page <= 100000 ? page : 1;
}
function identifier(value) {
 return typeof value === 'string' && value.trim() && value.length <= 100 && !/[\u0000-\u001f\u007f]/.test(value) ? value.trim() : '';
}
function copyIdentifiers(view,params,keys) {
 for(const key of keys) {
  const value=identifier(first(params,key));
  if(value)view[key]=value;
 }
}
function copyCarrier(view,params) {
 const value=first(params,'carrier');
 if(typeof value==='string'&&value.trim()&&value.length<=150&&!/[\u0000-\u001f\u007f]/.test(value))view.carrier=value.trim();
}
function copyQuery(view,params) {
 const query=first(params,'q');
 view.q=typeof query==='string'?query.replace(/[\u0000-\u001f\u007f]/g,'').slice(0,100):'';
}

export function readAdminView(params) {
 const candidate=first(params,'section');
 const section=sectionIds.has(candidate)?candidate:'home';
 const view={section,q:'',status:'',paymentStatus:'',page:1};
 const tab=first(params,'tab');
 if(tabs[section]?.includes(tab))view.tab=tab;
 if(['home','reports','cash'].includes(section)) {
  const period=first(params,'period'),anchor=first(params,'anchor');
  if(BUSINESS_PERIODS.includes(period))view.period=period;
  if(typeof anchor==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(anchor))try{view.anchor=businessDate(anchor);}catch{}
 }
 const status=first(params,'status'),issue=first(params,'issue');
 if(section==='home') {
  if(issue==='attention') {
   view.issue=issue;view.page=boundedPage(params);
   if(['critical','warning','info'].includes(status))view.status=status;
  }
  return view;
 }
 if(section==='advertising') {
  const advertisingTab=view.tab||'campaigns',record=first(params,'record');
  if(advertisingTab==='campaigns'&&first(params,'source')==='meta') {
   const connection=first(params,'connection'),account=first(params,'account'),campaign=first(params,'metaCampaign'),snapshot=first(params,'snapshot');
   view.source='meta';
   view.page=boundedPage(params);
   if(typeof connection==='string'&&socialRecord.test(connection))view.connection=connection.toLowerCase();
   if(typeof account==='string'&&metaAccount.test(account))view.account=account;
   if(view.account&&typeof campaign==='string'&&metaResource.test(campaign))view.metaCampaign=campaign;
   if(view.connection&&view.metaCampaign&&typeof snapshot==='string'&&socialRecord.test(snapshot))view.snapshot=snapshot.toLowerCase();
   // Detail needs an account (and a snapshot needs a connection) even if the list did not filter by them.
   if(view.metaCampaign&&first(params,'allAccounts')==='1')view.allAccounts='1';
   if(view.snapshot&&first(params,'allConnections')==='1')view.allConnections='1';
   return view;
  }
  copyQuery(view,params);
  if(typeof record==='string'&&(socialRecord.test(record)||record==='new'&&advertisingTab==='campaigns'))view.record=record;
  const studio=first(params,'studio');
  if(advertisingTab==='campaigns'&&view.record==='new') {
   if(typeof studio==='string'&&(studio==='new'||socialRecord.test(studio)))view.studio=studio.toLowerCase();
   const asset=first(params,'asset');
   if(typeof asset==='string'&&socialRecord.test(asset))view.asset=asset.toLowerCase();
  }
  for(const [key,values] of [['mode',['organic','paid']],['network',['facebook','instagram']],['objective',['whatsapp','traffic','reach','engagement']]]) {
   const value=first(params,key);
   if(values.includes(value))view[key]=value;
  }
  if(advertisingTab==='results') {
   const focus=first(params,'resultsFocus');
   if(view.record&&['recommendations','learnings'].includes(focus))view.resultsFocus=focus;
   for(const [key,values] of [['integrationMethod',['api','browser']],['scope',['paid','organic','mixed']],['dimension',['aggregate','daily','placement','age_gender','country']]]) {
    const value=first(params,key);
    if(values.includes(value))view[key]=value;
   }
  }
  if(advertisingStates[advertisingTab].includes(status))view.status=status;
  for(const key of ['from','to']) {
   const value=first(params,key);
   if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value))try{view[key]=businessDate(value);}catch{}
  }
  if(view.from&&view.to&&view.from>view.to){delete view.from;delete view.to;}
  view.page=boundedPage(params);
  return view;
 }
 if(section==='reports') {
  if(first(params,'mode')==='saved')view.mode='saved';
  if(reportIssues.has(issue))view.issue=issue;
  copyIdentifiers(view,params,['seller','product','platform','account','record']);
  copyCarrier(view,params);
  if(reportStates.has(status))view.status=status;
  view.page=boundedPage(params);
  return view;
 }
 if(section==='cash') {
  const cashTab=view.tab||'overview';
  copyQuery(view,params);copyIdentifiers(view,params,['record']);
  if(['overview','movements'].includes(cashTab))copyIdentifiers(view,params,['account']);
  if(['expenses','payroll'].includes(cashTab))copyIdentifiers(view,params,['seller']);
  if(cashTab==='settlements')copyIdentifiers(view,params,['source']);
  const states=view.tab==='settlements'?['pending','partial','confirmed']:view.tab==='payroll'?['draft','confirmed','partial','paid']:[];
  if(states.includes(status))view.status=status;
  const category=first(params,'category');
  if(view.tab==='expenses'&&expenseCategories.has(category))view.category=category;
  view.page=boundedPage(params);
  return view;
 }
 if(section==='business') {
  copyQuery(view,params);copyIdentifiers(view,params,['record']);
  if(view.tab==='alerts') {
   if(['active','open','acknowledged','resolved','all'].includes(status))view.status=status;
   if(alertTypes.has(issue))view.issue=issue;
  }
  view.page=boundedPage(params);
  return view;
 }
 if(section!=='orders'&&!contentIds.has(section)) {
  if(section==='users')copyIdentifiers(view,params,['record']);
  return view;
 }
 if(section==='orders'&&view.tab==='heka'){
  const panel=first(params,'panel');
  if(shippingPanels.includes(panel))view.panel=panel;
  const eventId=first(params,'eventId');
  if(panel==='novelties'&&typeof eventId==='string'&&localShippingId.test(eventId))view.eventId=eventId.toLowerCase();
  if(['freight','create'].includes(panel))for(const key of ['orderId','shipmentId','preparationId']){
   const value=first(params,key);
   if(typeof value==='string'&&localShippingId.test(value))view[key]=value.toLowerCase();
  }
  if(view.preparationId){delete view.orderId;delete view.shipmentId;}
  return view;
 }
 copyIdentifiers(view,params,['record']);copyQuery(view,params);
 if(section==='orders') {
  const orderTab=view.tab||'list';
  if(orderTab==='imports') {
   copyIdentifiers(view,params,['batch','source','platform']);
   if(['uploaded','previewing','review','queued','applying','completed','completed_with_errors','failed','expired','cancelled'].includes(status))view.status=status;
  } else if(orderTab==='shipments') {
   copyIdentifiers(view,params,['source','platform']);copyCarrier(view,params);
   if(shipmentStates.includes(status))view.status=status;
   if(shipmentIssues.has(issue))view.issue=issue;
  } else {
   copyIdentifiers(view,params,['seller','platform','product']);copyCarrier(view,params);
   if(orderValues.has(status))view.status=status;
   const paymentStatus=first(params,'paymentStatus');
   if(paymentValues.has(paymentStatus))view.paymentStatus=paymentStatus;
   if(orderIssues.has(issue))view.issue=issue;
  }
  view.page=boundedPage(params);
 } else {
  if(publicationValues.has(status))view.status=status;
  const productType=first(params,'productType');
  if(section==='products'&&['product','gift'].includes(productType))view.productType=productType;
 }
 return view;
}

export function adminHref(view) {
 const normalized=readAdminView(view),params=new URLSearchParams();
 if(normalized.section!=='home')params.set('section',normalized.section);
 for(const key of ['q','status','paymentStatus'])if(normalized[key])params.set(key,normalized[key]);
 if(normalized.page!==1)params.set('page',String(normalized.page));
 for(const key of ['tab','panel','orderId','shipmentId','preparationId','eventId','period','anchor','seller','platform','source','carrier','account','product','productType','issue','record','studio','asset','batch','category','mode','network','objective','from','to','integrationMethod','scope','dimension','resultsFocus','connection','metaCampaign','snapshot','allAccounts','allConnections']) {
  if(normalized[key])params.set(key,normalized[key]);
 }
 const query=params.toString();
 return query?`/admin?${query}`:'/admin';
}

export function adminReturnTo(candidate) {
 if(typeof candidate!=='string'||candidate.includes('\\')||/[\u0000-\u0020\u007f]/.test(candidate))return '/admin';
 // Check the literal path before URL parsing can normalize dot segments or encoded paths.
 if(candidate.split(/[?#]/,1)[0]!=='/admin')return '/admin';
 const url=new URL(candidate,'https://admin.invalid');
 return adminHref(readAdminView(url.searchParams));
}
