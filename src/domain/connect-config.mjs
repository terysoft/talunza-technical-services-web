/** Outcome-first conceptual requirements; not a BOM, quote or coverage design. */
export function configureNetwork(input){
 const {source,access,coverage,remote,tier,backup=false,monitor=false,camera=false,diagnose=false}=input??{};
 if(!['new-starlink','existing','lte','unknown','local-only'].includes(source)||!['private','voucher','segmented','unchanged','voucher-segmented'].includes(access)||!['indoor','outdoor','both','wired','existing'].includes(coverage)||typeof remote!=='boolean'||!['economy','balanced','capacity'].includes(tier)||[backup,monitor,camera,diagnose].some(x=>typeof x!=='boolean'))return {status:'INVALID_INPUT'};
 const roles=[];
 const add=(id,label,reason)=>roles.push({id,label,reason});
 if(source==='new-starlink')add('source','Starlink kit and suitable service plan','Confirm availability, plan and permitted usage.');
 if(source==='existing')add('source','Existing internet connection','Reuse after checking compatibility and capacity.');
 if(source==='lte')add('source','LTE internet equipment','Verify signal, provider and permitted use.');
 if(source==='unknown')add('source','Internet source to assess','Do not select equipment until the upstream service is known.');
 if(source==='local-only')add('source','Local network only','No internet subscription or upstream equipment assumed.');
 const voucher=access==='voucher'||access==='voucher-segmented';
 const segmented=access==='segmented'||access==='voucher-segmented';
 if(access!=='unchanged')add('gateway',voucher?'Voucher-capable gateway':segmented?'Managed network gateway':'Router / existing gateway',voucher?'Authentication and usage policies; built-in Wi-Fi is optional.':segmented?'Separate authorised user groups.':'Basic routing; reuse compatible existing equipment.');
 if(access==='voucher-segmented')add('segmentation','Network separation policy','Check compatible VLANs, isolation, management access and authentication; reuse the gateway and switches where possible.');
 if(coverage==='indoor'||coverage==='both')add('indoor','Indoor Wi-Fi access point role','May be provided by an existing compatible router or separate access points.');
 if(coverage==='outdoor'||coverage==='both')add('outdoor','Outdoor Wi-Fi access point role','Weather-rated equipment, surveyed coverage and compatible power.');
 if(coverage==='wired')add('wired','Wired network distribution','Check cable routes, ports and endpoint compatibility.');
 if(remote){add('bridge','Point-to-point backhaul role','Compare existing cable, fibre and surveyed wireless; check both endpoints, route, line of sight, interference and lawful frequencies.');add('remote','Receiving-site distribution','Confirm whether wired access or local Wi-Fi is needed at the far site.');}
 if(backup)add('backup','Connectivity power continuity','Measure load and outage duration; assess existing UPS or DC supply before selecting compatible backup power.');
 if(monitor)add('monitor','Network health and fault visibility','Check existing management tools; confirm authorised access, retention, local operation and alert delivery.');
 if(camera)add('camera','Existing camera network connectivity','Check recorder, supported interfaces, isolation, PoE and secure authorised viewing; do not assume new cameras or public internet.');
 if(diagnose)add('diagnose','Connection diagnostics','Measure the upstream service, local signal, congestion, cabling, power and device performance before replacement.');
 add('support','Power, cabling and protection','Check existing infrastructure, PoE voltage/standard, port speed, power budget, cable runs, mounting and protection; buy only verified missing components.');
 const preference={economy:'Prioritise reuse and lowest compatible total cost.',balanced:'Balance capacity, reliability and lifecycle cost.',capacity:'Prioritise measured concurrent demand, capacity and expansion.'}[tier];
 const gates=['Site survey, existing equipment inventory and concurrent user demand','Verify model compatibility, stock, supplier evidence and private quotation'];
 if(voucher)gates.push('Verify internet service terms and applicable commercial hotspot permissions before selling access.');
 if(segmented)gates.push('Verify isolation rules, authorised administration and recovery access.');
 if(remote)gates.push('Verify backhaul and receiving-side power and coverage separately.');
 if(backup)gates.push('Verify measured load, runtime, power compatibility and electrical safety.');
 if(camera||monitor)gates.push('Verify authorised access, privacy, retention and secure configuration.');
 if(source==='local-only'&&voucher)gates.push('Clarify whether vouchers are for local-only access or internet access before quotation.');
 return {status:'CONCEPT_ONLY',version:'connect-config-v2',roles,preference,gates};
}

export function buildNetworkQuoteBrief(input){
 const concept=configureNetwork(input);
 if(concept.status!=='CONCEPT_ONLY')return null;
 const sourceLabels={'new-starlink':'Need Starlink','existing':'Existing connection','lte':'Assess LTE','unknown':'Not sure','local-only':'Local network only'};
 const accessLabels={'private':'Private network','voucher':'Voucher / controlled access','segmented':'Separate authorised groups','unchanged':'No access change requested','voucher-segmented':'Vouchers plus network separation'};
 const coverageLabels={'indoor':'Indoor Wi-Fi','outdoor':'Outdoor Wi-Fi','both':'Indoor and outdoor Wi-Fi','wired':'Wired devices only','existing':'Keep existing coverage / no extension requested'};
 const tierLabels={'economy':'Economy / reuse first','balanced':'Balanced','capacity':'Higher capacity'};
 return ['Hello TALUNZA Connect. Please prepare a private quotation after assessment.','Reference: connect-config-v2','Internet source: '+sourceLabels[input.source],'Access: '+accessLabels[input.access],'Coverage: '+coverageLabels[input.coverage],'Remote link: '+(input.remote?'Yes':'No'),'Equipment preference: '+tierLabels[input.tier],'Conceptual network functions: '+concept.roles.map(role=>role.label).join('; '),'Please confirm exact equipment, installation, transport, availability, compatibility and permitted use.'].join('\n');
}
