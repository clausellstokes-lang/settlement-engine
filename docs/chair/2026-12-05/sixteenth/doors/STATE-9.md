# DOORS 9 — works seat, state

## DOORS 9 OPENED — seat DOORS 9 (sixteenth chair), branch `lane/doors-works-2026-12-06`, HEAD at opening 745a704cd5, 2026-12-06T22:25Z

Takes over from DOORS 5 (`STATE-5.md`). Plants number on from K-14.

## PART 1, THE WORKSHOP'S OPENING STAGE — BUILT (2026-12-06T22:29Z)
MEASURED (every entry to the workshop): the workshop is mounted from one place only, the one door's chat (`SurveyorDoor.jsx :: openPanel`), which always hands it a named stage the router chose (`content`, `construct` or `autonomy`; a recap goes to the chat's own proposal, an interview to its own panel). The cue rows are that same path. No stored last stage exists (the stage is component state; nothing in `src/components/surveyor/` reads storage). No link or query parameter opens it. The two remaining entries were the prop default (`initialStage = 'content'`) and the unknown-id fallback (`STAGES[0]`): both landed on the custom-content door while it is closed, and an unknown id also left no tab selected.

| entry | before | now |
|---|---|---|
| a prompt or cue naming Content / Run / Build-realm (closed) | that stage's door | that stage's door (unchanged) |
| a prompt naming Build (settlement), Apply, Corpus | that stage | that stage (unchanged) |
| no stage asked | Content's door | the first open stage: Build, its tab selected |
| an unknown stage id | Content's door, no tab selected | the first open stage: Build, its tab selected |
| either of the last two, every door open | Content (unknown id: no tab selected) | Content, its tab selected |

