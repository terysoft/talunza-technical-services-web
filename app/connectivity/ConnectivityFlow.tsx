'use client';

import {useState} from 'react';

const scenarios = {
  home: {label:'Home', packageId:'home', nodes:[['Internet source','Starlink or compatible existing service'],['Router','Manages the local network'],['Wi-Fi access points','Wired or suitable mesh distribution'],['Home devices','Phones, computers and televisions']], survey:'Check building materials, room layout, cable paths, power and device demand.'},
  hotspot: {label:'Hotspot', packageId:'hotspot', nodes:[['Internet source','Suitable service plan and lawful use'],['Managed gateway','Authentication, voucher and usage policies'],['Access points','Distribute controlled Wi-Fi to customers'],['Customer devices','Connect through the managed network']], survey:'Confirm provider terms, regulatory requirements, expected concurrent users, capacity, power and site coverage before commercial operation.'},
  school: {label:'School', packageId:'school', nodes:[['Internet source','Available upstream service'],['Managed router and switch','Network policies and compatible PoE distribution'],['Managed access points','Coverage by classroom and outdoor area'],['Staff, learners and guests','Separate authorised network access']], survey:'Check classroom layouts, concurrent devices, cable paths, network separation, safe power and institutional approval.'},
  remote: {label:'Remote link', packageId:'remote', nodes:[['Internet source and router','At the connected site'],['Point-to-point bridge pair','Dedicated backhaul between surveyed sites'],['Receiving-site access point','Distributes local Wi-Fi at the far end'],['Remote devices','Use the receiving network']], survey:'Check both endpoints, line of sight and Fresnel clearance, interference, lawful frequency use, mounting, weather and reliable power.'},
} as const;

type Scenario = keyof typeof scenarios;
const choices:Scenario[] = ['home','hotspot','school','remote'];

export default function ConnectivityFlow(){
 const [mode,setMode]=useState<Scenario>('home');
 const example=scenarios[mode];
 return <figure style={{margin:0,padding:'clamp(1rem,3vw,1.5rem)',minWidth:0,color:'#08295c',background:'#f6f9f8',border:'1px solid #d8e0ea',borderRadius:'1rem'}}>
  <figcaption style={{fontWeight:800,fontSize:'1.25rem'}}>See how a connection becomes a network</figcaption>
  <fieldset style={{border:0,padding:0,margin:'.75rem 0',minWidth:0,display:'flex',flexWrap:'wrap',gap:'.5rem'}}>
   <legend style={{fontWeight:700,marginBottom:'.4rem'}}>Choose your use case</legend>
   {choices.map(key=><label key={key} style={{display:'inline-flex',alignItems:'center',gap:'.4rem',padding:'.45rem .7rem',minHeight:48,border:'1px solid #8397ad',borderRadius:'.5rem',background:mode===key?'#e2e9f5':'#fff',cursor:'pointer'}}><input type="radio" name="connect-flow" checked={mode===key} onChange={()=>setMode(key)}/>{scenarios[key].label}</label>)}
  </fieldset>
  <div aria-live="polite">
   <ol style={{listStyle:'none',padding:0,margin:0,display:'grid',gap:'.35rem'}}>
    {example.nodes.map(([name,description],i)=><li key={name}>
      {i>0&&<div aria-hidden="true" style={{textAlign:'center',color:'#5b46c6',fontWeight:800}}>↓</div>}
      <div style={{padding:'.6rem .8rem',border:'1px solid #d8e0ea',borderLeft:'4px solid '+(i===0?'#1d5fd6':i===1?'#5b46c6':'#08764f'),borderRadius:'.45rem',background:'#fff'}}><strong>{name}</strong><div style={{fontSize:'.86rem',color:'#405765'}}>{description}</div></div>
    </li>)}
   </ol>
   <p style={{fontSize:'.9rem',margin:'.8rem 0'}}><strong>What we survey:</strong> {example.survey}</p>
   <a href={'#'+example.packageId} style={{display:'inline-flex',alignItems:'center',minHeight:48,color:'#1d5fd6',fontWeight:700,textDecoration:'underline'}}>Explore the relevant package →</a>
  </div>
  <p style={{fontSize:'.82rem',color:'#405765',margin:0}}>Illustrative topology, not an equipment list, coverage prediction or live network. Actual throughput, distance, hardware and permitted use depend on the site and service terms. Functions may be combined in one compatible device.</p>
 </figure>;
}
