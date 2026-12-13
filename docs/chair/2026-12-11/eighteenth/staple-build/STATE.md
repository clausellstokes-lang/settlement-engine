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

### U2, THE RECORD: BUILT

- The food writer (`src/generators/foodGenerator.js`) hands the reader its own land read (the sources, the land's grown
  share, the terrain's capacity, the available resources, the culture key, the route, its import share, the roster's
  native names) and `deriveFoodRecord` (`src/generators/economy/foodBalance.js`) stores the output at
  `foodRecord.staple`; the typedef names it. A direct caller that hands no staple writes no key.
- An old town has no `staple`: `storedStapleOf` (`src/generators/stapleOf.js`) reads it as `STAPLE_OF_AN_OLD_TOWN`,
  bread grain, farmed. Nothing stored moves for it; there is no migration.
- NO IMPORT LIST IS HANDED TO THE READER AT THE WRITER. The lists the writer could see at its call
  (`economicState.js`, the first call before the chains) are stage lists that the chain override replaces, and the
  chains read this very record; the engine step retires those writers besides. So the stored kinds' bought part is a
  town's flowing hinterland share alone. Where U4's bought kinds come from is put to the chair before U4.
- A BLEND'S TWO KEYS do not reach the food writer (the config carries the culture key `mixed` alone, and the blend's
  keys live on the cultural identity, not the config); a blend reads no leaning, bread 1, until U5 hands its keys in.
  No blend is in the 720.
- Red first: `tests/generators/stapleRecord.test.js` red 6 of 6 at U1's tip; green 6 of 6.
- Plants, each red, each file restored with sha256 equal: the record's staple spread dropped (5 red); the stored
  reader's old-town default dropped (1 red); the writer's culture dropped (1 red); the writer's grown share zeroed (1 red).
- THE PROOF BY FIELD (`U2-PROOF.md`): 720 of 720 births compared; `economicState` and `economicState.foodSecurity`
  moved in 720 of 720, no other field. THE STAPLE ALONE (`tools/u2-staple-only.mjs`): with `foodRecord.staple` struck,
  `economicState` equals the base in 720 of 720. The stored staple over the 720 (its need and mix equal the reader's at
  U1; its short differs where the import list counted):

| tier | births | need farmed | need bought | need substitute (fish / livestock / game) | some rice | mostly rice | some maize | bread 0 | short 0 / 1 / 2 / 3 | lean |
|---|---|---|---|---|---|---|---|---|---|---|
| thorp | 120 | 78 | 0 | 42 (26 / 13 / 3) | 18 | 2 | 13 | 2 | 114 / 6 / 0 / 0 | 8 |
| hamlet | 120 | 76 | 0 | 44 (32 / 12 / 0) | 20 | 3 | 8 | 3 | 111 / 0 / 9 / 0 | 0 |
| village | 120 | 100 | 0 | 20 (20 / 0 / 0) | 23 | 3 | 8 | 0 | 58 / 48 / 10 / 4 | 0 |
| town | 120 | 31 | 89 | 0 (0 / 0 / 0) | 25 | 2 | 5 | 0 | 50 / 51 / 16 / 3 | 0 |
| city | 120 | 43 | 77 | 0 (0 / 0 / 0) | 20 | 4 | 13 | 2 | 62 / 47 / 10 / 1 | 0 |
| metropolis | 120 | 24 | 96 | 0 (0 / 0 / 0) | 21 | 4 | 8 | 1 | 53 / 48 / 17 / 2 | 0 |

- THE NAMED TESTS (148 of the base, the two new staple tests, the tuning walker and the layer boundaries; 152 files):
  2397 of 2416 passed; the 19 reds are exactly the base's 16 and the tuning walker's 3 base reds, by name.
- HOLDERS NAMED RED (both already red at base; no register or golden taken again):
  - `tests/lint/writerReach.walker.test.js`: 8 new unlit identities, the staple's keys no surface reads yet
    (`animal`, `plants`, `starch` on kinds; `bread_grain`, `rice`, `maize` on mix; `expected`, `substitute` on staple);
    the unlit count 14 to 22; the written count 1741 to 1744 (register 1746); the reach count 1412 to 1420 (register
    1406). They light as U4 and U6 give them readers; the rest are for the register's refresh at the release's close.
  - `tests/property/generatorGoldenMaster.test.js`: every birth's food record carries the staple.

