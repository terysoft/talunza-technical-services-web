import assert from 'node:assert/strict';
import {test} from 'node:test';
import {surveyRequirements} from '../app/connectivity/infrastructure/survey.mjs';
const services=['server-network','critical-power','backup-recovery','local-computing','monitoring','racks-enclosures'];
for (const service of services) test(service+' survey',()=>{
 const r=surveyRequirements(service);
 assert.equal(r.service,service);
 assert.equal(r.state,'SURVEY_PROPOSAL_ONLY');
 assert.equal(r.price,null);
 assert.equal(r.evidence.length,3);
 assert.equal(r.authorities.equipment,'Procurement');
 assert.ok(r.next.some(x=>x.includes('approval')));
});
test('unknown or prototype names rejected',()=>{
 for(const s of ['unknown','__proto__','constructor','toString',null,{}]) assert.throws(()=>surveyRequirements(s),RangeError);
});
test('returned arrays do not mutate catalogue',()=>{
 const r=surveyRequirements('server-network');r.evidence.pop();
 assert.equal(surveyRequirements('server-network').evidence.length,3);
});
