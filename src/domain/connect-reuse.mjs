/** Customer-reported observations are not technical compatibility evidence. */
export function hasNetworkGoal(input) {
 return !!input && (['new-starlink','lte'].includes(input.source)||['private','voucher','segmented','voucher-segmented'].includes(input.access)||['indoor','outdoor','both','wired'].includes(input.coverage)||[input.remote,input.backup,input.monitor,input.camera,input.diagnose].some(x=>x===true));
}

export function assessReuse(concept, observations={}) {
 if(!concept||concept.status!=='CONCEPT_ONLY'||!Array.isArray(concept.roles)||!observations||typeof observations!=='object'||Array.isArray(observations))return null;
 const roles=concept.roles.filter(r=>!['source','support','diagnose'].includes(r.id));
 if(new Set(roles.map(r=>r.id)).size!==roles.length)return null;
 const valid=['unknown','available','missing','faulty'];
 if(Object.entries(observations).some(([key,value])=>!roles.some(r=>r.id===key)||!valid.includes(value)))return null;
 const rows=roles.map(r=>{
   const observation=Object.hasOwn(observations,r.id)?observations[r.id]:'unknown';
   const next={unknown:'Inspect existing equipment and confirm capability.',available:'Check exact model, firmware, configuration and capacity; reuse if verified.',missing:'Check whether another existing device can supply this function before sourcing.',faulty:'Diagnose and assess repair or configuration before replacement.'}[observation];
   return {id:r.id,label:r.label,observation,next};
 });
 return {status:'ASSESSMENT_ONLY',rows,canSelectEquipment:false,canIssueQuote:false};
}

export function appendReuseBrief(brief,assessment){
 if(typeof brief!=='string'||!brief||!assessment||assessment.status!=='ASSESSMENT_ONLY')return null;
 const labels={unknown:'Not sure',available:'Existing equipment reported',missing:'Reported missing',faulty:'Existing equipment reported faulty'};
 return [brief,'','Equipment reuse notes (customer-reported, not verified):',...assessment.rows.map(r=>r.label+': '+labels[r.observation]),'Please verify the existing equipment before proposing purchases.'].join('\n');
}
