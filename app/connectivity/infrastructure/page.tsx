import type {Metadata} from 'next';
import {makeEnquiry} from './readiness.mjs';
import Readiness from './readiness-client';
import {surveyRequirements} from './survey.mjs';
export const metadata:Metadata={title:'Server rooms, resilient networks & infrastructure assessment',description:'Enquire about server rooms, local computing, critical power and infrastructure maintenance in the Lowveld. Site assessment and specialist availability required.',alternates:{canonical:'https://talunza.co.zw/technical/connectivity/infrastructure/'}};
const services=[
 ['server-network','Server & network infrastructure','Structured cabling, racks, switches and server setup. Scope and compatibility assessed before work.'],
 ['critical-power','Critical power','Solar, UPS and battery backup assessment for important equipment; qualified electrical review required.'],
 ['backup-recovery','Backup & recovery','Backup planning, supervised restore testing and recovery documentation. No data access without permission.'],
 ['local-computing','Local & offline computing','Assess whether local services can reduce dependence on internet availability.'],
 ['monitoring','Maintenance & monitoring','Enquire about periodic inspections and maintenance. Remote monitoring is under development; no uptime guarantee.'],
 ['racks-enclosures','Racks & enclosures','Custom fabrication enquiry subject to load, ventilation, earthing and site review.']
];
export default function Page(){return <main>
 <section className="hero infrastructureHero"><div className="heroGrid"><div><p className="eyebrow">TALUNZA CONNECT · LOWVELD</p><h1>Keep your critical infrastructure working.</h1><p className="heroCopy">Server rooms, reliable power, connectivity, backup and recovery. Start with a site assessment, not an equipment purchase.</p><p>New services are enquiry-first. Delivery is subject to scope, competent specialist availability and quotation.</p><div className="actions"><a className="primary" href={makeEnquiry('server-network')}>Request an assessment</a><a className="secondary" href="#infrastructure-screen">Try the free screening tool</a><a className="secondary" href="#infrastructure-services">Explore services</a><a className="secondary" href="../">Back to Connect</a></div></div></div></section>
 <Readiness/>
 <section className="section infrastructureServices" id="infrastructure-services"><div className="sectionHead"><h2>Choose the infrastructure problem</h2><p>For businesses, schools, farms and institutions. No fixed pricing until surveyed.</p></div><div className="serviceGrid">{services.map(([id,name,description])=><article key={id} className="serviceCard"><h3>{name}</h3><p>{description}</p><details><summary>What the survey checks</summary><ul>{surveyRequirements(id).evidence.map(item=><li key={item}>{item}</li>)}</ul></details><a href={makeEnquiry(id)}>Enquire on WhatsApp</a></article>)}</div></section>
 <section className="section"><div className="sectionHead"><h2>What happens next?</h2><p>Agree the survey, identify the responsible technician, measure the baseline, prepare a quotation, test the agreed work and document handover. Do not share passwords, private customer records or sensitive network diagrams over WhatsApp.</p><p>The screen runs locally without uploading answers. Enquiry links open WhatsApp only when selected and contain a generic service request, not your screening values.</p></div></section>
 </main>}
