# JOIN CURES 1: STATE (kept current at every push)

Seat: JOIN CURES 1, a builder seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB).
Lane: `lane/join-cures-2026-12-13`, made at `c1c205e7c6b57739c4cdd458d84e9525752a048e` (the fifth join's tip as its first
joiner left it; read by name at seating, letter for letter). Start file: `docs/chair/2026-12-13/nineteenth/prompts/START-JOIN-CURES-1.txt`
on the record at `b3f6ecd4621fb920e8f7544eee998d64634450c7`, sha256 `8d47425848797c8e3faf3ee71e316bd51706dbb94ba2d1eaec139ee01d7b6d93`,
checked at seating. The units: N-67 point 2 (a) to (g). This lane merges nothing and records nothing again.

## AT SEATING (18:48 to 18:54 UTC)

`npm ci` exit 0. The three push gates at the base: ratchet 167 / 167, strict 1,113 / 1,113, lint 0 errors and 40
warnings. `npm run build` exit 0. First paint at the base: raw 1,428,774, gzip 449,142, Brotli 372,281 (equal to the
joiner's joined-tree figures).

## THE UNITS

| unit | state | commit |
|---|---|---|
| 1, the first page's weight | BUILT | this push |
| 2, the supply account's file in two registers | next | |
| 3, the park-debt arm | | |
| 4, the anchors | | |
| 5, the Foundry journal's case | | |
| 6, the render test's clock | | |
| 7, the twelve not classed (a measure) | | |

### UNIT 1: A FIRST PAGE THAT READS NO SUPPLY TABLE LOADS NONE

THE MEASURE (sent to the chair at 18:56 UTC, before the build): no static path from `src/main.jsx`, `generators/lookups.js`
or `src/kernel/` reaches either table. The four readers under `src/domain/supply/` were eager only through the seed
ENGINE_SHARED_DOMAIN (every domain module a generator imports): `depositWithholding.js` (imported by the generators
assembleInstitutions, cascadeGenerator, factionCorrelation) and `supplyTownInputs.js` (imported by economy/supplyAtSeam),
and through them `supplyLaws.js` and `supplyAccount.js`. The derived EAGER_DATA rule then filed `data/supplyGoods.js` and
`data/supplyRecipes.js` into the eager `data` chunk. The first page calls none of them.

THE CURE (`vite.config.js`): the four readers join ENGINE_SHARED_DOMAIN_EXCISIONS (the FP-G16 cultureProfiles precedent).
The EAGER_DATA rule is not touched; by it the tables return to `data-lazy`. Not pinned: the emitted chunk graph, read
edge by edge against the base build, is equal but for ONE edge, `economicsCrisisMarks -> data` now `-> data-lazy` (a lazy
chunk); the 48 chunks that import the `engine` chunk are the same 48; 622 chunks both sides. No source module changed:
births byte-equal by construction, and the eight supply test files by name green (790 / 790).

THE ARM: `tests/build/supplyTablesLazy.test.js` (new). Source: the build's own EAGER_FIRST_PAINT_MODULES holds neither
table and none of the four readers (anchored: it holds `src/main.jsx` and the eager table `src/data/constants.js`); each
fingerprint is minted in its own table alone. Dist: no chunk of the entry's static closure carries either table's
fingerprint; under VERIFY_DIST=1 each fingerprint is in some chunk.
- RED at the base: 3 arms (the two source arms, the dist absence).
- GREEN with the cure.
- THE PLANT, the base's `vite.config.js` (the excision rows out) with the base's build: the same 3 arms red. Taken out:
  `vite.config.js` sha256 `9ea83ecac795d1015762313a26d29caaffc1ecf1bd9bb7650b3431bed5d83c39` before and after.

THE SET RUN BY NAME (VERIFY_DIST=1, the cure's build beside the base's build), 17 files: `tests/build/` supplyTablesLazy,
bootSmoke, campaignRuntimeLazy, ciGateHardening, cultureProfilesLazy, customContentCharsetLazy, engineAbsentWhenRemote,
engineChunkLazy, generationWorkerLazy, iconChunkSplit, livingContentSeamLazy, personRenameLazy, sourcemapAbsence,
vendorPdfLazy, voicesLinesChunk; `tests/architecture/` engineCoreLazyEdge, factHomesLazy.

| | base | cure |
|---|---|---|
| failed tests | 13 | 6 |
| supplyTablesLazy | 3 red | green |
| `tests/architecture/factHomesLazy` | 2 red: (a) the eager graph holds a fact home or its table; (b) an importer of the four homes off the rule | GREEN |
| `tests/architecture/engineCoreLazyEdge` | 2 red: an engine-core edge into a lazily pinned module, plain and flagged | GREEN |
| vendorPdfLazy, the three first-paint budgets | red | red, the figures below (the base stood over them already: held for the one signing) |
| vendorPdfLazy, the engine chunk's size (ceiling 909,928) | red, 939,511 | red, 940,101 |
| vendorPdfLazy, the goods roster | red: `supplyTownInputs.js` absent, `R \| E \| none \| member` | red: the same file, now `R \| l \| none \| member` (unit 2) |
| generationWorkerLazy, the worker's ceiling 2,579,708 | red, 2,824,433 | red, 2,824,433 (unmoved) |

The two `tests/architecture` files were red at the base on the same cause (a supply reader in eager engine-core
importing lazily pinned fact homes); the cure greens them. They were in no table of the joiner's (no run of
`tests/architecture` there).

