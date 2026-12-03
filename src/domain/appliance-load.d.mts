export type ApplianceRow={name:string;quantity:string;watts:string;hours:string};
export type ApplianceSummary={status:'INVALID_INPUT';invalidRows:number[]}|{status:'PLANNING_ONLY';items:{name:string;connectedWatts:number;dailyWh:number}[];connectedWatts:number;dailyWh:number};
export function summarizeApplianceLoads(rows:ApplianceRow[]):ApplianceSummary;
