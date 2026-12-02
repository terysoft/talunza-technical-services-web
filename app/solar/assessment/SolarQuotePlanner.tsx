'use client';
import {useState} from 'react';
import {solarQuoteConcept,buildSolarQuoteBrief,type SolarQuoteInput} from '../../../src/domain/solar-quote-concept.mjs';

export default function SolarQuotePlanner(){
 const [scope,setScope]=useState<SolarQuoteInput['scope']>('backup');
 const [voltage,setVoltage]=useState<SolarQuoteInput['voltage']>(25.6);
 const [load,setLoad]=useState('200');
 const [hours,setHours]=useState('8');
 const [usable,setUsable]=useState('80');
 const [efficiency,setEfficiency]=useState('90');
 const [share,setShare]=useState(false);
 const input={scope,voltage,loadWatts:Number(load),hours:Number(hours),usableFraction:Number(usable)/100,efficiency:Number(efficiency)/100};
 const result=solarQuoteConcept(input);
 const brief=buildSolarQuoteBrief(input);
 const fmt=(n:number)=>n.toLocaleString('en-GB',{maximumFractionDigits:2});
 const fields=[{label:'Assumed constant AC load (W)',value:load,set:setLoad},{label:'Required backup duration (hours)',value:hours,set:setHours},{label:'Usable battery energy (%)',value:usable,set:setUsable},{label:'Inverter efficiency (%)',value:efficiency,set:setEfficiency}];
 const control={width:'100%',minWidth:0,minHeight:48,padding:'.6rem',fontSize:16,border:'1px solid #8397ad',borderRadius:'.5rem',background:'#fff',color:'#08295c'} as const;
 return <section aria-labelledby="solar-quote-planner" style={{maxWidth:760,margin:'0 auto 2rem',padding:'clamp(1rem,4vw,2rem)',border:'1px solid #d8e0ea',borderRadius:'1rem',background:'#fff',color:'#08295c'}}>
  <h2 id="solar-quote-planner">Explore your energy requirement</h2>
  <p>Work backwards from the load and backup time you need. Example values are illustrative; enter measured or verified values before sharing. This is not an equipment recommendation.</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,200px),1fr))',gap:'.8rem'}}>
   <label>Goal<select value={scope} style={control} onChange={e=>{setShare(false);setScope(e.target.value as SolarQuoteInput['scope'])}}><option value="backup">Backup</option><option value="off-grid">Off-grid autonomy concept</option><option value="upgrade">Upgrade existing system</option></select></label>
   <label>Illustrative battery voltage<select value={voltage} style={control} onChange={e=>{setShare(false);setVoltage(Number(e.target.value) as SolarQuoteInput['voltage'])}}><option value="12.8">12.8 V</option><option value="25.6">25.6 V</option><option value="51.2">51.2 V</option></select></label>
   {fields.map(f=><label key={f.label}>{f.label}<input type="number" inputMode="decimal" step="any" value={f.value} style={control} onChange={e=>{setShare(false);f.set(e.target.value)}}/></label>)}
  </div>
  <div aria-live="polite" style={{margin:'1rem 0'}}>
   {result.status==='PLANNING_ONLY'?<>
    <div style={{padding:'1rem',background:'#edf5f1',borderRadius:'.6rem'}}>
     <p style={{margin:0,fontSize:'.85rem'}}>Mathematical nominal battery energy requirement</p><strong style={{fontSize:'1.75rem'}}>{fmt(result.nominalWh/1000)} kWh</strong>
     <p>At the illustrative {voltage} V: {fmt(result.nominalAh)} Ah. Required AC energy: {fmt(result.deliveredAcWh/1000)} kWh.</p>
     <div aria-hidden="true" style={{height:16,background:'#d8e0ea',borderRadius:4,overflow:'hidden'}}><div style={{height:'100%',background:'#08764f',width:(result.deliveredAcWh/result.nominalWh*100)+'%'}}/></div>
     <p style={{fontSize:'.85rem'}}>Green = required AC energy; full bar = nominal DC energy under the assumptions. No charging or additional system losses are included.</p>
    </div>
    <details><summary style={{minHeight:48,padding:'.7rem 0',fontWeight:700,cursor:'pointer'}}>Before selecting equipment</summary><ul>{result.gates.map(g=><li key={g}>{g}</li>)}</ul></details>
    {brief&&<><details><summary style={{minHeight:48,padding:'.7rem 0',fontWeight:700,cursor:'pointer'}}>Preview private quotation request</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',font:'inherit',fontSize:'.85rem'}}>{brief}</pre></details>
     <label style={{display:'flex',alignItems:'center',gap:'.6rem',minHeight:48}}><input type="checkbox" checked={share} onChange={e=>setShare(e.target.checked)}/> I choose to share these assumptions for a private assessment and quotation.</label>
     {share&&<a href={'https://wa.me/263777323918?text='+encodeURIComponent(brief)} target="_blank" rel="noopener noreferrer" style={{display:'inline-flex',alignItems:'center',minHeight:48,background:'#08764f',color:'#fff',padding:'.65rem 1rem',borderRadius:'.5rem',fontWeight:700}}>Review on WhatsApp</a>}
    </>}
   </>:<p>Enter positive load and duration (up to 168 hours), and percentages greater than zero and at most 100%.</p>}
  </div>
  <p style={{fontSize:'.85rem'}}>No information is sent automatically. Site design, startup loads, actual battery discharge limits, PV recharge, safety, supply and installation pricing require separate verification.</p>
 </section>;
}
