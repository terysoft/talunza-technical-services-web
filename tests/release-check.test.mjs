import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { routes, checkExport, runSteps } from '../scripts/release-check.mjs';

function fixture(fn) {
  const root = mkdtempSync(join(tmpdir(), 'talunza-release-test-'));
  const put = (path, content) => { const p = join(root, path); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, content); };
  try {
    for (const route of routes) put(join(route, 'index.html'), '<html>synthetic</html>');
    put('robots.txt', 'synthetic'); put('solar-regulation-2026.v1.json', '{}');
    put('sitemap.xml', '<urlset>' + routes.map(r => '<url><loc>https://talunza.co.zw/technical/' + (r ? r + '/' : '') + '</loc></url>').join('') + '</urlset>');
    fn(root, put);
  } finally { rmSync(root, { recursive: true, force: true }); }
}
test('complete synthetic export passes', () => fixture(root => assert.deepEqual(checkExport(root), [])));
test('missing route blocks', () => fixture(root => { rmSync(join(root, 'security/index.html')); assert.match(checkExport(root).join(), /Missing exported route/); }));
test('empty asset blocks', () => fixture((root, put) => { put('robots.txt', ''); assert.match(checkExport(root).join(), /Missing exported asset/); }));
test('duplicate or incomplete sitemap blocks', () => fixture((root, put) => { put('sitemap.xml', '<loc>https://talunza.co.zw/technical/</loc>'.repeat(11)); assert.match(checkExport(root).join(), /Sitemap route set/); }));
test('runner stops at first failure', () => { const seen = []; const steps = ['a','b','c'].map(name => ({ name })); const result = runSteps(steps, s => { seen.push(s.name); return { status: s.name === 'b' ? 1 : 0 }; }); assert.equal(result.passed, false); assert.deepEqual(seen, ['a','b']); });
test('spawn error or signal cannot pass', () => { for (const result of [{ status: 0, error: new Error('mock') }, { status: null, signal: 'SIGTERM' }, undefined]) assert.equal(runSteps([{name:'x'}], () => result).passed, false); });
test('all successful steps pass', () => assert.deepEqual(runSteps([{ name: 'x' }, { name: 'y' }], () => ({status:0})), {passed:true, results:[{name:'x',passed:true},{name:'y',passed:true}]}));
