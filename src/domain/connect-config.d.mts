export type NetworkRequirements = {
 source:'new-starlink'|'existing'|'lte'|'unknown'|'local-only';
 access:'private'|'voucher'|'segmented'|'unchanged'|'voucher-segmented';
 coverage:'indoor'|'outdoor'|'both'|'wired'|'existing';
 remote:boolean;
 backup?:boolean;
 monitor?:boolean;
 camera?:boolean;
 diagnose?:boolean;
 tier:'economy'|'balanced'|'capacity';
};
export type NetworkRole={id:string;label:string;reason:string};
export function configureNetwork(input:NetworkRequirements):{status:'INVALID_INPUT'}|{status:'CONCEPT_ONLY';version:string;roles:NetworkRole[];preference:string;gates:string[]};
export function buildNetworkQuoteBrief(input:NetworkRequirements):string|null;
