import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('public commercial pages do not advertise fixed monetary amounts',()=>{for(const p of ['app/page.tsx','app/connectivity/page.tsx','app/solar/assessment/page.tsx'])assert.doesNotMatch(read(p),/US\$|USD\s*\d|\$\d|\bprice:\s*\d/,p)});
test('connectivity retains all nine named offers and quotation links',()=>{const s=read('app/connectivity/page.tsx');for(const id of ['starlink-base','home','business','hotspot','signal','school','link','remote','campus'])assert.ok(s.includes("id: '"+id+"'"));assert.match(s,/Request Starlink quote/);assert.match(s,/Site-specific quote/);assert.match(s,/https:\/\/wa\.me\//);assert.doesNotMatch(s,/money\(pkg\.price\)|withStarlink/);});
