/** Conceptual Connect requirements projection, not a BOM, quote or coverage design. */
export function configureNetwork(input) {
 const {source,access,coverage,remote,tier}=input??{};
 if(!['new-starlink','existing','lte','unknown'].includes(source)||!['private','voucher','segmented'].includes(access)||!['indoor','outdoor','both','wired'].includes(coverage)||typeof remote!=='boolean'||!['economy','balanced','capacity'].includes(tier))return {status:'INVALID_INPUT'};
 const roles=[];
 const add=(id,label,reason)=>roles.push({id,label,reason});
 if(source==='new-starlink')add('source','Starlink kit and suitable service plan','Confirm availability, plan and permitted usage.');
 if(source==='existing')add('source','Existing internet connection','Reuse after checking compatibility and capacity.');
 if(source==='lte')add('source','LTE internet equipment','Verify signal, provider and permitted use.');
 if(source==='unknown')add('source','Internet source to assess','Do not select equipment until the upstream service is known.');
 add('gateway',access==='voucher'?'Voucher-capable gateway':access==='segmented'?'Managed network gateway':'Router / existing gateway',access==='voucher'?'Authentication and usage policies; built-in Wi-Fi is optional.':access==='segmented'?'Separate authorised user groups.':'Basic routing; reuse compatible existing equipment.');
 if(coverage==='indoor'||coverage==='both')add('indoor','Indoor Wi-Fi access point role','May be provided by an existing compatible router or separate access points.');
 if(coverage==='outdoor'||coverage==='both')add('outdoor','Outdoor Wi-Fi access point role','Weather-rated equipment, surveyed coverage and compatible power.');
 if(coverage==='wired')add('wired','Wired network distribution','Check cable routes, ports and endpoint compatibility.');
 if(remote){add('bridge','Point-to-point backhaul role','Survey both endpoints, line of sight, Fresnel clearance, interference and lawful frequencies.');add('remote','Receiving-site distribution','Confirm whether wired access or local Wi-Fi is needed at the far site.');}
 add('support','Power, cabling and protection','Check PoE voltage/standard, port speed, power budget, cable runs, mounting and protection.');
 const preference={economy:'Prioritise reuse and lowest compatible total cost.',balanced:'Balance capacity, reliability and lifecycle cost.',capacity:'Prioritise measured concurrent demand, capacity and expansion.'}[tier];
 const gates=['Site survey, existing equipment inventory and concurrent user demand','Verify model compatibility, stock, supplier evidence and private quotation'];
 if(access==='voucher')gates.push('Verify internet service terms and applicable commercial hotspot permissions before selling access.');
 if(remote)gates.push('Verify backhaul and receiving-side power and coverage separately.');
 return {status:'CONCEPT_ONLY',version:'connect-config-v1',roles,preference,gates};
}

/** Customer-controlled quote handoff; no price, supplier cost or personal details. */
export function buildNetworkQuoteBrief(input) {
 const concept=configureNetwork(input);
 if(concept.status!=='CONCEPT_ONLY')return null;
 const sourceLabels={'new-starlink':'Need Starlink','existing':'Existing connection','lte':'Assess LTE','unknown':'Not sure'};
 const accessLabels={'private':'Private network','voucher':'Voucher / controlled access','segmented':'Separate authorised groups'};
 const coverageLabels={'indoor':'Indoor Wi-Fi','outdoor':'Outdoor Wi-Fi','both':'Indoor and outdoor Wi-Fi','wired':'Wired devices only'};
 const tierLabels={'economy':'Economy / reuse first','balanced':'Balanced','capacity':'Higher capacity'};
 return [
 'Hello TALUNZA Connect. Please prepare a private quotation after assessment.',
 'Reference: connect-config-v1',
 'Internet source: '+sourceLabels[input.source],
 'Access: '+accessLabels[input.access],
 'Coverage: '+coverageLabels[input.coverage],
 'Remote link: '+(input.remote?'Yes':'No'),
 'Equipment preference: '+tierLabels[input.tier],
 'Conceptual network functions: '+concept.roles.map(role=>role.label).join('; '),
 'Please confirm exact equipment, installation, transport, availability, compatibility and permitted use.',
 ].join('\n');
}
