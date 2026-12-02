/** Planning-only energy requirement projection. No equipment selection or electrical design. */
export function solarQuoteConcept(input) {
 const {loadWatts,hours,voltage,usableFraction,efficiency,scope}=input??{};
 const valid=(v,max)=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=max;
 if(!valid(loadWatts,100000)||!valid(hours,168)||![12.8,25.6,51.2].includes(voltage)||!valid(usableFraction,1)||!valid(efficiency,1)||!['backup','off-grid','upgrade'].includes(scope))return {status:'INVALID_INPUT'};
 const deliveredAcWh=loadWatts*hours;
 const nominalWh=deliveredAcWh/(usableFraction*efficiency);
 const nominalAh=nominalWh/voltage;
 if(![deliveredAcWh,nominalWh,nominalAh].every(v=>Number.isFinite(v)&&v>0))return {status:'INVALID_INPUT'};
 return {status:'PLANNING_ONLY',version:'solar-quote-concept-v1',deliveredAcWh,nominalWh,nominalAh,
  gates:['Measure simultaneous continuous load and startup demand.','Confirm battery BMS continuous and surge current, inverter compatibility and actual equipment voltage.','Assess PV yield, recharge time, cable, protective devices, earthing and installation conditions.','Verify supplier evidence, applicable regulation, warranty, stock and private quote.']};
}
export function buildSolarQuoteBrief(input){
 const result=solarQuoteConcept(input);
 if(result.status!=='PLANNING_ONLY')return null;
 return ['Hello TALUNZA Energy. Please assess this backup requirement and prepare a private quotation.',
 'Reference: '+result.version,'Goal: '+input.scope,'Assumed constant AC load: '+input.loadWatts+' W',
 'Backup duration: '+input.hours+' hours','Illustrative battery voltage: '+input.voltage+' V',
 'Assumed usable fraction: '+input.usableFraction*100+'%','Assumed inverter efficiency: '+input.efficiency*100+'%',
 'Minimum mathematical nominal energy at these assumptions: '+result.nominalWh.toFixed(2)+' Wh',
 'This is a planning estimate, not an equipment selection. Please confirm actual load profile, surge, charging, BMS, protection and site requirements.'].join('\n');
}
