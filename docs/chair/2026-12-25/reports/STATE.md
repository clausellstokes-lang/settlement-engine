# REPORTS: when a settlement breaks, its owner is told which, where and why

Lane `lane/reports-2026-12-25`, cut from `lane/join-7-2026-12-25` at 8bc7919b. No pull request, by the order.

## What stands
1. THE ROAD (`src/lib/errorReporter.js`). A production build sends its reports to `log-client-error` of its own `VITE_SUPABASE_URL`;
   `VITE_ERROR_REPORT_URL` still wins; a development server and a copy without a database send nothing.
2. THE RIGHT SETTLEMENT, NOTHING OF A USER'S (`src/lib/errorReporter.js`, `src/lib/crashForensics.js`).
   The caller may hand the seed in, null included; else the settlement that stands open, then the last one forged, and none in the Gallery.
   Of an error's text only a closed list of the engines' own words leaves, each other word is "..."; of the stack only true frames.
   The seed is part of what makes a report the same one again.

## Every field that is sent, and the sentence that allows it
The sentence (Privacy page, "What you can turn on and off"): "When the site fails, it sends the error, the page's address, your browser and
system with their versions, and the settlement's seed. While "Product analytics" is on, it also sends the ID of your visit."

| Field | Allowed by |
|---|---|
| kind, message, stack, componentStack | "the error" (kind: which part of the site; message: its class, its code, its known words) |
| url, page | "the page's address" (a maker's page by its pattern, for its address is a name) |
| ua, browser | "your browser and system with their versions" |
| forensics.seed | "the settlement's seed" (only a minted one or a sample's; a typed one is a word of its writer) |
| sessionId | "the ID of your visit", only while usage events are on |
| release | nothing of a visitor's: the site's own version |

No longer sent, for no sentence names them (the sink never stored them either): the clock of a realm, the names of the flags that are on, the time by the visitor's clock.

## Written and proven by tests by name, not yet in the browser
Steps 3 to 9 and the faults A, B and C of the order: `src/lib/brokenDossier.js` (the one door of a report on a dossier), `src/lib/reportKinds.js`
(the closed list of kinds), `src/lib/forgeFailure.js` (a forge that fails, a record with a part missing, the forge's own check),
`src/lib/lazyAgain.js` and `src/lib/loadOnce.js` (a late file is asked for again), and the staff page's table "Broken settlements".

## What is next
The proof in the browser (`e2e/broken-settlement-told.spec.js`, written, not run yet), the build and the size of the first page, the owner's table,
the list of the leads that were wrong, and the last merge of join-7.

## Red, and older than this lane (the same names on the start commit)
usageCodes.walker (1), savesColumnParity (1), dossierPhoneFloorAllViews (2), phoneChromeFloor.census (2), proseNumerics (3), powerKindNameReads (2),
institutionsInverted (1), presumptionClasses.walker (2), homeLanding (2), observedShapeReaders.walker (8), writerReach.walker (10).

## How to run the proof again
`GATE_MUTEX_TIER=shared npx vitest run --maxWorkers=3 tests/lib/errorReporter.test.js tests/lib/crashForensics.test.js tests/lib/crashForensicsBootTiming.test.js tests/lint/entropyRootCensus.walker.test.js`
The same for: tests/lint/dossierReports.walker.test.js tests/lint/lateLoads.walker.test.js tests/store/forgeFailureTold.test.js tests/store/editThrowTold.test.js
tests/lib/forgeFailure.test.js tests/lib/generationTelemetryNeighbour.test.js tests/lib/saveServiceTold.test.js tests/lib/gallerySideFacts.test.js
tests/components/brokenPageTold.test.jsx tests/functions/brokenSettlements.test.js
