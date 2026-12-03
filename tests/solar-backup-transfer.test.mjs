import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeApplianceLoads } from '../src/domain/appliance-load.mjs';
import { planInventoryBackup } from '../src/domain/solar-backup-transfer.mjs';

const rows = [
  { name: 'Lights', quantity: '5', watts: '10', hours: '4' },
  { name: 'Fridge', quantity: '1', watts: '185', hours: '6' },
  { name: 'TV', quantity: '1', watts: '60', hours: '6' },
];
const summary = summarizeApplianceLoads(rows);

test('transfer uses the selected coincident nameplate load times outage duration', () => {
  assert.equal(summary.connectedWatts, 295);
  assert.equal(summary.dailyWh, 1670);
  assert.deepEqual(planInventoryBackup(summary, [0, 2], '2.5'), {
    loadWatts: 110, hours: 2.5, outageWh: 275,
  });
});

test('requires a valid inventory and explicit in-range selections and duration', () => {
  assert.ok(planInventoryBackup(summarizeApplianceLoads([...rows, {}]), [0], '1').error);
  for (const indices of [[], [-1], [3], [0, 1.5]]) {
    assert.ok(planInventoryBackup(summary, indices, '1').error);
  }
  for (const duration of ['', ' ', '0', '-1', 'Infinity', '168.01']) {
    assert.ok(planInventoryBackup(summary, [0], duration).error);
  }
});

test('counts each selected group once, including groups with zero daily hours', () => {
  const off = summarizeApplianceLoads([{ ...rows[0], watts: '7.5', hours: '0' }]);
  assert.deepEqual(planInventoryBackup(off, [0, 0], '168'), {
    loadWatts: 37.5, hours: 168, outageWh: 6300,
  });
});

test('honors the capacity planner load ceiling', () => {
  const row = { ...rows[0], watts: '100000', quantity: '1' };
  assert.equal(planInventoryBackup(summarizeApplianceLoads([row]), [0], '1').outageWh, 100000);
  assert.ok(planInventoryBackup(summarizeApplianceLoads([row, row]), [0, 1], '1').error);
});
