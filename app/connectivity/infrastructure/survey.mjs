const scopes = {
  'server-network': ['Inventory and user count','Cable routes and link requirements','Rack space, switch ports and PoE load'],
  'critical-power': ['Measured load and surge requirements','Autonomy target and existing power equipment','Protection, earthing and qualified design review'],
  'backup-recovery': ['Workload inventory and data owner permission','Recovery time and recovery point objectives','Isolated restore test and retention requirements'],
  'local-computing': ['Application and offline requirements','User count and local network capacity','Storage, updates, security and recovery plan'],
  'monitoring': ['Asset inventory and allowed read-only signals','Connectivity and notification requirements','Owner permission and service response scope'],
  'racks-enclosures': ['Equipment dimensions and supported load','Ventilation and environmental conditions','Mounting, earthing and competent review']
};
export function surveyRequirements(service) {
  if (typeof service !== 'string' || !Object.hasOwn(scopes,service)) throw new RangeError('Unknown service');
  return {
    service,
    state:'SURVEY_PROPOSAL_ONLY',
    evidence:[...scopes[service]],
    next:['Confirm customer consent and scope','Obtain site evidence and competent review','Request specification-matched dated supplier quotations','Obtain customer approval before ordering or work'],
    authorities:{job:'Works',equipment:'Procurement',commercial:'Business',site_evidence:'Capture'},
    price:null
  };
}
