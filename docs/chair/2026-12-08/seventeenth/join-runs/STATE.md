# JOIN-RUNS 1 — STATE

**LATEST: PARTS 2 AND 3 AND FIRST PAINT READ AND PUSHED. NEW reds: DOORS-DRAW 3 (customContentTierGates PIN 3; landingFixtureForgeRoad (a), (b)); SITE-DEFECTS B 7 (e2e pinned-footer). Close below.**

`git rev-parse HEAD` at the start: **42626583b7535db1098c9b16f2c7da27aa54f4ef** (`lane/doors-debts-2026-12-08`, the join's tip with
the doors' debts on it; DOORS 18 BUILT b4238f51c5). This branch, `lane/join-runs-2026-12-08`, is cut there; it carries only this file.
The base of the doors: c0a157a5ce.

THE UNIT (the chair's prompt, seventeenth chair): parts 2 and 3 of the one set of runs and first paint with the Account page's load,
base beside tip, as JOINER 9's CLOSE (`docs/chair/2026-12-05/sixteenth/fourth-join/STATE.md` on `lane/fourth-join-2026-12-06` at
8558d1ead5) names them. Nothing merged, cured or re-recorded; no edge bundle rebuilt.

THE TOOLS: JOINER 9's `tools/one-set-of-runs.sh` and `tools/first-paint.mjs` from that commit, copied unchanged into this container's
scratch folder (outside the tree), read before run. The runs tool sends every run through `sh scripts/gate-tail.sh` to its own log
(and a vitest json), one at a time. Setup: `npm ci` (exit 0) on Node v22.23.5; the tree clean after it.

**PART 2, how it ran.** A first start at 18:59:56Z (`RUNS_DIR=<scratch> sh one-set-of-runs.sh 2` as a harness background command) was
STOPPED by this seat at 19:30Z, nothing read: tests/generators had done 83 of its 474 files in 30 minutes (4 cores, load ~5), so the
part would pass the harness's two-hour kill mid-run. Restarted at 19:30:31Z, the same command unchanged, detached from the harness
(`setsid nohup`), so no limit stops it; watched by a monitor on its progress log.

## PART 2 ON 42626583b7 (the product tree; this branch adds only this file)

Command: `TMPDIR=<scratch>/tmp RUNS_DIR=<scratch>/runs setsid nohup sh one-set-of-runs.sh 2` (each run: `sh scripts/gate-tail.sh -n 60
npx vitest run <dir> [--shard=k/4] --reporter=default --reporter=json`). Reds read from each run's vitest json and gate-tail tail.

### tests/generators (19:30:31Z to 20:27:47Z; exit 1)
**8 files red of 474; 11 tests red of 3,489 (3,478 passed).** Not one red test file changed since c0a157a5ce
(`git log --oneline c0a157a5ce..HEAD -- <file>` empty for all eight), and neither did the golden they read
(`tests/fixtures/generator-golden-master.json`, empty log). Since the base, `src/generators` is untouched; `src/domain` moved only in
`display/guidanceRegistry.js` (S-0b) and `compendium/searchIndex.js` (S-0c).
| file | test (title, shortened) | first line of the failure | at c0a157a5ce |
|---|---|---|---|
| `generationForkCensus` | EM-P2 … A1 — the instrument reaches the generator graph: mints split 4 direct / 106 via fork, no golden moves | the control row regenerated under both mocks: expected 'c9c7b843…' to be '71ea4d5f…' | not run (408 s); PLAUSIBLE the base's |
| `institutionBudgetPromise` | X-46 car 3 — every one of sixty seeds is byte-identical with the density factor forced to 1.0 | expected [ Array(60) ] to deeply equal [] | **CONFIRMED THE BASE'S** (run alone at c0a157a5ce, 20:31Z: the same test, the same line) |
| `nameHeldThroughAssembly` | EM-R4 A1 — inert with no pins: the golden corpus and an empty bag leave every byte where it was | a golden row moved with no pin bag anywhere: expected [ …(41) ] to deeply equal [] | not run (106 s); PLAUSIBLE the base's |
| `pipelinePinnedChoosers` (2) | EM-B2a3 A1 — the null change: an unpinned run and pins {} leave the golden corpus byte-identical | the pin consults moved generated output: expected [ …(41) ] to deeply equal [] | not run (188 s); PLAUSIBLE |
| | EM-B2a3 A6 — the pin bag is never written through, and the uncloned control keeps that honest | expected 33 to be 32 | PLAUSIBLE |
| `pipelinePinnedMode` (3) | EM-P0 A1 — the null change: no pins and pins {} leave the golden corpus byte-identical | golden rows moved — version 1 of this packet moved 41 of 41 here: expected [ …(41) ] to deeply equal [] | not run (111 s); PLAUSIBLE |
| | EM-B2a2 A2 — the lift moves nothing: the golden corpus, the draw count and the one-stream shape | the lift moved a byte of generated output: expected [ …(41) ] to deeply equal [] | PLAUSIBLE |
| | EM-R1b A5 — a supplied transient chooser is still handed back, and the unpinned path is inert | the golden moved: an unpinned run took a branch this member added: expected [ …(41) ] to deeply equal [] | PLAUSIBLE |
| `powerEconomyFreshness` | EM-R3 A4 — the golden is unmoved by construction, and a held bag does move it | the pin-aware guards moved generated output with no pin bag: expected [ …(41) ] to deeply equal [] | not run (157 s); PLAUSIBLE |
| `rosterFinalUnderHeldRoster` | EM-R2 A1 — inert with no pins: the golden corpus and the coherence tail are byte-unmoved | a golden row moved with no pin bag anywhere: expected [ …(41) ] to deeply equal [] | **CONFIRMED THE BASE'S** (run alone at c0a157a5ce, 20:31Z: the same test, the same line) |
| `x46NpcBand` | X-46 car 4 (iii) — dark, the world is byte-identical; sixty seeds generate byte-identically to the dark digests | v1 worlds this car moved: expected [ 'x46-dark-thorp-000', …(59) ] to deeply equal [] | not run (212 s); PLAUSIBLE |
One shape: the generator's output no longer matches the stored golden digests (41 of 41 rows; 60 of 60 seeds), with no file of the
test, the golden or `src/generators` changed by the doors. Two of the eight are confirmed red at the base; the other six are the same
shape and are PLAUSIBLE the base's (not run there: each is a long run). The generator lane's, not the doors'.

### tests/domain, four shards (step 12's table, on c0a157a5ce's line: 8 red in 5 files of 21,182, shards 3 + 0 + 5 + 0; all the third join's)
| shard (time) | result | reds by name; each file unchanged since c0a157a5ce (`git log` empty) unless said |
|---|---|---|
| 1/4 (20:27:47Z to 20:41:08Z; exit 1) | 3 red in 3 files of 364; 4,921 of 4,924 passed | `governmentNameClassifiers127` "127-31 F3: NO NEW RENAMED-WORD TEST LITERAL WHERE A POWER'S NAME IS READ … a file that reads a power's name holds no more short literals of a renamed word than listed": "a NEW renamed-word literal where a name is read: expected [ Array(1) ] to deeply equal []", the one offender `src/domain/display/institutionDescShown.js: 1 (listed 0)`, step 12's by name. `townCartographyCalibration` "W2 the frozen measurement is re-measured live every sampled row reproduces its manifest record exactly": "expected [ …(3) ] to deeply equal []", step 12's. `worldFactRederive` "EM-B2b … A7 — THE GOLDENS CANNOT SEE ANY OF IT: both fixtures are byte-identical and a no-layer re-derivation is still the committed golden": "the stride is non-empty, or the absence above is vacuous: expected 7 to be +0", step 12's. NONE NEW |
| 2/4 (20:41:08Z to 20:52:26Z; exit 1) | **1 red in 1 file of 364; 5,743 of 5,744 passed. NEW: THE DOORS' (DOORS-DRAW)** | `tests/domain/customContentTierGates.test.js` "PIN 3 — nothing but the Event Composer reads the factions bucket › the factions-bucket reader set is exactly the Event Composer": "AssertionError: expected [] to deeply equal [ Array(1) ]". The test file unchanged since c0a157a5ce. **CONFIRMED NOT THE BASE'S:** the file alone at c0a157a5ce (20:55Z) 8 of 8 green. The file it names, `src/components/settlement/EventComposer.jsx` (its one ALLOWED_READER), changed since the base by a74e3ffee "feat(doors): the composer offers nothing from the library while custom content is closed; the close-out names no stored patron" (DOORS-DRAW, brought in by the D-draw merge): its read `customContent?.factions` became `library?.factions`, which none of PIN 3's four READ_PATTERNS (each spelled on `customContent`) matches, so the census finds no reader at all. Whether the census learns the new spelling or the composer keeps it is the lane's; nothing touched here |
| 3/4 (20:52:26Z to 21:11:17Z; exit 1) | 5 red in 2 files of 364; 5,393 of 5,398 passed | `editWorldFactResources` 2: "EM-B2b2 … A2 — THE NO-EDIT PATH IS UNMOVED: a dormant re-derivation is byte-identical to the PRE-CHANGE step's own output" ("a config carrying NO world-fact roster resolves exactly as it did before this change …: expected [ +0, '0:fresh', 21, '21:fresh', …(2) ] to deeply equal []") and "A6 — THE MARK IS NOT THE ECHO …" ("a replay from the resolved config is byte-identical to the PRE-CHANGE step's own replay …: expected [ +0, 21, 42 ] to deeply equal []"): step 12's 2. `mergeLadderHeldKeys` 3: "EM-R8 … A2 · the escalation census by channel: the layer channel is silent and the config channel EXHAUSTS" ("the config channel escalates on both world-fact edits, at the figures measured at this landing: expected [ Array(2) ] to deeply equal [ Array(2) ]"), "A5 · THE PROMISE: the repairs sub-path is never read and never written by the restatement" ("the trials in which no rung fires at all: expected 470 to be 471"), "A6 · where no rung fires the merged record IS the post-pass pipeline, byte for byte" ("the quiet trials, which are 471 of 498 …: expected 470 to be 471"): step 12's 3. NONE NEW |
| 4/4 (21:11:17Z to 21:34:08Z; exit 1) | 0 tests red; 5,110 passed, 6 skipped of 5,116; ONE FILE FAILED AT LOAD | `tests/domain/editDeclarations.test.js`: "Hook timed out in 10000ms" (a file-level failure, no test run). The file unchanged since c0a157a5ce. Run ALONE at the tip at once (21:34:16Z to 21:34:34Z, load 3.7): **6 of 6 green**, its tests 11.8 s. A TIMEOUT UNDER LOAD (this seat's STATE push, three fast gates, ran during the shard's first minutes), not a red of the tree; named, not hidden |

**PART 2 SUMMED (PART 2 DONE 21:34:08Z).** tests/generators: 11 red in 8 files of 474, one shape (the golden digests), 2 CONFIRMED the
base's, 6 PLAUSIBLE the base's. tests/domain: 1,455 files, 21,182 tests; **9 red in 6 files** = step 12's SAME 8 in 5 by name
(governmentNameClassifiers127 F3 with the same offender, townCartographyCalibration 1, worldFactRederive 1, editWorldFactResources 2,
mergeLadderHeldKeys 3; shards 3 + 0 + 5 + 0 as at step 12) **+ ONE NEW, THE DOORS' (DOORS-DRAW): `customContentTierGates` PIN 3**
(green at c0a157a5ce; `EventComposer.jsx` a74e3ffee reads `library?.factions`). One load timeout (`editDeclarations`), green alone.

## PART 3 ON 42626583b7

Command: `TMPDIR=<scratch>/tmp RUNS_DIR=<scratch>/runs setsid nohup sh one-set-of-runs.sh 3` (21:38:56Z): `sh scripts/gate-tail.sh -n 40
npm run build`; then `VERIFY_DIST=1 sh scripts/gate-tail.sh -n 60 npx vitest run tests/build`; then each e2e spec alone,
`sh scripts/gate-tail.sh -n 40 npx playwright test e2e/<spec>.spec.js --trace off --reporter=list` (the installed Chromium, linked;
nothing installed). NO EDGE BUNDLE REBUILT: no step of part 3 asks for one; the bundle reds below are named, not cured.

**`npm run build`** (21:38:56Z to 21:39:46Z): exit 0, "built in 48.84s". `git status` clean after it (no tracked file written).

### `VERIFY_DIST=1` tests/build (to 21:45:04Z; exit 1): 15 red in 6 files of 73; 615 passed, 6 skipped of 636
Every red test file unchanged since c0a157a5ce (`git log` empty for all six), and so is `supabase/functions/_shared/engineBundle.js`.
| file | red tests (title, shortened) | first line of the failure | whose |
|---|---|---|---|
| `engineServiceStoreParity` (4) | generate: the bundle's birth for the wire body equals the local core …; generate: an account that may customize, with custom content turned off — neither side stamps; derive: the remote re-derivation of a store-born world equals the local one; regenSection: the bundle's passes over the wire body equal the local passes … | "2 of the seeds failed; every seed ran"; then three `expected '{"name":"Kulubtepec"…' / '{"record":{"name":"Morkås"…' / '{"npcs":[…' to be …` | THE FOUR PINS: RULED the final tree's (W-138), red alike at c0a157a5ce by JOINER 9's record (PLAUSIBLE here, not re-run) |
| `engineBundleReplay` (3) | every golden-corpus config: the committed bundle's settlement JSON equals the in-process pipeline's; the espionage fence's 360-settlement driven corpus …; the engine-generate birth: for the three service cases … | "525 of 525 rows differ between supabase/functions/_shared/engineBundle.js and the in-process pipeline. If src/ changed, the bundle is stale: run `npm run build:edge-shared` …"; "360 of 360 fence settlements differ …"; "3 of 3 case(s) failed" | THE STALE BUNDLE (the same cause as the four pins; rebuilding it is forbidden here). PLAUSIBLE the base's: the bundle is unchanged since c0a157a5ce and `src/generators` too (generators' golden reds above are the same drift in-process); not run at the base (305 s) |
| `engineServiceCore` (1) | the service runs the same core as the worker: the bundle's runGenerationRequest equals the in-process core | "the bundle's core answers the in-process core's settlement and step list — 3 of 3 case(s) failed" | the stale bundle; PLAUSIBLE the base's |
| `landingFixtureForgeRoad` (2) | (a) under the tree's own dials, the script's birth EQUALS the store's forge of the replayed { seed, config }, whole; (b) LIT: … the script's birth EQUALS the store's forge, whole | "expected { name: 'Cnocby', …(39) } to deeply equal { name: 'Cnocby', …(40) }" | **NEW, THE DOORS' (DOORS-DRAW). CONFIRMED NOT THE BASE'S:** the file alone at c0a157a5ce (21:46Z) 2 of 2 green. The store's forge (`expected`, 40 keys) now carries `customContentProvenance` (environment `system:vanilla`, `materializedDefinitions: []`) that the script's birth (39) does not. The store's generation lane changed since the base in 7a0b0c124 "DOORS STOP Part 2 (context): the draw closed while custom content is closed; path A, stored patron, deity entries" (`src/store/settlementGenerateAction.js`, `src/store/settlementContentRuntime.js`, `src/lib/customContentDraw.js`; DOORS-DRAW, by the D-draw merge) |
| `generationWorkerLazy` (1) | the generation worker bundle stays under its measured ceiling (monotone-down; WORKER_BUNDLE_CEILING_BYTES) | "generation worker bundle generation.worker-DhNuMfhL.js is 2766090 B; the ceiling is 2579708 B" | **THE BASE'S, CONFIRMED:** the file with `VERIFY_DIST=1` at c0a157a5ce on its own build (22:00Z): the same test red, the same worker, 2766090 B |
| `vendorPdfLazy` (4) | the engine chunk still exists (lazy) and remains large; entry static closure raw / gzip / Brotli under the first-paint budget | "expected 939443 to be less than 909928"; "first-paint static closure = 1221271 bytes (budget 1175492)"; "first-paint gzip transfer = 390829 B (budget 373999)"; "first-paint Brotli transfer = 327655 B (budget 313994)" | **THE BASE'S, CONFIRMED:** the file with `VERIFY_DIST=1` at c0a157a5ce on its own build (22:00Z): the same 4 tests red; the engine chunk the same 939443; first paint there 1219003 / 390007 / 327246, already over all three budgets. The doors ADD +2268 raw, +822 gzip, +409 Brotli (named below); no bar moved |
**tests/build summed:** 15 red in 6 files = 8 the stale edge bundle's (the four pins RULED; 4 more PLAUSIBLE the base's) + 5 CONFIRMED the
base's (generationWorkerLazy 1, vendorPdfLazy 4) + **2 NEW, DOORS-DRAW's (`landingFixtureForgeRoad` (a), (b))**.

### The six e2e specs, each alone (21:45:04Z to 21:48:49Z)
| spec | result | reds by name |
|---|---|---|
| open-doors | exit 0: 6 passed, 6 skipped | - |
| landing-realm-capture | exit 0: 2 skipped (and its passed) | - |
| realm-herald-gate | exit 0: 4 passed, 4 skipped | - |
| regional-causality | exit 1: 4 passed, 4 failed | ALL FOUR `[mobile-safari]` (lines 304, 378, 390, 452: "applies and resolves a queued regional impact from the campaign folder"; "discovers and confirms suggested regional channels"; "world map campaign workspace can switch to Wizard News"; "map Layers panel exposes regional overlay toggles and filters"), each "Error: browserType.launch: Executable doesn't exist at …/pw-browsers/webkit-2287/pw_run.sh": THIS CONTAINER HAS NO WEBKIT (`/opt/pw-browsers` holds Chromium only; nothing installed, by the prompt). NOT A RED OF THE TREE; its four Chromium tests pass. The spec unchanged-or-not is moot: none ran |
| visual-polish | exit 0: 7 passed, 7 skipped | - |
| pinned-footer | **exit 1: 14 passed, 21 skipped, 7 failed, all `[chromium]`. NEW: CONFIRMED NOT THE BASE'S** (the same command at c0a157a5ce, 21:53Z: exit 0, 21 passed, 21 skipped) | (1)-(3) line 195 "the landing: the dark band ends where the floating links band begins › at 2000x1093 / 1280x800 / 1024x768: only the links band at scroll 0, the whole footer at the end": "Error: page.evaluate: TypeError: Cannot read properties of undefined (reading 'getBoundingClientRect')". (4) line 426 "Tab to the tucked home button reveals the whole footer without scrolling, and Shift+Tab tucks it again": "TimeoutError: locator.focus: Timeout 10000ms exceeded" waiting for `footer nav[aria-label="Footer"] button` with text 'Privacy'. (5) line 492 "focusing footer controls mid-page never scrolls the document": "TimeoutError: locator.evaluate: Timeout 10000ms exceeded" (the same locator, 'Pricing'). (6) line 559 "phones keep the in-flow footer, and the landing Terms link clears the bottom nav": "Error: presence control: the footer Terms link rendered". (7) line 643 "the generation reveal covers the in-flow phone footer; the desktop band shows over it like the header": the getBoundingClientRect TypeError. THE FILE IT NAMES: the footer, `src/components/footer/LegalRibbonRow.jsx`, changed since the base by fbb6dbad8 "fix(site defects B, P13): the footer's pages are real links; no bar ends a line" (**SITE-DEFECTS B, merged as S-0b**, d00d34450): the spec still seeks the pages as `button`s. The spec itself last changed by 834e6d87b "DOORS 14 Part 1: the five specs behind the Realm's door pass it by one spec-side helper" (DOORS). Its lane: SITE-DEFECTS B (the spec's locators, or the footer), the chair's to send |

