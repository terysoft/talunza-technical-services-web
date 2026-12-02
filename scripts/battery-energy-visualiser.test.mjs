import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {estimateBatteryRuntime} from '../src/domain/battery-runtime.mjs';

const source=readFileSync(new URL('../app/solar/assessment/BatteryRuntimeCalculator.tsx',import.meta.url),'utf8');
const base={voltage:25.6,capacityAh:100,usableFraction:.8,efficiency:.9,loadWatts:200};
test('energy visualiser reference values share nominal denominator',()=>{
 const r=estimateBatteryRuntime(base);
 assert.equal(r.status,'PLANNING_ESTIMATE');
 assert.equal(r.nominalWh,2560);
 assert.equal(r.usableDcWh,2048);
 assert.ok(Math.abs(r.deliveredAcWh-1843.2)<1e-8);
 assert.ok(Math.abs(r.runtimeHours-9.216)<1e-8);
 assert.ok(Math.abs(r.deliveredAcWh/r.nominalWh*100-72)<1e-8);
});
test('full fractions and load change preserve physical ordering',()=>{
 const full=estimateBatteryRuntime({...base,usableFraction:1,efficiency:1});
 assert.equal(full.nominalWh,full.deliveredAcWh);
 const a=estimateBatteryRuntime(base),b=estimateBatteryRuntime({...base,loadWatts:400});
 assert.equal(a.deliveredAcWh,b.deliveredAcWh);
 assert.equal(a.runtimeHours/2,b.runtimeHours);
});
test('invalid values cannot produce a planning estimate',()=>{
 for(const patch of [{loadWatts:0},{usableFraction:1.01},{efficiency:1.01},{capacityAh:NaN},{voltage:Infinity}]){
 assert.equal(estimateBatteryRuntime({...base,...patch}).status,'INVALID_INPUT');
 }
});
test('display uses existing engine, common denominator, visible labels and reset guard',()=>{
 for(const term of ['estimateBatteryRuntime','stage.wh/result.nominalWh*100',"width:percent+'%'",'aria-hidden="true"','of nominal','setReady(false)',"result.status==='INVALID_INPUT'",'no solar charging','inverter idle draw','n>0&&n<0.01','not a system design or quotation'])assert.ok(source.includes(term),term);
 assert.doesNotMatch(source,/\b(fetch|localStorage|sessionStorage)\b/);
});
