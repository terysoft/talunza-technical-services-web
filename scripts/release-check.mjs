// Local release verification only. No installs, deploys, pushes or workflow dispatch.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const routes = Object.freeze(['', 'electrical', 'solar', 'solar/assessment', 'solar/guide', 'connectivity', 'connectivity/infrastructure', 'computers-software', 'incubators', 'incubators/request', 'security', 'catalogue']);
const origin = 'https://talunza.co.zw/technical/';
export function checkExport(out) {
  const issues = [];
  const nonempty = p => { try { const s = statSync(p); return s.isFile() && s.size > 0; } catch { return false; } };
  for (const route of routes) if (!nonempty(join(out, route, 'index.html'))) issues.push('Missing exported route: /technical/' + (route ? route + '/' : ''));
  for (const name of ['robots.txt', 'sitemap.xml', 'solar-regulation-2026.v1.json']) if (!nonempty(join(out, name))) issues.push('Missing exported asset: ' + name);
  if (nonempty(join(out, 'sitemap.xml'))) {
    const locs = [...readFileSync(join(out, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    const expected = routes.map(r => origin + (r ? r + '/' : ''));
    if (locs.length !== expected.length || new Set(locs).size !== expected.length || !expected.every(url => locs.includes(url))) issues.push('Sitemap route set differs from release scope');
  }
  return issues;
}
export function runSteps(steps, execute) {
  const results = [];
  for (const step of steps) {
    const result = execute(step);
    const passed = result?.status === 0 && !result.error && !result.signal;
    results.push({ name: step.name, passed });
    if (!passed) return { passed: false, results };
  }
  return { passed: true, results };
}
export function main(root = resolve(fileURLToPath(new URL('..', import.meta.url)))) {
  const fail = message => { console.error('RELEASE CHECK BLOCKED: ' + message); return 1; };
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (!(major === 22 && minor >= 16 || major >= 24)) return fail('Use Node 22.16+ (22.x) or Node 24+.');
  const git = args => spawnSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true });
  const head = git(['rev-parse', 'HEAD']);
  const clean = git(['status', '--porcelain', '--untracked-files=normal']);
  if (head.status !== 0 || clean.status !== 0 || clean.stdout.trim()) return fail('A clean Git checkout is required.');
  if (existsSync(join(root, 'out')) || existsSync(join(root, '.next'))) return fail('Use a fresh checkout without previous build outputs. No files were removed.');
  const next = join(root, 'node_modules', 'next', 'dist', 'bin', 'next');
  const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc');
  if (!existsSync(next) || !existsSync(tsc)) return fail('Install locked dependencies first with npm ci.');
  const testFiles = ['tests', 'scripts', 'src/domain'].flatMap(directory =>
    readdirSync(join(root, directory), { recursive: true }).filter(name => name.endsWith('.test.mjs')).sort()
      .map(name => join(directory, name)));
  const testIsolation = major >= 24 ? '--test-isolation=none' : '--experimental-test-isolation=none';
  const steps = [
    { name: 'Complete Technical test suite', args: ['--test', testIsolation, ...testFiles] },
    { name: 'Security source contract', args: ['scripts/security-site-contract.mjs'] },
    { name: 'Discovery source contract', args: ['scripts/check-ai-discovery.mjs'] },
    { name: 'Next standalone production build', args: [next, 'build'], staticPreview: '0' },
    { name: 'Next static production export', args: [next, 'build'], staticPreview: '1' },
    { name: 'TypeScript check after generated Next types', args: [tsc, '--noEmit'] },
  ];
  console.log('Local verification HEAD: ' + head.stdout.trim());
  const outcome = runSteps(steps, step => {
    console.log('\n== ' + step.name + ' ==');
    return spawnSync(process.execPath, step.args, { cwd: root, stdio: 'inherit', env: { ...process.env, NEXT_PUBLIC_BASE_PATH: '/technical', TALUNZA_STATIC_PREVIEW: step.staticPreview ?? '0', NEXT_TELEMETRY_DISABLED: '1' }, windowsHide: true });
  });
  if (!outcome.passed) return fail('Step failed: ' + outcome.results.at(-1).name);
  const issues = checkExport(join(root, 'out'));
  if (issues.length) return fail(issues.join('; '));
  const after = git(['status', '--porcelain', '--untracked-files=normal']);
  if (after.status !== 0 || after.stdout.trim()) return fail('Build changed tracked source or created unexpected files; review git status.');
  console.log('LOCAL BUILD AND STATIC EXPORT CHECKS PASSED. Browser, legal, pricing, field and deployment gates remain separate.');
  return 0;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main();
