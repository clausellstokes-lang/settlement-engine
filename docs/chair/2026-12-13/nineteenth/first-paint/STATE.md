# FIRST PAINT 2: STATE

A builder seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB), the successor of FIRST PAINT 1 on
`lane/first-paint-2026-12-14`. Seated at 06:57 UTC on 2026-12-14 at the lane's tip `0a9f842d3895b5d312e2bc7d9743c1d02ff5d791`
(read by name, equal to the checkout). The start file: `docs/chair/2026-12-13/nineteenth/prompts/START-FIRST-PAINT-2.txt` on the
chair's record at `76a249eb0466b15af256a0751eb029e95f28f900` (sha256
`c23a765731696519b18369736e9611cbf9a5b114f2f7aef1306b3acae83a1f72`, matched). FIRST PAINT 1's STATE follows this section whole.

## UNIT 1, THE BASE (06:58 UTC)

The lane's tip read by name: `0a9f842d3895b5d312e2bc7d9743c1d02ff5d791`, equal to HEAD. `npm ci`: exit 0. The base's figures
are FIRST PAINT 1's (COMMON point 16 (d)), not run again. The three push gates run in the hook at this lane's first push.

## UNIT 2, THE LANE MEETS THE JOIN ONCE (06:59 UTC), AND THE MEASURE (07:03 UTC), written before any line moves

