import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('day/night energy illustration preserves safety and accessibility boundaries',()=>{
 const s=read('app/solar/SolarEnergyFlow.tsx');
 for(const term of ["useState<'day' | 'night'>('day')",'checked={mode===value}','type="radio"','<legend','aria-live="polite"','Solar charge controller / MPPT','Surplus may charge the battery','charging is permitted','Solar input is unavailable at night','Converts DC into AC electricity','not a wiring diagram','protection devices','other configurations differ','href="./assessment/"']) assert.ok(s.includes(term),term);
 assert.doesNotMatch(s,/\b(fetch|localStorage|sessionStorage)\b/);
 const page=read('app/solar/page.tsx');
 for(const term of ['<SolarEnergyFlow />','href="./guide/"','href="./assessment/"'])assert.ok(page.includes(term),term);
});