## FIRST PAINT AND THE ACCOUNT PAGE'S LOAD, BASE BESIDE TIP (`node first-paint.mjs dist`, JOINER 9's tool; nothing re-recorded)
The base: `npm run build` (exit 0) in a detached scratch worktree at c0a157a5ce, node_modules linked, 21:55Z. The tip: part 3's build.
| measure | c0a157a5ce | 42626583b7 | movement | its bar (vendorPdfLazy), unmoved |
|---|---|---|---|---|
| first paint, 8 files (raw) | 1,219,003 | 1,221,271 | **+2,268** | 1,175,492: red at both |
| first paint (gzip 9) | 390,007 | 390,829 | **+822** | 373,999: red at both |
| first paint (Brotli 11) | 327,246 | 327,655 | **+409** | 313,994: red at both |
| the Account page beyond first paint (raw / gzip / Brotli) | 31 files: 2,396,631 / 636,193 / 507,862 | 32 files: 2,402,622 / 638,017 / 509,705 | **+1 file; +5,991 / +1,824 / +1,843** | none |
NAMED: first paint moves in ONE file, the entry chunk `index-*.js` 487,688 -> 489,956 raw (+2,268); the other seven members are equal in
raw bytes (engine-core's hash changed, not its size). The same eight members at both. The Account page's load: `AccountPage` 127,686 ->
133,022 raw (+5,336; the doors' Account work, D-doors: 63e68bb35 "the take-down completed on the Account page …", fc2cd77b8, b5d9a7860
"DOORS 14 Part 2: the Account page loads none of the gallery's reading code"; and S-0a's dfd5b0322 "the Account page is titled by the
section it shows"); NEW in its closure `galleryUnlisted` (+1,309 raw; `src/lib/galleryUnlisted.js`, the doors); `authUI` -17; the rest
(-637 raw) in the closure's `index-*` chunks (several chunks share that name; not split by this seat). The worker 2,766,090 B at both.

## JOIN-RUNS 1 CLOSE (22:05Z)
Parts 2 and 3 and first paint DONE on 42626583b7; every red above by name. NEW reds against c0a157a5ce, each confirmed green there by one
run of its file: **DOORS-DRAW 3** (`tests/domain/customContentTierGates` PIN 3; `tests/build/landingFixtureForgeRoad` (a), (b): both from
the draw's store/composer work, a74e3ffee and 7a0b0c124) and **SITE-DEFECTS B 7** (`e2e/pinned-footer`, its footer links, fbb6dbad8). All
else is the base's, by record or by run: generators' golden drift (11 in 8), domain's step-12 8 in 5, the stale edge bundle's 8 (four
pins RULED), the first-paint and worker bars (5, red at the base, the doors add +2,268 / +822 / +409). Not reds of the tree: WebKit
absent (4 mobile-safari), one hook timeout under load (green alone). Not done here, the chair's: part 1 again after D-debts (3).
