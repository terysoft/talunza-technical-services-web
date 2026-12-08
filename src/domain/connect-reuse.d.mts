import type {NetworkRequirements,NetworkRole} from './connect-config.mjs';
export type ReuseObservation='unknown'|'available'|'missing'|'faulty';
export type ReuseRow={id:string;label:string;observation:ReuseObservation;next:string};
export type ReuseAssessment={status:'ASSESSMENT_ONLY';rows:ReuseRow[];canSelectEquipment:false;canIssueQuote:false};
export function hasNetworkGoal(input:NetworkRequirements):boolean;
export function assessReuse(concept:{status:'INVALID_INPUT'}|{status:'CONCEPT_ONLY';roles:NetworkRole[]},observations?:Record<string,ReuseObservation>):ReuseAssessment|null;
export function appendReuseBrief(brief:string|null,assessment:ReuseAssessment|null):string|null;
