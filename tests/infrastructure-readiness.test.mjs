import assert from 'node:assert/strict';
import {test} from 'node:test';
import {assess,makeEnquiry} from '../app/connectivity/infrastructure/readiness.mjs';
function runCases(assert){
 const seed={load_w:200,autonomy_h:4,efficiency:.8,usable_fraction:.8,battery_wh:1500,ups_continuous_w:400,backup_test:true,ventilation_review:true,electrical_signoff:true,network_failover_test:true};
 const a=(changes={})=>assess({...seed,...changes});
 const cases=[
 ["nominal estimate",()=>Math.abs(a().required_nominal_wh-1250)<1e-8],
 ["never certified",()=>a().status==="SCREEN_COMPLETE_NOT_CERTIFIED"],
 ["storage insufficient",()=>a({battery_wh:1000}).status==="BLOCKED"],
 ["UPS insufficient",()=>a({ups_continuous_w:100}).status==="BLOCKED"],
 ["missing load",()=>a({load_w:null}).status==="NEEDS_EVIDENCE"],
 ["failed restore",()=>a({backup_test:false}).status==="BLOCKED"],
 ["unverified signoff",()=>a({electrical_signoff:null}).status==="NEEDS_EVIDENCE"],
 ["blocker outranks unknown",()=>a({backup_test:false,load_w:null}).status==="BLOCKED"],
 ["missing estimate",()=>a({autonomy_h:null}).required_nominal_wh===null],
 ["failed ventilation",()=>a({ventilation_review:false}).status==="BLOCKED"],
 ["failed failover",()=>a({network_failover_test:false}).status==="BLOCKED"],
 ["boundary equality",()=>a({battery_wh:1251,ups_continuous_w:200}).status==="SCREEN_COMPLETE_NOT_CERTIFIED"],
 ["enquiry only approved category",()=>makeEnquiry("server-network").startsWith("https://wa.me/263777323918?text=")],
 ["enquiry contains no user data",()=>decodeURIComponent(makeEnquiry("monitoring")).includes("Please confirm survey scope")]];
 for(const [name,fn] of cases)assert(fn(),name);
 const invalid=[{efficiency:1.2},{load_w:NaN},{load_w:true},{electrical_signoff:"yes"},{load_w:0},{autonomy_h:Infinity},{usable_fraction:0},{battery_wh:undefined},{load_w:1e308,autonomy_h:1e308}];
 for(const x of invalid){let threw=false;try{a(x)}catch{threw=true}assert(threw,"reject invalid input "+Object.keys(x).join(","));}
 let threw=false;try{makeEnquiry("secret=123")}catch{threw=true}assert(threw,"reject unexpected category");
 return cases.length+invalid.length+1;
}
test('infrastructure screening and enquiry cases',()=>{assert.equal(runCases(assert.ok),24)});

test('known absent equipment is distinct from unknown equipment',()=>{
 const seed={load_w:49,autonomy_h:1,efficiency:.7,usable_fraction:.7,battery_wh:100,ups_continuous_w:49,backup_test:true,ventilation_review:true,electrical_signoff:true,network_failover_test:true};
 assert.equal(assess(seed).status,'SCREEN_COMPLETE_NOT_CERTIFIED');
 assert.equal(assess({...seed,battery_wh:99.99}).status,'BLOCKED');
 assert.equal(assess({...seed,battery_wh:0}).status,'BLOCKED');
 assert.equal(assess({...seed,ups_continuous_w:0}).status,'BLOCKED');
 assert.equal(assess({...seed,battery_wh:null}).status,'NEEDS_EVIDENCE');
 assert.throws(()=>assess({...seed,battery_wh:-1}));
});
