# Infrastructure commercial handoff — increment 03
Base 3d40fba12b95b40e4c5b22b7bb7acb54cb26f154; existing Connect branch only. No new app or job/quote authority. 
## Survey to quotation
1. Public catalogue supplies three service-specific assessment requirements per family; generic WhatsApp request, no screening values or credentials transmitted.
2. Competent technician records actual site findings via Capture; Works owns job and approval references. The public survey is a proposal, never an accepted job.
3. Procurement #1 receives specification-matched requests; preserve supplier, exact SKU/specification, currency, observation date, price evidence class, source and validity. Unknown price stays null, never zero. Obtain dated supplier quotations and document selection reason. No automatic purchase.
4. Business owns customer quotation, acceptance and transaction references; labour, transport, parts, recurring fees and tax assumptions explicit. No unsupported promises, pricing or availability.
5. Maintenance agreement requires agreed scope, visit frequency, exclusions, response window, renewal and accountable technician; no implied uptime guarantee. Remote monitoring is development-only.
## Verification
Original readiness module and test exact Git blobs 2848d2baec84d1e6ad21a7a441256ac3ff5536d4 / 5d0309be08947fdd84fe17fcafbc13c1ba135425 reconstructed in local Node v22.16.0: native node --test PASS (1 suite/test, 24 internal assertions). This was not an independent provider review.
This change accepts confirmed absent battery/UPS capacity as zero and applies a floating-point comparison tolerance to avoid false blockers at equality; negative values remain invalid. Adds regression tests and pure catalogue contract. Run native node --test tests/infrastructure-readiness.test.mjs tests/infrastructure-survey.test.mjs and compare blobs before claiming updated native test results.
No actual Procurement API, quote persistence, full Next build, browser, field validation or deployment in this increment. Procurement main has group-buy prototypes, not an established request API. Existing Procurement #1 / Works #2 remain authority and integration gates. No PR/paid CI.