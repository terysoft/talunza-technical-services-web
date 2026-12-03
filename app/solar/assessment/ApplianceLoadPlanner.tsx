'use client';
import {useState} from 'react';
import {summarizeApplianceLoads,type ApplianceRow} from '../../../src/domain/appliance-load.mjs';
type Row=ApplianceRow&{id:number};
const example:Row[]=[{id:1,name:'LED lights',quantity:'4',watts:'10',hours:'5'},{id:2,name:'Television',quantity:'1',watts:'60',hours:'3'}];
const blank=(id:number):Row=>({id,name:'',quantity:'1',watts:'',hours:''});
const fmt=(n:number)=>n>0&&n<.01?'<0.01':n.toLocaleString('en-GB',{maximumFractionDigits:2});
export default function ApplianceLoadPlanner(){
 const [rows,setRows]=useState<Row[]>([blank(1)]);
 const [nextId,setNextId]=useState(2);
 const [show,setShow]=useState(false);
 const result=summarizeApplianceLoads(rows);
 function change(id:number,key:keyof ApplianceRow,value:string){setRows(old=>old.map(r=>r.id===id?{...r,[key]:value}:r));setShow(false)}
 function loadExample(){setRows(example.map(r=>({...r})));setNextId(3);setShow(false)}
 function clear(){setRows([blank(nextId)]);setNextId(n=>n+1);setShow(false)}
 return <section className="engineeringWorkbench solarTool" aria-labelledby="appliance-load-heading">
  <header className="engineeringHeading"><p className="eyebrow dark">Start here · Appliance inventory</p><h2 id="appliance-load-heading">What do you need to power?</h2></header>
  <p>List each group of identical appliances. Enter watts per appliance from a rating label or measurement, and estimated running hours per day. Do not guess missing ratings. For cycling loads use measured energy where possible; nameplate watts and estimated hours are only an approximation.</p>
  <div className="engineeringActions"><button className="engineeringReset" type="button" onClick={loadExample}>Load fictional example</button><button className="engineeringReset" type="button" onClick={clear}>Clear list</button></div>
  {rows.map((row,index)=><fieldset className="engineeringFields" key={row.id}><legend>Appliance {index+1}</legend>
   <div className="engineeringInputs">
    <label>Appliance name<input value={row.name} maxLength={60} placeholder="e.g. LED lights" onChange={e=>change(row.id,'name',e.target.value)}/></label>
    <label>Quantity<input type="number" min="1" max="100" step="1" inputMode="numeric" value={row.quantity} onChange={e=>change(row.id,'quantity',e.target.value)}/></label>
    <label>Watts per appliance<input type="number" min="0" max="100000" step="any" inputMode="decimal" value={row.watts} placeholder="Label or measurement" onChange={e=>change(row.id,'watts',e.target.value)}/></label>
    <label>Running hours per day<input type="number" min="0" max="24" step="any" inputMode="decimal" value={row.hours} placeholder="0–24" onChange={e=>change(row.id,'hours',e.target.value)}/></label>
   </div>
   {rows.length>1&&<div className="engineeringActions solarRuntimeActions"><button className="engineeringReset" type="button" aria-label={'Remove appliance '+(index+1)} onClick={()=>{setRows(old=>old.filter(r=>r.id!==row.id));setShow(false)}}>Remove appliance</button></div>}
  </fieldset>)}
  <div className="engineeringActions"><button className="engineeringReset" type="button" disabled={rows.length>=20} onClick={()=>{setRows(old=>[...old,blank(nextId)]);setNextId(n=>n+1);setShow(false)}}>Add appliance</button><button className="engineeringButton" type="button" onClick={()=>setShow(true)}>Calculate appliance totals</button></div>
  <div aria-live="polite" className="engineeringOutput">
   {show&&(result.status==='INVALID_INPUT'?<p className="engineeringError">Complete valid ratings, whole quantities and running hours for appliance rows {result.invalidRows.map(i=>i+1).join(', ')}. Totals are withheld until every row is valid.</p>:<div className="solarResult" data-load-status={result.status}>
    <dl className="solarMetrics"><div><dt>Connected load (if all run together)</dt><dd>{fmt(result.connectedWatts)} W</dd></div><div><dt>Estimated daily energy</dt><dd>{fmt(result.dailyWh/1000)} kWh/day</dd><small>{fmt(result.dailyWh)} Wh/day</small></div></dl>
    <figure className="engineeringComparison"><figcaption>Daily energy by appliance group</figcaption>{result.items.map((item,i)=><div key={rows[i].id}><strong>{item.name}: {fmt(item.dailyWh)} Wh/day</strong><div className="engineeringMeter" aria-hidden="true"><span style={{width:(result.dailyWh>0?item.dailyWh/result.dailyWh*100:0)+'%'}}/></div></div>)}</figure>
    <p>Connected load assumes every listed appliance runs at the entered rating at once. Daily energy does not describe simultaneous demand or the energy needed during a specific outage. Do not use these totals as an inverter or battery specification.</p>
    <p><a href="#solar-quote-planner">Continue to battery capacity planning</a> after identifying actual simultaneous AC load and required outage duration.</p>
   </div>)}
  </div>
  <p className="engineeringHint">No data is uploaded or saved. Startup surges, duty cycles, power factor, inverter losses and charging require separate assessment. This inventory is not automatically copied into a quotation or calculator.</p>
 </section>;
}
