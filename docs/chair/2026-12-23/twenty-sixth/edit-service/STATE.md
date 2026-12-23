# EDIT SERVICE, STATE

## REPORT

- Done, all six points, each pushed: with the forge on the server, the eight kinds of change that work a settlement over are worked there by the
  same door. The record, the "What changes" lines and the refusals equal the browser's door, after JSON, for all eight kinds in a thorp, a town,
  a city, a metropolis and a town with everything forced on, whole and cut after every working.
- On this machine one press costs one request up to a metropolis (two for a city's add that takes in two smaller institutions), two to four with
  everything forced on. A change is up to five workings and THREE MORE FOR EACH SMALLER INSTITUTION TAKEN IN: my bound of five was wrong and refused
  such adds once cut. Cured: the server takes 24 workings, the browser asks up to 25 times; the longest ladder of the catalogue is twenty.
- A press nobody answers leaves the working copy and every chosen name as they stood, "Yes" or "No" alike, and one line says why.
- THE JOIN MUST BUILD THE ENGINE BUNDLE (`npm run build:edge-shared`): I committed none, so tests/build/engineTownChange*.test.js, the function's
  own Deno cases and the browser tests are green only with a bundle built from this tree.
- The function goes out before the client that calls it. No database file, no new setting.
- Browser: the institution case of back-one-screen, all e2e/town-*, engine-remote-flagged and a new one (add three things, save, reload) are green.
- The fifteen other kinds stay in the browser and need no forge; the guard for the next importer of the forge is in.

## WHAT ONE PRESS COSTS

Milliseconds of processor time (the function's own module loaded before the clock starts), each request in a fresh process, on this machine:

| size | body sent | add an institution | add a crisis | add an export |
| --- | --- | --- | --- | --- |
| thorp | 42 KB | 422, one request | 329, one | 306, one |
| town | 162 KB | 877, one | 638, one | 575, one |
| city | 249 KB | 1,083, one | 910, one | 810, one |
| metropolis | 395 KB | 1,217, one | 1,085, one | 961, one |
| everything forced on | 963 KB, at most 1,405 KB | 1,202 + 1,216 + 1,244, three | 1,227 + 1,413, two | 1,260 + 1,369, two |

The longest change, an institution under a ruler of the maker's choice: thorp 545, town 1,257, city 1,403, metropolis 1,551, one request each;
everything forced on 1,388 + 1,347 + 1,298 + 1,349, four.

An add that takes in smaller institutions, under a ruler of the maker's choice, cold:

| what is added | workings | body sent | cost |
| --- | --- | --- | --- |
| town, one smaller (Furrier's district) | 8 | 158 KB | 1,140, one request |
| town, two smaller (Caravan masters' exchange) | 11 | 210 KB | 1,892, one |
| city, two smaller (Mages' district) | 11 | 390 KB, then 854 KB | 1,847 + 1,879, two |

One press, cold and warm (institution / crisis / export): town 877 / 638 / 575 cold, 442 / 334 / 254 warm; city 1,083 / 910 / 810 cold,
641 / 408 / 366 warm; metropolis 1,217 / 1,085 / 961 cold, 594 / 543 / 459 warm.

THE BOOK AGAINST THE BODY'S LIMIT (2,097,152 bytes), cut after every working, the last request being the largest. The heaviest city found (seed
smaller-77 of 90 seeds at most, Mages' district, two smaller, eleven workings): the record 399,813, the whole book 868,301, the last body 1,189,702
bytes, 57 in the hundred. The heaviest metropolis found (smaller-32, Thieves' guild (powerful), two smaller, ten workings): 1,271,402, 61.

The time that passes is about two thirds of it. On a slower machine a press takes more requests, not longer ones: a request makes its first
working whatever it costs, and begins another only inside WORK_BUDGET_MS (1,200 ms). NOT MEASURED on the hosted function: no deploy was mine.

## THE NEW LINES OF TEXT (src/copy/townPages.js :: refusalLine; the page prints the name pressed and a colon before them, as for a refusal today)

- Too many changes were made from here. Wait a while, then press it again.
- This was not changed. Check your connection, then try again.
- SettlementForge was updated. Press "Save" to keep what you have, then reload the page. (the quotation marks curved, as the neighbours')
- SettlementForge was updated. Reload the page. (nothing chosen yet)
- You are signed out. Sign in, then try again. (also for a session another device has claimed, which is evicted as for the re-roll)
- Account not active. The settlement is unchanged. If this is wrong, write to Support.
- This settlement is too large to change here. Trying again meets the same limit.
- Any other failure keeps today's line for a code with none: This was not changed. Try again.

## WHERE I LEFT THE PAGE'S WORDS

- The page says only WORKED_PARTS are read of a working. A crisis and a good read more (the crisis's parts, stress, institutions, history,
  coherenceNotes; the goods' parts). Their callers name them (`reads`) and the book keeps them; the test is red when one is left out.
- The posted body is `{ op, save, change, workings? }`: `save` holds the settlement AND the few fields of the row the door reads, so that a
  maker's many words and hides are measured with the record and not by the small limit.
- Less is sent than the fields whole (domain/townEdit/sentRow.js): of a maker's words the parts they stand on and never the words, of the share
  the hides on NPCs, ties and institutions and never the share's copy.
- The commit of point 3 stands before that of point 2, because the op needs the book. A second commit of point 5 mends three ratchets.
- An answer that comes late lands in the working copy that asked alone; one begun again on the same settlement is another (it was told apart
  by its number of steps before, which a wait of seconds makes too little).
- The six other callers of applyTownEditChange send none of the eight kinds, so nothing in them changed: they delete, set or rename in the
  browser, and tests/lib/forgeRoads.test.js holds that each of those kinds works with the forge taken away.
- e2e/town-adding-actions.spec.js:183 passed on the code before in my run; the page expected it to fail. It passes now.

## TESTS

- New: tests/build/engineTownChange.test.js and engineTownChangeForced.test.js; tests/domain/townEdit/bookOfWorkings.test.js and sentRow.test.js;
  tests/lib/engineRemoteTownChange.test.js and forgeRoads.test.js; tests/store/townEditServerDoor.test.js; tests/ui/townPagesServer.test.jsx;
  e2e/town-changes-kept.spec.js; seven cases in engine-generate/index.test.ts. None deleted or weakened;
  one standing Deno case (no account, 401) is widened to hold townChange too.
- Green on this tree: tests/store, tests/lib and tests/domain/townEdit whole (4,954), tests/build whole, the town pages under tests/ui, the
  tests/security files that read what I touched (133), tests/docs, tests/copy, tests/edgeFunctions, Deno (50), 28 browser cases and the new one,
  both golden masters. NOT RUN: the whole suite in one go, the hosted function.
- Added on the chair's word: adds that take in one and two smaller institutions, whole and cut after every working, against the door (the server's
  file and the book's), and the catalogue's longest ladder held within the bound. The server's case was seen red with the bound of five.
- Seen red: the store's and the page's cases on the code before (15 of 15); the book with a read left out; the guard with a row taken away. The
  files that need the new op or a new module cannot run on the code before.
- NOT GREEN, AND NOT MINE: seven files of tests/lint are red on the lane I was cut from, with the same cases: domainAnyCastBaseline,
  goldenFreeze, observedShapeReaders, presumptionClasses, samenessHideable, sourceCitationIntegrity,
  sovereigntyLightingContract. Compared case by case; no new row in them is from this lane.

## FOR THE CHAIR

- The body's limit: what you asked me to measure stays under two thirds of it. Past that, by reckoning and not measured: a metropolis whose add takes
  in three smaller (about 95 KB a working) would come to about 1.55 MB, 74 in the hundred, and only on a host so slow that each request makes one
  working. A maker cannot build a longer ladder by hand: what
  a maker added is protected and is not taken in. Past the limit the page
  says that the settlement is too large. What would shrink the book: a working sent as the parts that differ from the one before it.
- "Cancel" rests while a press is worked, as it always did; with the server that can be seconds, and thirty at the worst for one request. I left it.
- A list of more than 700 entries is refused by the function as for the other ops, and the page then says that the settlement is too large. The
  only list of a saved row that could reach it is the share's hides on NPCs, ties and institutions.
- The line for a session another device has claimed is my choice (the signed-out line); the eviction's own banner says the rest.
- The Privacy page is untouched, as ordered. What it may need to know: `townChange` keeps nothing of the settlement and writes one row of cost.

## CHOICES NOT BUILT

- No retry by itself after a lost connection; no count shown of the requests a press takes.

## FOR STRIKING

- Nothing.
