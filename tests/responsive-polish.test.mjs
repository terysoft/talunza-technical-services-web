import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const cssPaths=['app/responsive-polish.css','app/security/security.module.css','app/incubators/request/quote.module.css','app/solar/guide/guide.module.css'];
test('responsive styles parse as CSS',()=>{for(const path of cssPaths) assert.doesNotThrow(()=>postcss.parse(read(path),{from:path}),path)});
test('responsive polish imports after existing mobile overrides',()=>{const layout=read('app/layout.tsx');const before=layout.indexOf("import './mobile-overrides.css'");const after=layout.indexOf("import './responsive-polish.css'");assert.ok(before>=0&&after>before)});
test('desktop density and narrow viewport protections remain explicit',()=>{const root=postcss.parse(read(cssPaths[0]));const media=[];root.walkAtRules('media',x=>media.push(x.params));for(const m of ['(min-width:961px)','(min-width:1280px)','(max-width:960px)','(max-width:680px)','(max-width:360px)'])assert.ok(media.includes(m),m);assert.match(root.toString(),/safe-area-inset-bottom/);assert.match(root.toString(),/focus-visible/);assert.match(root.toString(),/font-size:16px/);});
