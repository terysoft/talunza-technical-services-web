export type ScreeningInput = {load_w:number|null;autonomy_h:number|null;efficiency:number|null;usable_fraction:number|null;battery_wh:number|null;ups_continuous_w:number|null;backup_test:boolean|null;ventilation_review:boolean|null;electrical_signoff:boolean|null;network_failover_test:boolean|null};
export type ScreeningResult = {required_nominal_wh:number|null;unknowns:string[];blockers:string[];status:'BLOCKED'|'NEEDS_EVIDENCE'|'SCREEN_COMPLETE_NOT_CERTIFIED'};
export function assess(input:ScreeningInput):ScreeningResult;
export function makeEnquiry(service:string):string;
