import type { Metadata } from 'next';
import catalogue from './capabilities.json';
import styles from './catalogue.module.css';

export const metadata: Metadata = {
 title: '2027 Technical Services capability catalogue',
 description: 'Explore TALUNZA’s technical services vision for power, agriculture, cooling, fabrication, connectivity, security and equipment care in Chiredzi and the Lowveld. Request an assessment for supported work.',
 alternates: { canonical: 'https://talunza.co.zw/technical/catalogue/' }
};
type Status = keyof typeof catalogue.statusPolicy;
const contact = 'https://wa.me/263777323918?text=' + encodeURIComponent('Hello TALUNZA. I would like to discuss a technical assessment. My general area is: ____. My problem is: ____.');
const labels: Record<Status,string> = {assessment:'Request assessment',specialist:'Project-specific',vision:'In development','not-offered':'Not currently offered'};
export default function CataloguePage() {
 return <main className={styles.page}>
  <header className={styles.header}><div className={styles.shell}><a className={styles.brand} href="/technical/" aria-label="TALUNZA Technical Services home"><img src={(process.env.NEXT_PUBLIC_BASE_PATH ?? '/technical') + '/talunza-logo.svg'} alt="TALUNZA" width="142" /><span>Technical Services</span></a><a href="https://talunza.co.zw/">Corporate home</a></div></header>
  <section className={styles.hero}><div className={styles.shell}>
   <a href="/technical/">← Technical Services</a>
   <p className={styles.kicker}>TALUNZA · 2027 CAPABILITY LANDSCAPE</p>
   <h1>Integrated Technical Solutions.</h1>
   <p>Installation, diagnostics, maintenance, automation and support. Explore our practical service enquiries and the complete direction we intend to develop for homes, businesses, farms and institutions.</p>
   <p className={styles.notice}>This is our end-state catalogue, not a list of installed systems or licensed services. Every engagement requires scope, personnel, competence, site safety, equipment and permissions to be confirmed. Future and not-offered entries are not available for booking.</p>
   <a className={styles.cta} href={contact} rel="noreferrer">Discuss your technical problem</a>
  </div></section>
  <section className={styles.shell}>
   <h2>Start with an existing enquiry route</h2>
   <div className={styles.cards}>{catalogue.existingEnquiryPaths.map(x=><a key={x.id} className={styles.card} href={x.path}><strong>{x.name}</strong><span>Request assessment →</span></a>)}</div>
   <h2>Understand our capability statuses</h2>
   <dl className={styles.legend}>{Object.entries(catalogue.statusPolicy).map(([key,value])=><div key={key}><dt>{labels[key as Status]}</dt><dd>{value}</dd></div>)}</dl>
   <h2>Explore the full 2027 direction</h2>
   <p>Choose a discipline and open its details to see its capabilities. Engineering checks, statutory inspections, medical equipment, high-risk electrical work and specialist work are subject to appropriate professional authority. No public rates, uptime guarantees or certification claims.</p>
   {catalogue.groups.map((group,index)=><details id={'discipline-' + (index + 1)} key={group.title} className={styles.group}><summary>{group.title} <span>{group.services.length} capabilities</span></summary>
     <ul className={styles.list}>{group.services.map(service=><li key={service.id}><strong>{service.name}</strong><span className={styles.status} data-status={service.status}>{labels[service.status as Status]}</span></li>)}</ul>
   </details>)}
   <section className={styles.aftercare}><h2>Care throughout the equipment lifecycle</h2><p>Assess, scope, source, install, test, document and maintain. Ask about a privately scoped service plan; monitoring and critical support remain subject to separate verification and agreement.</p><a className={styles.cta} href={contact} rel="noreferrer">Request a private assessment</a></section>
  </section>
  <footer className={styles.shell}><a href="/technical/">Technical Services</a> · <a href="https://talunza.co.zw/">TALUNZA Home</a></footer>
 </main>;
}
