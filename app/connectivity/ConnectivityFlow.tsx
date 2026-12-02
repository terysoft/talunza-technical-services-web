'use client';

import {useState} from 'react';
import {configureNetwork,type NetworkRequirements} from '../../src/domain/connect-config.mjs';

const presets = {
 home:{label:'Home',packageId:'home',source:'existing',access:'private',coverage:'indoor',remote:false,tier:'economy'},
 hotspot:{label:'Hotspot',packageId:'hotspot',source:'new-starlink',access:'voucher',coverage:'outdoor',remote:false,tier:'economy'},
 school:{label:'School',packageId:'school',source:'existing',access:'segmented',coverage:'both',remote:false,tier:'balanced'},
 remote:{label:'Remote link',packageId:'remote',source:'existing',access:'private',coverage:'outdoor',remote:true,tier:'balanced'},
} as const;
type Preset=keyof typeof presets;
const choices:Preset[]=['home','hotspot','school','remote'];
const fields=[
 {key:'source',label:'Internet source',options:[['new-starlink','I need Starlink'],['existing','I have internet already'],['lte','Assess LTE'],['unknown','Not sure']]},
 {key:'access',label:'Who can connect?',options:[['private','Private network'],['voucher','Voucher / controlled access'],['segmented','Separate staff, learner or guest access']]},
 {key:'coverage',label:'Coverage required',options:[['indoor','Indoor Wi-Fi'],['outdoor','Outdoor Wi-Fi'],['both','Indoor and outdoor'],['wired','Wired devices only']]},
 {key:'tier',label:'Equipment preference',options:[['economy','Economy — reuse first'],['balanced','Balanced'],['capacity','Higher capacity']]},
] as const;

export default function ConnectivityFlow(){
 const [requirements,setRequirements]=useState<NetworkRequirements>({...presets.hotspot});
 const [preset,setPreset]=useState<Preset|null>('hotspot');
 const result=configureNetwork(requirements);
 const change=<K extends keyof NetworkRequirements>(key:K,value:NetworkRequirements[K])=>{setPreset(null);setRequirements(old=>({...old,[key]:value}));};
 const packageId=requirements.remote?'remote':requirements.access==='voucher'?'hotspot':requirements.access==='segmented'?'school':requirements.coverage==='outdoor'||requirements.coverage==='both'?'business':'home';
 return <figure style={{margin:0,padding:'clamp(1rem,3vw,1.5rem)',minWidth:0,color:'#08295c',background:'#f6f9f8',border:'1px solid #d8e0ea',borderRadius:'1rem'}}>
  <figcaption style={{fontWeight:800,fontSize:'1.25rem'}}>Design your connectivity concept</figcaption>
  <p style={{fontSize:'.9rem'}}>Start with an example, then change individual requirements. No account, AI call or automatic enquiry.</p>
  <fieldset style={{border:0,padding:0,margin:'.75rem 0',minWidth:0,display:'flex',flexWrap:'wrap',gap:'.5rem'}}>
   <legend style={{fontWeight:700,marginBottom:'.4rem'}}>Starting example</legend>
   {choices.map(key=><label key={key} style={{display:'inline-flex',alignItems:'center',gap:'.4rem',padding:'.45rem .7rem',minHeight:48,border:'1px solid #8397ad',borderRadius:'.5rem',background:preset===key?'#e2e9f5':'#fff',cursor:'pointer'}}><input type="radio" name="connect-flow" checked={preset===key} onChange={()=>{setPreset(key);setRequirements({...presets[key]});}}/>{presets[key].label}</label>)}
  </fieldset>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,180px),1fr))',gap:'.7rem'}}>
   {fields.map(field=><label key={field.key} style={{display:'grid',gap:'.25rem',fontWeight:700,fontSize:'.9rem',minWidth:0}}>{field.label}<select value={requirements[field.key]} onChange={e=>change(field.key,e.target.value as NetworkRequirements[typeof field.key])} style={{width:'100%',minWidth:0,minHeight:48,fontSize:16,border:'1px solid #8397ad',background:'#fff',color:'#08295c',borderRadius:'.4rem',padding:'.4rem'}}>{field.options.map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></label>)}
  </div>
  <label style={{display:'flex',alignItems:'center',gap:'.5rem',minHeight:48,fontWeight:700,margin:'.5rem 0'}}><input type="checkbox" checked={requirements.remote} onChange={e=>change('remote',e.target.checked)}/> Extend internet to another site</label>
  <div aria-live="polite">
   {result.status==='CONCEPT_ONLY'?<>
    <p style={{fontWeight:800,margin:'.6rem 0'}}>Your required network functions</p>
    <ul style={{listStyle:'none',padding:0,margin:0,display:'grid',gap:'.4rem'}}>
     {result.roles.map(role=><li key={role.id} style={{padding:'.65rem .8rem',border:'1px solid #d8e0ea',borderLeft:'4px solid '+(role.id==='source'?'#1d5fd6':role.id==='gateway'?'#5b46c6':'#08764f'),borderRadius:'.45rem',background:'#fff'}}><strong>{role.label}</strong><div style={{fontSize:'.86rem',color:'#405765'}}>{role.reason}</div></li>)}
    </ul>
    <p style={{fontSize:'.9rem'}}><strong>Equipment selection:</strong> {result.preference}</p>
    <details><summary style={{cursor:'pointer',minHeight:48,padding:'.65rem 0',fontWeight:700}}>What must be verified before quoting?</summary><ul style={{paddingLeft:'1.2rem',fontSize:'.85rem'}}>{result.gates.map(g=><li key={g}>{g}</li>)}</ul></details>
    <a href={'#'+packageId} style={{display:'inline-flex',alignItems:'center',minHeight:48,color:'#1d5fd6',fontWeight:700,textDecoration:'underline'}}>Explore a related package →</a>
   </>:<p>Choose valid requirements to continue.</p>}
  </div>
  <p style={{fontSize:'.82rem',color:'#405765',margin:'.6rem 0 0'}}>Concept only: functions may be combined in one compatible device. Not an equipment list, coverage prediction or live network. Actual hardware, quantities, prices, throughput and permitted use require verification and a private quotation.</p>
 </figure>;
}
