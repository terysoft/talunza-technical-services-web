import assert from 'node:assert/strict';
import {test} from 'node:test';
import {pilotEconomics} from '../infrastructure-prototype/pilot-economics.mjs';
function tests(assert){
 const seed={mode:"SYNTHETIC_ONLY",labourMinutes:90,labourCentsPerHour:600,travelCents:500,materialsCents:0,specialistCents:0,otherDirectCents:100,feeCents:2500};
 const a=(extra={})=>pilotEconomics({...seed,...extra});
 const cases=[["all costed",()=>a().directCents===1500&&a().contributionCents===1000],["unknown travel",()=>a({travelCents:null}).directCents===null],["unknown labour",()=>a({labourCentsPerHour:null}).status==="NEEDS_COST_EVIDENCE"],["negative margin",()=>a({feeCents:1000}).contributionCents===-500],["round cost upwards",()=>a({labourMinutes:1,labourCentsPerHour:1}).directCents===601],["no quote",()=>a().canIssueQuote===false],["known zero",()=>a({travelCents:0}).directCents===1000]];
 for(const [name,fn] of cases)assert(fn(),name);
 for(const patch of [{feeCents:-1},{materialsCents:true},{feeCents:NaN},{labourMinutes:1.5},{feeCents:undefined},{mode:"LIVE"}]){let ok=false;try{a(patch)}catch{ok=true}assert(ok,"reject "+Object.keys(patch)[0]);}
 return cases.length+6;
}
test('synthetic pilot economics',()=>assert.equal(tests(assert.ok),13));

test('large allowed values use exact cent rounding',()=>{
 const r=pilotEconomics({mode:"SYNTHETIC_ONLY",labourMinutes:99999997,labourCentsPerHour:99999973,travelCents:0,materialsCents:0,specialistCents:0,otherDirectCents:0,feeCents:0});
 assert.equal(r.directCents,166666616666669);
 assert.equal(r.contributionCents,-166666616666669);
});