THE FIGURES, by the three functions of `tests/build/vendorPdfLazy.test.js` (a scratch copy outside the repository),
each tree's own fresh `npm run build`:

| | the fourth join `cdd43784ba` | this lane's base `c1c205e7c6` | with unit 1 | unit 1 moves |
|---|---|---|---|---|
| raw | 1,222,187 | 1,428,774 | 1,222,581 | -206,193 |
| gzip | 390,994 | 449,142 | 391,139 | -58,003 |
| Brotli | 327,660 | 372,281 | 327,909 | -44,372 |
| `data` chunk | 165,456 | 370,711 | 165,465 | -205,246 |

`data` returns to its base's size but for 9 bytes. What first paint holds over the fourth join (+394 raw) is the look's
f2 (+119), the Create page's (+203) and the rest of the trunk; the three budgets are untouched in their file.

## FOR THE OWNER'S SIGNING (nothing recorded by this seat)

| figure | old | new | held by |
|---|---|---|---|
| the engine chunk's size (unit 1: the four supply readers now ride in it) | 939,511 | 940,101 | `tests/build/vendorPdfLazy.test.js`, "the engine chunk still exists (lazy) and remains large", ceiling 909,928, red at the base already |

## FOR THE OWNER (in a person's words)

- THE FIRST PAGE IS LIGHT AGAIN: the supply tables no longer load with it. Before: about 1,429 kB (449 kB compressed).
  Now: about 1,223 kB (391 kB compressed), within 400 bytes of where the fourth join stood. The tables now load
  with the generator, which reads them.

## FOR THE JOINER

| unit | files | what a merge must keep |
|---|---|---|
| 1 | `vite.config.js` (four rows at the end of ENGINE_SHARED_DOMAIN_EXCISIONS); `tests/build/supplyTablesLazy.test.js` (new) | the four rows; a file new to `src/domain/supply/` that a generator imports also joins the list, or supplyTablesLazy reds |

## FOR THE READER

- UNIT 1. GUARANTEE: the build's eager graph holds neither supply table nor any supply reader, and the entry's static
  closure carries neither table. ARMS: `tests/build/supplyTablesLazy.test.js` (source 2 arms plus 2 anchors; dist
  absence; dist presence under VERIFY_DIST=1).

## RESUME PLAN (a successor starts here alone)

1. Clone whole, `npm ci`, check out `lane/join-cures-2026-12-13` at its remote tip. Read COMMON-NINETEENTH.md, the start
   file, the chair's entries N-59 point 3, N-60 point 1, N-66, N-67 and every newer entry naming this seat, then this STATE.
2. Units BUILT are in the table above. Go on at the first unit not BUILT, in the start file's order.
3. Unit 2: the goods roster's row reads `R | l | none | member | src/domain/supply/supplyTownInputs.js` after unit 1.
   Read both registers' rules first (`src/domain/goods.schema.js`; `tests/lint/factLayers.walker.test.js`).
