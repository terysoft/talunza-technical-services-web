import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {configureNetwork,buildNetworkQuoteBrief} from '../src/domain/connect-config.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const base={source:'new-starlink',access:'voucher',coverage:'outdoor',remote:false,tier:'economy'};
test('simple outdoor voucher hotspot requires no separate indoor AP',()=>{
 const r=configureNetwork(base);
 assert.equal(r.status,'CONCEPT_ONLY');
 assert.deepEqual(r.roles.map(x=>x.id),['source','gateway','outdoor','support']);
 assert.match(r.roles.find(x=>x.id==='gateway').reason,/built-in Wi-Fi is optional/);
});
test('all 288 valid requirement combinations preserve role and safety boundaries',()=>{
 let count=0;
 for(const source of ['new-starlink','existing','lte','unknown'])for(const access of ['private','voucher','segmented'])for(const coverage of ['indoor','outdoor','both','wired'])for(const remote of [false,true])for(const tier of ['economy','balanced','capacity']){
 const r=configureNetwork({source,access,coverage,remote,tier});
 assert.equal(r.status,'CONCEPT_ONLY');
 const ids=r.roles.map(x=>x.id);
 assert.equal(new Set(ids).size,ids.length);
 for(const id of ['source','gateway','support'])assert.ok(ids.includes(id));
 assert.equal(ids.includes('indoor'),['indoor','both'].includes(coverage));
 assert.equal(ids.includes('outdoor'),['outdoor','both'].includes(coverage));
 assert.equal(ids.includes('wired'),coverage==='wired');
 assert.equal(ids.includes('bridge'),remote);
 assert.equal(ids.includes('remote'),remote);
 assert.equal(r.gates.some(x=>x.includes('commercial hotspot permissions')),access==='voucher');
 assert.ok(r.preference);
 count++;
 }
 assert.equal(count,288);
});
test('reject invalid or unknown enum values rather than guessing',()=>{
 for(const bad of [null,{}, {...base,source:'other'},{...base,access:'other'},{...base,coverage:'other'},{...base,remote:'true'},{...base,tier:'other'}])assert.deepEqual(configureNetwork(bad),{status:'INVALID_INPUT'});
});
test('presets and contextual links reuse existing packages',()=>{
 const s=read('app/connectivity/ConnectivityFlow.tsx'),p=read('app/connectivity/page.tsx');
 for(const k of ['home','hotspot','school','remote'])assert.ok(s.includes("packageId:'"+k+"'"));
 for(const k of ['home','hotspot','school','remote','business'])assert.ok(p.includes("id: '"+k+"'"));
 assert.equal((p.match(/id: '/g)||[]).length,9);
 for(const t of ['configureNetwork(requirements)','type="radio"','type="checkbox"','aria-live="polite"','<legend','minHeight:48','not an equipment list','private quotation'])assert.ok(s.toLowerCase().includes(t.toLowerCase()),t);
 assert.ok(p.includes('<ConnectivityFlow />'));
 assert.ok(!p.includes('className="linkDiagram"'));
 assert.ok(p.includes('href="./infrastructure/"'));
 assert.ok(p.includes('const siteSurvey = wa('));
 assert.doesNotMatch(s,/\b(fetch|localStorage|sessionStorage)\b/);
});

test('quote brief reflects every selected requirement and cannot leak supplier costs',()=>{
 const sample={source:'new-starlink',access:'voucher',coverage:'outdoor',remote:true,tier:'economy'};
 const brief=buildNetworkQuoteBrief(sample);
 for(const expected of ['Need Starlink','Voucher / controlled access','Outdoor Wi-Fi','Remote link: Yes','Economy / reuse first','private quotation','Point-to-point backhaul role'])assert.ok(brief.includes(expected),expected);
 assert.equal(buildNetworkQuoteBrief({...sample,tier:'invalid'}),null);
 assert.doesNotMatch(brief,/\$|USD|vectraops|dealer|markup|margin/i);
 const ui=read('app/connectivity/ConnectivityFlow.tsx');
 assert.ok(ui.includes('setShareBrief(false)'));
 assert.ok(ui.includes('shareBrief&&<a href='));
 assert.ok(ui.includes('encodeURIComponent(brief)'));
 assert.ok(ui.includes('Nothing is sent automatically'));
});


test('vouchers only and segmentation only do not imply new coverage or remote links',()=>{
 const existing={source:'existing',access:'voucher',coverage:'existing',remote:false,tier:'economy'};
 assert.deepEqual(configureNetwork(existing).roles.map(x=>x.id),['source','gateway','support']);
 assert.deepEqual(configureNetwork({...existing,access:'segmented'}).roles.map(x=>x.id),['source','gateway','support']);
 assert.ok(configureNetwork({...existing,access:'voucher-segmented'}).roles.some(x=>x.id==='segmentation'));
 assert.ok(buildNetworkQuoteBrief(existing).includes('no extension requested'));
});
test('optional requirements are independent and invalid flags fail closed',()=>{
 const local={source:'local-only',access:'unchanged',coverage:'existing',remote:false,tier:'economy'};
 for(const key of ['backup','monitor','camera','diagnose']){
  const r=configureNetwork({...local,[key]:true});assert.deepEqual(r.roles.map(x=>x.id),['source',key,'support']);
  assert.equal(configureNetwork({...local,[key]:'true'}).status,'INVALID_INPUT');
 }
 const ui=read('app/connectivity/ConnectivityFlow.tsx');
 assert.ok(ui.includes('Keep current coverage'));assert.ok(ui.includes('setShareBrief(false)'));
});
