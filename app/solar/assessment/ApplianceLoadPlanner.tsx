'use client';

import { useState } from 'react';
import { summarizeApplianceLoads, type ApplianceRow } from '../../../src/domain/appliance-load.mjs';
import { planInventoryBackup, type BackupTransfer } from '../../../src/domain/solar-backup-transfer.mjs';
import EnergyFlow from './EnergyFlow';
import styles from './studio.module.css';

type RatingSource = 'unverified' | 'illustrative' | 'nameplate' | 'measured';
type Row = ApplianceRow & { id: number; source: RatingSource };

const presets: ApplianceRow[] = [
  { name: 'LED lights', quantity: '4', watts: '10', hours: '5' },
  { name: 'Television', quantity: '1', watts: '60', hours: '3' },
  { name: 'Router', quantity: '1', watts: '12', hours: '8' },
];
const blank = (id: number): Row => ({ id, name: '', quantity: '1', watts: '', hours: '', source: 'unverified' });
const format = (n: number) => n > 0 && n < .01 ? '<0.01' : n.toLocaleString('en-GB', { maximumFractionDigits: 2 });

export default function ApplianceLoadPlanner({ onTransfer }: { onTransfer: (transfer: BackupTransfer) => void }) {
  const [rows, setRows] = useState<Row[]>([blank(1)]);
  const [nextId, setNextId] = useState(2);
  const [preset, setPreset] = useState('');
  const [show, setShow] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);
  const [duration, setDuration] = useState('');
  const [message, setMessage] = useState('');
  const result = summarizeApplianceLoads(rows);
  const transfer = planInventoryBackup(result, rows.flatMap((row, index) => selected.includes(row.id) ? [index] : []), duration);

  function updateRows(updated: Row[]) {
    setRows(updated);
    setShow(false);
    setMessage('');
  }

  function change(id: number, key: keyof ApplianceRow | 'source', value: string) {
    updateRows(rows.map(row => row.id === id ? { ...row, [key]: value } : row));
  }

  function addRow() {
    const example = presets[Number(preset)];
    const row: Row = preset !== '' && example ? { ...example, id: nextId, source: 'illustrative' } : blank(nextId);
    updateRows(preset !== '' && rows.length === 1 && !rows[0].name && !rows[0].watts && !rows[0].hours && rows[0].quantity === '1'
      ? [row] : [...rows, row]);
    setNextId(nextId + 1);
    setPreset('');
  }

  function replaceList(list: Row[]) {
    updateRows(list);
    setNextId(nextId + list.length);
    setSelected([]);
    setDuration('');
  }

  return <section className="engineeringWorkbench solarTool" aria-labelledby="appliance-load-heading">
    <header className="engineeringHeading"><h2 id="appliance-load-heading">Appliance inventory</h2></header>
    <p>Group identical appliances. Enter watts per appliance from the rating label or a measurement, and estimate running hours per day. For cycling loads use measured energy where possible. Preset ratings and hours are illustrative and editable.</p>
    <div className={styles.inventory}>
      <div>
        <div className={styles.inventoryHeader} aria-hidden="true">
          <span>Appliance</span><span>Qty.</span><span>W each</span><span>Hours/day</span><span>Watts source</span><span />
        </div>
        {rows.map((row, index) => <fieldset className={styles.row} key={row.id}>
          <legend>Appliance {index + 1}</legend>
          <div className={styles.rowFields}>
            <label><span>Appliance name</span><input value={row.name} maxLength={60} placeholder="e.g. Lights" onChange={e => change(row.id, 'name', e.target.value)} /></label>
            <label><span>Quantity</span><input type="number" min="1" max="100" step="1" inputMode="numeric" value={row.quantity} onChange={e => change(row.id, 'quantity', e.target.value)} /></label>
            <label><span>Watts per appliance</span><input type="number" min="0" max="100000" step="any" inputMode="decimal" value={row.watts} onChange={e => change(row.id, 'watts', e.target.value)} /></label>
            <label><span>Running hours per day</span><input type="number" min="0" max="24" step="any" inputMode="decimal" value={row.hours} onChange={e => change(row.id, 'hours', e.target.value)} /></label>
            <label><span>Watts source</span><select value={row.source} onChange={e => change(row.id, 'source', e.target.value)}>
              <option value="unverified">Unverified</option><option value="illustrative">Illustrative</option>
              <option value="nameplate">Nameplate</option><option value="measured">Measured</option>
            </select></label>
            {rows.length > 1 && <button className="engineeringReset" type="button" aria-label={'Remove appliance ' + (index + 1)} onClick={() => {
              setSelected(selected.filter(id => id !== row.id));
              updateRows(rows.filter(item => item.id !== row.id));
            }}>Remove</button>}
          </div>
        </fieldset>)}
        <div className={styles.addControls}>
          <label>New appliance<select value={preset} onChange={e => setPreset(e.target.value)}>
            <option value="">Blank appliance</option>
            {presets.map((item, index) => <option value={index} key={item.name}>{item.name} (illustrative)</option>)}
          </select></label>
          <button className="engineeringReset" type="button" disabled={rows.length >= 20} onClick={addRow}>Add appliance</button>
        </div>
        <div className="engineeringActions solarRuntimeActions">
          <button className="engineeringButton" type="button" onClick={() => setShow(true)}>Calculate appliance totals</button>
          <button className="engineeringReset" type="button" onClick={() => replaceList(presets.slice(0, 2).map((item, i) => ({ ...item, id: nextId + i, source: 'illustrative' })))}>Load fictional example</button>
          <button className="engineeringReset" type="button" onClick={() => replaceList([blank(nextId)])}>Clear list</button>
        </div>
      </div>
      <aside className={styles.summary} aria-labelledby="inventory-summary">
        <h3 id="inventory-summary">Energy summary</h3>
        <div aria-live="polite">
          {!show ? <p>Calculate totals to see daily consumption and plan an outage.</p> :
            result.status === 'INVALID_INPUT' ? <p className="engineeringError">Complete valid ratings, whole quantities and running hours for appliance rows {result.invalidRows.map(i => i + 1).join(', ')}. Totals are withheld until every row is valid.</p> :
            <div data-load-status={result.status}>
              <dl className="solarMetrics">
                <div><dt>Connected load (all running)</dt><dd>{format(result.connectedWatts)} W</dd></div>
                <div><dt>Estimated daily energy</dt><dd>{format(result.dailyWh / 1000)} kWh/day</dd><small>{format(result.dailyWh)} Wh/day</small></div>
              </dl>
              <figure className="engineeringComparison"><figcaption>Daily consumption by appliance group</figcaption>
                {result.items.map((item, index) => <div key={rows[index].id}>
                  <strong>{item.name} · {format(item.dailyWh)} Wh/day</strong>
                  <div className="engineeringMeter" aria-hidden="true"><span style={{ width: (result.dailyWh > 0 ? item.dailyWh / result.dailyWh * 100 : 0) + '%' }} /></div>
                </div>)}
              </figure>
            </div>}
        </div>
        {show && result.status === 'PLANNING_ONLY' && <div className={styles.outage}>
          <h3>Plan an outage</h3>
          <p>Select groups whose full quantities will run together continuously during the outage. Split a group in the inventory if only some units will run.</p>
          <fieldset>
            <legend>Simultaneous appliances</legend>
            {result.items.map((item, index) => {
              const { id } = rows[index];
              return <label key={id}><input type="checkbox" checked={selected.includes(id)} onChange={event => {
                setSelected(event.target.checked ? [...selected, id] : selected.filter(value => value !== id));
                setMessage('');
              }} /> <span>{item.name} · {format(item.connectedWatts)} W ({rows[index].source})</span></label>;
            })}
          </fieldset>
          <label>Outage duration (hours)<input type="number" min="0" max="168" step="any" inputMode="decimal" value={duration} onChange={e => { setDuration(e.target.value); setMessage(''); }} /></label>
          {'error' in transfer ? null : <EnergyFlow stages={[
            { title: 'Selected load', detail: format(transfer.loadWatts) + ' W' },
            { title: 'Outage', detail: format(transfer.hours) + ' hours' },
            { title: 'AC energy', detail: format(transfer.outageWh) + ' Wh' },
          ]} />}
          <p>Outage energy uses the selected wattage and outage duration. Peak demand, starting surges, power factor and cycling require separate assessment.</p>
          <div className="engineeringActions"><button type="button" className="engineeringButton" onClick={() => {
            if ('error' in transfer) {
              setMessage(transfer.error);
            } else {
              onTransfer(transfer);
              setMessage('Copied load and duration to battery capacity and load to runtime.');
            }
          }}>Apply to battery calculators</button></div>
          <p role="status">{message}</p>
        </div>}
      </aside>
    </div>
    <p className="engineeringHint">Inventory stays on this page. The transfer copies planning assumptions only. Any later inventory edits require applying the transfer again. Sharing a quotation or enquiry still requires your consent.</p>
  </section>;
}
