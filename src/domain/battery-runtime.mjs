/** Educational projection of Energy Advisor V1; no sizing, approval or quote. */
export function estimateBatteryRuntime(input) {
 const {voltage,capacityAh,usableFraction,efficiency,loadWatts}=input??{};
 const valid=(v,max)=>typeof v==="number"&&Number.isFinite(v)&&v>0&&v<=max;
 if(!valid(voltage,1500)||!valid(capacityAh,100000)||!valid(usableFraction,1)||!valid(efficiency,1)||!valid(loadWatts,1000000))return {status:"INVALID_INPUT"};
 const nominalWh=voltage*capacityAh,usableDcWh=nominalWh*usableFraction,deliveredAcWh=usableDcWh*efficiency;
 const runtimeHours=deliveredAcWh/loadWatts;
 if(![nominalWh,usableDcWh,deliveredAcWh,runtimeHours].every(v=>Number.isFinite(v)&&v>0))return {status:"INVALID_INPUT"};
 return {status:"PLANNING_ESTIMATE",formulaVersion:"battery-runtime-v1",nominalWh,usableDcWh,deliveredAcWh,runtimeHours};
}
