'use client';
import {useState} from 'react';
import {assess, type ScreeningInput, type ScreeningResult} from './readiness.mjs';

const numericFields = [
 ['load_w','Measured or estimated load (W)'],
 ['autonomy_h','Required backup (hours)'],
 ['efficiency','Assumed conversion efficiency (0–1)'],
 ['usable_fraction','Assumed usable battery fraction (0–1)'],
 ['battery_wh','Existing nominal battery capacity (Wh)'],
 ['ups_continuous_w','UPS continuous output (W)']
] as const;
const evidenceFields = [
 ['backup_test','Backup restoration test'],
 ['ventilation_review','Ventilation review'],
 ['electrical_signoff','Qualified electrical sign-off'],
 ['network_failover_test','Network failover test']
] as const;
export default function Readiness(){
 const [numbers,setNumbers]=useState<Record<string,string>>({});
 const [evidence,setEvidence]=useState<Record<string,string>>({});
 const [result,setResult]=useState<ScreeningResult|null>(null);
 const [error,setError]=useState('');
 function calculate(){
  setResult(null);setError('');
  try {
   const entries=numericFields.map(([key])=>[key,numbers[key]?.trim()?Number(numbers[key]):null]);
   const checks=evidenceFields.map(([key])=>[key,evidence[key]==='yes'?true:evidence[key]==='no'?false:null]);
   setResult(assess(Object.fromEntries([...entries,...checks]) as unknown as ScreeningInput));
  }catch{setError('Enter positive finite load and backup hours. Enter efficiency and usable fraction above zero and at most 1. Enter zero for confirmed absent battery or UPS capacity, or leave unknown values blank.');}
 }
 return <section className="section engineeringSection" id="infrastructure-screen" aria-labelledby="readiness-title">
  <div className="engineeringWorkbench">
   <header className="engineeringHeading">
    <p className="eyebrow dark">Free planning tool · No account</p>
    <h2 id="readiness-title">Screen your infrastructure needs</h2>
    <p>Estimate storage and check reported readiness before buying equipment. Leave unknown values blank; zero means confirmed absent battery or UPS capacity. No personal details or credentials are needed.</p>
   </header>
   <div className="engineeringFlow" aria-label="Conceptual backup power flow, not a wiring diagram">
    <span><strong>Load</strong><small>Watts × hours</small></span><b aria-hidden="true">→</b>
    <span><strong>Energy</strong><small>Required AC Wh</small></span><b aria-hidden="true">→</b>
    <span><strong>Storage</strong><small>Allow for losses and usable capacity</small></span>
   </div>
   <fieldset className="engineeringFields"><legend>1. Power and storage</legend>
    <div className="engineeringInputs">
     {numericFields.map(([key,label])=><label key={key}>{label}<input type="number" inputMode="decimal" step="any" min="0" value={numbers[key]??''} placeholder="Unknown" onChange={e=>{setNumbers({...numbers,[key]:e.target.value});setResult(null);setError('')}} /></label>)}
    </div>
    <p className="engineeringHint">Enter efficiency and usable fraction as decimals: 0.9 = 90%, 0.8 = 80%. Use actual ratings and measured loads where possible.</p>
   </fieldset>
   <fieldset className="engineeringFields"><legend>2. Reported site evidence</legend>
    <div className="engineeringInputs">
     {evidenceFields.map(([key,label])=><label key={key}>{label}<select value={evidence[key]??''} onChange={e=>{setEvidence({...evidence,[key]:e.target.value});setResult(null);setError('')}}><option value="">Unknown / not assessed</option><option value="yes">Reported passed</option><option value="no">Reported failed</option></select></label>)}
    </div>
   </fieldset>
   <div className="engineeringActions"><button className="engineeringButton" type="button" onClick={calculate}>Calculate preliminary screen</button><button className="engineeringReset" type="button" onClick={()=>{setNumbers({});setEvidence({});setResult(null);setError('')}}>Reset</button></div>
   <div aria-live="polite" className="engineeringOutput">
    {error&&<p className="engineeringError">{error}</p>}
    {result&&<div className="engineeringResult" data-status={result.status}><h3>{result.status.replaceAll('_',' ')}</h3>{result.required_nominal_wh!==null&&<p>Screening estimate: {Math.ceil(result.required_nominal_wh).toLocaleString('en-US')} Wh nominal battery storage.</p>}{result.required_nominal_wh!==null&&numbers.battery_wh?.trim()&&<figure className="engineeringComparison"><figcaption>Reported capacity versus screening requirement</figcaption><div className="engineeringMeter" aria-hidden="true"><span style={{width:Math.min(100,Number(numbers.battery_wh)/result.required_nominal_wh*100)+'%'}}/></div><p>{Number(numbers.battery_wh).toLocaleString('en-US',{maximumFractionDigits:2})} Wh reported · full bar = estimated requirement</p></figure>}{result.blockers.length>0&&<><h4>Reported blockers</h4><ul>{result.blockers.map(x=><li key={x}>{x}</li>)}</ul></>}{result.unknowns.length>0&&<><h4>Missing evidence</h4><ul>{result.unknowns.map(x=><li key={x}>{x}</li>)}</ul></>}<p>Evidence is self-reported, not verified.</p></div>}
   </div>
   <p className="engineeringHint">Not an installation design, quote, compliance decision or approval. Actual equipment sizing, surge, temperature, ageing, protection, battery compatibility and site conditions require qualified review. Answers stay on this page.</p>
  </div>
 </section>
}
