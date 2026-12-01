import test from 'node:test';import assert from 'node:assert/strict';import {estimateBatteryRuntime} from './battery-runtime.mjs';
const example={voltage:25.6,capacityAh:100,usableFraction:.8,efficiency:.9,loadWatts:200};
test('synthetic DeepSeek D1 verified against deterministic arithmetic',()=>{const r=estimateBatteryRuntime(example);assert.equal(r.status,'PLANNING_ESTIMATE');assert.equal(r.nominalWh,2560);assert.equal(r.usableDcWh,2048);assert.ok(Math.abs(r.deliveredAcWh-1843.2)<1e-10);assert.ok(Math.abs(r.runtimeHours-9.216)<1e-10)});
test('missing, nonnumeric, zero and impossible inputs fail closed',()=>{for(const input of [null,{}, {...example,voltage:0},{...example,capacityAh:NaN},{...example,usableFraction:1.1},{...example,efficiency:0},{...example,loadWatts:0},{...example,loadWatts:'200'},{...example,loadWatts:Infinity}])assert.equal(estimateBatteryRuntime(input).status,'INVALID_INPUT')});
test('runtime halves when constant load doubles',()=>{assert.equal(estimateBatteryRuntime({...example,loadWatts:400}).runtimeHours,estimateBatteryRuntime(example).runtimeHours/2)});

test('numeric overflow or underflow cannot produce a planning estimate',()=>{for(const input of [{...example,loadWatts:Number.MIN_VALUE},{...example,voltage:Number.MIN_VALUE,capacityAh:Number.MIN_VALUE}])assert.equal(estimateBatteryRuntime(input).status,'INVALID_INPUT')});