THE MERGE: `lane/fifth-join-2026-12-13` read by name at 06:59 UTC stood at `fcc8d6a967bbfed5b872cfe0b98260da370161fd`
(merge 26, the plain rest's lane, above merges 24 and 25), merged once, no conflict, in a commit of its own (`ce846cca9`).
The hook's packet validator passed on the staged manifest: no row was added. The merged tree equals the join's tip but for
this file.

THE MEASURE, on the merged tree (one `npm run build`; the first page by `tests/build/vendorPdfLazy.test.js`'s three
functions copied letter for letter into a scratch script; the module edges from a build report: a scratch config outside
the repository that imports the repository's config whole and adds one plugin writing every chunk's modules and Rollup's
`getModuleInfo().importedIds` and `importers`):

- THE BOOT'S SMOKE CASE (`node --max-old-space-size=6144 scripts/boot-smoke.mjs --dist dist`): FAIL. Stage 1: 9,980 static
  chunk edges, a CYCLE of 4 chunks (coherence-lazy > engine-core, fortune-merits, data-lazy; data-lazy > engine-core;
  engine-core > coherence-lazy; fortune-merits > data-lazy). Stage 2: 158 of 620 chunks initialised, "Cannot access 'Oc'
  before initialization" at coherence-lazy. Stage 3: the shell does not mount. The joiner's report stands.
- THE EDGE GUARD (`tests/architecture/engineCoreLazyEdge.test.js`, by name): 2 failed, 1 passed, on exactly three edges:
  `display/churchLinesElsewhere.js -> facts/factsOf.js [coherence-lazy]`, `display/churchLinesElsewhere.js ->
  resolveCulture.js [coherence-lazy]`, `display/churchWordCultures.js -> resolveCulture.js [coherence-lazy]`.
- EVERY STATIC MODULE EDGE FROM A CHUNK OF THE FIRST PAGE INTO A LAZY CHUNK (the build report): the same three, all out of
  `engine-core`, and no other.
- WHERE THE TWO FILES RIDE, AND WHO IMPORTS THEM. Both ride `engine-core`. `churchLinesElsewhere.js` has 34 importers: 33 in
  lazy chunks (the tabs, the PDF, the dossier, the voices, coherence-lazy itself) and ONE in `engine-core`:
  `display/institutionDisplayNameShown.js`. `churchWordCultures.js` has three: `chainNeedShown.js` (EconomicsTab, lazy),
  `institutionDescShown.js` (lazy) and `churchLinesElsewhere.js` (engine-core). `institutionDisplayNameShown.js` has 29
  importers, every one in a lazy chunk.
- IS ANY OF THEM ON THE FIRST PAGE BY ITS OWN READING? The module-level static closure of the entry chunk's own modules
  (Rollup's `importedIds`) reaches NONE of `churchLinesElsewhere.js`, `churchWordCultures.js`,
  `institutionDisplayNameShown.js`, `resolveCulture.js` or `facts/factsOf.js`. All three ride `engine-core` only through
  the config's derivation (a generator's domain imports, walked). The upstream set inside `engine-core` is exactly those three
  modules: no other module of the eager chunks imports any of them.
- THEIR LAZY IMPORTERS AND `coherence-lazy`: of the 35 chunks that hold an importer of the three, 32 already import
  `coherence-lazy` statically; three do not today (`playersFeedAtRest`, `InstitutionLink`, `institutionSentenceNoun`), and each
  of those reaches `facts/factsOf.js` and `resolveCulture.js` through these modules at the source, so each needs
  `coherence-lazy` whichever chunk the three ride.

THE FIRST PAGE BY CHUNK, the merged tree (raw / gzip / Brotli):

| chunk | before merge 15 (`b595eb48f196`) | FIRST PAINT 1's tip (`0a9f842d3895`) | the merged tree (`ce846cca9`) |
|---|---|---|---|
| index (the entry) | 491,151 / 156,871 / 130,157 | 495,305 / 158,294 / 131,160 | 495,870 / 158,269 / 131,126 |
| engine-core | 341,930 / 110,286 / 92,573 | 346,595 / 111,760 / 93,929 | 355,983 / 114,768 / 96,168 |
| data | 165,465 / 49,750 / 40,801 | 240,790 / 66,817 / 54,737 | 399,287 / 115,059 / 90,731 |
| vendor-react | 193,176 / 60,454 / 52,076 | 193,176 / 60,454 / 52,076 | 193,176 / 60,454 / 52,076 |
| vendor-state | 17,046 / 7,106 / 6,420 | 17,046 / 7,106 / 6,420 | 17,046 / 7,106 / 6,420 |
| kernel | 5,648 / 2,837 / 2,563 | 5,648 / 2,837 / 2,563 | 5,648 / 2,837 / 2,563 |
| content-identity | 5,362 / 2,610 / 2,244 | 5,362 / 2,610 / 2,244 | 5,362 / 2,610 / 2,244 |
| vendor-icons | 3,579 / 1,472 / 1,319 | 3,579 / 1,472 / 1,319 | 3,579 / 1,472 / 1,319 |
| coherence-lazy | | | 334,081 / 113,689 / 96,138 |
| data-lazy | | | 1,908,583 / 484,514 / 382,011 |
| fortune-merits | | | 2,287 / 1,104 / 999 |
| fortune-law | | | 1,850 / 834 / 734 |
| **total** | **8: 1,223,357 / 391,386 / 328,153** | **8: 1,307,501 / 411,350 / 344,448** | **12: 3,722,752 / 1,062,716 / 862,529** |

THE READING THIS POINTS TO: (a), PLACEMENT. No module the first page reaches imports the two files; their one importer on an
eager chunk, `institutionDisplayNameShown.js`, is itself reached by no module of the first page and has no eager importer.
So the three ride `coherence-lazy` beside `resolveCulture.js` and `facts/factsOf.js`, the modules they read, by the config's
own convention (FIRSTPAINT2_LAZY_DOMAIN: excised from the derived grouping and pinned, never left unpinned); no source line
moves, and neither file of the house names' lane is touched. `institutionDisplayNameShown.js` is not one of the two files:
it rides with them because it imports `churchLinesElsewhere.js`, and left in `engine-core` it would be the next
`engine-core -> coherence-lazy` edge (named under SIGNED BY THE SEAT).

## UNIT 3, THE CURE (07:10 UTC): READING (a), PLACEMENT

THE GUARANTEE (FIRST PAINT 1's, whole): NO CHUNK OF THE FIRST PAGE IMPORTS `coherence-lazy` OR `data-lazy` STATICALLY; THE
FIRST PAGE'S CHUNKS ARE BY NAME THE ONES IT HAD BEFORE MERGE 15; THE BUILT APP BOOTS.

THE CURE, `vite.config.js` alone: three rows join `FIRSTPAINT2_LAZY_DOMAIN` on `resolveCulture.js`'s own line (line 486, so
no cited line of the file moves): `display/churchWordCultures.js`, `display/churchLinesElsewhere.js` and
`display/institutionDisplayNameShown.js`, excised from the derived engine-core grouping and pinned to `coherence-lazy`
beside `resolveCulture.js` and `facts/factsOf.js`, the modules they read; one note appended at the file's foot says why.
Placement only: no source module changed; neither file of the house names' lane is touched, so the door's leaf prints what
it printed (no printed word can move: the code is the same bytes).

READINGS MEASURED: (a) alone, since it held; (b) and (c) were not needed and not built. The first page after the cure, the
default build: 8 chunks, 1,307,589 / 411,340 / 344,474 B (raw / gzip / Brotli), against FIRST PAINT 1's tip 1,307,501 /
411,350 / 344,448 and the merged tree's 12 chunks, 3,722,752 / 1,062,716 / 862,529.

PROVED at this commit: `tests/architecture/engineCoreLazyEdge.test.js` by name, 3 of 3 (2 red on the merged tree); the
default build's boot (`scripts/boot-smoke.mjs --dist dist`): stage 1 acyclic (9,555 static chunk edges), 620 of 620 chunks
initialised, the shell mounted (18,552 B under `#root`), PASS. The rest of the proof is unit 4's.

## UNIT 4, THE PROOF (07:25 UTC), on the merged tree

CORRECTED BY NAME: unit 3's heading first said 07:14 UTC, written without a reading of `date -u`; its commit was made at
07:10 UTC, and the heading now reads so.

- THE BUILD IN ITS THREE MODES, the boot's smoke case (`node --max-old-space-size=6144 scripts/boot-smoke.mjs --dist <dir>`)
  PASSING in each: the default (`npm run build`, into `dist/`): acyclic, 9,555 static chunk edges, 620 of 620 chunks
  initialised, the shell mounted (18,552 B under `#root`); `--mode e2e` (a scratch output directory): acyclic, 9,555 edges,
  620 of 620, mounted; the remote engine's (`VITE_ENGINE_REMOTE=true`, a scratch output directory): acyclic, 9,070 edges,
  617 of 617, mounted. On the merged tree before the cure the default build FAILED (unit 2).
- THE EDGE GUARD (`tests/architecture/engineCoreLazyEdge.test.js`, by name): 3 of 3 at the cure; 2 red on the merged tree.
- THE TESTS UNDER `tests/build`, all 79 files by name with `VERIFY_DIST=1`, each after a build of its own tree: 24 red cases
  on the merged tree (the plant's build, below, which equals the merged tree's config line for line and its first page byte
  for byte); 16 at the cure. THE 8 GONE, each OF THE TWO LAZY CHUNKS (mine): `bootSmoke` (1), `accountGalleryLazy` (1),
  `cultureProfilesLazy` (1), `engineChunkLazy` FORTUNE U5c and U6 (2), `vendorPdfLazy` ARCH car 2 (2) and WEAVE ST-2's roster
  (1: `facts/houseInputAtHand.js` declared lazy, read eager while the cycle stood). THE 16 LEFT, none mine and none the
  supply's (its admission holds: no supply case is red): the first-paint budgets (3: raw, gzip, Brotli), HELD FOR THE JOIN'S
  ONE SIGNING (below); ANOTHER'S, each as FIRST PAINT 1 classed it: the engine chunk's ceiling (`vendorPdfLazy`, 1), the
  generation worker's ceiling (`generationWorkerLazy`, 1), the clerk's anti-vacuity arm (`tableClerkLazy`, 1), the committed
  edge bundle (`engineBundleReplay` 3, `engineServiceCore` 1, `engineServiceStoreParity` 4), the landing fixture
  (`landingFixtureFreshness`, 2).
- ONE PLANT THROUGH A BUILD: the three rows taken back off line 486 (the cut edges put back): the edge guard reddens, 2 cases,
  on exactly the three edges; `npm run build`; the first page 12 chunks, 3,722,752 B raw, the merged tree's to the byte; the
  boot's smoke case FAILS (stage 1, a cycle of 4 chunks; 158 of 620 initialised). The file's sha256 equal again after:
  `4aaee5478fd725c6f2461cbf714349346bfea0b411f09da86317120efbe0f5b9` before the plant and after.
- THE WORKER BUNDLES BYTE-IDENTICAL, base (the plant's build) beside cure, by sha256, same file names: `generation.worker`,
  `customContentPreview.worker`, `advanceInterval.worker`, `advanceWorkerClient`, `pdfRender.worker`, `pdfWorkerShim`. The app
  generates through those bytes and no source module changed: no birth moves.
- THE THREE GATES (typecheck:ratchet, typecheck:domain:strict, lint): in the hook at each push of this lane, passed at
  `6b0d71dd1` (the merged tree) and at `cf034bf95` (the cure): equal.

THE ONE TABLE: THE FIRST PAGE BY CHUNK AT THREE TREES (raw / gzip / Brotli, by `vendorPdfLazy.test.js`'s three functions)

| chunk | before merge 15 (`b595eb48f196`) | the join's tip merged (`fcc8d6a967bb`) | this lane's tip (the cure) |
|---|---|---|---|
| index (the entry) | 491,151 / 156,871 / 130,157 | 495,870 / 158,269 / 131,126 | 495,122 / 158,239 / 131,112 |
| engine-core | 341,930 / 110,286 / 92,573 | 355,983 / 114,768 / 96,168 | 346,866 / 111,805 / 94,003 |
| data | 165,465 / 49,750 / 40,801 | 399,287 / 115,059 / 90,731 | 240,790 / 66,817 / 54,737 |
| vendor-react | 193,176 / 60,454 / 52,076 | 193,176 / 60,454 / 52,076 | 193,176 / 60,454 / 52,076 |
| vendor-state | 17,046 / 7,106 / 6,420 | 17,046 / 7,106 / 6,420 | 17,046 / 7,106 / 6,420 |
| kernel | 5,648 / 2,837 / 2,563 | 5,648 / 2,837 / 2,563 | 5,648 / 2,837 / 2,563 |
| content-identity | 5,362 / 2,610 / 2,244 | 5,362 / 2,610 / 2,244 | 5,362 / 2,610 / 2,244 |
| vendor-icons | 3,579 / 1,472 / 1,319 | 3,579 / 1,472 / 1,319 | 3,579 / 1,472 / 1,319 |
| coherence-lazy | | 334,081 / 113,689 / 96,138 | |
| data-lazy | | 1,908,583 / 484,514 / 382,011 | |
| fortune-merits | | 2,287 / 1,104 / 999 | |
| fortune-law | | 1,850 / 834 / 734 | |
| **total** | **8: 1,223,357 / 391,386 / 328,153** | **12: 3,722,752 / 1,062,716 / 862,529** | **8: 1,307,589 / 411,340 / 344,474** |

The tip beside FIRST PAINT 1's tip (1,307,501 / 411,350 / 344,448): +88 raw, -10 gzip, +26 Brotli, all of it `engine-core`
(+271 raw) and `index` (-183 raw) as merges 24 to 26 left them; `data` is byte-equal to it.

## UNIT 5, THE CLOSE (07:30 UTC)

THE BUILT APP BOOTS on the merged tree, in all three build modes (the default, `--mode e2e`, the remote engine's). THE
READING THAT CURED IT: (a), placement, no source line moved. THE FIRST PAGE: 8 chunks by name, the ones it had before merge
15, 1,307,589 / 411,340 / 344,474 B (raw / gzip / Brotli).

### THE TABLE OF UNITS

| unit | what | state |
|---|---|---|
| 1 | the base | BUILT (first message; no commit of its own: the figures are FIRST PAINT 1's) |
| 2 | the lane meets the join once (`fcc8d6a96`, merge 26 standing); the measure | BUILT `ce846cca9` (the merge), `6b0d71dd1` (the measure) |
| 3 | the cure, reading (a) | BUILT `cf034bf95` |
| 4 | the proof | BUILT `96fc95756` |
| 5 | the close | this commit |

### FOR THE JOINER

- Changed on this lane outside docs, by FIRST PAINT 2: `vite.config.js` alone: line 486, three rows beside
  `'/src/domain/resolveCulture.js',` on its own line (`display/churchWordCultures.js`, `display/churchLinesElsewhere.js`,
  `display/institutionDisplayNameShown.js`); one note appended at the file's foot, after FIRST PAINT 1's. A merge keeps both;
  no other line of the file moves. By FIRST PAINT 1 (already joined at merge 25): line 485's row and its foot note;
  `tests/build/engineChunkLazy.test.js` and `tests/build/supplyTablesLazy.test.js` (the signed admission). This STATE.
- THE CHAIR'S RULE SINCE MERGE 24 (N-120 point 2 (b)): after every merge the joiner runs
  `tests/architecture/engineCoreLazyEdge.test.js` by name (it reads the source and needs no build) and, where it is not
  green, makes a build and runs the boot's smoke case (`node --max-old-space-size=6144 scripts/boot-smoke.mjs --dist dist`).
  A builder that changes an import under `src` runs the edge guard by name before its push and adds no edge.
- THE HOUSE NAMES' LANE: its two files are untouched here. If a later row of theirs gives either file, or
  `institutionDisplayNameShown.js`, an importer that the first page reaches, the placement no longer holds and the edge guard
  will not say so (the module would ride the importer's chunk); the boot's smoke case after a build will. Today no module the
  entry reaches imports any of the three (unit 2).

### LISTED FOR THE JOIN'S ONE SIGNING

| what | figure | the test that holds it |
|---|---|---|
| the first-paint raw budget | 1,175,492 against 1,307,589 at this tip (1,223,357 before merge 15) | `tests/build/vendorPdfLazy.test.js` |
| the first-paint gzip budget | 373,999 against 411,340 (391,386 before merge 15) | the same |
| the first-paint Brotli budget | 313,994 against 344,474 (328,153 before merge 15) | the same |
| the supply's rise on the first page (signed by the chair, N-115 point 4 (c)), unchanged | as FIRST PAINT 1 listed it below | `tests/build/engineChunkLazy.test.js`, `tests/build/supplyTablesLazy.test.js` |

### SIGNED BY THE SEAT (N-96)

| file | old | new | cause |
|---|---|---|---|
| the choice (COMMON point 16 (b)) | reading (a)'s premise read by chunk: `institutionDisplayNameShown.js` rides `engine-core`, a chunk of the first page, and imports `churchLinesElsewhere.js` | read by what the entry reaches (Rollup's `importedIds` from the entry chunk's own modules): no module the first page reaches imports the two files; the importer rides with them, a third row | the cheaper honest reading: placement, no source line; reading (b) would move lines in the house names' two files while their builder runs |
| the choice (COMMON point 16 (b)) | the base of the build tests run on a build of the merged tree | run on the plant's build, which is the merged tree's config line for line (its first page equal byte for byte, 3,722,752) | one build fewer |
| the choice (COMMON point 16 (b)) | births compared by towns generated, or the names' field old beside new | births and printed words held by the six worker bundles byte-identical and no source module changed | placement only; the field is reading (b)'s proof, not built |
| `STATE.md` | unit 3's heading 07:14 UTC, unit 4's 07:33 UTC, each written before a reading of `date -u` | 07:10 UTC and 07:25 UTC, as read | corrected by name (unit 4) and before its commit |

### NAMED, NOT BUILT

- The derivation seeds `engine-core` with display modules no first-page module reaches (these three, and `processorMatch.js`
  before them): each new import of a pinned module from such a module is the next cycle. A derivation that leaves out what the
  entry does not reach is named here and not built.

### RESUME PLAN

A successor on another account starts here alone. Read COMMON
(`docs/chair/2026-12-13/nineteenth/COMMON-NINETEENTH.md` on `lane/chair-2026-11-08`), the start file
(`prompts/START-FIRST-PAINT-2.txt` there) and this file whole. THE LANE IS CLOSED: `FIRST PAINT 2 BUILT <the close's sha>`,
sent to the chair. Every unit is BUILT. To read the proof again: check out this lane's remote tip, `npm ci`, `npm run build`,
`node --max-old-space-size=6144 scripts/boot-smoke.mjs --dist dist` (PASS), `sh scripts/gate-tail.sh npx vitest run
tests/architecture/engineCoreLazyEdge.test.js` (3 of 3), then the files under `tests/build` by name with `VERIFY_DIST=1`
(16 red, classed in unit 4). The first page is measured by `vendorPdfLazy.test.js`'s three functions; a scratch copy of
them, and a build report that wraps the repository's config with one plugin writing each chunk's modules and Rollup's
`getModuleInfo().importedIds` and `importers`, are each a few dozen lines, rewritten from that description, never
committed. Left for a successor only what the chair strikes or orders at its reading: the choices under SIGNED BY THE SEAT
(above all the third row, `institutionDisplayNameShown.js`: if struck, the cure is reading (b) on the house names' files,
which is a word to the chair first). The rows LISTED FOR THE JOIN'S ONE SIGNING are the joiner's and the owner's.

# FIRST PAINT 1: STATE

A builder seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB). The lane:
`lane/first-paint-2026-12-14`, made at `728f4b5e7c1866c2048bc5ca046e8668b268dc40` (the fifth join's tip after merge 23).
The start file: `docs/chair/2026-12-13/nineteenth/prompts/START-FIRST-PAINT-1.txt` on the chair's record at
`f361addf0556e036238d29cb89d17477414d2a2e` (sha256 `250c4e9ff3f5e1196d0e402f6a9511415a190ebdc8d9bb6093e89a60d2161891`,
matched). Seated at about 05:40 UTC on 2026-12-14.

## UNIT 1, THE BASE (05:59 UTC)

- `git rev-parse HEAD` = `728f4b5e7c1866c2048bc5ca046e8668b268dc40`, the commit the seating message names; the lane did
  not exist on the remote at seating.
- `npm ci`: exit 0.
- The three push gates (typecheck:ratchet, typecheck:domain:strict, lint) run in the hook at the first push.

## UNIT 2, THE MEASURE (06:03 UTC), written before any line of the build's config moves

Every figure below is by `tests/build/vendorPdfLazy.test.js`'s own three functions (`staticImportSpecifiers`,
`findEntryChunk`, `entryStaticClosure`; gzip level 9, Brotli quality 11), copied letter for letter into a scratch script
outside the repository. The tree before merge 15 (`b595eb48f196594e7da9848bd68eec07cd4ecbe8`) was built once in a scratch
worktree outside the repository (its `package-lock.json`, `package.json` and `vite.config.js` equal the base's); its
totals equal JOIN CURES 5's to the byte.

### (a) THE FIRST PAGE BY CHUNK

| chunk | before merge 15, raw / gzip / Brotli | base 728f4b5e7c18, raw / gzip / Brotli |
|---|---|---|
| index (the entry) | 491,151 / 156,871 / 130,157 | 496,060 / 158,367 / 131,211 |
| engine-core | 341,930 / 110,286 / 92,573 | 347,018 / 111,886 / 94,062 |
| data | 165,465 / 49,750 / 40,801 | 240,790 / 66,817 / 54,737 |
| vendor-react | 193,176 / 60,454 / 52,076 | 193,176 / 60,454 / 52,076 |
| vendor-state | 17,046 / 7,106 / 6,420 | 17,046 / 7,106 / 6,420 |
| kernel | 5,648 / 2,837 / 2,563 | 5,648 / 2,837 / 2,563 |
| content-identity | 5,362 / 2,610 / 2,244 | 5,362 / 2,610 / 2,244 |
| vendor-icons | 3,579 / 1,472 / 1,319 | 3,579 / 1,472 / 1,319 |
| coherence-lazy | (not on the page) | 333,057 / 113,290 / 95,998 |
| data-lazy | (not on the page) | 2,066,185 / 532,789 / 417,859 |
| fortune-merits | (not on the page) | 2,256 / 1,093 / 989 |
| fortune-law | (not on the page) | 1,850 / 834 / 734 |
| **total** | **8 chunks, 1,223,357 / 391,386 / 328,153** | **12 chunks, 3,712,027 / 1,059,555 / 860,212** |

### (b) EVERY STATIC EDGE FROM A CHUNK OF THE FIRST PAGE INTO THE LAZY CHUNKS

Read from a build report: a scratch config outside the repository that imports the repository's own config whole and adds
one plugin, which writes every emitted chunk's modules and every module's static imports (Rollup's own
`getModuleInfo().importedIds`). Of the eight chunks the page had before merge 15, ONE module edge leads into
`coherence-lazy`, `data-lazy`, `fortune-law` or `fortune-merits`:

| importing module (chunk) | imported module (chunk) | what it takes | which commit made it |
|---|---|---|---|
| `src/domain/institutions/processorMatch.js` (engine-core) | `src/domain/institutions/institutionCategory.js` (coherence-lazy) | `ALL_CATALOG_NAMES` | `3d62facda` (ENGINE STEP 12, the economy's lane, joined at merge 15 `efcb252b1`): THE IMPORTER IS NEW, the chain-processor join moved whole out of `generators/computeActiveChains.js` into the domain |

Behind it, `coherence-lazy` imports `data-lazy` (31 module edges), and `fortune-law` and `fortune-merits` (one each, from
`display/governanceAccount.js`), which is how the other three ride. `data-lazy` imports `engine-core`, which closes a
CYCLE: engine-core > coherence-lazy > data-lazy > engine-core.

SAID PLAINLY, the chair's reading narrowed: `src/domain/spatial/spatialDigest.js` and `src/domain/spatial/index.js` do
import `seaLanes.js` and `waterBodies.js`, but both sit in a LAZY chunk that is also named `index` (the spatial barrel's,
loaded by a dynamic import), not in the entry chunk. They are no edge of the first page.

`processorMatch.js` rides `engine-core` only because the derivation seeds every domain module a generator imports
(`computeActiveChains.js`). Its two importers in `src` are `generators/computeActiveChains.js` (lazy `resource-chains`)
and `domain/worldPulse/supplyKernel.js` (lazy `convergence`), and both of those chunks already import `coherence-lazy`.

### (c) EVERY TEST UNDER `tests/build` RED AFTER A BUILD AND GREEN WITHOUT ONE

All 79 files run by name with `VERIFY_DIST=1` after `npm run build` of the base: 12 files red, 27 cases. The red ones run
again by name with no `dist/`: 6 files red, 13 cases. Those red WITHOUT a build too are listed after the table.

| file | what it says | class |
|---|---|---|
| `bootSmoke.test.js` (1) | THE SHIPPED BUNDLE DOES NOT BOOT: the cycle above; "Cannot access 'Oc' before initialization" at coherence-lazy; the shell does not mount | OF THE TWO LAZY CHUNKS |
| `accountGalleryLazy.test.js` (1) | the Account page's static closure names coherence-lazy and two more of the six | OF THE TWO LAZY CHUNKS |
| `cultureProfilesLazy.test.js` (1) | `data/cultureProfiles.js` reaches the first page through data-lazy | OF THE TWO LAZY CHUNKS |
| `engineChunkLazy.test.js`, FORTUNE U6 and U5c (2) | `fortune-law` and `fortune-merits` inside the entry closure | OF THE TWO LAZY CHUNKS |
| `vendorPdfLazy.test.js`, ARCH car 2 (2) | six prose leaves reach the first page through data-lazy | OF THE TWO LAZY CHUNKS |
| `vendorPdfLazy.test.js`, the first-paint budgets (3: raw 1,175,492, gzip 373,999, Brotli 313,994) | the closure over budget | OF THE TWO LAZY CHUNKS in the most part; the tree before merge 15 already stood over the raw budget (1,223,357), and that rest is the first-paint budget HELD FOR THE JOIN'S ONE SIGNING |
| `supplyTablesLazy.test.js`, the dist arm (1) | a chunk of the entry closure carries a supply table | OF THE SUPPLY'S TABLES (row A1) |
| `vendorPdfLazy.test.js`, "the engine chunk still exists and remains large" (1) | the engine chunk 950,003 against 909,928 | ANOTHER'S: the engine chunk's ceiling, held for the join's one signing |
| `generationWorkerLazy.test.js` (1) | the generation worker 2,846,148 against 2,579,708 | ANOTHER'S: the worker's ceiling, held for the join's one signing |
| `tableClerkLazy.test.js`, its anti-vacuity arm (1) | the clerk's fingerprint is in no chunk at all | ANOTHER'S: of the clerk's shipping, not of placement |

Red with no build as well (not this table's, each one line): `engineChunkLazy.test.js` "no first-paint-reachable excision
is left unpinned" (`supplyLaws.js`, `supplyAccount.js`) and `supplyTablesLazy.test.js`'s two source arms: OF THE SUPPLY'S
TABLES (row A1); `engineBundleReplay.test.js` (3), `engineServiceCore.test.js` (1), `engineServiceStoreParity.test.js` (4):
the committed edge bundle, ANOTHER'S (no edge bundle is rebuilt); `landingFixtureFreshness.test.js` (2): the landing
fixture, ANOTHER'S (a birth's).

THE STANDING GUARD OUTSIDE `tests/build` THAT HOLDS THE EDGE: `tests/architecture/engineCoreLazyEdge.test.js` is red at the
base, 2 cases, on exactly `processorMatch.js -> institutionCategory.js [coherence-lazy]`. Its own words name the remedy:
"Excise and pin the importer (vite.config.js FIRSTPAINT2_LAZY_DOMAIN)".

THE RED-FIRST ARM OF UNIT 3 is the first class above with `engineCoreLazyEdge.test.js`; of unit 4, the second class. No new
guard is written where these redden.

## UNIT 3, THE TWO LAZY CHUNKS LEAVE THE FIRST PAGE (06:15 UTC)

THE GUARANTEE: NO CHUNK OF THE FIRST PAGE IMPORTS `coherence-lazy` OR `data-lazy` STATICALLY, AND THE FIRST PAGE'S CHUNKS
ARE BY NAME THE ONES IT HAD BEFORE MERGE 15 (index, engine-core, data, vendor-react, vendor-state, kernel,
content-identity, vendor-icons).

THE CURE, ONE LINE AND ITS NOTE, `vite.config.js` alone: `src/domain/institutions/processorMatch.js` joins
`FIRSTPAINT2_LAZY_DOMAIN` on `institutionCategory.js`'s own line (so no cited line of the file moves), excised from the
derived engine-core grouping and pinned to `coherence-lazy` beside the one module it reads from there; the note at the
file's foot says why. Placement only: no source module changed. It is the remedy the standing guard names in its own
words ("Excise and pin the importer"), the config's FIRSTPAINT-3 and FIRSTPAINT-4 convention: no module of the first page
imports `processorMatch.js`; its two importers (`resource-chains`, `convergence`) already import `coherence-lazy`, so no
chunk gains an edge.

THE THREE READINGS, MEASURED (each a full build; the first page by the three functions):

| reading | chunks | raw | gzip | Brotli | engine-core raw |
|---|---|---|---|---|---|
| the base | 12 | 3,712,027 | 1,059,555 | 860,212 | 347,018 |
| (a) `ALL_CATALOG_NAMES` moved verbatim to a leaf both sides read (scratch worktree, never committed) | 8 | 1,308,056 | 411,481 | 344,510 | 347,138 |
| (b) `institutionCategory.js` off the lazy list, riding engine-core (scratch worktree, never committed) | 8 | 1,309,322 | 411,945 | 344,958 | 348,403 |
| **(c) `processorMatch.js` excised and pinned beside it: BUILT** | **8** | **1,307,501** | **411,350** | **344,448** | **346,595** |

(c) puts the fewest bytes on the first page: 555 raw fewer than (a), 1,821 fewer than (b), and 423 fewer on engine-core
than the base, since the join's own code leaves the page.

PROVED:

- THE REDS OF THE MEASURE'S FIRST CLASS GREEN after the build: `bootSmoke` (the bundle boots: no cycle, every chunk
  initialises, the shell mounts), `accountGalleryLazy`, `cultureProfilesLazy`, `engineChunkLazy` FORTUNE U6 and U5c,
  `vendorPdfLazy` ARCH car 2 (2). All 79 files of `tests/build` run by name with `VERIFY_DIST=1`: 27 failed cases at the
  base, 20 after; the 7 gone are those. Of the 20 left: the first-paint budgets (3), read below; the supply's tables (3,
  unit 4's); ANOTHER'S as classed in unit 2 (14).
- `tests/architecture/engineCoreLazyEdge.test.js`: red at the base (2), green after (3 of 3).
- ONE PLANT: the row taken back off the line (the cut edge put back) reddens `engineCoreLazyEdge.test.js`, 2 cases, on
  `processorMatch.js -> institutionCategory.js [coherence-lazy]`; the file's sha256 equal again after
  (`eb59abb4e739d7cf3ab03f6a0d719e564333ecdd8878b1a019827763e300db61` before and after).
- THE BIRTHS EQUAL: no source module changed (`git diff --stat`: `vite.config.js` alone), and all six worker bundles
  (`generation.worker`, `customContentPreview.worker`, `advanceInterval.worker`, `advanceWorkerClient`, `pdfRender.worker`,
  `pdfWorkerShim`) are byte-identical by sha256 at the base and after the cure. The app generates through those bytes, so
  no birth can move. No towns were generated separately: the generating code is the same bytes (a choice of the proof's
  form, named below).
- The source tests that read `FIRSTPAINT2_LAZY_DOMAIN` or the join (`factHomesLazy`, `close7SickCare`, `dailyLifeOffice`,
  `tests/joins/chains`, `tests/joins/labelJoins`, `engineCoreLazyEdge`): 123 of 123 green.
- The three gates: in the hook at this push.

THE FIRST-PAINT BUDGETS, STILL RED, READ: raw 1,307,501 against 1,175,492; gzip 411,350 against 373,999; Brotli 344,448
against 313,994. The tree before merge 15 already stood over the raw budget (1,223,357). Beside that tree, by chunk:
`data` +75,325 raw (the supply's tables, about 64,600 of it, are unit 4's), `engine-core` +4,665, `index` +4,154; every
other chunk equal. No ceiling is raised or taken again: the rest is HELD FOR THE JOIN'S ONE SIGNING, listed below.

## UNIT 4, THE SUPPLY'S TABLES ON THE FIRST PAGE (row A1; 06:23 UTC)

ONE BUILD AND ONE READING, after unit 3 stood (the build report of that tree, the same scratch plugin):

- On the first page: `domain/supply/listEntryGoods.js`, `supplyLaws.js` and `supplyAccount.js` ride `engine-core`;
  `data/supplyGoods.js` and `data/supplyRecipes.js` ride `data`. `supplyLaws.js` and `supplyAccount.js` are excisions
  that no rule places: Rollup co-locates them with their eager importer.
- THE THREE EDGES: `region/deriveRegionalState.js` (engine-core, first page) calls `catalogueGoodsOfList` at once (its
  lines 292 and 293); `region/tradeLinks.js` (engine-core, first page) calls `catalogueGoodsIntersect` at once (lines 64
  and 65); `region/discoverDependencyCandidates.js` calls `catalogueGoodsIntersect` too, but since unit 3 it rides a lazy
  chunk of its own. And a generator (`generators/resourceGenerator.js`) imports `listEntryGoods.js`, which seeds it into
  the derived engine-core grouping.
- THE HELPERS READ THE TABLES: `catalogueGoodsOfList` and `catalogueGoodsIntersect` read `SUPPLY_GOODS` (through
  `ownGoodOfKey`) and `supplyLaws.js :: goodsOfListName`, which reads `supplyAccount.js :: SUPPLY_TABLES` and the goods'
  table. No pure helper that imports no table can be moved to cut an edge; a cut would make a path wait. NO CUT.

THE RISE, SIGNED BY THE CHAIR (the start file's unit 4; N-115 point 4 (c)), BUILT in each test's own form with a note
dated 2026-12-14, "signed by the nineteenth chair":

- `tests/build/engineChunkLazy.test.js`: the orphan-excision arm admits `/src/domain/supply/supplyLaws.js` and
  `/src/domain/supply/supplyAccount.js` by name (`ADMITTED_EAGER_EXCISIONS`); nothing else in the file moves.
- `tests/build/supplyTablesLazy.test.js`: its three arms admit the two readers and the two tables they read
  (`ADMITTED`): `supplyLaws.js`, `supplyAccount.js`, `supplyGoods.js`, `supplyRecipes.js`. The other two readers
  (`depositWithholding.js`, `supplyTownInputs.js`) stay guarded; nothing else in the file moves. While both tables are
  admitted, the dist arm checks no table; it guards again the day the admission is struck.
- No budget's figure is taken again; the bytes are LISTED FOR THE JOIN'S ONE SIGNING below (JOIN CURES 5's measure by
  stubbed scratch builds, taken as it stands: `data` +64,556 raw / +14,691 gzip / +11,834 Brotli, `engine-core` +2,511
  / +715 / +741).

PROVED: both files green after the build, 39 of 39 (`VERIFY_DIST=1`); at the base they were red (unit 2: the orphan arm
1, `supplyTablesLazy` 3). ONE PLANT: `import './depositWithholding.js';` put into `listEntryGoods.js` (a third supply
file on the first page) reddens both guards, 2 cases, each naming `depositWithholding.js`; the file's sha256 equal again
after (`51e0260100a722c2db8219d7ff88bb264dbe76998747205d4cfb3df30252e386`). No line of the product moved: no birth can move.
`tests/lint/negativeAssertionAnchor.walker.test.js` names neither changed file; its two reds name other lanes' test files
(ANOTHER'S, one line).

## UNIT 5, THE CLOSE (06:28 UTC; the chair's two messages of 06:06 and 06:16 UTC reached this seat after it, and what they owe was added at 06:34 UTC)

CORRECTED BY NAME: two time labels of this file were written without a reading of `date -u`: unit 3's heading said 06:16
UTC (its commit was made at 06:15), unit 4's said 06:31 UTC (its commit was made at 06:23). Both now read as made.

### THE ONE TABLE: THE FIRST PAGE BY CHUNK AT THREE TREES (raw / gzip / Brotli, by `vendorPdfLazy.test.js`'s three functions)

| chunk | before merge 15 (`b595eb48f196`) | the base (`728f4b5e7c18`) | the tip (this lane, units 3 and 4) |
|---|---|---|---|
| index (the entry) | 491,151 / 156,871 / 130,157 | 496,060 / 158,367 / 131,211 | 495,305 / 158,294 / 131,160 |
| engine-core | 341,930 / 110,286 / 92,573 | 347,018 / 111,886 / 94,062 | 346,595 / 111,760 / 93,929 |
| data | 165,465 / 49,750 / 40,801 | 240,790 / 66,817 / 54,737 | 240,790 / 66,817 / 54,737 |
| vendor-react | 193,176 / 60,454 / 52,076 | 193,176 / 60,454 / 52,076 | 193,176 / 60,454 / 52,076 |
| vendor-state | 17,046 / 7,106 / 6,420 | 17,046 / 7,106 / 6,420 | 17,046 / 7,106 / 6,420 |
| kernel | 5,648 / 2,837 / 2,563 | 5,648 / 2,837 / 2,563 | 5,648 / 2,837 / 2,563 |
| content-identity | 5,362 / 2,610 / 2,244 | 5,362 / 2,610 / 2,244 | 5,362 / 2,610 / 2,244 |
| vendor-icons | 3,579 / 1,472 / 1,319 | 3,579 / 1,472 / 1,319 | 3,579 / 1,472 / 1,319 |
| coherence-lazy | | 333,057 / 113,290 / 95,998 | |
| data-lazy | | 2,066,185 / 532,789 / 417,859 | |
| fortune-merits | | 2,256 / 1,093 / 989 | |
| fortune-law | | 1,850 / 834 / 734 | |
| **total** | **8: 1,223,357 / 391,386 / 328,153** | **12: 3,712,027 / 1,059,555 / 860,212** | **8: 1,307,501 / 411,350 / 344,448** |

The tip's page beside the tree before merge 15: the same eight chunks by name; `data` +75,325 raw (the supply's signed rise,
about 64,600 of it), `engine-core` +4,665, `index` +4,154; the rest equal.

### WHY IT STOOD UNSEEN FROM MERGE 15 (the chair's 06:06 UTC message, point 3)

`tests/build/bootSmoke.test.js`, `tests/build/vendorPdfLazy.test.js` (the budgets, ARCH car 2), `cultureProfilesLazy`,
`accountGalleryLazy` and `engineChunkLazy` (FORTUNE U5c, U6) would each have caught it at merge 15, and
`tests/architecture/engineCoreLazyEdge.test.js` needs no build at all. The first five read a build (`dist/`), skip
without one, and no seat's run made a build; the edge guard reads the source and was red at the base (unit 2).

A SECOND CHUNK NAMED `index` IS LAZY: the spatial barrel's (`domain/spatial/index.js`, reached by a dynamic import) is
emitted as `index-<hash>.js` beside the entry's own `index-<hash>.js`; only the one `dist/index.html` loads is the first page's.

### THE GUARANTEE, PROVED BY NAME AFTER A BUILD (N-115 point 4; the chair's line added at 06:06 UTC: THE BUILT APP BOOTS)

- No chunk of the first page imports `coherence-lazy` or `data-lazy` statically, and the first page's chunks are by name
  the eight it had before merge 15 (the table above).
- THE BUILT APP BOOTS IN EVERY BUILD MODE TRIED: `scripts/boot-smoke.mjs --dist` on the tip's own build: stage 1 acyclic (9,586
  static chunk edges), 621 of 621 chunks initialised, the shell mounted (18,552 B under `#root`), PASS; on a build with
  `VITE_ENGINE_REMOTE=true` (the engine resolved away; a scratch output directory outside the repository): acyclic
  (9,101 edges), 618 of 618 initialised, the shell mounted, PASS; on a build with `--mode e2e` (the second mode the chair
  named, 06:16 UTC; a scratch output directory): acyclic (9,586 edges), 621 of 621 initialised, the shell mounted, PASS.
  `tests/build/bootSmoke.test.js`: red at the base, green at the tip.
- HOW "NO CYCLE" IS READ, so the join's closing read can run the same: `node --max-old-space-size=6144
  scripts/boot-smoke.mjs --dist <dir>` after a build; its stage 1 walks every emitted chunk's static imports and fails on
  any cycle, naming the chunks; stage 2 initialises every chunk; stage 3 mounts the shell in jsdom.
- THE PLANT THROUGH A BUILD (the chair's 06:06 UTC message, point 2): the row taken back off line 485 and the tree built
  into a scratch directory: boot-smoke FAILS (stage 1, a cycle of 4 chunks) and `engineCoreLazyEdge.test.js` reddens, 2
  cases; the file's sha256 equal again after (`eb59abb4e739d7cf3ab03f6a0d719e564333ecdd8878b1a019827763e300db61`).
- `tests/architecture/engineCoreLazyEdge.test.js`: red at the base on exactly this edge (2), green at the tip; the plant
  of unit 3 reddens it again.
- The build tests (all 79 files by name, `VERIFY_DIST=1`): unit 3's seven greens; unit 4's four (the orphan arm, the
  three of `supplyTablesLazy`).

THE PAIR SITE-DEFECTS J NAMED (`facts/crisisKind.js` and `stressorPicker.js`; N-118 point 4, as data): AT THE BASE IT SAT ON
THE CYCLE THIS CUT ENDS. By the build reports: `facts/crisisKind.js` rides `coherence-lazy` and imports
`domain/stressorPicker.js`, which rides `engine-core`; with `processorMatch.js` in `engine-core` importing
`coherence-lazy`, those two chunks imported each other, and the value read too early was that pair's. At the tip
`engine-core` imports no `coherence-lazy` module (only `kernel`, `data`, `content-identity` remain on its import list),
so the pair's edge runs lazy to eager alone. NO SECOND CYCLE: boot-smoke's stage 1 finds none in any of the three modes.

## THE TABLE OF UNITS

| unit | what | state |
|---|---|---|
| 1 | the base | BUILT `911cb8013` |
| 2 | the measure | BUILT `bebc0e05c` |
| 3 | the two lazy chunks leave the first page | BUILT `bdea4f4f8` |
| 4 | the supply's tables (row A1) | BUILT `c85f92bc9` |
| 5 | the close | this commit |

## SIGNED BY THE SEAT (N-96)

| file | old | new | cause |
|---|---|---|---|
| the choice (COMMON point 16 (b)) | the brief's two readings (a leaf; the listed module off the list) | a third: the IMPORTER excised and pinned beside the module it reads | the standing guard's own remedy and the config's convention; measured, it puts the fewest bytes on the first page (unit 3's table); sent to the chair at step 1 for its overrule |
| the choice (COMMON point 16 (b)) | "admit those two files" (the start file's unit 4) | in `supplyTablesLazy.test.js`, the two readers AND the two tables they read: the signed rise's bytes are the tables', and the readers alone would leave its two table arms red | the chair's to strike: two rows |
| the choice (COMMON point 16 (b)) | births compared by towns generated | births held by the six worker bundles byte-identical and no source module changed | placement only; the generating code is the same bytes |

## LISTED FOR THE JOIN'S ONE SIGNING

| what | figure | the test that holds it |
|---|---|---|
| the first-paint raw budget | 1,175,492 against 1,307,501 after unit 3 (1,223,357 before merge 15) | `tests/build/vendorPdfLazy.test.js` |
| the first-paint gzip budget | 373,999 against 411,350 after unit 3 (391,386 before merge 15) | the same |
| the first-paint Brotli budget | 313,994 against 344,448 after unit 3 (328,153 before merge 15) | the same |
| the supply's rise on the first page (signed by the chair, N-115 point 4 (c)) | `data` +64,556 raw / +14,691 gzip / +11,834 Brotli; `engine-core` +2,511 / +715 / +741 (JOIN CURES 5's measure) | `tests/build/engineChunkLazy.test.js`, `tests/build/supplyTablesLazy.test.js` (the admission) |

## FOR THE JOINER

- Changed on this lane: `vite.config.js` (one row on line 485, beside `institutionCategory.js`; one note appended at the
  file's foot); `tests/build/engineChunkLazy.test.js` and `tests/build/supplyTablesLazy.test.js` (the signed admission
  and its note, unit 4); this STATE. `vite.config.js` and the files under `tests/build` are this lane's alone among the running
  seats. A merge keeps the row on line 485 and the foot note; no other line of the file moves.

## NAMED, NOT BUILT

- The region's code rides the first page while the Realm's door is shut (`deriveRegionalState.js`, `tradeLinks.js`,
  `graph.js` and the supply's readers and tables behind them).

## RESUME PLAN

A successor on another account starts here alone. Read COMMON
(`docs/chair/2026-12-13/nineteenth/COMMON-NINETEENTH.md` on `lane/chair-2026-11-08`) and the start file above whole; then
this file. Make the checkout at this lane's remote tip, `npm ci`, `npm run build`, then run the files under
`tests/build` by name with `VERIFY_DIST=1` (`sh scripts/gate-tail.sh`). Go on from the first unit of the table above
that is not BUILT. The first page is measured by `vendorPdfLazy.test.js`'s three functions; a scratch copy of them, and
a build report that wraps the repository's config with one plugin writing each chunk's modules and Rollup's
`getModuleInfo().importedIds`, are each a few dozen lines and are rewritten from that description (never committed).
THE LANE IS CLOSED: `FIRST PAINT 1 BUILT <the close's sha>`, sent to the chair. Left for a successor only what the chair
strikes or orders at its reading: the choices under SIGNED BY THE SEAT (above all the two table rows of the admission in
`supplyTablesLazy.test.js`, two lines to take out if struck, then both tests run by name after a build); the rows LISTED
FOR THE JOIN'S ONE SIGNING are the joiner's and the owner's, not a successor's.
