// Local planning arithmetic only. No equipment sizing, persistence or network calls.
export function summarizeApplianceLoads(rows) {
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 20) return {status:'INVALID_INPUT',invalidRows:[]};
  const invalidRows=[], items=[];
  const number=(v)=>typeof v==='string'&&v.trim()!==''?Number(v):NaN;
  for(const [index,row] of rows.entries()){
    const name=typeof row?.name==='string'?row.name.trim():'';
    const quantity=number(row?.quantity),watts=number(row?.watts),hours=number(row?.hours);
    if(!name||name.length>60||!Number.isInteger(quantity)||quantity<1||quantity>100||!Number.isFinite(watts)||watts<=0||watts>100000||!Number.isFinite(hours)||hours<0||hours>24){
      invalidRows.push(index);continue;
    }
    items.push({name,connectedWatts:quantity*watts,dailyWh:quantity*watts*hours});
  }
  if(invalidRows.length)return {status:'INVALID_INPUT',invalidRows};
  return {status:'PLANNING_ONLY',items,connectedWatts:items.reduce((s,x)=>s+x.connectedWatts,0),dailyWh:items.reduce((s,x)=>s+x.dailyWh,0)};
}
