# Solar Studio integration evidence

- Baseline `qa/reconciled-technical-20261203` at `a0aecb6847b8c779ea9314e1b0c82cc6de1a20c6`.
- Feature branch `feature/solar-studio`, implementation commit `85f25345674cb3bb8c30318f1755b4b3daef2350`.
- Local verification used Node 24.21.0, Next 15.5.29 and headless Chrome 158. The commits carry `[skip ci]`. There was no push, workflow execution, merge or deployment.

## Behavior and verification

The desktop inventory uses one line per appliance group. The energy summary sits alongside it and the two battery calculators share a row. The tablet layout stacks the panels with paired inventory fields. Narrow phones stack individual fields. Presets are editable and start with an illustrative rating. Manual rows start unverified. The rating-source selector also offers nameplate and measured values.

Transfer requires a valid inventory, one or more explicitly selected simultaneous groups and an outage duration greater than zero and at most 168 hours. It uses every unit in the selected groups at the entered watts throughout the selected duration. For partial quantities, split the group into separate rows. Capacity receives those watts and hours and switches to the backup goal. Runtime receives those watts and retains its battery assumptions. Both accept manual edits. Applying again refreshes the snapshot and clears capacity-sharing consent and the current runtime result. Inventory changes require explicit reapplication. The assessment enquiry has its own inputs and consent.

The capacity and runtime engines and appliance inventory validation were carried forward. Daily energy remains a consumption estimate. Startup surges, actual coincident peak demand, cycling and equipment selection require separate assessment. Transfer and editing stay in page memory. The ZERA guide and manifest were unchanged.

Chrome reproduced 295 W and 1,670 Wh/day using a synthetic inventory, plus the existing 2.22 kWh / 86.81 Ah capacity and 9.22 h runtime examples. Selecting 50 W and 60 W groups for 2.5 h yielded 275 Wh, transferred 110 W to both calculators and yielded 16.76 h when runtime was recalculated. Browser checks covered blank inventory, missing selection, missing duration, editing presets, removing a selected group, recalculation and reapplication, clearing inventory, and consent reset. They also covered keyboard activation of an in-page link, reduced-motion scrolling, assessment-to-Solar-to-guide navigation and absence of uncaught JavaScript exceptions. The browser run blocked the analytics loader and WhatsApp and used synthetic inputs.

| Chrome viewport | Layout | Horizontal overflow |
| --- | --- | --- |
| 1440 × 1000 | Two-column inventory and calculator panels | None |
| 768 × 1024 | Stacked panels, paired inventory fields | None |
| 390 × 844 | Stacked panels and fields | None |
| 320 × 760 | Stacked panels and fields | None |

Screenshots of each inventory, summary and calculator view are in the local evidence directory `/tmp/solar-studio-evidence/`. The local browser harness is `/tmp/solar-studio-browser.mjs`. These are temporary machine-local artifacts. Physical device, screen-reader and full production-host browser testing were outside this run.

## Route audit

| Destination | Isolated Technical export | Existing production GET |
| --- | --- | --- |
| Company home `/` | Preview server directory listing | 200 |
| Media `/media/` | 404, sibling application absent | 200 |
| Academy `https://academy.talunza.co.zw/` | External destination | 200 |
| Technical Services `/technical/` | 200 | 200 |
| Solar `/technical/solar/` | 200 | 200 |
| Assessment `/technical/solar/assessment/` | 200 | 404 |
| ZERA guide `/technical/solar/guide/` | 200 | 404 |

The Talunza Home checkout packages the Technical and Media exports into `public/technical/` and `public/media/` in the combined production workflow. The isolated preview serves only the Technical export. The public assessment and guide 404s are a separate live availability gap. The available checks establish the intended mount and valid exported routes. The deployed revision and hosting configuration behind those 404s were unverified. Existing production URL targets were retained.

## Verification commands

Run from the feature checkout with the locked dependencies present.

```sh
node --test --test-isolation=none tests/*.test.mjs scripts/*.test.mjs src/domain/*.test.mjs
node scripts/security-site-contract.mjs
node scripts/check-ai-discovery.mjs
NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_BASE_PATH=/technical npm run build
NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_BASE_PATH=/technical TALUNZA_STATIC_PREVIEW=1 npm run build
npm run typecheck
node --input-type=module -e 'import {checkExport} from "./scripts/release-check.mjs"; const issues=checkExport("out"); console.log(issues.length ? issues : "Export contract passed"); process.exitCode=Number(issues.length>0)'
git diff --check
```

The test run passed 90 tests. The export check passed all 12 routes, sitemap and required public assets.

The browser run reused the isolated preview directory, whose `technical` symlink points to this checkout's `out`. The server and Chrome commands ran in separate sessions.

```sh
python3 -m http.server 8175 --bind 127.0.0.1 --directory /tmp/talunza-technical-preview
google-chrome --headless --disable-gpu --disable-dev-shm-usage --remote-debugging-port=9227 --user-data-dir=/tmp/solar-studio-chrome about:blank
node /tmp/solar-studio-browser.mjs
curl -sSL --max-time 12 -o /dev/null -w '%{http_code} %{url_effective}\n' https://talunza.co.zw/ https://talunza.co.zw/media/ https://talunza.co.zw/technical/ https://talunza.co.zw/technical/solar/ https://talunza.co.zw/technical/solar/assessment/ https://talunza.co.zw/technical/solar/guide/ https://academy.talunza.co.zw/ > /tmp/solar-studio-production-http.log 2>&1
rg -o '[0-9]{3} https://(academy\.)?talunza.co.zw/[^[:space:]<]*' /tmp/solar-studio-production-http.log
```

## Changed files

- `app/solar/assessment/page.tsx`
- `app/solar/assessment/ApplianceLoadPlanner.tsx`
- `app/solar/assessment/BatteryRuntimeCalculator.tsx`
- `app/solar/assessment/EnergyFlow.tsx`
- `app/solar/assessment/SolarQuotePlanner.tsx`
- `app/solar/assessment/studio.module.css`
- `src/domain/solar-backup-transfer.mjs`
- `src/domain/solar-backup-transfer.d.mts`
- `tests/solar-backup-transfer.test.mjs`
- `scripts/engineering-quote-concepts.test.mjs`
- `docs/release/solar-studio-20261203.md`
