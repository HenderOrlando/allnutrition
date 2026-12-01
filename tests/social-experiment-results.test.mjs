import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSocialExperiment, socialExperimentEligibility, verifiedSocialActivity } from '../lib/business/social-experiment-results.mjs';

const start = '2026-11-01T00:00:00.000Z', end = '2026-11-04T00:00:00.000Z', late = '2026-11-05T00:00:00.000Z';
const hour = 3600000, at = hours => new Date(Date.parse(start)+hours*hour).toISOString();
const proof = (from,to,verifiedAt=to) => ({ from,to,verifiedAt,source:'meta_api',campaignActive:true,groupActive:true,adActive:true });
const metric = (value,sourceMetric='fixture_metric') => ({ value, sourceMetric, status:'reported',precision:'exact' });
const options = ['a','b'].map((optionId,i) => ({ optionId,title:optionId,groupKey:'same',criterion:{ metric:'linkClicks',unit:'per_1000_impressions',referenceOptionId:i?'a':'b', marginPercent:10 } }));
const spec = { startAt:start,endAt:end,experiment:{ ads:options } };
const complete = [{ activityIntervals:[proof(start,end)],remoteAdId:'21',optionId:'a' },{ activityIntervals:[proof(start,end)],remoteAdId:'22',optionId:'b' }].map(item=>({...item,groupKey:'same',remoteGroupId:'20'}));
const delivery = { id:'d', remoteId:'10', state:'completed', lastConfirmedState:'completed', finalizedAt:end };
const reading = (i, clicks, spend=100) => ({ id:`m${i}`,optionId:options[i].optionId,deliveryId:delivery.id,remoteAdId:complete[i].remoteAdId,remoteGroupId:'20',remoteCampaignId:'10',scope:'paid',dimension:'aggregate',query:{ window:'cumulative' },fetchedAt:late,periodStart:start,periodEnd:end,coverage:{complete:true},evidence:{configurationVerifiedAt:late,configurationDifferences:[]},attributionSetting:[{event_type:'CLICK_THROUGH',window_days:7}],values:{linkClicks:metric(clicks),impressions:metric(1000),spendMinor:metric(spend)} });

test('exposición comprobada une solapes, excluye pausas y respeta 72 horas y fechas aprobadas', () => {
  assert.equal(verifiedSocialActivity([proof(start,at(50)),proof(at(10),at(59)),proof(at(60),end)],spec,late),71*hour);
  const nearly = '2026-11-03T23:59:59.000Z';
  assert.equal(verifiedSocialActivity([proof(start,nearly)],spec,late),72*hour-1000);
  assert.equal(verifiedSocialActivity([proof(start,end,late)],spec,end),0);
  assert.equal(verifiedSocialActivity([proof(start,end,late)],spec,late),72*hour);
  assert.equal(verifiedSocialActivity([{...proof(start,end),groupActive:false}],spec,late),0);
  assert.equal(verifiedSocialActivity([proof(start,end)],{...spec,integrationMethod:'browser'},late),0);
  assert.equal(socialExperimentEligibility(spec,complete,late).allowed,true);
  assert.equal(socialExperimentEligibility(spec,complete.slice(0,1),late).allowed,false);
  assert.equal(socialExperimentEligibility({...spec,endAt:at(24)},complete,late).remainingMs,48*hour);
});

test('el contraste final exige la identidad y cobertura de cada anuncio y el margen acordado', () => {
  const outcomes = readings => evaluateSocialExperiment(spec,delivery,complete,readings,late).ads;
  assert.deepEqual(outcomes([reading(0,20),reading(1,30,80)]).map(ad=>ad.status),['refuted','confirmed']);
  assert.equal(outcomes([reading(0,20),reading(1,21)])[1].status,'inconclusive');
  assert.equal(outcomes([reading(0,20),reading(1,30,79)])[1].status,'inconclusive');
  assert.equal(outcomes([reading(0,0),reading(1,21)])[1].status,'inconclusive');
  assert.equal(outcomes([reading(0,5),reading(1,10)])[1].status,'inconclusive');
  const foreign = { ...reading(1,30),remoteGroupId:'99' };
  assert.equal(outcomes([reading(0,20),foreign])[1].observed,null);
  assert.equal(outcomes([reading(0,20),{...reading(1,30),evidence:{configurationDifferences:['publico']}}])[1].status,'inconclusive');
  assert.equal(outcomes([reading(0,20),{...reading(1,30),attributionSetting:[{event_type:'CLICK_THROUGH',window_days:1}]}])[1].status,'inconclusive');
  const absolute = { ...spec,experiment:{ ads:[{...options[0],criterion:{metric:'linkClicks',unit:'count',operator:'gte',target:20}}] } };
  assert.equal(evaluateSocialExperiment(absolute,delivery,complete,[reading(0,20)],late).ads[0].status,'confirmed');
});

test('el total sólo suma métricas de todos los anuncios con cobertura y definiciones idénticas', () => {
  const first = reading(0,20), second = reading(1,30,80);
  first.values.reach = metric(800); second.values.reach = metric(800);
  assert.deepEqual(evaluateSocialExperiment(spec,delivery,complete,[first,second],late).totals.values,{impressions:2000,linkClicks:50,spendMinor:180});
  second.values.linkClicks = metric(30,'different_definition');
  const result = evaluateSocialExperiment(spec,delivery,complete,[first,second],late);
  assert.equal(result.ads[1].status,'inconclusive');
  assert.deepEqual(result.totals.values,{impressions:2000,spendMinor:180});
  second.coverage.complete = false;
  assert.equal(evaluateSocialExperiment(spec,delivery,complete,[first,second],late).totals,null);
});
