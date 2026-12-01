# Technical Services release handoff — 2026-12-01
Parent 3f5865db2beb8eedb543403471300817155686c8. Primary-law cross-check and minor UI copy/type assertion correction; no release. SI 187 Gazette copy: https://zilslib.co.zw/wp-content/uploads/2026/11/S.I.-187-of-2026-Energy-Regulatory-Solar-Products-and-Installation-Regulations-2026-nom.pdf. Checked screenshot pages 2240 (commencement), 2244–2245 (installation/licensing), 2251–2252 (qualifications/application/fees), 2253 (returns), 2254 (warranty/publication). The existing warranty figures are consistent; included consumer devices and pico solar explicitly. This is source verification of selected provisions, NOT independent legal review, regulator approval, eligibility or proof of current register/open applications. Existing SI126 claim unchanged, separately review. No actual customer personal data. Manifest remains DRAFT_NOT_LIVE, non-authoritative. 
## Local release gate (Windows PowerShell; use existing authorized GitHub login, no secrets in command)
From a clean working directory:
```powershell
git clone --branch integration/technical-infrastructure-release-20261130 --single-branch https://github.com/terysoft/talunza-technical-services-web.git
cd talunza-technical-services-web
git status --short
git rev-parse HEAD
node --version
npm ci
$env:NEXT_PUBLIC_BASE_PATH='/technical'
npm run check
node --test tests/infrastructure-*.test.mjs scripts/solar-guide-contract.test.mjs
node --experimental-strip-types --test tests/incubator-quote.test.mjs
node scripts/security-site-contract.mjs
node scripts/check-ai-discovery.mjs
```
Use Node 22.16 or compatible supported version for TS strip. Check exact HEAD against latest checkpoint; stop on any failure, capture exit code/output. No workflow dispatch or PR. Audit current dependency advisories with network access and review lockfile before release. Serve exported out directory under /technical/ using local preview root that maps /technical to out; verify all eleven route HTTP responses, navigation, canonical/robots/sitemap, 360px mobile, keyboard, JS-off enquiries, no automatic WhatsApp sending, no sensitive fields forwarded. Review analytics/privacy and check phone contact. Regulatory reviewer checks claims against current law, price owner verifies actual availability and quotes, specialist availability confirmed. No production upload until founder approval. Field pilot requires consent, qualified technician, signed scope and fee; never treat synthetic monitoring as live.
Prior exact native subsets: Technical 12+1, Energy 4, Academy 2, Procurement 6; cumulative 25 runner tests across isolated subsets, not full application acceptance. Latest Energy 312047b3dc1e3f9f4ee1dc3710fdd65010694ee0, Academy e19f602b7abd31a762c5fd742635779c04e42f9e, Procurement acceptance 06047171c9fc26084fc915e20091a9bdef0409aa. No new native build in this increment. Full checkout/dependency access remains blocked in prior environment. Source-only assertions below and Git readback only. No CI or production change.

12 connector-level source checks passed: primary link; obsolete status removed; date retained; licence period; commencement qualified; draft boundary; resolved sources; primary claims; clear input copy; validation retained; new test; no licence claim. Native execution of changed test not performed.
