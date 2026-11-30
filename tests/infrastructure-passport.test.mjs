import assert from 'node:assert/strict';
import {test} from 'node:test';
import {projectPassport} from '../infrastructure-prototype/passport.mjs';
function runCases(assert){
 const asOf="2026-11-30T15:00:00Z",tenantRef="synthetic-tenant",assetRef="synthetic-server";
 const ctx={mode:"SYNTHETIC_TEST_ONLY",authorized:true,revoked:false,scope:"passport:read",tenantRef,assetRef,expiresAt:"2026-12-01T15:00:00Z"};
 const fact=(kind,authority,value,eventRef="evt-1",extra={})=>({kind,authority,value,eventRef,sourceRef:"src-1",tenantRef,assetRef,observedAt:"2026-11-29T12:00:00Z",recordedAt:"2026-11-29T12:01:00Z",...extra});
 const source={tenantRef,assetRef,serial:"PRIVATE_SERIAL",password:"PRIVATE_SECRET",facts:[fact("evidence","Capture","REFERENCE_RECORDED","ev-1",{rawImage:"PRIVATE_IMAGE"}),fact("maintenance","Works","SCHEDULE_RECORDED","ev-2",{dueAt:"2026-11-30T14:00:00Z"}),fact("warranty","Business","RECORDED_ACTIVE","ev-3")]};
 const p=(s=source,c=ctx,t=asOf)=>projectPassport(s,c,t);
 const denied=(s,c,t)=>p(s,c,t).status==="NOT_AVAILABLE";
 const cases=[
 ["authorized synthetic view",()=>p().status==="SYNTHETIC_PROJECTION"],
 ["no evidence to completion inference",()=>p().sections.commissioning.state==="UNKNOWN"],
 ["no evidence to inspection inference",()=>p().sections.inspection.state==="UNKNOWN"],
 ["due recorded schedule",()=>p().sections.maintenance.calendarIndicator==="DUE_OR_OVERDUE"],
 ["warranty no entitlement",()=>p().canConfirmWarrantyEntitlement===false],
 ["no authority",()=>!p().canAuthorizeWork&&!p().canCertify],
 ["allowlisted projection",()=>!JSON.stringify(p()).includes("PRIVATE_")],
 ["different tenant",()=>denied(source,{...ctx,tenantRef:"other"})],
 ["different asset",()=>denied(source,{...ctx,assetRef:"synthetic-other"})],
 ["revoked",()=>denied(source,{...ctx,revoked:true})],
 ["unauthorized",()=>denied(source,{...ctx,authorized:false})],
 ["expired grant",()=>denied(source,{...ctx,expiresAt:asOf})],
 ["wrong scope",()=>denied(source,{...ctx,scope:"public"})],
 ["real mode not supported",()=>denied(source,{...ctx,mode:"LIVE"})],
 ["wrong evidence authority",()=>denied({...source,facts:[fact("inspection","Capture","RECORDED_PASS")]},ctx)],
 ["wrong fact tenant",()=>denied({...source,facts:[fact("inspection","Works","RECORDED_PASS","e",{tenantRef:"other"})]},ctx)],
 ["duplicate event",()=>denied({...source,facts:[source.facts[0],source.facts[0]]},ctx)],
 ["future fact",()=>denied({...source,facts:[fact("inspection","Works","RECORDED_PASS","e",{recordedAt:"2026-12-02T12:00:00Z"})]},ctx)],
 ["invalid calendar date",()=>denied(source,ctx,"2026-11-31T12:00:00Z")],
 ["conflicting facts preserved",()=>{const r=p({...source,facts:[fact("inspection","Works","RECORDED_PASS","a"),fact("inspection","Energy","RECORDED_FAIL","b")]});return r.sections.inspection.state==="REVIEW_REQUIRED"&&r.history.length===2}],
 ["missing due date",()=>denied({...source,facts:[fact("maintenance","Works","SCHEDULE_RECORDED")]},ctx)],
 ["future scheduled date",()=>p({...source,facts:[fact("maintenance","Works","SCHEDULE_RECORDED","a",{dueAt:"2026-12-02T12:00:00Z"})]}).sections.maintenance.calendarIndicator==="UPCOMING"],
 ["no mutation",()=>{const before=JSON.stringify(source);p();return before===JSON.stringify(source)}],
 ["denial non-disclosing",()=>JSON.stringify(p(source,{...ctx,authorized:false}))==='{"status":"NOT_AVAILABLE"}']
 ];
 for(const [name,fn] of cases)assert(fn(),name);
 return cases.length;
}
test('passport synthetic projection',()=>assert.equal(runCases(assert.ok),24));
