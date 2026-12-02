export type RecordingInput={cameras:number;mbps:number;days:number};
export function estimateRecording(input:RecordingInput):{status:'INVALID_INPUT'}|{status:'PLANNING_ONLY';version:string;totalMbps:number;rawTb:number;planningTb:number};
export function recordingQuoteLine(input:RecordingInput):string|null;
