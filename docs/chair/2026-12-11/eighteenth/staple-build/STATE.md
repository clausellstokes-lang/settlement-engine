git rev-parse HEAD at seating: 22285397c24276c93aea7a6df943d48b81dc6bb8

# STAPLE BUILD 1: STATE

## SEATING

- Seat: STAPLE BUILD 1, a builder seat of the eighteenth chair (session_01FE9mEvDwhxtZM1uJx4E9Mh), seated by the chair's
  message of 23:09 UTC on 2026-12-12.
- Start file: `docs/chair/2026-12-11/eighteenth/prompts/START-STAPLE-BUILD-1.txt` on the chair's record at `2ee99e77cb`.
  The rulings it carries: E-142 point 5 (B), E-143 point 5, E-144 point 3 (a), (b), (c).
- Branch: `lane/staple-build-2026-12-12`, made at the staple reader's tip `22285397c2`, pushed by the explicit refspec
  only, from the repository's own checkout (hook at `.husky/_`).
- The measure built from: `docs/chair/2026-12-11/eighteenth/staple-measure/REPORT.md` (STAPLE MEASURE 1).

## THE BASE (STEP 1, 23:29 UTC)

- Push gates: type ratchet 167 (ceiling 167), strict domain 1113 (ceiling 1113), lint 0 errors (40 warnings).
- Named tests, 148 files (every test importing foodLand, foodGenerator, economy/foodBalance, economy/tradeGoods,
  localSupplyEvidence or assembleInstitutions; the catalogue's tests naming the mill or a required row; every test reading
  `foodRecord`; the two walkers): 140 of 148 files, 2290 of 2306 tests.
- Walkers: `tests/lint/presumptionClasses.walker.test.js` and `tests/lint/presumedThings.walker.test.js`, green.
- Reds at base, 8 files, 16 tests: `tests/lint/writerReach.walker.test.js` (9; written 1741, register 1746),
  `tests/property/generatorGoldenMaster.test.js` (1), `tests/lint/proseComposed.walker.test.js` (1, A0b),
  `tests/components/displayEconStoresFacetTimber.test.jsx` (1), `tests/domain/faultsBirth.test.js` (1, FR21 (3)),
  `tests/domain/voices/voicePlan.test.js` (1, V-4 (H)), `tests/generators/bar4ScenePresumption.test.js` (1, MU1),
  `tests/generators/tailDefeconCatalogueCommodities.test.js` (1, D34).
- Also red at base, read for U1: `tests/lint/tuningRegister.walker.test.js`, 3 tests (WANT_MAX_WORDS dependents;
  printedFigures.js and publicProse.js 0 to 1; the named ceiling 541 to 543).

## THE UNITS

### U1, THE READER: BUILT

- `src/generators/stapleOf.js`, a new leaf beside `foodLand.js`, pure, no draw, no import: `stapleOf`, `STAPLE_GRAINS`
  (`['bread_grain', 'rice', 'maize']`, frozen), `WILD_SOURCE_CEILINGS` (game a thorp; herds a hamlet; fish a village where
  the land rolled a fishery, else a hamlet), `EXPECTED_KINDS`, `STAPLE_LEANINGS` (east_asian and south_asian rice,
  mesoamerican maize), `STAPLE_FIGURES` (the leaning share 80%, workable ground at agricultureCapacity 60%),
  `STAPLE_OF_AN_OLD_TOWN` (bread grain, farmed), `ceilingOf`, `isWetGround`, `stapleMixOf`.
- THE MIX AS BUILT: the leaning grain takes 80% where it can grow (rice only on wet ground; maize and bread grain on
  any); the ground's other grain takes the rest (rice on wet ground, unless rice is the leaning; else bread grain). A
  blend averages its keys' mixes. No culture reads bread 1. A maize-leaning birth on wet ground reads maize .8, rice
  .2, bread 0 (8 births); named to the chair at STEP 1.
- THE NEED AS BUILT: town and above, farmed where the record names grain or the mill, else bought. Thorp, hamlet,
  village: substitute where (i) no grain or mill source, (ii) the main source (the record's first) is wild with its
  ceiling at or above the tier, (iii) the land's grown share of the need it feeds itself reads 100% or more in whole per
  cent; else farmed.
- THE KINDS AS BUILT: a starch where the record names grain or the mill, or the field row (Subsistence farming,
  Farmland) stands on workable ground (E-144 (a)); an animal food where it names herds, fish or game; plants on
  workable ground, on forest, riverside or coastal land, or on foraging areas. Bought kinds only where a route
  connects, from the import list, and from a town up a flowing hinterland share as bought staple. `short` is the
  expected kinds less those held; `lean` is a thorp with exactly one kind.
- Red first: `tests/generators/stapleOf.test.js` red on the leaf's absence (cannot find the module); green 20 of 20.
- Plants, each red, the file restored, sha256 equal (`eedcd5db65f8...`): game's ceiling to a hamlet (2 red); the
  leaning share to 70% (4 red); lean never marked (1 red); the grown-share term dropped (1 red); the field row never a
  starch (1 red).
- The tuning walker reads exactly as at base: the two figures stand in a frozen table in whole per cent, so no named
  constant is added. Named here for the register's refresh at the release's close: `STAPLE_FIGURES` in
  `src/generators/stapleOf.js`.
- THE READER OVER THE 720 (`tools/u1-reader-720.mjs` on STAPLE MEASURE 1's dump of the base), equal to the report:

| tier | births | need farmed | need bought | need substitute (fish / livestock / game) | some rice | mostly rice | some maize | bread 0 | short 0 / 1 / 2 / 3 | lean |
|---|---|---|---|---|---|---|---|---|---|---|
| thorp | 120 | 78 | 0 | 42 (26 / 13 / 3) | 18 | 2 | 13 | 2 | 114 / 6 / 0 / 0 | 8 |
| hamlet | 120 | 76 | 0 | 44 (32 / 12 / 0) | 20 | 3 | 8 | 3 | 111 / 0 / 9 / 0 | 0 |
| village | 120 | 100 | 0 | 20 (20 / 0 / 0) | 23 | 3 | 8 | 0 | 61 / 45 / 11 / 3 | 0 |
| town | 120 | 31 | 89 | 0 (0 / 0 / 0) | 25 | 2 | 5 | 0 | 73 / 38 / 7 / 2 | 0 |
| city | 120 | 43 | 77 | 0 (0 / 0 / 0) | 20 | 4 | 13 | 2 | 86 / 26 / 7 / 1 | 0 |
| metropolis | 120 | 24 | 96 | 0 (0 / 0 / 0) | 21 | 4 | 8 | 1 | 87 / 26 / 6 / 1 | 0 |
| all | 720 | | | 106 | 127 | 18 | 55 | | | |

- THE PROOF BY FIELD: `U1-PROOF.md` beside this file. 720 of 720 births compared: NOTHING MOVED, every field at the top two levels equal in every birth.

## FOR THE OWNER'S SIGNING

Nothing yet.

## FOR THE CHAIR'S RULING

- The mix of a maize-leaning birth on wet ground (maize .8, rice .2, bread 0; 8 births), named at STEP 1.

## OPTIONAL FOLLOW-UPS (named, not built)

None yet.

## RESUME PLAN

U1 is pushed. Next: U2, the record. A successor starts at the branch's tip, reads this file, the start file and COMMON,
makes a base worktree outside the repository with `node_modules` linked, births its base once with
`engine-step/tools/field-digest.mjs`, and proves each unit with `tools/field-proof-cached.mjs`.
