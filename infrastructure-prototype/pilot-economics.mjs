// Synthetic pilot costing check; not a quotation or financial ledger.
export function pilotEconomics(input){
 const fields=["labourMinutes","labourCentsPerHour","travelCents","materialsCents","specialistCents","otherDirectCents","feeCents"];
 if(!input||input.mode!=="SYNTHETIC_ONLY"||fields.some(k=>input[k]!==null&&(!Number.isSafeInteger(input[k])||input[k]<0||input[k]>100000000)))throw new RangeError("invalid pilot input");
 const missing=fields.filter(k=>input[k]===null);
 if(missing.length)return {status:"NEEDS_COST_EVIDENCE",missing,directCents:null,contributionCents:null,canIssueQuote:false};
 const labour=Number((BigInt(input.labourMinutes)*BigInt(input.labourCentsPerHour)+59n)/60n);
 const directCents=labour+input.travelCents+input.materialsCents+input.specialistCents+input.otherDirectCents;
 return {status:"SYNTHETIC_ECONOMICS_ONLY",directCents,contributionCents:input.feeCents-directCents,canIssueQuote:false};
}
