import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {solarQuoteConcept,buildSolarQuoteBrief} from '../src/domain/solar-quote-concept.mjs';
import {estimateRecording,recordingQuoteLine} from '../src/domain/recording-storage.mjs';
import {estimateBatteryRuntime} from '../src/domain/battery-runtime.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<=Math.max(1,Math.abs(b))*1e-10);
const example={loadWatts:200,hours:8,voltage:25.6,usableFraction:.8,efficiency:.9,scope:'backup'};
test('reverse energy calculation agrees with existing runtime engine',()=>{
 for(const voltage of [12.8,25.6,51.2])for(const loadWatts of [50,200,1500,5000])for(const hours of [1,8,24])for(const usableFraction of [.5,.8,1])for(const efficiency of [.7,.9,1]){
  const r=solarQuoteConcept({...example,voltage,loadWatts,hours,usableFraction,efficiency});
  assert.equal(r.status,'PLANNING_ONLY');
  near(r.nominalWh,loadWatts*hours/(usableFraction*efficiency));
  const runtime=estimateBatteryRuntime({voltage,capacityAh:r.nominalAh,usableFraction,efficiency,loadWatts});
  assert.equal(runtime.status,'PLANNING_ESTIMATE');near(runtime.runtimeHours,hours);
 }
});
test('solar invalid values and privacy-safe brief',()=>{
 for(const bad of [null,{}, {...example,loadWatts:0},{...example,hours:169},{...example,voltage:24},{...example,usableFraction:1.1},{...example,efficiency:0},{...example,scope:'unknown'},{...example,loadWatts:Infinity}]){
  assert.equal(solarQuoteConcept(bad).status,'INVALID_INPUT');assert.equal(buildSolarQuoteBrief(bad),null);
 }
 const brief=buildSolarQuoteBrief(example);assert.match(brief,/2222\.22 Wh/);assert.match(brief,/not an equipment selection/);assert.doesNotMatch(brief,/\$|dealer|markup|vectraops/i);
});
test('storage calculator handles decimal TB and allowance consistently',()=>{
 for(const cameras of [1,2,4,8,16,64])for(const mbps of [.1,1,2,4,8,32])for(const days of [1,7,14,30,90]){
  const r=estimateRecording({cameras,mbps,days});assert.equal(r.status,'PLANNING_ONLY');
  near(r.rawTb,cameras*mbps*days*.0108);near(r.planningTb,r.rawTb*1.2);
 }
 near(estimateRecording({cameras:4,mbps:2,days:30}).planningTb,3.1104);
});
test('recording invalid bounds and brief',()=>{
 for(const bad of [null,{}, {cameras:0,mbps:2,days:14},{cameras:2.5,mbps:2,days:14},{cameras:65,mbps:2,days:14},{cameras:4,mbps:0,days:14},{cameras:4,mbps:33,days:14},{cameras:4,mbps:2,days:91},{cameras:4,mbps:NaN,days:14}]){
  assert.equal(estimateRecording(bad).status,'INVALID_INPUT');assert.equal(recordingQuoteLine(bad),null);
 }
 assert.match(recordingQuoteLine({cameras:4,mbps:2,days:30}),/3\.110 TB/);
});
test('UI integration preserves explicit consent and existing assessment',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const solar=read('app/solar/assessment/SolarQuotePlanner.tsx'),page=read('app/solar/assessment/page.tsx'),security=read('app/security/SecurityBlueprintBuilder.tsx');
 assert.match(page,/<SolarQuotePlanner transfer=\{transfer\} \/>/);assert.match(page,/<BatteryRuntimeCalculator transfer=\{transfer\} \/>/);
 assert.match(solar,/share&&<a href=/);assert.match(solar,/setShare\(false\)/);
 assert.match(security,/sharePlan&&<a href=/);assert.match(security,/setSharePlan\(false\)/);assert.match(security,/disabled=\{!canGenerate\}/);
 assert.doesNotMatch(solar+security,/\b(fetch|localStorage|sessionStorage)\b/);
});
