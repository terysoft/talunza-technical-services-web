# Web ecosystem release assurance

## Repositories and scope

| Repository | Selected local source | GitHub `main` observed |
| --- | --- | --- |
| Home | `qa/reconciled-home-20261203` at `08afa63` | [26992d3](https://github.com/terysoft/talunza-home/commit/26992d30ac636a2f6ec9b0d42c319f1d5c975a24) |
| Technical Services | `qa/reconciled-technical-20261203` at `fb8713948501162ba9478c89deb9a6b5560dd7c3` | [debe31f](https://github.com/terysoft/talunza-technical-services-web/commit/debe31fe6b4c2bbeb8e61c1b33c4594aadc8d55a) |
| Media | `qa/reconciled-media-20261203` at `0e37a46` | [d4b09d1](https://github.com/terysoft/talunza-media/commit/d4b09d1b05367a58669e0b3457f644301acdcd3d) |

The selected checkouts were clean at discovery. Home has a separate public-launch branch and several visual/integration worktrees. Technical has a separate release worktree and Solar Studio's original feature ref. Earlier assembled worktree records are marked prunable in Git. Those worktrees and records were left intact. Media was built from a tracked source snapshot in a new temporary directory. The original Media worktree is clean. Kernel main at `7dbe677` and Control's scanner worktree at `6f2cced` were clean during discovery. The earlier ecosystem acceptance record defines the evidence boundaries for those services. The preview needs only three public file roots and does not invoke Kernel, Control, Academy intake, or a database.

Changes are local working-tree edits. In Technical, they are `app/solar/assessment/studio.module.css`, `app/incubators/request/package.json`, `scripts/release-check.mjs` and this runbook. In Home, they are `scripts/preview-server.mjs` and `scripts/assembled-preview.test.mjs`. There was no push, CI dispatch, or production change.

## Technical release check

Use the canonical command from a clean candidate checkout with locked dependencies and no existing `.next` or `out` directory. Node 24 is the version verified here.

```sh
node scripts/release-check.mjs
```

The runner discovers the test files in `tests`, `scripts`, and `src/domain`. It runs the security and discovery source contracts, the standalone build and the static export under `/technical`, typecheck, and the export route/sitemap/asset contract. It stops at the first failure and retains the clean checkout and fresh output guards.

The founder reported 47 selected tests. The exact selection or command was not available. The previous checked-in runner's test selection totals 37 when counted together. The complete 20-file suite produced 90 passing test cases, matching the earlier 90-test verification. The numbers describe different test selections.

For the uncommitted candidate, the runner's component commands were verified individually because of its clean-checkout guard.

```sh
node --test --test-isolation=none tests/*.test.mjs scripts/*.test.mjs src/domain/*.test.mjs
node scripts/security-site-contract.mjs
node scripts/check-ai-discovery.mjs
NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_BASE_PATH=/technical npm run build
NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_BASE_PATH=/technical TALUNZA_STATIC_PREVIEW=1 npm run build
npm run typecheck
node --input-type=module -e 'import {checkExport} from "./scripts/release-check.mjs"; const issues=checkExport("out"); console.log(issues.length ? issues : "Export contract passed"); process.exitCode=Number(issues.length>0)'
```

The Solar Studio flex container now uses `flex-end`. Both builds completed without the Autoprefixer alignment warning or the associated Webpack warning serialization message. A package boundary under `app/incubators/request` declares that directory's modules as ESM and preserves the existing TypeScript import paths. The complete tests and both Next builds passed without the module-type warning. The root package module configuration remains as before.

## Assembled preview

Home serves its static `public` tree as `/`. Build Technical for `/technical` and Media for `/media`. Mount only exports from the reviewed candidate source. The example uses the current workspace defaults and snapshots committed Media source without modifying its checkout.

```sh
tech=/home/maritech/talunza/worktrees/technical-reconciled-20261203
home_repo=/home/maritech/talunza/worktrees/home-reconciled-20261203
media_repo=/home/maritech/talunza/worktrees/media-reconciled-20261203
media_snapshot=$(mktemp -d /tmp/tlz-media-assurance.XXXXXX)
git -C "$media_repo" archive HEAD | tar -x -C "$media_snapshot"
ln -s "$media_repo/node_modules" "$media_snapshot/node_modules"
(cd "$media_snapshot" && NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_BASE_PATH=/media NEXT_PUBLIC_SITE_URL=https://talunza.co.zw/media npm run build)
(cd "$home_repo" && TALUNZA_PREVIEW_TECHNICAL_DIR="$tech/out" TALUNZA_PREVIEW_MEDIA_DIR="$media_snapshot/out" npm run preview:assembled -- --port 8176)
```

Open `http://127.0.0.1:8176/`. The assembled command refuses startup if a required export is missing. Existing directory indexes redirect to their canonical slash URL while preserving the query string. Missing mounted routes and assets return 404 with an export-specific message. The server confines file resolution to each public root, blocks dot paths other than `.well-known`, and serves no directory listings. Two Home HTTP fixture tests passed. In a second shell, with the same variables, run the route crawler.

```sh
(cd "$home_repo" && node --test scripts/assembled-preview.test.mjs)
(cd "$home_repo" && PREVIEW_URL=http://127.0.0.1:8176/ TALUNZA_PREVIEW_TECHNICAL_DIR="$tech/out" TALUNZA_PREVIEW_MEDIA_DIR="$media_snapshot/out" npm run preview:routes)
```

The crawler inventoried 161 HTML files and passed 257 of 257 local route and asset checks. It did not request 329 external references.

## Production evidence

Read-only public GETs returned 200 for root, Media, Technical and Solar with trailing slashes. Solar assessment, Solar guide, infrastructure readiness, and the regulation manifest returned 404. Assessment and guide returned 404 both with and without slashes. The live Technical sitemap serves just the five URLs present in GitHub Technical `main` at `debe31f`. That source contains the Solar landing page and connectivity landing page. The assessment, guide and infrastructure files appear in the reconciled candidate history, outside that `main`. The tested live Technical landing page and sitemap returned an October 13, 2026 Last-Modified header.

Taken together, the old sitemap, missing content and deployment checkout ref indicate an older published artifact. The candidate's matching base paths and exported routes passed the local mount checks. The active production release SHA, origin file tree, and NGINX configuration could not be confirmed from public observations. Three GitHub push runs visible for Home's current main completed with startup failure. Those runs do not identify the active release.

The combined Home workflow checks out Technical and Media from `main`, sets their base paths and copies their exports to `public/technical` and `public/media`. Its versioned Contabo upload is keyed by the Home workflow SHA. Its Technical build step and the Technical-only workflow do not specify `TALUNZA_STATIC_PREVIEW=1`. If a future release pins the reconciled Technical source, the build must select export mode before copying `out`. That deployment contract was audited only.

The tracked Home Caddy image serves files from `/srv` and defines an explicit 404. Live headers showed NGINX with Caddy in the request path. Slashless `/technical`, `/technical/solar` and `/media` first returned a 301 to the HTTP slash URL, then a Caddy 308 back to HTTPS. That is a separate live redirect defect. The configured site targets already include trailing slashes.

## Browser evidence

Chrome 158 visited Home, Technical, Solar landing, Solar assessment, Solar guide, infrastructure readiness, Media and Media Production. All inspected pages fit the tested desktop, tablet and phone widths of 1440, 768 and 390 px. Assessment also fit 320 px. The run navigated actual links across the sites, exercised Solar Studio calculations and explicit backup transfer, and verified the flow text in Chrome's accessibility tree with decorative SVG arrows hidden. Infrastructure screening showed missing evidence for blank inputs, validation for zero load and 1,112 Wh for a synthetic 200 W / 4 h estimate with 90% conversion efficiency and 80% usable fraction. Reset cleared the result. Local 308 and 404 probes passed. The run recorded zero browser exceptions, console errors, or failed local assets. This was a headless viewport and accessibility-tree check. Physical devices, assistive technology and form submissions were outside the run.

Local evidence is in `/tmp/tlz-ecosystem-evidence/`, with logs at `/tmp/tlz-ecosystem-browser.log`, `/tmp/tlz-ecosystem-route-check.log` and `/tmp/tlz-assurance-live.log`. The browser and public HTTP probes used the local scripts `/tmp/tlz-ecosystem-browser.mjs` and `/tmp/tlz-assurance-live.sh`.
