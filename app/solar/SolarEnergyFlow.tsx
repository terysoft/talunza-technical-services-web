'use client';

import { useState } from 'react';

const examples = {
  day: { title: 'Daytime: enough sunlight for the load', source: 'Solar panels', sourceDetail: 'Sunlight becomes DC electricity', control: 'Solar charge controller / MPPT', controlDetail: 'Manages solar input', branch: 'Surplus may charge the battery', explanation: 'Solar energy can supply the inverter and charge a compatible battery when there is surplus and charging is permitted.' },
  night: { title: 'Night: battery backup', source: 'Battery bank', sourceDetail: 'Stored energy supplies DC electricity', control: 'DC power path', controlDetail: 'Battery supplies the inverter within its limits', branch: 'Solar input is unavailable at night', explanation: 'The battery can supply the inverter until its usable energy or operating limits are reached. Runtime depends on the actual load.' },
} as const;

export default function SolarEnergyFlow() {
  const [mode, setMode] = useState<'day' | 'night'>('day');
  const example = examples[mode];
  return (
    <figure aria-labelledby="solar-flow-heading" style={{margin:0, padding:'clamp(1rem, 3vw, 1.5rem)', border:'1px solid #d8e0ea', borderRadius:'1rem', background:'#f6f9f8', color:'#08295c', minWidth:0}}>
      <figcaption id="solar-flow-heading" style={{fontSize:'1.3rem', fontWeight:800}}>How solar energy reaches your appliances</figcaption>
      <p style={{fontSize:'.9rem'}}>Illustrative DC-coupled battery system. Choose an operating condition.</p>
      <fieldset style={{border:0, margin:'0 0 1rem', padding:0, display:'flex', flexWrap:'wrap', gap:'.7rem', minWidth:0}}>
        <legend style={{fontWeight:700, marginBottom:'.4rem'}}>Operating condition</legend>
        {(['day','night'] as const).map(value=><label key={value} style={{display:'inline-flex', alignItems:'center', gap:'.5rem', minHeight:48, padding:'.5rem .8rem', border:'1px solid #8397ad', borderRadius:'.5rem', background:mode===value?'#e2e9f5':'#fff', cursor:'pointer'}}>
          <input type="radio" name="solar-flow-mode" value={value} checked={mode===value} onChange={()=>setMode(value)}/>{value==='day'?'Daytime':'Night'}
        </label>)}
      </fieldset>
      <div aria-live="polite">
        <strong>{example.title}</strong>
        <ol style={{listStyle:'none', margin:'.8rem 0', padding:0, display:'grid', gap:'.35rem'}}>
          {[
            [example.source,example.sourceDetail],
            [example.control,example.controlDetail],
            ['Inverter','Converts DC into AC electricity'],
            ['AC appliances','Use electricity within system limits'],
          ].map(([label,detail],index)=><li key={index}>
            {index>0&&<div aria-hidden="true" style={{textAlign:'center',color:'#5b46c6',fontWeight:800,marginBottom:'.35rem'}}>↓</div>}
            <div style={{padding:'.65rem .85rem',background:'#fff',border:'1px solid #d8e0ea',borderLeft:'4px solid '+(index<2?'#08764f':'#5b46c6'),borderRadius:'.5rem'}}>
              <strong>{label}</strong><div style={{fontSize:'.85rem',color:'#405765'}}>{detail}</div>
            </div>
            {index===1&&<p style={{fontSize:'.85rem',margin:'.35rem 0 0',padding:'.4rem .65rem',border:'1px dashed #8397ad',borderRadius:'.4rem'}}>{mode==='day'?'↳ ':''}{example.branch}</p>}
          </li>)}
        </ol>
        <p style={{fontSize:'.9rem',margin:'.7rem 0'}}>{example.explanation}</p>
      </div>
      <p style={{fontSize:'.82rem',color:'#405765'}}>Conceptual energy flow, not a wiring diagram. Grid input, protection devices, disconnects, earthing and detailed battery management are omitted. Hybrid units may combine functions; other configurations differ. Actual behaviour depends on equipment, settings and conditions.</p>
      <a href="./assessment/" style={{display:'inline-flex',alignItems:'center',minHeight:48,color:'#1d5fd6',fontWeight:700,textDecoration:'underline'}}>Estimate battery backup time →</a>
    </figure>
  );
}
