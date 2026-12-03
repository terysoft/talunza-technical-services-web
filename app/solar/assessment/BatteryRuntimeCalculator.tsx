'use client';
import {useState} from 'react';
import type { BackupTransfer } from '../../../src/domain/solar-backup-transfer.mjs';
import {estimateBatteryRuntime} from '../../../src/domain/battery-runtime.mjs';
const fields=[['voltage','Nominal battery voltage (V)','25.6'],['capacityAh','Total battery bank capacity (Ah)','100'],['usable','Assumed usable capacity (%)','80'],['efficiency','Assumed inverter efficiency (%)','90'],['loadWatts','Constant AC load (W)','200']] as const;
export default function BatteryRuntimeCalculator({ transfer }: { transfer: BackupTransfer | null }){
 const [values,setValues]=useState<Record<string,string>>(Object.fromEntries(fields.map(([key,,value])=>[key,value])));
 const [ready,setReady]=useState(false);
 const [applied, setApplied] = useState(transfer);
 const [fromInventory, setFromInventory] = useState(false);
 if (transfer && transfer !== applied) {
  setApplied(transfer);
  setFromInventory(true);
  setValues({ ...values, loadWatts: String(transfer.loadWatts) });
  setReady(false);
 }
 const result=estimateBatteryRuntime({voltage:Number(values.voltage),capacityAh:Number(values.capacityAh),usableFraction:Number(values.usable)/100,efficiency:Number(values.efficiency)/100,loadWatts:Number(values.loadWatts)});
 const fmt=(n:number)=>n>0&&n<0.01?'<0.01':n.toLocaleString('en-GB',{maximumFractionDigits:2});
 return <section className="engineeringWorkbench solarTool" aria-labelledby="runtime-heading">
 <header className="engineeringHeading"><p className="eyebrow dark">Estimate runtime</p><h2 id="runtime-heading">How long will your battery last?</h2></header>
 <p>Explore a fictional example or enter verified battery-bank ratings and your own assumptions. The calculator runs on this page without AI, sends no calculation data, and is not a system design or quotation.</p>
 {fromInventory && <p className="engineeringHint">Inventory load applied as a constant load assumption. Runtime is calculated from the battery ratings below.</p>}
 <div className="engineeringInputs">
 {fields.map(([key,label])=><label key={key} htmlFor={'runtime-'+key} style={{display:'grid',gap:'.3rem',fontWeight:600}}>{label}<input id={'runtime-'+key} type="number" inputMode="decimal" step="any" value={values[key]} onChange={e=>{setValues(old=>({...old,[key]:e.target.value}));if(key==='loadWatts')setFromInventory(false);setReady(false)}} style={{width:'100%',minHeight:48,padding:'.65rem',fontSize:16,border:'1px solid #b9c9cc',borderRadius:'.55rem'}}/></label>)}
 </div>
 <div className="engineeringActions solarRuntimeActions"><button className="engineeringButton" type="button" onClick={()=>setReady(true)}>Calculate estimate</button><button className="engineeringReset" type="button" onClick={()=>{setValues(Object.fromEntries(fields.map(([key,,value])=>[key,value])));setFromInventory(false);setReady(false)}}>Reset example</button></div>
 <div role="status" aria-live="polite" style={{marginTop:'1rem'}}>
 {ready&&(result.status==='INVALID_INPUT'?<p>Enter positive numeric ratings and load, with capacity use and efficiency above zero and at most 100%.</p>:<div className="solarResult"><strong style={{fontSize:'1.6rem',color:'#08295c'}}>{fmt(result.runtimeHours)} hours estimated</strong>
 <p style={{fontSize:'.9rem',margin:'.3rem 0 1rem'}}>At the entered constant AC load, without solar charging.</p>
 <figure style={{margin:0}}>
 <figcaption style={{fontWeight:700,marginBottom:'.7rem'}}>Where the battery energy goes</figcaption>
 <dl style={{display:'grid',gap:'.85rem',margin:0}}>
 {([
   {label:'Nominal DC energy',wh:result.nominalWh,color:'#1d5fd6',detail:'Total rated energy before limits.'},
   {label:'Usable DC energy',wh:result.usableDcWh,color:'#08764f',detail:'Energy within your assumed usable fraction.'},
   {label:'Estimated delivered AC energy',wh:result.deliveredAcWh,color:'#5b46c6',detail:'Energy after the assumed inverter conversion loss.'}
 ]).map(stage=>{
   const percent=Math.min(100,Math.max(0,stage.wh/result.nominalWh*100));
   return <div key={stage.label} style={{minWidth:0}}>
     <dt style={{fontWeight:700}}>{stage.label}</dt>
     <dd style={{margin:'.2rem 0 0'}}>
       <strong>{fmt(stage.wh)} Wh</strong> <span style={{fontSize:'.85rem'}}>({fmt(percent)}% of nominal)</span>
       <div aria-hidden="true" style={{height:18,background:'#d8e0ea',borderRadius:4,overflow:'hidden',margin:'.35rem 0',border:'1px solid #a6b6c3'}}>
         <div style={{height:'100%',width:percent+'%',background:stage.color}}/>
       </div>
       <span style={{fontSize:'.85rem',color:'#405765'}}>{stage.detail}</span>
     </dd>
   </div>;
 })}
 </dl>
 <p style={{fontSize:'.85rem',margin:'.8rem 0 0'}}>All three bars use nominal battery energy as the same 100% reference. The unusable portion is not the same as inverter conversion loss.</p>
 </figure></div>)}
 </div>
 <p style={{fontSize:'.9rem'}}>Assumes a constant AC load, constant efficiency and no solar charging. Does not include extra inverter idle draw, cable losses, startup surges, aging, temperature or BMS limits. Check actual equipment and measurements with a qualified technician before purchase or installation. Unknown ratings must not be guessed.</p>
 </section>;
}
