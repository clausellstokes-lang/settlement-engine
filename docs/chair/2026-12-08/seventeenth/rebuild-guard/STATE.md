# REBUILD-GUARD 1: STATE

REBUILD-GUARD 3 (successor; seated 2026-12-08 by the seventeenth chair): base `1d81836a5d17bcaccec09eee5236d773a382020b` (`git rev-parse HEAD` at start; the prompt's sha). Its work: (a) the three plants, DONE below; (b) part 2, timed before it lands.

CLOSED `REBUILD-GUARD 1 STOP part 1 (the three plants) and part 2`, on the chair's order of 17:50 UTC (the seat's context line). Done: the tool, its list, its stillness proof (below); part 3. Left, in order: the three plants; part 2. Each is written out below for a successor.

STATE: base `318729abca89fa8844f78a504cdeb3340e4cadb3` (the tip of `lane/fourth-join-2026-12-06` when seated; wave 0's three lanes joined). Branch `lane/rebuild-guard-2026-12-08`. Seated 2026-12-08 by the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Start file: `docs/chair/2026-12-08/seventeenth/prompts/START-REBUILD-GUARD-1.txt` on `lane/chair-2026-11-08` (read at 13f8d3ebd). Nothing under `src` is changed by this lane.

CONFIRMED means executed in this seat's container; UNVERIFIED otherwise.

## PART 1: THE PROOF TOOL

`tools/proofPages.mjs` (the command is in its header), `tools/pages.mjs` (the list), and the module both it and part 2 take pages with, `e2e/support/pageProof.js` (the states, what holds a page still, the counter).

```sh
T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs
node $T build --tree <checkout> --work <dir>        # two production builds, mode e2e: local data, and the same build believing in a backend the tool answers
node $T take  --work <dir> --out <run> --chromium /opt/pw-browsers/chromium
node $T compare <run A> <run B> --md proof.md [--diffs <dir>]   # exit 0 when nothing differs
node $T list                                        # the list, and what is not taken and why
```

A seat's proof, base beside tip: build and take each tree into its own run folder, then compare. `--fixed` takes the fixed set alone; `--only id,id` named pages; `--entries all` adds every Compendium entry the build prerendered. Pictures and run folders are written outside the tree and are not committed.

### The list (CONFIRMED by `list` and by every run)

75 pages, each at 1440 x 900 and 390 x 844 (150 pictures and 150 text files a run; about 8 minutes a run here). 21 are signed in; 9 use the configured build. Fixed set (marked `*` by `list`): `create` (Create's first screen), `pricing`, `terms`, `compendium-entry` (`/compendium/arch-merchant-republic`), `public-frame` (`/gallery/dunham`).

MEASURED, how a page is reached:
- Signed in: the e2e build's own mock-auth seam (localStorage `settlement_mock_auth`, `src/lib/auth.js`), as `e2e/*.spec.js` use it. `free` is the Wanderer; `paid` is tier premium (the Cartographer), which also opens the Surveyor's door and Account's AI section (`useAccountSurveyorGate.js`).
- A saved settlement: one village made at the tool's start by the measured tree's own engine on the landing button's road (`scripts/generate-landing-fixture.mjs :: birthOnTheButtonsRoad`, seed `proof-guard-1`; 1 s, 55 KB, the same bytes twice), laid in the local saves (`dnd_settlement_saves`).
- The Gallery's family (the list with listings, the hubs, the public frame, the party link, the report dialog): a second build believing its backend is `mock.supabase.co`, every request to it answered from fixed data (six listings built on the saved village), as `e2e/flow-e` and `flow-f` stub theirs and as the study's `cap-v2.cjs` did. In local mode the gallery has nothing to list (`src/lib/gallery.js` returns empty when not configured).
- Behind a closed door (`src/lib/underDevelopment.js`): the Realm (`/realm`; at 390 its phone notice would show, the door shows instead), custom content (`/compendium/custom`, a paid member), the Gallery's Maps and Campaigns tabs. Each is taken as its door shows it.

NOT TAKEN, with the reason (`list` prints these):
- 9, the wait (the generation overlay): it moves while a town is made and cannot be held still; the pages before and after it are taken (`create`, `create-made`).
- 31, the purchase dialog: every purchase button reads "Available at launch", so no visitor or member can open it.
- 43, the Admin panel: staff only; Admin is outside the rebuild (COMMON-REBUILD 3). The refusal a member meets (44) is taken.
- 61, the session-evicted banner, and 62, the campaign-sync banner: each needs the server (a sign-in elsewhere; a failed cloud outbox); the local build has none, and reaching them would need a hook in the product, which this lane may not add.
- 10, 66, 67, 68: outside the study (4.K). The dossier shows as it stands inside `create-made`, `public-frame` and `party-link`.

### The text and its count (CONFIRMED)
One counter, `e2e/support/pageProof.js :: readPrintedText` (its header says what is counted): the page's own words are the `innerText` of `<main id="main-content">`, the shell's are the rest of `<body>`, after setting aside what a reader cannot see (opacity 0; screen-reader-only boxes; a box parked off the page, the skip link). A word is the study's (`/[A-Za-z][A-Za-z'’-]*/`, anatomy.cjs). Two repairs found by measuring, each in the counter: (1) the skip link "Skip to content" was read as shell words (off-page, now set aside); (2) an inline box set off by its own margin with no space in the source read as one word with its neighbour ("content" + the doors' mark "Under development" read "contentUnder": 10 on Pricing, 8 on the Guide); a space is now put between, so Pricing reads 757, not 747.

### What holds a page still (CONFIRMED in code; its proof is below)
Date fixed at 2026-12-01 12:00 UTC (timers run); `Math.random`, `crypto.getRandomValues` and `crypto.randomUUID` drawn from one seeded stream per page and width, set before any script runs (a made town's seed is minted from `crypto.getRandomValues`, `src/kernel/prng.js`); motion reduced, and the picture taken with animations finished or cancelled and the caret hidden; fonts awaited; the page scrolled through once so lazy pictures load, every picture awaited and decoded, every film paused at its first frame; the height held for ten frames; every request leaving the machine refused (none was made: every run's `refused` list is empty).

Then the page is brought to rest (`bringToRest`): with every face loaded the viewport is nudged one pixel wider and back, so code that measured with the fallback face measures again, and the pointer is parked outside the page (after a tap on the report dialog the pointer sat over "0 votes" and left it in its hover in one run and not the other).

The picture lays the footer in its own place at the end (its links row is sticky and floats over the page's foot); without that, a band of every page sat under it unseen. The header's station names are painted, so they are in the picture and not in the text.

THE BUILD IS STILL TOO: two builds of the same tree are byte-identical (`diff -rq` of both variants, 0 files differ; CONFIRMED). The build leaves the tree as it found it (`git status` equal before and after; the prebuild rewrites `public/sitemap.xml` to the same bytes).

### THE GUARANTEE (two runs on one tree)
Runs on the final code: run 6 on build 1 and run 7 on build 2 (a second build of the same tree, byte-identical to the first), then `compare`. CONFIRMED: run 6 150 of 150 taken, run 7 150 of 150 taken, no request refused, no page error; `compare run6 run7`: **150 page-widths compared, 0 differ, in no pixel and no character** (exit 0). Movement inside the mask only: `account-menu`, `account-messages`, `account-support`, `admin-refusal`, each at 390, 210 px each.

What each earlier pair found, and what the tool now does about it (CONFIRMED, each by a pair of runs):
- The account chip at 390 (`create-member`, `account-messages`, `account-support`, `admin-refusal`, `account-security`: 210 px, rows 7 to 13, 0.02 to 0.05 per cent of the page; text equal): THE PRODUCT'S OWN RACE. `src/components/AccountMenu.jsx` fits the signed-in name to its slip on `document.fonts.ready`, which can resolve before the name's face is asked for, so the name reads whole ("Wanderer") or cut ("Wande...") by timing. Seen at 390 only, on signed-in pages; in six repeats of two pages: `create-member@390` 6 of 6 one state, `account-security@390` 4 of 6 one and 2 of 6 the other; at 1440 never seen to move. A cure needs a hook in the product (fit again when the face loads), which this lane may not add: the tool MASKS that control's box (recorded per take in the manifest, about 89 x 45 px at 390) on every signed-in page and counts the pixels inside apart (the compare's "Masked, moved" column). Ruled ACCEPTED by the chair (its message of 17:50 UTC). It is a defect for the shell's lane.
- The report dialog at 390 (`gallery-report`, 2,335 px): the pointer left over "0 votes" after the tap, in its hover. Cured: the pointer is parked outside the page before the picture.
- The terrain hub (`/gallery/terrain/river`) was a dead hub ("That gallery collection does not exist"); the list now takes `/gallery/terrain/riverside` and a tier hub `/gallery/tier/town`.
- No other page differed in a pixel or a character between two runs: films, clocks, random samples, fonts and lazy pictures were each held by the measures above before the first pair ran.

NOT STILL, THE LIST: the signed-in name's slip on the 21 signed-in pages, masked as above (at 390 about 89 x 45 px, 0.1 to 0.2 per cent of a page). THE GUARANTEE: on one tree, two runs differ in no pixel and no character on every page of the list outside that box.

### THE THREE PLANTS (DONE by REBUILD-GUARD 3; CONFIRMED, 2026-12-08 18:11 to 18:51 UTC)
By the committed script, unchanged: `tools/plants.sh` (`S=<scratch> sh tools/plants.sh`). On a scratch copy of the tree at 1d81836a5d (`git archive HEAD | tar -x`, `node_modules` linked), for each plant: sha256 the file, apply, `build`, restore and show the sha256 equal, `take`, `compare` against an unplanted run. The unplanted run `r2`: built from the same scratch copy, 150 of 150 taken (9.5 minutes). Each plant's build exit 0, take exit 0 (150 of 150), compare exit 1 (something differs, as it must).

| Plant | File, sha256 before = after (restored) | What the compare named | What it should name |
|---|---|---|---|
| 1, one word | `src/components/howto/RoadmapPage.jsx` `title: 'Where the world is going'` to `'... going next'`; `5f9ead02dc05551c03948be1a9f1fad81441eaa84a127c17384bf1ce159beed5` EQUAL | 2 of 150 differ: `roadmap@1440` and `roadmap@390`, each text one line (`- Where the world is going` / `+ Where the world is going next`), page words 321 to 322, shell words equal, 607 px (0.034 and 0.077 per cent). No other page in a pixel or a character | only `roadmap`, both widths, words 321 to 322: MET |
| 2, one size in one rule | `src/index.css` `.sf-readable-strip` `padding: 6px 12px` to `6px 14px`; `aabc1e2aa4bf1e7ae7ed7207458bd9ed7020d6e305230b220ae22f75ecca9cff` EQUAL | 8 of 150 differ, in pixels only (no text, no count): `create-basic`, `create-advanced` (the strip under Generate, `GenerateWizard.jsx:490`; 687 px each) and `gallery`, `gallery-empty` (the list's live count, `GalleryTopbar.jsx:84`; 1,165 to 1,266 px), each at both widths | the pages that use it, pixels, no text: MET. The rule's only two users are those components; the hubs render `GalleryHubPage` (no topbar) and the Maps and Campaigns tabs show their door, so none of them moved, rightly |
| 3, one shared token | `src/design/tokens.js` `BORDER: '#C8B89A'` to `'#C8B89B'` (one step in blue, 1/255); `8ab1bd370ce002d844081eb9436051fbb7742b33efd86b9a220ddb3bfa0589f4` EQUAL | 143 of 150 differ, in pixels only (no text, no count): all 75 pages at 390, 68 at 1440; from 12 px to 442,926 px (0.002 to 1.9 per cent). Not moved, all at 1440: `realm` (its door), `admin-refusal`, `founders`, `covenant`, `bounty`, `route-loading`, `route-error` (no bordered box on them at that width) | how many pages move: 75 pages, 143 page-widths |

A change of one in one channel of one colour is seen. The tool saw every plant; none is a STOP.

## PART 2: THE COUNT OF WORDS THAT MAY ONLY FALL (RUN AND TIMED by REBUILD-GUARD 3: GREEN, RED UNDER A PLANT, OVER THE TIME LINE; NOT LANDED, parked for the chair's cut)
MEASURED, which suite can count faithfully: the unit suite cannot (jsdom 29.1.1 has no `innerText`, and its `textContent` counts what CSS hides: a hidden paragraph and a screen-reader-only span both counted; CONFIRMED). So the test is an end-to-end spec, run in CI's "Chromium end-to-end" job (a deploy gate), NOT in the pre-push lane hook (type ratchet, strict domain, lint) and NOT in `npm run check` (vitest).
The draft is parked OUTSIDE Playwright's reach: `part2-draft/page-words.spec.js` and `part2-draft/page-words.table.json` (65 rows: each page's own words at 1440 from run 4, the legal pages and the dialog states apart (`pages.mjs :: CEILING_EXCLUDED`), and one row for the shell's 13 words). TO FINISH: move both into `e2e/`; run the spec on the dev servers (`playwright test e2e/page-words.spec.js --project=chromium` with `launchOptions.executablePath: '/opt/pw-browsers/chromium'` in a local wrapper config); see it green on this tree (equal counts prove the dev server prints as the production build does), red under a plant (one word added to a page), and the time it adds to the job; then commit. `proofPages.mjs words-table <run>...` rewrites the table from runs and never raises a row.

### REBUILD-GUARD 3's run (CONFIRMED, 2026-12-08 18:55 to 19:10 UTC, this container, 4 cores)
How it was run: both files moved into `e2e/`, `npx playwright test -c <wrapper> e2e/page-words.spec.js --project=chromium`, the wrapper (scratch, not committed) being `playwright.config.js` with `workers: 1` (as CI runs it), `launchOptions.executablePath: '/opt/pw-browsers/chromium'`, the three dev servers started from the tree.
- FIRST RUN, 3 of 66 RED ON AN UNCHANGED TREE, each the dev server's difference from the production build the table was counted on: (1) `route-loading` printed 757 (Pricing whole) and (2) `route-error` timed out waiting for its alert: both hold Pricing's lazy chunk by its production name `/assets/PricingPage-*.js`, which the dev server never serves (it serves `/src/components/PricingPage.jsx`); (3) `shell` printed 14 against 13: the dev-only feature-flag button "flags" (`src/App.jsx:1022`, `DevFlagPanel`, under `import.meta.env.DEV`).
- CURES: `e2e/support/pageProof.js:272-274` a constant `PRICING_CHUNK` matching the production name OR the dev module (with a query or none), used at `:304` (routeLoading) and `:316` (routeError); line 289 (staleDeploy, production only, not in the table) unchanged. The tool's take is unchanged by it: `take --only route-loading,route-error` on the plant run's build gives pictures and text BYTE-IDENTICAL to run r2 at both widths (4 of 4). In the spec, before the count: the two dev-only panels (`DevFlagPanel`'s button, `DevEmailBanner`) set to `display: none`.
- SECOND RUN: GREEN, 66 of 66 (65 rows and the table's own check). Equal counts on every row prove the dev server prints each page's own words as the production build does.
- RED UNDER ONE PLANT: `RoadmapPage.jsx` one word added ("going" to "going next"), the spec run on its roadmap row: RED, "roadmap prints 322 words against its row's CEILING of 321". Restored: sha256 `5f9ead02dc05551c03948be1a9f1fad81441eaa84a127c17384bf1ce159beed5` before and after, EQUAL.
- ITS TIME: **223.9 s** of test time (the sum of the 66 tests' durations, one worker; Playwright's own duration 231.6 s with the servers' start, wall 233 s). That is what it adds to the Chromium end-to-end job, run alone here (in the job the servers are already warm, so it may run a little faster; a CI runner's speed is not measured here). OVER the three-minute line by 43.9 s: NOT LANDED, by the ruling. The spec and table are parked again in `part2-draft/` (the spec now carrying the dev-panel cure).
- Per row: 2.7 to 5.6 s, nearly flat (the holds of `settle` and `loadEverything` set the floor). The dearest: `compendium-institutions` 5.6, `library-anon` 5.5, `library-empty` 5.0, `library` 4.8, `gallery` 4.8, `landing` 4.6.
- THE SMALLEST CUT (sent to the chair), keeping every page the waves touch (the reading pages, Pricing and the Account, the Compendium, Create's forms, the Gallery and the public frames, the shell): drop 13 rows, `library-anon` 5.5, `library-empty` 5.0, `library` 4.8, `screen` 3.7, `route-error` 3.7, `route-loading` 3.7, `surveyor` 3.3, `not-found` 3.2, `set-new-password` 3.0, `realm` 2.9, `signin` 2.9, `verify-email` 2.9, `confirm-email` 2.9 = 47.5 s, to about 176 s (a margin of 4 s). With margin: the four further rows of the same kind, `reset-password` 2.8, `admin-refusal` 2.8, `signin-next` 2.7, `register` 2.7 (17 rows, 58.5 s, to about 165 s). The cut rows stay held by the proof tool's compare in every seat's proof.
- LINT: `e2e/` is under no ESLint block (`eslint.config.js` names `src`, `tests`, `scripts`): `npx eslint --no-ignore` on `e2e/` passes anything (a negative control, an undefined call and an unused name in `e2e/x.spec.js`, reports nothing; the same in `tests/` reds). So "lint clean" on the spec proves nothing; not this lane's to widen.

THE COUNTS BESIDE THE STUDY'S (CONFIRMED, 1440): the study's method (`document.body.innerText`, nothing set aside) run on this tree gives Terms 1,077 and Privacy 887, exactly the study's. Our page's own count is the study's less 22 (13 visible shell words, the 6 station names painted in the header and read only by screen readers, the 3 words of the skip link) plus the doors' marks the study's method glued to a neighbour:

| Page | Study (3.2) | Study's method on this tree | Page's own words, this tool | Why it differs from the study |
|---|---|---|---|---|
| Landing | 1,175 | 1,155 | 1,133 | the page changed since the study (wave 0); 3 marks |
| Pricing | 759 | 771 | 757 | 13 doors' marks added since (10 glued in the study's method) and wave 0 |
| Guide | 2,543 | 2,549 | 2,535 | 8 doors' marks added since (all glued) |
| About | 2,896 | 2,899 | 2,877 | 1 mark added since |
| Terms | 1,077 | 1,077 | 1,055 | none: unchanged since the study |

## PART 3: TWO PINS (DONE)
- (a) `tests/copy/legalTextPin.test.jsx` with `tests/copy/printedTextPin.js`: the Terms and the Privacy page rendered, their printed text one block a line (whitespace collapsed as printed), equal to `tests/copy/pins/legal-terms.txt` and `legal-privacy.txt` to the character. Its words equal the browser's printed words of both pages (1,055 and 865; CONFIRMED). Re-pin: `PIN_WRITE=1 npx vitest run tests/copy/legalTextPin.test.jsx` rewrites and FAILS, so a write never passes for a check.
- (b) `tests/copy/hallWordsPin.test.jsx`: the Founders' Hall before any chair is taken; its words, in order, equal those of `tests/copy/pins/hall-words.txt`; setting the covenant as clauses changes none.
- CONFIRMED: red with no pins (3 of 3); green with them; on a scratch copy of the base: one comma in the Terms reds the Terms arm only; one word in the Hall ("given" to "granted") reds the Hall; the covenant's first two paragraphs set as an ordered list of clauses stays GREEN; each file restored, sha256 equal.
- Registered in `scripts/mutation-coverage-manifest.json` as two rationale rows (the lanes' standing reason: the sweep's revert is a git checkout on a shared tree); `tests/lint/mutationCoverageManifest.test.js` 10 of 10 green with them (red without: TOTALITY).

## GATES (CONFIRMED unless said)
- `npx eslint --no-ignore` on every file this lane adds: clean.
- `tests/copy/legalTextPin.test.jsx`, `tests/copy/hallWordsPin.test.jsx`: 3 of 3 green.
- Walkers that read new test files, run by name: `mutationCoverageManifest.test.js` green; `negativeAssertionAnchor.walker.test.js` and `sovereigntyLightingContract.walker.test.js` (two arms) are RED ON THE BASE ALREADY (a pristine copy of 318729abca: the same three reds). The lane adds nothing to them but the estate's file count, already red (4,154 on the base, 4,156 here: the two new test files). That figure is not this lane's to re-record.
- The hook's three gates run at the push.

## NEXT STEP
1. The three plants: DONE (above).
2. Part 2: waits for the chair's ruling on the cut. On a ruling: delete the cut rows from `part2-draft/page-words.table.json`, move both files into `e2e/`, run the spec green and time it again (under 180 s), then commit both by explicit paths. Nothing else in it is left to do: it is green on this tree and red under a plant.
3. The second unit (the counts lowered when the words builders have joined) waits for the chair's message.

CLOSED `REBUILD-GUARD 3 STOP part 2` (part 2 timed at 223.9 s, over the line; the cut is the chair's to rule).
