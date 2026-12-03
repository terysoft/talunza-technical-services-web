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

## Committed release candidate

This supersedes the working-tree verification above. The exact candidate sources and their relationships are recorded here. Each new commit carries `[skip ci]`.

| Repository | Existing branch | Candidate source | Relationship |
| --- | --- | --- | --- |
| Home | `qa/reconciled-home-20261203` | `fd815e0f2ad072930944f47614f0c55afc3eb788` | From `08afa631941023b4cef20bc8c186244c695032d0` through `1273291d1a2fe9a39a5724b25cd9f1eed1c334d7` (preview) and `4b9c77c0d7b0c570dbf06190c25d8d4c03d0875f` (release assembly and runbook) |
| Technical Services | `qa/reconciled-technical-20261203` | `6b7c3330d5b1be7ee4ac77dcca5258d7d5599be9` | Direct child of the verified Solar Studio integration at `fb8713948501162ba9478c89deb9a6b5560dd7c3`. The subsequent evidence-only commit does not enter the artifact. |
| Media | `qa/reconciled-media-20261203` | `0e37a464301af1652a0c96e39bd40c2777d8b113` | Unchanged. Built from its committed tree. |

Home owns the preview server and its fixture, production entry points, assembly script and founder operations runbook. Technical owns the CSS and scoped ESM fixes, release runner and this evidence record. No changes were found outside the prior assurance scope in the selected worktrees. Separate public-launch, Solar Studio feature and older release worktrees were retained.

### Candidate verification

The detached Technical checkout started without generated outputs, and `node scripts/release-check.mjs` exited 0. All 90 cases across 20 test files, security and discovery contracts, standalone and export builds, generated-page count (17), typecheck and the 12-route export check passed. The runner tests exercised fail-fast handling, spawn errors and signals. The CSS, Webpack and module-type warnings did not recur. Node 24.21.0 and Python 3.12.3 were used. Home and Media came from clean tracked-source snapshots. Media generated 14 static pages. The Home `npm run release:audit` and the existing Caddy container health/root smoke script against the assembled tree both passed.

The final staged payload was served via the existing loopback preview server with all three mount paths. The crawler passed 257 of 257 local targets across 161 HTML files. Chrome passed Home-to-Technical and Home-to-Media navigation, Solar landing, assessment and guide, calculator transfer and consent reset, accessible energy-flow text, infrastructure screening, Media Production, and 308/404 checks. No horizontal overflow at 1440, 768 and 390 px, or at 320 px for Solar Studio. The final run asserted zero JavaScript exceptions, console errors and failed local asset requests. One earlier candidate triggered an implicit favicon 404. The final Home commit supplies the existing TALUNZA mark only for assembled subsite pages without a declared icon. Physical devices, screen readers and production interaction remain separate checks.

The source comparison confirmed no changes to ZERA educational/regulatory content or the manifest, Technical catalogue, Solar guidance, calculator engines, infrastructure, security, incubator enquiry behavior, consent controls, research-status wording, or the existing brand system. The Home assembly gate rejected a missing guide and a missing Next asset before writing a release. Existing Home audits also passed.

### Artifact manifest

| File or scope | SHA-256 |
| --- | --- |
| Assembled payload, excluding its manifest | `a72845b297f022855fa3911fe8da6c32dd1720bd3e1785785afc752638dd0961` |
| Home `/` payload | `482075961181ac119d066b12795486996e13bd267977e7489bd252de295693a0` |
| Technical `/technical/` payload | `c517a4362a0e33c36b822e3ea3ab29d5a6e3a8e8c904bcc31e3a11a21d9d103c` |
| Media `/media/` payload | `be909096197155298e9e767cfcb0fa734f7bd160b77cbfe1f46d848d1d93206e` |
| `release-manifest.json` | `296fbfac6a5e9cc1c2d68f619f9aae20583b68a2841ca7dca554bb45c1597a33` |
| Local transport archive | `fcd69311fea09079219c30fc8498d8b299adc89a59157046ce802d9e9fffde00` |

The public manifest contains the exact sources, required route files, mounts and per-mount and aggregate digests. Local files are `/tmp/tlz-rc-preview-final/public/release-manifest.json` and `/tmp/tlz-rc-release.tar`. Screenshots are in `/tmp/tlz-rc-evidence/`. Logs are `/tmp/tlz-rc-technical.log`, `/tmp/tlz-rc-media.log`, `/tmp/tlz-rc-home-audit.log`, `/tmp/tlz-rc-container.log`, `/tmp/tlz-rc-routes.log` and `/tmp/tlz-rc-browser.log`. Reassembling the same build inputs and normalizing archive times, modes and owners reproduced the archive SHA. A fresh Next build may produce different bytes and must carry its own manifest and verification.

```sh
# Technical detached checkout with installed locked dependencies
node scripts/release-check.mjs

# Media source snapshot with installed locked dependencies
NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_BASE_PATH=/media NEXT_PUBLIC_SITE_URL=https://talunza.co.zw/media npm run build

# Home source snapshot, using fresh Technical and Media out directories
npm run release:audit
stage=$(mktemp -d)
python3 scripts/assemble-release.py "$stage" public "$TECH_OUT" "$MEDIA_OUT" \
  fd815e0f2ad072930944f47614f0c55afc3eb788 \
  6b7c3330d5b1be7ee4ac77dcca5258d7d5599be9 \
  0e37a464301af1652a0c96e39bd40c2777d8b113
tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner --mode='a=rX,u+w' -C "$stage" -cf "$ARCHIVE" .
sha256sum "$ARCHIVE" "$stage/release-manifest.json"
```

### Production readback and release decision

The public [release manifest](https://talunza.co.zw/release-manifest.json) returned 200 and reported Home `369bac584e1393f6a36ea567719db3e64e141567`, Technical `debe31fe6b4c2bbeb8e61c1b33c4594aadc8d55a` and Media `4eafcb07acf1d43d1da736bde0cbaee303bc43cf`. The active Technical source predates the missing solar and infrastructure routes.

The slashless HTTPS GET for `/technical/solar?release_probe=1` returned an NGINX 301 with `Location: http://talunza.co.zw/technical/solar/?release_probe=1` via Caddy. The existing headers support an origin-generated directory redirect behind TLS termination. The active origin rule and forwarded-protocol configuration remain unverified. The [founder WSL runbook](https://github.com/terysoft/talunza-home/blob/main/docs/operations/founder-wsl-release-runbook.md) has a local candidate update with the conditional NGINX correction, verification and rollback commands. Use the local version in the candidate Home checkout. The redirect correction needs an authorised operator to identify the owning rule before applying it.

The combined and manual release paths validate and fingerprint the full artifact before upload. All production entry points now use the combined build. The founder runbook records prerequisite tools, how to capture the current manifest and retain or back up the previous release, the existing activation helper, post-deployment smoke tests, rollback, and restore from protected backup. The server helper's pointer semantics still need operator confirmation. The historical fallback script requires current clean `main` checkouts. Before an approved release, reconcile the three source refs with that policy. If the sources are merged onto new SHAs or rebuilt, reassemble and verify the resulting manifest and archive. Promotion of the local refs and production activation remain founder-controlled. No workflow or live change was performed.
