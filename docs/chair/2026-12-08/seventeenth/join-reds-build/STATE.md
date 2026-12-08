# JOIN-REDS 4 - STATE

`git rev-parse HEAD` at the start: **e0526b8f2a3abacb5148ef4ba0f32e09f4eaa55f** (`lane/fourth-join-2026-12-06`, the join). This branch,
`lane/join-reds-build-2026-12-08`, is cut there. Setup: `npm ci` (exit 0, Node v22.23.5) in the tree; a scratch worktree
(`../scratch`, detached, its own `npm ci`, exit 0) for placement. The lockfile is the same at every commit placed below.

THE UNIT (the seventeenth chair's prompt): five groups of reds the runs seat (JOIN-RUNS 1, `lane/join-runs-2026-12-08`) found; each read
by execution, placed on the commit that moved it, and laid as DEFECT, FIGURE or the test's own fault.

**LATEST: CLOSED. JOIN-REDS 4 BUILT 057d844dc. The table at the foot.**

## GROUP (1): `tests/build/landingFixtureForgeRoad`, arms (a) and (b), 2 red

**Read alone at the join (22:05Z):** 2 of 2 red, both "expected { name: 'Cnocby', ...(39) } to deeply equal { name: 'Cnocby', ...(40) }".
The one key the store's forge carries and the script's birth does not: `customContentProvenance` = `{ schemaVersion: 1, scope:
'standalone', environment: { environmentId: 'system:vanilla', environmentRevisionId: 'system:vanilla:v1', source: 'vanilla',
environmentHash: aeb02a6f... }, bindingHash: null, materializedDefinitions: [], receiptHash: 719f8137... }`. Nothing else differs.

**Placed BY RUNNING, CONFIRMED (scratch worktree, 22:07Z):** green 2 of 2 at 68f5c4e8a9 (the parent), red 2 of 2 at **7a0b0c124**
"DOORS STOP Part 2 (context): the draw closed while custom content is closed; path A ..." (DOORS-DRAW).

**WHICH SIDE IS RIGHT: THE STORE'S. The key is ruled; the script was stale.**
- The real store has always stamped this on a town made by an account with no custom content: `customContentSlice.js ::
  getActiveCustomContentRuntime` answers `VANILLA_CONTENT_ENVIRONMENT` when the account holds no environment, and
  `settlementContentRuntime.js` hands that environment to the pipeline, which writes the receipt (`generateSettlementPipeline.js` lines
  157 to 165). The test's stub slice carries no `getActiveCustomContentRuntime`, so before 7a0b0c124 its forge took `environment: null`
  and no stamp: the stub hid the real button's stamp, and the two births agreed by that accident.
- 7a0b0c124's path A answers, while the custom content page is closed and the switch is on or unset, deep-equal to "an account holding
  nothing, vanilla stamp included" without asking the slice (the doors' `STATE-4.md` line 11). The doors' `DRAW.md` line 28 rules the
  stamp by name: "A today stamps a vanilla `customContentProvenance { scope:'standalone', environmentId:'system:vanilla', receiptHash }`
  on each town the store makes", and "a gate that empties content and tunables but KEEPS the vanilla stamp moves none of them". So the
  door made the stub's road the real road; the script never carried the stamp.
- NOT AN ENGINE DEFECT: no engine file and no store file is touched.

**LAID: THE SCRIPT'S FAULT (stale), CURED.** `scripts/generate-landing-fixture.mjs :: birthOnTheButtonsRoad` hands the pipeline the
content runtime of a reader who holds nothing, as the store does: `contentProvenance: { scope: 'standalone', environment:
VANILLA_CONTENT_ENVIRONMENT, bindingHash: null }` (and `customContent: {}` as before). One import added
(`src/domain/content/contentEnvironmentDefaults.js`). The vanilla spelling is the store's answer with the door closed (path A) and open
(the slice), so it holds either way. Every birth of the region (the town and its four neighbours) takes it; they are all "the button's
road" by the script's one spelling.
- Red first: the two arms red at the join (above). After the cure: **2 of 2 green** (22:06Z).
- **The committed fixture is NOT made again.** `landingFixtureFreshness` (which re-runs the script and diffs its bytes against
  `src/components/home/landingFixture.js`): 3 of 3 green before the cure and 3 of 3 green after it. The stamp never reaches the emitted
  module (no `customContentProvenance` in it, before or after). No stored figure moves.
- Every other reader of the script, by name, after the cure: `landingChronicleTagCategory`, `powerSentenceName`, `npcAimFrames`,
  `landingNarrationGrounding` green; `tests/lint/proseNumerics` 1 red, **RED ALIKE ON THE UNTOUCHED JOIN** (scratch worktree at
  e0526b8f2a, 22:07Z: 1 failed of 29; the baseline's `FaithSection.jsx` lines moved 256 -> 257): not this cure's, not in my five groups,
  named and not chased. `e2e/support/pageProof.js` and `e2e/landing-realm-capture.spec.js` import the script (the latter green at the
  runs seat's tip; not re-run here).
- **Plant G1** (22:07Z): the stamp's `scope` set to `'campaign'` in the script: the two arms **red 2 of 2** (`- "scope": "standalone"` /
  `+ "scope": "campaign"`); restored by sha256 (`9e52ccea9dc077ed`).

## GROUP (2): `e2e/pinned-footer`, 7 red on Chromium

**Setup (outside the tree, nothing installed):** the tree's Playwright 1.60.0 asks for browser revision 1223; this container holds 1243.
Two links in `/opt/pw-browsers` (`chromium-1223`, `chromium_headless_shell-1223` -> the 1243 builds), as the runs seat linked. Every run
`--project=chromium --trace off`, one at a time (the config reuses a running dev server on 5173, so two trees never run at once).

**Read alone at the join (22:13Z):** 7 failed, 14 passed of 21, the runs seat's seven by line: 195 three times (the getBoundingClientRect
TypeError), 426 and 492 (the `footer nav[aria-label="Footer"] button` locator times out on Privacy, Pricing), 559 ("presence control: the
footer Terms link rendered"), 643 (the TypeError).

**Placed BY RUNNING, CONFIRMED (scratch worktree, each commit's own spec):** green 21 of 21 at a3263fe3b6 (the parent), red 7 of 21 at
**fbb6dbad8** "fix(site defects B, P13): the footer's pages are real links" (the same seven).

**LAID: THE TEST'S POINTING, for six cases; the seventh read on its own (below).** fbb6dbad8 made each item that opens a page (Pricing,
Terms, Privacy, Guide, Roadmap) an `<a href>`; Feedback & support stays a button. The spec sought the pages as `button`s. Re-pointed,
the selector only; every assertion, message and step word for word:
| line (now) | case | old | new |
|---|---|---|---|
| 215 | the landing band, at three viewports (line 199) | `footer.querySelectorAll('nav[aria-label="Footer"] button')` .find Terms | `... a[href]` |
| 441 | Tab to the tucked home button (line 430) | `page.locator('footer nav[aria-label="Footer"] button', { hasText: 'Privacy' })` | `... a[href]` |
| 504 | focusing footer controls mid-page (line 496) | the same locator, 'Pricing' | `... a[href]` |
| 596 | phones keep the in-flow footer (line 563) | `document.querySelectorAll('footer nav[aria-label="Footer"] button')` .find Terms | `... a[href]` |
| 637 | the generation reveal probe (line 647) | the same, Terms | `... a[href]` |
The header gains four lines saying so. The walk at line 496 (Pricing, Feedback & support, Terms, Privacy, Guide, Roadmap by Tab) is
unchanged: Tab walks links and buttons alike.
- After (22:15Z): **20 passed, 1 failed** of 21. The six re-pointed cases green.
- **Plant G2** (scratch worktree at e0526b8f2a, 22:18Z): the footer's page links lose `href` (`href=` -> `data-plant=` in
  `LegalRibbonRow.jsx`): **7 red** (199 x3, 430, 496, 563, 647), 14 passed; restored by `git checkout` in the scratch tree.

**THE SEVENTH, READ ON ITS OWN: line 647 "the generation reveal covers the in-flow phone footer; the desktop band shows over it like
the header".** Once it finds the link it fails on its own guarantee: "the reveal, not the footer, is painted at the Terms link":
expected `{ inView: true, reveal: true, terms: false }`, received `{ inView: true, reveal: false, terms: true }` (the phone half, 375x812,
on `/terms`).
- WHY, MEASURED in the browser (22:16Z): `main#main-content` carries `isolation: isolate` (`src/styles/siteWash.css` line 49, `.page-wash
  main#main-content`), so the probe's fixed stand-in (z-index 45, mounted inside `<main>` where GenerateWizard mounts the real reveal) is
  trapped in `<main>`'s stacking context, and the footer (`position: relative; z-index: 2`) paints over it. The spec's own note says
  `<main>` "forms no stacking context": true until the wash.
- **Placed BY RUNNING, CONFIRMED** (scratch, the re-pointed spec dropped into each tree; the spec otherwise differs there only in one
  copy line no case of this test reads): green 1 of 1 at ef60705866, red at **a9b4c56be** "SITE-GROUND 2 part 3 (layout): the legal
  frame in the site grammar; terms, refunds and privacy take the wash" (SITE-GROUND, joined by be48e037e).
- The same case with only its page `/terms` -> `/pricing` (an unwashed page), at e0526b8f2a: **1 of 1 green**, both halves. The washed
  views are five reading pages (`config/pageBackgrounds.js :: VIEW_GROUNDS`: terms, refunds, privacy, about-what-this-is, roadmap); the
  generation flow takes no wash (the flow guard, same file), so the real reveal never plays under a washed `<main>`.
- **NOT BUILT; SENT TO THE CHAIR.** Two readings, the chair's: (i) the probe's page is stale (the reveal plays only on flow pages, which
  are never washed): re-point the case's page off a washed view, the guarantee word for word; or (ii) a defect of the wash: on the five
  reading pages any fixed layer mounted inside `<main>` (not portaled) paints under the pinned footer and header; the cure is in
  SITE-GROUND's `siteWash.css`, a ruled file of another lane. The case stays red here.
- **RULED BY THE CHAIR (22:47Z): option (ii). LAID AS DEFECT OF THE WASH, sent to the chair, the cure on the ground's lane** (SITE-GROUND
  6, `lane/site-ground-2026-12-08`, seated with this case as its red; Create's forms are to take the wash with the real reveal). The
  case is NOT re-pointed: word for word, red on the join until the ground's cure lands. The five re-pointed locators and plant G2 are
  ACCEPTED (a reader seat reads them). Group (3)'s figures go to the owner whole at the final tree.

## GROUP (3): `tests/build/vendorPdfLazy` 4 red, `tests/build/generationWorkerLazy` 1 red

**Read at the join (scratch worktree at e0526b8f2a, one `npm run build` (exit 0), then the two files by name with `VERIFY_DIST=1`,
22:28Z):** red ONLY the five size bars; every other arm green (`generationWorkerLazy` 10 passed, 1 failed; `vendorPdfLazy` 51 passed,
4 failed). The five: the worker bundle 2,766,090 B over its ceiling 2,579,708; the engine chunk 939,443 not under 909,928; the
first-paint static closure raw 1,221,934 / gzip 390,915 / Brotli 327,741 over 1,175,492 / 373,999 / 313,994.

**WHAT IS STILL HELD (green at the join, by name):** the slice reaches the generation lane only through `import()`; the lane, client, core
and protocol are outside the eager first-paint graph; the client never statically imports the core; exactly one worker bundle with
exactly the declared lazy edges; the worker sentinel absent from the entry closure; vendor-pdf absent from the entry's transitive static
closure and not preloaded; the engine chunk ABSENT from that closure; the anchored-leaf chunks, the affordance manifest, the guidance
registry and notes, the glossary absent from it (each with its non-vacuity sentinel present in a lazy chunk); detMath in its own lazy
chunk; the PDF worker absent and not preloaded; every PDF exporter by dynamic `import()`. **Nothing the headers say must be lazy is
fetched eagerly.**

**Placed BY RUNNING, CONFIRMED (a bisection of the first-parent line, one build a step, `/tmp` scratch script; the bars were last
recorded at 6f8059584 "LASTCLOSE-SIGN C3", 2026-11-19, at the measured figures):**
| first-parent commit | worker | engine chunk | the five bars |
|---|---|---|---|
| 13e1cf0342 (point 72, the record) | 2,579,708 | 909,927 | all green (control) |
| 7e0c77ae2c (point 76's row) | 2,579,708 | 909,927 | all green |
| **60075eaf5b (point 77, NAMES at 37b90e66b: "a power in a sentence takes its article; a person's second mention is a pronoun, a role or a surname")** | 2,583,761 | 910,841 | **all five red** (closure 1,175,917 / 374,104 / 314,109) |
| 0c90694890 (point 81's row) | 2,584,113 | 910,966 | five red |
| d50e8c0e97 (point 90) | 2,633,441 | 924,013 | five red |
| f2a837b3b9 (point 117) | 2,721,496 | 934,264 | five red |
| ac95b2cd52 (2026-11-28) | 2,744,088 | 937,247 | five red |
| 15752960fa (2026-11-30) | 2,752,795 | 938,024 | five red |
| c0a157a5ce (the doors' base; the runs seat) | 2,766,090 | 939,443 | five red (closure 1,219,003 / 390,007 / 327,246) |
| e0526b8f2a (the join) | 2,766,090 | 939,443 | five red (closure 1,221,934 / 390,915 / 327,741) |
All five went red together at the first landing after the record, point 77 (green on its first parent 7e0c77ae2c), and every landing
since has added to them. The lockfile moved once over the range (`ws` 8.21.0 -> 8.23.1, a server dependency, in no browser chunk).

**LAID: FIGURES, for the owner (first paint is his signing). RE-RECORDED NOTHING.** Old (the bar, recorded 2026-11-19) beside new (the
join):
| bar | old | new (e0526b8f2a) | rise |
|---|---|---|---|
| `WORKER_BUNDLE_CEILING_BYTES` (generationWorkerLazy) | 2,579,708 | 2,766,090 | +186,382 |
| the engine chunk, strict (vendorPdfLazy) | < 909,928 (909,927) | 939,443 | +29,516 |
| first-paint closure raw (`CLOSURE_BUDGET_BYTES`) | 1,175,492 | 1,221,934 | +46,442 |
| first-paint gzip (`CLOSURE_GZIP_BUDGET_BYTES`) | 373,999 | 390,915 | +16,916 |
| first-paint Brotli (`CLOSURE_BROTLI_BUDGET_BYTES`) | 313,994 | 327,741 | +13,747 |
Of the first-paint rise, the base c0a157a5ce carries +43,511 / +16,008 / +13,252 and the line since the base +2,931 / +908 / +495 (the
runs seat read +2,268 / +822 / +409 of it at the doors' debts tip 42626583b7, all in the entry chunk). No DEFECT built: nothing to cure
outside a bar the owner signs.

## GROUP (4): `tests/property/dossierProseManifest`, 3 red of 20

**Read alone at the join (22:09Z):** 17 passed, 3 failed. (a) "THE DRIFT CORPUS CARRIES FOUR SEEDS, and the tally is derived": the
golden-master-v3 seed's cells 72,614 -> 72,563 (towns 516 unmoved; the three small seeds unmoved). (b) "THE DRIFT ARM: no row added, no
row removed, no row moved": 1,050 rows moved (every row, both audiences), none added or removed. (c) "THE MIXED-POOL AUDIENCE ARM":
DM-only positions 214 -> 213. Green at the join, by name: unresolved 0 and ambiguous 0 (every cell's sentence matches exactly one variant
of its pool), the provenance arm (the fixture's recorder files unmoved), THE PAIRED-TOWN COVERT ARM (no player cell from a covert pool),
THE SEEDLESS CONTROL, the mount roster.

**Placed BY RUNNING, CONFIRMED (the test alone at each step, the same first-parent line as group (3); the fixture
`tests/fixtures/dossier-prose-manifest-golden.json` last recorded at e74a9cce6 "LASTCLOSE-SIGN B3", 2026-11-19; the test file unchanged
since 2026-11-18):** green 20 of 20 at 13e1cf0342 (point 72) and at 7e0c77ae2c; TWO ONSETS:
- (b) the drift arm red since **60075eaf5** (point 77, NAMES: "a power in a sentence takes its article; a person's second mention is a
  pronoun, a role or a surname"), 1,050 rows, green at its parent 7e0c77ae2c. The same landing that first moved group (3).
- (a) and (c) red since **c3cf5f65d** (point 117, "merge(close): the close's first hand-in (the read's cures A1, A2, the mirror, B1, C1,
  P3source ...)"), green at its first parent ddca5c789 (and at point 116's c9ead3038 and 7bb5e6eab, so the troubles rule lit is not it).
  NOT narrowed inside the merge's second parent (45 commits; my context line): the merge is the place on the joined line.
- Red alike since: the join, c0a157a5ce and be48e037e (the chair's reading) carry the same three.

**LAID: FIGURES (the prose the dossier composes moved under landed, ruled generation changes), NOT BUILT, SENT TO THE CHAIR.** What the
manifest guards (its header: an instrument that "notices when composed PROSE moves", "not a quality gate") noticed exactly that: rows
moved, nothing added or lost, every arm that holds a LAW (no unresolved or ambiguous cell, no covert pool on the player face, the
seedless draw, the provenance of the recorder) green. The cure is a record: the fixture through its signed door (`scripts/
prose-manifest-cells.mjs --record`) and two pinned counts in the test file. Both are the DOSSIER's own files, so nothing is touched
here; the row for the owner, old beside new:
| figure | old (recorded 2026-11-19) | new (the join) | moved since |
|---|---|---|---|
| composed-prose rows, both audiences | 1,050 at their recorded shas | 1,050 moved, 0 added, 0 removed | 60075eaf5 (point 77) |
| golden-master-v3 cells (line 219) | 72,614 | 72,563 (-51) | c3cf5f65d (point 117) |
| DM-only positions (line 593) | 214 | 213 (-1) | c3cf5f65d (point 117) |

## GROUP (5): NAMED ONLY, NOT MINE
- `tests/build`, 8 red that wait on the edge bundle (`engineServiceStoreParity` 4, the four pins RULED W-138; `engineBundleReplay` 3;
  `engineServiceCore` 1): rebuilt by the joiner at the final tree (the runs seat's count, 8 of its 15).
- `e2e/regional-causality`, 4 red, all `[mobile-safari]`: this container has no WebKit (the runs seat's count; its four Chromium tests pass).

## THE TABLE
| file | test | what it guards (its header) | red since | laid as |
|---|---|---|---|---|
| `tests/build/landingFixtureForgeRoad` | (a), (b) | "the home page's sample town is the town the button forges, compared whole" | 7a0b0c124 (DOORS-DRAW) CONFIRMED | the SCRIPT's fault (stale; the store's vanilla stamp is ruled): CURED at 63c57df15; fixture not made again |
| `e2e/pinned-footer` | 195 x3, 426, 492, 559 | "the pinned footer's geometry, in a real layout engine" | fbb6dbad8 (SITE-DEFECTS B, P13) CONFIRMED | the TEST'S POINTING: five locators `button` -> `a[href]`, at 057d844dc; plant G2 |
| `e2e/pinned-footer` | 643 (now 647): the reveal covers the phone footer | the same | a9b4c56be (SITE-GROUND 2 part 3, the wash) CONFIRMED | DEFECT OF THE WASH (the chair's ruling, 22:47Z, option (ii)), sent to the chair; the cure on the ground's lane (SITE-GROUND 6, `lane/site-ground-2026-12-08`); the case word for word, still red on the join |
| `tests/build/vendorPdfLazy` | engine chunk; closure raw, gzip, Brotli | "first-paint lazy verification": the heavy chunks stay out of the entry's closure | 60075eaf5 (point 77, NAMES) CONFIRMED | FIGURE: 909,927 -> 939,443; 1,175,492 -> 1,221,934; 373,999 -> 390,915; 313,994 -> 327,741; nothing re-recorded |
| `tests/build/generationWorkerLazy` | the worker under its ceiling | "the contract of the generation transport's lazy boundary" | 60075eaf5 (point 77) CONFIRMED | FIGURE: 2,579,708 -> 2,766,090; nothing re-recorded |
| `tests/property/dossierProseManifest` | the drift arm | "an instrument that notices when composed prose moves" | 60075eaf5 (point 77) CONFIRMED | FIGURE: 1,050 rows moved; the signed door is the dossier's: SENT TO THE CHAIR |
| `tests/property/dossierProseManifest` | the tally; the mixed-pool arm | the same | c3cf5f65d (point 117, a merge) CONFIRMED on the joined line | FIGURE: 72,614 -> 72,563 cells; 214 -> 213 DM-only; SENT TO THE CHAIR |
| `tests/build` (edge bundle) | 8 | named only | the runs seat's | the joiner's, at the final tree |
| `e2e/regional-causality` | 4 `[mobile-safari]` | named only | no WebKit here | not a red of the tree |

**JOIN-REDS 4 BUILT 057d844dc** (the cures: 63c57df15 group (1), 057d844dc group (2); groups (3) and (4) figures, nothing re-recorded;
two cases sent to the chair: the reveal case, ruled a DEFECT OF THE WASH and seated on the ground's lane, and the dossier manifest's
record).

## SEEN, NOT MINE
- `tests/lint/proseNumerics` 1 red at the join (above).
