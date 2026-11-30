// Synthetic contract spike, deliberately not a production API or authorization layer.
export function projectPassport(snapshot,context,asOf){
  // Synthetic contract spike only: production callers require real server-side authorization.
  const deny=()=>({status:"NOT_AVAILABLE"});
  const token=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(x);
  const instant=x=>typeof x==="string"&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(Date.parse(x)).toISOString().replace(".000Z","Z")===x;
  if(!snapshot||!context||context.mode!=="SYNTHETIC_TEST_ONLY"||context.authorized!==true||context.revoked!==false||context.scope!=="passport:read"||!token(context.tenantRef)||!token(context.assetRef)||!instant(asOf)||!instant(context.expiresAt)||Date.parse(context.expiresAt)<=Date.parse(asOf))return deny();
  if(snapshot.tenantRef!==context.tenantRef||snapshot.assetRef!==context.assetRef||!token(snapshot.assetRef)||!snapshot.assetRef.startsWith("synthetic-"))return deny();
  if(!Array.isArray(snapshot.facts)||snapshot.facts.length>100)return deny();
  const rules={commissioning:{owners:["Works","Energy"],values:["RECORDED_COMPLETE","RECORDED_INCOMPLETE","DISPUTED"]},inspection:{owners:["Works","Energy"],values:["RECORDED_PASS","RECORDED_FAIL","DISPUTED"]},backup:{owners:["Works"],values:["RECORDED_PASS","RECORDED_FAIL","DISPUTED"]},warranty:{owners:["Business"],values:["RECORDED_ACTIVE","RECORDED_EXPIRED","DISPUTED"]},maintenance:{owners:["Works","Energy"],values:["SCHEDULE_RECORDED","NO_SCHEDULE_RECORDED","DISPUTED"]},evidence:{owners:["Capture"],values:["REFERENCE_RECORDED","DISPUTED"]}};
  const seen=new Set(), facts=[];
  for(const f of snapshot.facts){
    if(!f||typeof f!=="object"||!Object.hasOwn(rules,f.kind)||!token(f.sourceRef)||!token(f.eventRef)||!instant(f.observedAt)||!instant(f.recordedAt)||Date.parse(f.observedAt)>Date.parse(f.recordedAt)||Date.parse(f.recordedAt)>Date.parse(asOf)||f.tenantRef!==context.tenantRef||f.assetRef!==context.assetRef||seen.has(f.eventRef)||!rules[f.kind].owners.includes(f.authority)||!rules[f.kind].values.includes(f.value))return deny();
    if(f.kind==="maintenance"&&f.value==="SCHEDULE_RECORDED"&&(!instant(f.dueAt)||Date.parse(f.dueAt)<Date.parse(f.observedAt)))return deny();
    seen.add(f.eventRef);
    const item={kind:f.kind,authority:f.authority,eventRef:f.eventRef,sourceRef:f.sourceRef,observedAt:f.observedAt,recordedAt:f.recordedAt,value:f.value};
    if(f.kind==="maintenance"&&f.value==="SCHEDULE_RECORDED")item.dueAt=f.dueAt;
    facts.push(item);
  }
  facts.sort((a,b)=>a.recordedAt.localeCompare(b.recordedAt)||a.eventRef.localeCompare(b.eventRef));
  const sections={};
  for(const kind of Object.keys(rules)){
    const rows=facts.filter(f=>f.kind===kind);
    // No last-write-wins: conflicting assertions require review; historical facts remain visible.
    const signatures=new Set(rows.map(f=>f.value+"|"+(f.dueAt??"")));
    const state=!rows.length?"UNKNOWN":signatures.size>1||rows.some(f=>f.value==="DISPUTED")?"REVIEW_REQUIRED":"RECORDED_NOT_LIVE_VERIFIED";
    sections[kind]={state,count:rows.length};
    if(kind==="maintenance"&&state==="RECORDED_NOT_LIVE_VERIFIED"&&rows[0].dueAt)sections[kind].calendarIndicator=Date.parse(rows[0].dueAt)<=Date.parse(asOf)?"DUE_OR_OVERDUE":"UPCOMING";
  }
  return {status:"SYNTHETIC_PROJECTION",assetRef:snapshot.assetRef,asOf,sections,history:facts,canCertify:false,canAuthorizeWork:false,canConfirmWarrantyEntitlement:false};
}
