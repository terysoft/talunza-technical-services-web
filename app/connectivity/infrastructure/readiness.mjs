// Preliminary screen only; no certification, pricing, network access or persistence.
export function assess(input) {
  const nums=["load_w","autonomy_h","efficiency","usable_fraction","battery_wh","ups_continuous_w"];
  const checks=["backup_test","ventilation_review","electrical_signoff","network_failover_test"];
  if (!input || typeof input!=="object" || Array.isArray(input)) throw new TypeError("Invalid input");
  for(const k of nums){const v=input[k]; if(v!==null && (typeof v!=="number" || !Number.isFinite(v) || (v<0 || (v===0 && !["battery_wh","ups_continuous_w"].includes(k))) || (["efficiency","usable_fraction"].includes(k)&&v>1))) throw new RangeError(k);}
  for(const k of checks) if(input[k]!==null && typeof input[k]!=="boolean") throw new TypeError(k);
  const unknowns=[],blockers=[]; let required_nominal_wh=null;
  if(nums.slice(0,4).every(k=>input[k]!==null)){
    required_nominal_wh=input.load_w*input.autonomy_h/(input.efficiency*input.usable_fraction);
    if(!Number.isFinite(required_nominal_wh)||required_nominal_wh<=0) throw new RangeError("Energy calculation outside numeric range");
  }else unknowns.push("Energy assumptions incomplete");
  if(input.battery_wh===null) unknowns.push("Battery capacity unknown");
  else if(required_nominal_wh!==null && input.battery_wh<required_nominal_wh && required_nominal_wh-input.battery_wh>8*Number.EPSILON*required_nominal_wh) blockers.push("Nominal storage below screening estimate");
  if(input.ups_continuous_w===null||input.load_w===null) unknowns.push("Continuous power comparison unavailable");
  else if(input.ups_continuous_w<input.load_w) blockers.push("UPS continuous rating below load");
  for(const k of checks){if(input[k]===null)unknowns.push(k+" unverified");else if(!input[k])blockers.push(k+" not passed");}
  return {required_nominal_wh,unknowns,blockers,status:blockers.length?"BLOCKED":unknowns.length?"NEEDS_EVIDENCE":"SCREEN_COMPLETE_NOT_CERTIFIED"};
}
export function makeEnquiry(service){
  const allowed=["server-network","critical-power","backup-recovery","local-computing","monitoring","racks-enclosures"];
  if(!allowed.includes(service))throw new RangeError("Unknown service");
  return "https://wa.me/263777323918?text="+encodeURIComponent("Hello TALUNZA. I would like an infrastructure assessment. Service: "+service+". Please confirm survey scope, availability and quotation. I will not send passwords or sensitive records.");
}
