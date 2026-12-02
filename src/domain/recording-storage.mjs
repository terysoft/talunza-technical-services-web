/** Continuous recording planning, decimal TB, no camera coverage or retention guarantee. */
export function estimateRecording(input) {
 const {cameras,mbps,days}=input??{};
 if(!Number.isInteger(cameras)||cameras<1||cameras>64||typeof mbps!=='number'||!Number.isFinite(mbps)||mbps<.1||mbps>32||!Number.isInteger(days)||days<1||days>90)return {status:'INVALID_INPUT'};
 const totalMbps=cameras*mbps;
 const rawTb=totalMbps*1e6/8*86400*days/1e12;
 const planningTb=rawTb*1.2;
 return {status:'PLANNING_ONLY',version:'recording-storage-v1',totalMbps,rawTb,planningTb};
}
export function recordingQuoteLine(input){
 const r=estimateRecording(input);
 if(r.status!=='PLANNING_ONLY')return null;
 return 'Illustrative recording requirement: '+input.cameras+' camera(s), '+input.mbps+' Mbps per camera, '+input.days+' days continuous recording; '+r.planningTb.toFixed(3)+' TB decimal including 20% extra planning allowance. Verify lawful retention, actual encoding, recorder capacity and disk compatibility.';
}
