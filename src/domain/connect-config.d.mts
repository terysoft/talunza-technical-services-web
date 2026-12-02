export type NetworkRequirements = {
 source:'new-starlink'|'existing'|'lte'|'unknown';
 access:'private'|'voucher'|'segmented';
 coverage:'indoor'|'outdoor'|'both'|'wired';
 remote:boolean;
 tier:'economy'|'balanced'|'capacity';
};
export type NetworkRole={id:string;label:string;reason:string};
export function configureNetwork(input:NetworkRequirements):{status:'INVALID_INPUT'}|{status:'CONCEPT_ONLY';version:string;roles:NetworkRole[];preference:string;gates:string[]};
export function buildNetworkQuoteBrief(input:NetworkRequirements):string|null;
