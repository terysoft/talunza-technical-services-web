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
 return <section className="section" aria-labelledby="readiness-title">
  <div className="sectionHead"><h2 id="readiness-title">Screen your infrastructure needs</h2><p>Optional local calculation. Leave unknown values blank; enter zero for confirmed absent battery or UPS capacity. Evidence answers are self-reported, not verified. No personal details or credentials are needed.</p></div>
  <div className="serviceGrid">
   {numericFields.map(([key,label])=><label className="serviceCard" key={key}>{label}<input style={{display:'block',width:'100%',marginTop:8}} type="number" step="any" min="0" value={numbers[key]??''} onChange={e=>{setNumbers({...numbers,[key]:e.target.value});setResult(null);setError('')}} /></label>)}
   {evidenceFields.map(([key,label])=><label className="serviceCard" key={key}>{label}<select style={{display:'block',width:'100%',marginTop:8}} value={evidence[key]??''} onChange={e=>{setEvidence({...evidence,[key]:e.target.value});setResult(null);setError('')}}><option value="">Unknown / not assessed</option><option value="yes">Reported passed</option><option value="no">Reported failed</option></select></label>)}
  </div>
  <div className="actions"><button className="primary" type="button" onClick={calculate}>Calculate preliminary screen</button></div>
  <div aria-live="polite">
   {error&&<p>{error}</p>}
   {result&&<div className="serviceCard"><h3>{result.status.replaceAll('_',' ')}</h3>{result.required_nominal_wh!==null&&<p>Screening estimate: {Math.ceil(result.required_nominal_wh).toLocaleString('en-US')} Wh nominal battery storage.</p>}{result.blockers.length>0&&<><h4>Reported blockers</h4><ul>{result.blockers.map(x=><li key={x}>{x}</li>)}</ul></>}{result.unknowns.length>0&&<><h4>Missing evidence</h4><ul>{result.unknowns.map(x=><li key={x}>{x}</li>)}</ul></>}<p>Not an installation design, quote, compliance decision or approval. Actual equipment sizing, surge, temperature, ageing, protection, battery compatibility and site conditions require qualified review.</p></div>}
  </div>
 </section>
}
