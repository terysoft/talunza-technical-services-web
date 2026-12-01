import test from 'node:test';
import assert from 'node:assert/strict';
import {assessDailyLoads} from './load-assessment.mjs';
test('known daily energy is arithmetic, not system approval', () => {
 const r=assessDailyLoads([{quantity:2,ratedWatts:100,hoursPerDay:4}]);
 assert.equal(r.knownDailyWh,800);assert.equal(r.status,'READY_FOR_TECHNICAL_REVIEW');assert.equal(r.notASystemRecommendation,true);
});
test('missing fields stay missing, not guessed', () => {
 const r=assessDailyLoads([{quantity:1,ratedWatts:100,hoursPerDay:4},{quantity:1,ratedWatts:null,hoursPerDay:null}]);
 assert.equal(r.knownDailyWh,400);assert.equal(r.status,'INFORMATION_REQUIRED');assert.deepEqual(r.missing,[{index:1,fields:['ratedWatts','hoursPerDay']}]);
});
test('empty, excessive and malformed rows rejected', () => {
 for(const rows of [[],Array(51).fill({quantity:1}),[null],[{quantity:0}],[{quantity:1.5}]])assert.throws(()=>assessDailyLoads(rows),RangeError);
});
test('invalid measurements not disguised as missing', () => {
 for(const x of [{ratedWatts:-1},{ratedWatts:NaN},{ratedWatts:'100'},{hoursPerDay:25}])assert.throws(()=>assessDailyLoads([{quantity:1,...x}]),RangeError);
});
test('zero operating hours is a valid known observation', () => assert.equal(assessDailyLoads([{quantity:1,ratedWatts:100,hoursPerDay:0}]).knownDailyWh,0));
