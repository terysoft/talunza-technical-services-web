'use client';
import {useState} from 'react';
import {estimateBatteryRuntime} from '../../../src/domain/battery-runtime.mjs';
const fields=[['voltage','Nominal battery voltage (V)','25.6'],['capacityAh','Total battery bank capacity (Ah)','100'],['usable','Assumed usable capacity (%)','80'],['efficiency','Assumed inverter efficiency (%)','90'],['loadWatts','Constant AC load (W)','200']] as const;
export default function BatteryRuntimeCalculator(){
 const [values,setValues]=useState<Record<string,string>>(Object.fromEntries(fields.map(([key,,value])=>[key,value])));
 const [ready,setReady]=useState(false);
 const result=estimateBatteryRuntime({voltage:Number(values.voltage),capacityAh:Number(values.capacityAh),usableFraction:Number(values.usable)/100,efficiency:Number(values.efficiency)/100,loadWatts:Number(values.loadWatts)});
 const fmt=(n:number)=>n.toLocaleString('en-GB',{maximumFractionDigits:2});
 return <section aria-labelledby="runtime-heading" style={{maxWidth:760,margin:'0 auto 2rem',padding:'clamp(1rem,4vw,2rem)',background:'#fff',border:'1px solid #d8e2e1',borderRadius:'1.25rem'}}>
 <h2 id="runtime-heading" style={{fontSize:'1.65rem',letterSpacing:'-.03em'}}>Battery backup time estimator</h2>
 <p>Explore a fictional example or enter verified battery-bank ratings and your own assumptions. The calculator runs on this page without AI, sends no calculation data, and is not a system design or quotation.</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,220px),1fr))',gap:'.8rem'}}>
 {fields.map(([key,label])=><label key={key} htmlFor={'runtime-'+key} style={{display:'grid',gap:'.3rem',fontWeight:600}}>{label}<input id={'runtime-'+key} type="number" inputMode="decimal" step="any" value={values[key]} onChange={e=>{setValues(old=>({...old,[key]:e.target.value}));setReady(false)}} style={{width:'100%',minHeight:48,padding:'.65rem',fontSize:16,border:'1px solid #b9c9cc',borderRadius:'.55rem'}}/></label>)}
 </div>
 <button type="button" onClick={()=>setReady(true)} style={{marginTop:'1rem',minHeight:48,padding:'.7rem 1.2rem',background:'#164e43',color:'white',border:0,borderRadius:'.55rem',fontWeight:700}}>Calculate estimate</button>
 <div role="status" aria-live="polite" style={{marginTop:'1rem'}}>
 {ready&&(result.status==='INVALID_INPUT'?<p>Enter positive numeric ratings and load, with capacity use and efficiency above zero and at most 100%.</p>:<div style={{background:'#edf5f1',padding:'1rem',borderRadius:'.65rem'}}><strong style={{fontSize:'1.6rem'}}>{fmt(result.runtimeHours)} hours estimated</strong><dl><dt>Nominal DC energy</dt><dd>{fmt(result.nominalWh)} Wh</dd><dt>Usable DC energy</dt><dd>{fmt(result.usableDcWh)} Wh</dd><dt>Estimated delivered AC energy</dt><dd>{fmt(result.deliveredAcWh)} Wh</dd></dl></div>)}
 </div>
 <p style={{fontSize:'.9rem'}}>Assumes a constant AC load, constant efficiency and no solar charging. Does not include extra inverter idle draw, cable losses, startup surges, aging, temperature or BMS limits. Check actual equipment and measurements with a qualified technician before purchase or installation. Unknown ratings must not be guessed.</p>
 </section>;
}