- Cure: `SurveyorWorkshop.jsx :: openingStage` (asks `stageDoor`, which asks the registry and nothing else); the prop's default removed.
- Tests: `tests/components/doorsWorksSurveyor.test.jsx` 12/12 — CONFIRMED. The predecessor's arm that pinned the overruled fallback ("an unknown stage id falls back to the first stage, which is its door") is REPLACED by the ruled closed arm; an opened arm added in the same file.
- RED FIRST: both new arms red on the base (closed: lands on the door; opened: unknown id leaves Content's tab unselected) — CONFIRMED.

| plant | fault | red |
|---|---|---|
| K-15 | the fallback is the first stage regardless of its door | 1 of 12 |
| K-16 | the fallback skips the first stage regardless of its door (opened arm bites) | 1 of 12 |
| K-17 | a named closed stage is redirected to an open one | 3 of 12 |

Each planted, run, restored, sha256 equal — CONFIRMED.
- Governing tests of the changed file (7 files: the workshop's, the door's, the router's, the lazy-panel build test, the route gate, the bottom-chrome walker, the sites table): 105 passed, 2 skipped — CONFIRMED. eslint on both files exit 0.
- NOT MINE, NAMED: comments in `src/domain/intent/doorRouter.js` and `tests/domain/doorRouter.test.js` still say the workshop falls back to `STAGES[0]`; true with every door open, not while one is closed. No assertion depends on it.

## PART 2, THE "CHARTER A ROAD" TAB — BUILT (2026-12-06T22:33Z)
- `src/components/settlementDetail/SettlementDetailLinkNeighbourCard.jsx`: while the realm door is closed the "Charter a road" tab is not rendered and the road body cannot mount (its only setter is that tab; the body's render also asks the door). With one tab left there is nothing to switch, so THE CARD SHOWS NO TAB ROW: it shows its own "Link as Neighbour" heading, the list of saves to link and, on a choice, the relationship and Confirm, exactly the link body it showed before. No new words. With no other save to link it shows its existing "No other saved settlements to link." line, as before. Asks the registry and nothing else; nothing stored is touched.
- Tests: `tests/components/doorsWorksRows.test.jsx` 18/18 (two arms added: closed, opened by the helper) — CONFIRMED. Closed arm red on the base — CONFIRMED.

| plant | fault | red |
|---|---|---|
| K-18 | the tab row shown regardless of the door | 1 of 18 |
| K-19 | the road tab withheld regardless of the door (opened arm bites) | 1 of 18 |

Each planted, run, restored, sha256 equal — CONFIRMED. With `tests/ui/settlementdetail.smoke.test.jsx` (the card's mount): 20/20; eslint exit 0.
- Table: the card's row added to `tests/helpers/doorSites/works.js`.

## PART 3, THE RE-CASTS — BUILT (2026-12-06T22:37Z)
Both files were red on the lane's tip (745a704cd5 plus Parts 1-2): one test each — CONFIRMED. Each read whole, opened with the one helper, every assertion held.

| file | what was red | the re-cast | result |
|---|---|---|---|
| `tests/components/postGenCoach.test.jsx` | "renders each forward move (save/export/refine/place) as its own step" | a file-level double opening the realm door only (`openDoors(actual, ['realm'])`) | 36/36 (first written here as 40/40: wrong, corrected the same hour) |
| `tests/components/launchLock.upsells.test.jsx` | "FaithSection: the free-tier teaser \"Awaken the pantheon\" CTA" | a per-test switch on the helper's double: the realm door opened for that one test only (reset by `onTestFinished`); every other test reads the registry as it stands, so the other builder's re-casts in that file are untouched | 12/12 (first written here as 8/8: wrong, corrected the same hour) |

Together 48/48 — CONFIRMED; eslint exit 0. Seam named: the other builder adding its own double of the registry to `launchLock.upsells.test.jsx` will meet this one at the join (the two must become one double; `DOORS_OPEN.names` takes any doors).

The full re-cast list of the lane (DOORS 5 and DOORS 9): `tests/components/charterRoadCard.test.jsx`, `tests/ui/CommandPalette.test.jsx`, `tests/ui/accountPreferencesSection.test.jsx`, `tests/components/wizardNextSteps.test.js`, `tests/components/postGenCoach.test.jsx`, `tests/components/launchLock.upsells.test.jsx` (one test).

## PART 4, THE TABLE — CHECKED BY HAND (2026-12-06T22:41Z)
`tests/helpers/doorSites/works.js`: 11 rows, one per file under `src/` that DOORS 5 or DOORS 9 changed to ask the registry (the lane's `src/` diff from 1cdf6128 is 12 files; the twelfth, `src/copy/en.js`, asks nothing: Part 3 of DOORS 5's two words). Checked by a script that reads the table and greps `src/` — CONFIRMED:
- Rule 1 (every row's file calls `doorClosed(` or mounts the door): 11 of 11 hold; every row's `cure` is one of the four, its `doors` registry names, its `what` non-empty; no file twice.
- Rule 2 (every file under `src/` that asks or mounts is a row or one of DOORS 1's mounts): 16 files ask or mount on this branch (the registry and the door excluded); 11 are this table's rows, 3 are DOORS 1's mounts (`src/AppViews.jsx`, `src/components/CompendiumPanel.jsx`, `src/components/GalleryPage.jsx`), and 2 are DOORS 1's own first build (`src/App.jsx`, pinned by DOORS 1's walker; `src/hooks/useGalleryPageState.js`), which are DOORS 1's to table, not this lane's. No mark exists on this branch.

## PART 5, THE PICTURES — TAKEN (2026-12-06T23:02Z)
Local dev server (vite), signed in by the app's mock auth (its mock-auth record seeded in the browser's storage, premium tier, so the Surveyor's door shows), two towns generated and saved in the local library, one canonized. Playwright, deviceScaleFactor 2, JPEG, each under 300 KB. In `docs/chair/2026-12-05/sixteenth/doors/pictures/works/`, each at `-1440` (1440 x 900) and `-390` (390 x 844):

| picture | what it shows | measured (CONFIRMED, read from the page) |
|---|---|---|
| `workshop-opens-build` | the workshop as the one door opens it on a Build prompt; also the Build stage's scope row | Build's tab selected; NO scope row; panel 360 px (phone 358) |
| `content-stage` | a Content prompt lands on the custom-content door inside the panel | see below |
| `run-stage` | a Run prompt lands on the realm door inside the panel | see below |
| `canon-rail` | a canon town's next-action rail | leads with "Apply your first event"; no Realm step |
| `link-neighbour-card` | the link-a-neighbour card in edit mode | no tab row (0 tablists); its "Link as Neighbour" list |

THE DOOR INSIDE THE WORKSHOP'S PANEL:
- 1440 x 900: panel 360 px wide, 326 px inside its padding; the door is 326 px wide; the lettering is 56 px and runs 364 px, so it SPILLS 54 px past the door's right edge: "development" is CLIPPED at the panel's edge and the panel SCROLLS SIDEWAYS. DOES NOT FIT.
- 390 x 844: panel 358 px, 324 px inside; the lettering is 30 px, runs 194 px, fits, nothing scrolls. FITS.
- Cause, measured from the source: the door sizes its lettering by the VIEWPORT (`UnderDevelopment.jsx`: `fontSize: 'clamp(30px, 7vw, 56px)'`), not by its container, and takes no size from its mount (props `door`, `page`). The cure belongs to the door component, which is not this seat's file (a container-relative size, e.g. container query units, would fit any mount). Not worked around here. FOR THE CHAIR TO RULE.
- The opening without a named stage (Part 1) is not pictured: in the product the workshop is opened only by a routed prompt that names a stage, so that entry is reached only by its tests.
- Seen in passing (not this seat's): on the phone the door's composer sits under the bottom navigation bar, so a tap on its send glyph at that spot lands on the bar (the picture script sent by a DOM click). PLAUSIBLE as a defect; not measured further.

## PAUSED — by the owner's order relayed by the chair (2026-12-06T23:32Z; weekly usage at 95%)
The gate run was stopped mid-way (killed; nothing else running). Tree clean; nothing held uncommitted.

DONE AND PROVEN (CONFIRMED): Parts 1-5 above; Part 7 measured, its answer kept for the final message (with one finding, sent there only, rule 13).

PART 6, THE GATES — UNFINISHED:
| gate | result |
|---|---|
| this seat's tests (doorsWorksSurveyor, doorsWorksRows, postGenCoach, launchLock.upsells) | 4 files, exit 0 — CONFIRMED |
| typecheck:ratchet, typecheck:domain:strict, eslint (the push hook at 579aab6bc) | 167 / ceiling 167; 1113 / ceiling 1113; 0 errors, 41 warnings — CONFIRMED |
| `tests/components` | exit 1: 497 of 501 files, 3693 of 3699 tests. Six reds in four files, NOT YET ATTRIBUTED (base or this lane): `dossierPhoneFloorAllViews.test.jsx` (2), `pdfCureIncomeMixServed.test.jsx` (2), `phoneChromeFloor.census.test.js` (1; DOORS 5 measured it red on the base), `silentFamilyRenders.test.jsx` (1) |
| `tests/store`, `tests/ui`, `tests/lint`, `tests/security`, the build, `verify:dist` | NOT RUN (stopped at `tests/store`) |

LEFT, IN ORDER:
1. Attribute the six `tests/components` reds: run the four files on a worktree of 1cdf6128 (the lane's base) and on the tip; any red only on the tip is this lane's.
   `git worktree add --detach ../base 1cdf6128 && (cd ../base && npm ci)`, then in each: `sh scripts/gate-tail.sh npx vitest run tests/components/dossierPhoneFloorAllViews.test.jsx tests/components/pdfCureIncomeMixServed.test.jsx tests/components/phoneChromeFloor.census.test.js tests/components/silentFamilyRenders.test.jsx`
2. The rest of Part 6, each to its own log: `sh scripts/gate-tail.sh npx vitest run tests/store` · `… tests/ui` · `… tests/lint` (read there the prose-numerics baseline's eight Faith rows, each one line down: 56→57, 56→57, 60→61, 60→61, 242→243, 246→247, 246→247, 256→257; and the lighting walker's file count, 4095 on the base, 4097 on DOORS 5's tip; this seat added no test file) · `… tests/security` · `sh scripts/gate-tail.sh npm run build` · `sh scripts/gate-tail.sh npm run verify:dist` (name any first-paint movement; re-record nothing). The script that ran them is not committed (scratch); its lines are the commands above.
3. FOR THE CHAIR TO RULE (from Part 5): the door's lettering overflows the workshop's panel at 1440 (sized by the viewport, not its container); the cure is in `src/components/UnderDevelopment.jsx`, not this seat's file.
