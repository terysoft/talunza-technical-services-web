'use client';
import {useState} from 'react';
import EnergyFlow from './EnergyFlow';
import type { BackupTransfer } from '../../../src/domain/solar-backup-transfer.mjs';
import {solarQuoteConcept,buildSolarQuoteBrief,type SolarQuoteInput} from '../../../src/domain/solar-quote-concept.mjs';

export default function SolarQuotePlanner({ transfer }: { transfer: BackupTransfer | null }){
 const [scope,setScope]=useState<SolarQuoteInput['scope']>('backup');
 const [voltage,setVoltage]=useState<SolarQuoteInput['voltage']>(25.6);
 const [load,setLoad]=useState('200');
 const [hours,setHours]=useState('8');
 const [usable,setUsable]=useState('80');
 const [efficiency,setEfficiency]=useState('90');
 const [share,setShare]=useState(false);
 const [applied, setApplied] = useState(transfer);
 const [fromInventory, setFromInventory] = useState(false);
 if (transfer && transfer !== applied) {
  setApplied(transfer);
  setFromInventory(true);
  setScope('backup');
  setLoad(String(transfer.loadWatts));
  setHours(String(transfer.hours));
  setShare(false);
 }
 const input={scope,voltage,loadWatts:Number(load),hours:Number(hours),usableFraction:Number(usable)/100,efficiency:Number(efficiency)/100};
 const result=solarQuoteConcept(input);
 const baseBrief=buildSolarQuoteBrief(input);
 const brief=baseBrief && fromInventory
  ? baseBrief + '\nLoad or duration uses inventory planning assumptions. Ratings may be illustrative and require verification.'
  : baseBrief;
 const fmt=(n:number)=>n.toLocaleString('en-GB',{maximumFractionDigits:2});
 const fields=[{label:'Assumed constant AC load (W)',value:load,set:setLoad},{label:'Required backup duration (hours)',value:hours,set:setHours},{label:'Usable battery energy (%)',value:usable,set:setUsable},{label:'Inverter efficiency (%)',value:efficiency,set:setEfficiency}];
 const control={width:'100%',minWidth:0,minHeight:48,padding:'.6rem',fontSize:16,border:'1px solid #8397ad',borderRadius:'.5rem',background:'#fff',color:'#08295c'} as const;
 return <section className="engineeringWorkbench solarTool" aria-labelledby="solar-quote-planner">
  <header className="engineeringHeading"><p className="eyebrow dark">Plan capacity</p><h2 id="solar-quote-planner">How much battery energy do you need?</h2></header>
  <p>Work backwards from the load and backup time you need. Example values are illustrative; enter measured or verified values before sharing. This is not an equipment recommendation.</p>
  <EnergyFlow stages={[
   { title: 'Load', detail: 'Watts × outage hours' },
   { title: 'AC energy', detail: 'Energy delivered to appliances' },
   { title: 'Battery energy', detail: 'Allow for usable capacity and inverter losses' },
  ]} />
  {fromInventory && <p className="engineeringHint">Inventory assumptions applied. Verify the load and duration before sharing.</p>}
  <div className="engineeringInputs">
   <label>Goal<select value={scope} style={control} onChange={e=>{setShare(false);setScope(e.target.value as SolarQuoteInput['scope'])}}><option value="backup">Backup</option><option value="off-grid">Off-grid autonomy concept</option><option value="upgrade">Upgrade existing system</option></select></label>
   <label>Illustrative battery voltage<select value={voltage} style={control} onChange={e=>{setShare(false);setVoltage(Number(e.target.value) as SolarQuoteInput['voltage'])}}><option value="12.8">12.8 V</option><option value="25.6">25.6 V</option><option value="51.2">51.2 V</option></select></label>
   {fields.map(f=><label key={f.label}>{f.label}<input type="number" inputMode="decimal" step="any" value={f.value} style={control} onChange={e=>{setShare(false);f.set(e.target.value)}}/></label>)}
  </div>
  <div aria-live="polite" style={{margin:'1rem 0'}}>
   {result.status==='PLANNING_ONLY'?<>
    <div className="solarResult" data-solar-status={result.status}>
     <p style={{margin:0,fontSize:'.85rem'}}>Mathematical nominal battery energy requirement</p><strong style={{fontSize:'1.75rem'}}>{fmt(result.nominalWh/1000)} kWh</strong>
     <dl className="solarMetrics"><div><dt>At illustrative {voltage} V</dt><dd>{fmt(result.nominalAh)} Ah</dd></div><div><dt>Required AC energy</dt><dd>{fmt(result.deliveredAcWh/1000)} kWh</dd></div></dl>
     <div aria-hidden="true" style={{height:16,background:'#d8e0ea',borderRadius:4,overflow:'hidden'}}><div style={{height:'100%',background:'#08764f',width:(result.deliveredAcWh/result.nominalWh*100)+'%'}}/></div>
     <p style={{fontSize:'.85rem'}}>Green = required AC energy; full bar = nominal DC energy under the assumptions. No charging or additional system losses are included.</p>
    </div>
    <details><summary style={{minHeight:48,padding:'.7rem 0',fontWeight:700,cursor:'pointer'}}>Before selecting equipment</summary><ul>{result.gates.map(g=><li key={g}>{g}</li>)}</ul></details>
    {brief&&<><details><summary style={{minHeight:48,padding:'.7rem 0',fontWeight:700,cursor:'pointer'}}>Preview private quotation request</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',font:'inherit',fontSize:'.85rem'}}>{brief}</pre></details>
     <label style={{display:'flex',alignItems:'center',gap:'.6rem',minHeight:48}}><input type="checkbox" checked={share} onChange={e=>setShare(e.target.checked)}/> I choose to share these assumptions for a private assessment and quotation.</label>
     {share&&<a href={'https://wa.me/263777323918?text='+encodeURIComponent(brief)} target="_blank" rel="noopener noreferrer" style={{display:'inline-flex',alignItems:'center',minHeight:48,background:'#08764f',color:'#fff',padding:'.65rem 1rem',borderRadius:'.5rem',fontWeight:700}}>Review on WhatsApp</a>}
    </>}
   </>:<p className="engineeringError" data-solar-status={result.status}>Enter positive load (up to 100,000 W) and duration (up to 168 hours), and percentages greater than zero and at most 100%.</p>}
  </div>
  <p style={{fontSize:'.85rem'}}>No information is sent automatically. Site design, startup loads, actual battery discharge limits, PV recharge, safety, supply and installation pricing require separate verification.</p>
 </section>;
}
