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

## THE TABLE OF UNITS

| unit | what | state |
|---|---|---|
| 1 | the base | BUILT `911cb8013` |
| 2 | the measure | this commit |
| 3 | the two lazy chunks leave the first page | to build |
| 4 | the supply's tables (row A1) | to build after 3 |
| 5 | the close | |

## RESUME PLAN

A successor on another account starts here alone. Read COMMON
(`docs/chair/2026-12-13/nineteenth/COMMON-NINETEENTH.md` on `lane/chair-2026-11-08`) and the start file above whole; then
this file. Make the checkout at this lane's remote tip, `npm ci`, `npm run build`, then run the files under
`tests/build` by name with `VERIFY_DIST=1` (`sh scripts/gate-tail.sh`). Go on from the first unit of the table above
that is not BUILT.
