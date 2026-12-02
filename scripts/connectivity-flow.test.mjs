import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('connectivity scenarios resolve existing packages and preserve enquiry flow',()=>{
 const s=read('app/connectivity/ConnectivityFlow.tsx'),p=read('app/connectivity/page.tsx');
 for(const k of ['home','hotspot','school','remote']){
 assert.ok(s.includes("packageId:'"+k+"'"));
 assert.ok(p.includes("id: '"+k+"'"));
 }
 assert.equal((p.match(/id: '/g)||[]).length,9);
 assert.ok(p.includes('<ConnectivityFlow />'));
 assert.ok(!p.includes('className="linkDiagram"'));
 assert.ok(p.includes('href="./infrastructure/"'));
 assert.ok(p.includes('const siteSurvey = wa('));
 for(const t of ['type="radio"','aria-live="polite"','<legend','minHeight:48','lawful use','Fresnel clearance','not an equipment list, coverage prediction or live network','Functions may be combined'])assert.ok(s.includes(t),t);
 assert.doesNotMatch(s,/\b(fetch|localStorage|sessionStorage)\b/);
});
