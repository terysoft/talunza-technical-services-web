export type SolarQuoteInput={loadWatts:number;hours:number;voltage:12.8|25.6|51.2;usableFraction:number;efficiency:number;scope:'backup'|'off-grid'|'upgrade'};
export function solarQuoteConcept(input:SolarQuoteInput):{status:'INVALID_INPUT'}|{status:'PLANNING_ONLY';version:string;deliveredAcWh:number;nominalWh:number;nominalAh:number;gates:string[]};
export function buildSolarQuoteBrief(input:SolarQuoteInput):string|null;