### U3, THE MILL ON NEED: BUILT, NOT PUSHED (a STOP at 00:31 UTC on 2026-12-13)

- `src/data/institutionalCatalog.js`: a registry-only mark `worksStaple` (beside `livesOn`), `'bread_grain'` on the mill
  family (the stand-in, the Mill, Mills (2-5)), read through `worksStapleOf`. Every edit is on an existing line or at
  the file's end, so no cited line moves.
- `src/generators/foodLand.js :: stapleOfLand`: the reader asked with the land read; the food writer now asks it (no
  change of output) and so does the roster step.
- `src/generators/steps/assembleInstitutions.js`: after every draw of the step, a required row that works the bread
  grain is withdrawn where the staple need reads substitute, with a trace (below the fork census's cited line; the
  imports at the file's end).
- `src/generators/economy/tradeGoods.js`: the "Grain" necessity reads the need (a substitute is not asked for grain).
- Red first: `tests/generators/stapleMillOnNeed.test.js` red 6 of 8 at U2's tip; green 8 of 8.
- THE PROOF BY FIELD (`U3-PROOF.md`): 106 births moved beyond the staple (42 thorps, 44 hamlets, 20 villages), none
  at a town or above. THE ROSTERS (`U3-ROSTERS.md`, `tools/u3-rosters.mjs`): each of the 106 loses its mill row
  (42 + 44 stand-ins, 20 village Mills). In 2 villages the cascade pass adds a Mill back. In 4 villages the cascade's
  rows shift: a Blacksmith or a Carpenter comes; a Midwife or a Sawmill goes.
- THE NEW VISIBLE LINE, old beside new (the trace's reason, read on the rail): old, none; new, "This <tier> feeds
  itself from what its own land gives."
- THE STOP: `tests/lint/presumedThings.walker.test.js`, green at base, is red on U3:
  - ARM 2 prints three lines that name a mill in a village where U3 withdrew it: the layout "Village green beside the
    mill, the river road running through the centre" (`spatialGenerator.js:343`, which already declares
    `institution: mill`), and the NPC secret pair "Has been taking timber from the river's driftwood that belongs to the
    mill upstream" / "The miller has started counting logs and asking where they went" (`titleSecretsPresentations.js`,
    which declares only `river`).
  - ARM 1 named my first trace reason, which named the mill. The reworded reason above names no thing.
  - The cure is a declaration and its twin, which is new words. The chair rules.
- NOT RUN YET at U3: the 148 named tests; the push gates (the hook runs them).

## FOR THE OWNER'S SIGNING

Nothing yet.

## FOR THE CHAIR'S RULING

- The mix of a maize-leaning birth on wet ground (maize .8, rice .2, bread 0; 8 births), named at STEP 1.
- BEFORE U4: where the bought kinds come from at the food writer, which runs before the lists it could read are final
  (U2 above). Measured over the base's dump, short of the expected kinds (0 / 1 / 2 / 3), the import list as the report
  read it beside the writer's own facts: villages 61/45/11/3 beside 58/48/10/4; towns 73/38/7/2 beside 50/51/16/3; cities
  86/26/7/1 beside 62/47/10/1; metropolises 87/26/6/1 beside 53/48/17/2 (thorps and hamlets equal).

## OPTIONAL FOLLOW-UPS (named, not built)

None yet.

## RESUME PLAN

U1 and U2 are pushed. U3 is committed locally and NOT pushed, held at the STOP above. On the chair's word: cure the
three lines as ruled (or name them red, if so ruled), run `presumedThings.walker` and the 148 named tests by name, push
U3 with this file. Then U4, after the chair's ruling on the bought kinds (FOR THE CHAIR'S RULING). Then the STOP before
U5: ask the chair for the engine lane's tip (the record names `c96026e7cf`, E-147 point 7) and merge it one way only
when named. A successor starts at the branch's tip, reads this file, the start file and COMMON,
makes a base worktree outside the repository with `node_modules` linked, births its base once with
`engine-step/tools/field-digest.mjs`, and proves each unit with `tools/field-proof-cached.mjs`.
