# TOWN FIT 1: STATE

Seat: TOWN FIT 1, a builder of the twenty-third chair (session of the chair: session_01FE9mEubYxA8vXKc7fexbKy).
Branch: `lane/town-fit-2026-12-18`, made at `6a69553748aaf114db7a1b3745195acfa27b1fc9` (AMEND 1's close, the twelfth
merge with the measure). Start file: `docs/chair/2026-12-18/twenty-third/prompts/START-TOWN-FIT-1.txt` on the chair's
record (sha256 `5f8a4c9d69ffd2adf4e82cc1c7235fd278f1d4f81a6b87ff96db9579d385943a`, matched at seating).

## WHAT IS BUILT

| Unit | State | Push |
|---|---|---|
| (F0) the measure | sent to the chair by message before 19:35 UTC; it does not end the turn | none (message only) |
| (F1) the fit | built, cases green, plants shown | `2af192808fca` |
| (F2) the sizes | built, cases green, plants shown | `2af192808fca` |
| (F3) what it would take in | built, cases green, plants shown | `2af192808fca` |
| (F1) the mark of the forge's own refusal (the chair's ruling of 19:39 UTC) | built, case green, plants shown | this push |
| (F4) the Compendium's line and filter | words SENT to the chair at about 19:46 UTC with the first push's sha; built on its answer | |
| (F5) the list a maker picks from | not begun | |

## THE FUNCTIONS, IN PLAIN WORDS (for the pages' builder and the institutions' builder)

All three live in `src/domain/townEdit/`. None draws, none changes the town it is handed. A "town" is a saved town
record as the forge writes it: `tier`, `population`, `config` (the resolved settings: `tradeRouteAccess`,
`terrainType`, `nearbyResources`, `nearbyResourcesNative`, `magicExists`, `priorityMagic`, `contentProfile`,
`contentBoundaries`, `threat` or `monsterThreat`) and `institutions` (each with its `name`).

### `institutionSizes.js` (F2)

- `institutionSizes(name)` gives `{ name, smallest, largest, sizes, population }` for a catalogue name, or `null`.
  `smallest` is the smallest size at which the simulator offers it; `largest` the largest size at which the catalogue
  lists it (the owner's "suggested ceiling"); `sizes` every size whose block lists it, smallest first (the catalogue has
  no gaps: measured, 0 of 282 names); `population` the population the row at the smallest size asks for, or `null`.
- `allInstitutionSizes()` gives every catalogue name's sizes, in catalogue order (282).
- `sizeSteps(name, townSize)` gives how many sizes the institution stands above (positive) or below (negative) a town
  size; `0` where the catalogue lists it at that size; `null` for an unknown name or size.

### `institutionFit.js` (F1)

- `institutionFit(town, name)` gives `{ name, fits, reasons, sizeSteps }`. `fits` is true when the simulator could have
  seated that institution in that town by its rules; `reasons` lists EVERY reason it could not, each `{ code, ...facts }`;
  `sizeSteps` as above (the weight's builder reads it). A chance is never a reason. A third argument (a source of
  chance) is accepted and never asked.
- `FIT_REASON_CODES`, the codes in the order a fit lists them, with their facts:

| Code | Facts | The simulator's rule (file) |
|---|---|---|
| `not-in-catalogue` | | the name is no catalogue row |
| `size-above` | `townSize, smallest, largest, steps` | the town's size block does not list it (`assembleInstitutions.js` 426) |
| `size-below` | the same | the same; waived where the threat's defence repair may seat it from a smaller block (`coherenceRepairPass.js` 95, `threatDefensePolicy.js`) |
| `population` | `population, needs` | the row's population floor (`institutionalCatalog.js :: institutionRowGuardsPass`); waived where a house of the town requires it, as the dependency repair seats it (`spatialData.js :: GATE_FEATURES`) |
| `needs-institution` | `anyOf` | the row's prerequisite (`requiresAny`) |
| `route-needed` | `route, anyOf, terrain, orTerrain` | `tradeRouteRequired` unless `terrainAccess` holds; waived for the docks and the harbour master where the town holds an airship dock (`cascadePass.js`) |
| `route-forbidden` | `route` | `forbiddenTradeRoutes` |
| `terrain-needed` | `terrain, anyOf` | `terrainRequired` |
| `resource-forbidden` | `resources` | `forbiddenResources` against the native nearby resources |
| `excluded-by` | `institutions` | `exclusionConditions` |
| `group-seat-held` | `group, holder` | one seat a group (`exclusiveGroup`), unless the row coexists (`exclusiveGroupCoexists`) |
| `magic-absent` | `forgeRefuses: true` | the world's law: no working magic (`generationContext.js :: allowsInstitution`); THE FORCE DOES NOT STEP OVER IT |
| `sea-needed` | `forgeRefuses: true, route, terrain` | the world's law: a shipyard, a major port or a navy off the sea; THE FORCE DOES NOT STEP OVER IT |
| `theme` | `profile` | the theme profile (the content boundaries); the force steps over it |
| `never-offered` | `cause` (`route`, `magic-level`, `settings`), `route, magic` | the row's chance is nought by the town's settings (`institutionProbability.js` 190 to 217, 342), asked of `getBaseChance` itself |
| `land-withholds` | `terrain, route` | `landWithholding.js :: landWithholdsHouse` |
| `deposit-withholds` | | `supply/depositWithholding.js :: depositWithholdsHouse` |
| `planar-needs-circle` | | planar traders and the planar embassy need a teleportation circle (`isolationGenerator.js :: cullPlanarWithoutCircle`) |
| `absorbed-by` | `larger` | the town holds its larger form (`institutionLadders.js :: institutionLadderEvicts`) |

- `forgeRefuses: true` stands on those two reasons alone (RULED by the chair, 19:39 UTC): nothing is refused in the town
  editor, but the forge's own force does not step over these two, so the page warns hardest there. The forge's
  refusal itself is untouched.
- `townFacts(town)` gives the facts the fit reads, gathered once.

RULES NOT ANSWERED (the institution FITS where only these would refuse it; each needs the forge's state, not the saved
town): the staple's withdrawal of a mill or the Bakers (`assembleInstitutions.js` 1014; the Bakers' half is a chance);
the isolation step's stripping of trade houses in an isolated town that needs magic for its trade; the structural
validator's access and dependency repair (a dependency is added by the repair where it can be); the maker's own toggles
and the category switches of the town's settings; the density factor, which only lowers a chance.

### `institutionAbsorbs.js` (F3)

- `institutionAbsorbs(town, name)` gives `{ name, takesIn, takenInBy }`: `takesIn` the institutions of the town it
  would absorb as the larger form of the same ladder; `takenInBy` the institutions of the town that would absorb it.
  Each entry is `{ name, protected }`; `protected` is true for a house the forge shields from the absorbing step
  (required, forced, a maker's own, locked or pinned: `generationOwnership.js :: isProtectedGenerationEntity`). Read
  from the one ladder question both absorbing steps answer (`institutionLadders.js :: institutionLadderEvicts`: the
  upgrade chains and the subsumption rules).

## THE CASES, EACH RED FIRST, EACH WITH A PLANT

Red first on the base: both test files run in a scratch worktree at `6a69553748aa` fail to load ("Cannot find module
'../../../src/domain/townEdit/institutionFit.js'" and "institutionSizes.js"): `Test Files 2 failed (2)`.

`tests/domain/townEdit/institutionFit.test.js` (44 cases, green):
- H2: the 14 towns of AMEND 1's scripts and one town of each size (seeds `town-fit-size-0` to `-5`, threat frontier):
  every institution not forced and not the maker's own fits. Also run by a scratch script over 314 towns (sizes,
  terrains, routes, threats and magic varied): 11,650 seated, 0 misfits, after the population waiver for a dependency.
- H1: a deep-frozen forged town, every catalogue name asked, a source of chance that throws and `Math.random` made to
  throw: nothing asked, the record equal after.
- every reason code on a town built for it (18 kinds and the unknown name), the facts of three.

`tests/domain/townEdit/institutionSizesAbsorbs.test.js` (291 cases, green): F2 pinned against the catalogue for every
name (sizes, smallest, largest, population); F3 on a town with each rung of the watch ladder, a subsumption rule and a
protected house.

PLANTS, each taken out with the file's sha256 shown equal (`plant.sh`, scratch):

| Plant | File | Result | sha256 before = after |
|---|---|---|---|
| the fit asks `Math.random` | institutionFit.js | 1 red (H1) | `18c4157f...` equal |
| the fit reverses the town's list | institutionFit.js | 1 red (H1) | equal |
| a chance under 1 made a reason | institutionFit.js | 20 red (H2) | equal |
| the land's reason removed | institutionFit.js | 1 red | equal |
| the ladder's reason removed | institutionFit.js | 2 red | equal |
| the ceiling made the floor | institutionSizes.js | 138 red | `d0ccfa30...` equal |
| the ladder read backwards | institutionAbsorbs.js | 6 red | `0b5db5d3...` equal |
| the mark taken off the sea's reason | institutionFit.js | 1 red | `067554c3...` equal |
| the mark laid on the land's reason | institutionFit.js | 1 red | equal |

The mark's case is red on the first push's `institutionFit.js` (1 failed of 45). THE TWO ROWS the chair named (ids
`slave_market`, `slave_market_district`) are reached in the cases by catalogue id alone (`catalogIdForName`), by the
standing rule; no pushed file of this lane names them otherwise.

H4, forging untouched: no file under `src/generators/` or `src/data/` changes on this lane (`git diff --stat` from the
base shows only new files under `src/domain/townEdit/`, `tests/domain/townEdit/` and this folder). No export was added.

## WORDS DRAFTED, OLD BESIDE NEW

None yet: the reasons are codes. The sentences a maker reads, and the one warning line, are drafted with (F4)'s words.

## CHOICES MADE, FOR STRIKING (COMMON point 16 (b))

1. (F4) widens the Compendium's existing "Size" fact (today the smallest size alone, under the roll's column head
   "Size") into the span, instead of adding a second line. Told to the chair in (F0)'s message.
2. Where a rule cannot be answered from the saved town, the institution fits (listed above): a reason is only ever a
   rule the simulator holds without a draw.
3. Out of the town's size, the other rules are read from the nearest size's row (the smallest above, the largest
   below).
4. `never-offered` asks the simulator's own `getBaseChance` with the town's settings and names its cause by asking it
   again with a port and with full magic, rather than copying its lists.

## FOR THE MERGER

- `src/domain/townEdit/` IS SHARED with TOWN PEOPLE 1 (`lane/town-people-2026-12-18`) and TOWN WEIGHT 1
  (`lane/town-weight-2026-12-18`); this lane's files there are named for the institution: `institutionFit.js`,
  `institutionSizes.js`, `institutionAbsorbs.js`. Likewise `tests/domain/townEdit/`.

## FINDS

- THE FORCE REFUSES TWO THINGS, NOT ONE: magic where magic does not work, and a shipyard, major port or navy off the
  sea (`generationContext.js` 54 and 278). Sent to the chair in (F0)'s message; RULED at 19:39 UTC: both are reasons
  like the rest, each marked `forgeRefuses`.

## FOR THE OWNER'S SIGNING

Nothing.

## SIGNED BY THE SEAT (N-96)

Nothing.

## RESUME PLAN

1. Read COMMON (twentieth, with the twenty-first, twenty-second and twenty-third beside it), the start file, Z-1 and
   after on the chair's record, then this STATE.
2. Check out `lane/town-fit-2026-12-18` at its remote tip; `npm ci`.
3. Next: (F4). Its words were SENT at about 19:46 UTC (the span, the seven presses, one sentence per code, the
   warning line); build when the chair's answer is on the record or by message. What was drafted: the "Size" span ("Village to city", "Town and larger", "Hamlet
   only", with the population where the row asks one, from `institutionSizes`), the filter's seven words as the page
   draws its other filters, one short sentence per reason code of the table above, and the one warning line for a
   forced institution that does not fit. SEND THEM AND END THE TURN; build after the chair's answer. The Compendium's
   page is `src/components/compendium/CatalogTabs.jsx :: InstitutionsTab` (lines 428 to 529); the size fact is
   `fact={{ label: 'Size', value: ... }}` at line 521; its search text is `printedCardText` (line 404). Pictures from the
   built site (`vite build --mode e2e`, `vite preview`) at 1440 and 390 px under `town-fit/pictures/` with a README.
4. Then (F5): the list a maker picks from, as data only, in a new file `src/domain/townEdit/institutionChoices.js`:
   every catalogue name the town does not hold, grouped as the Compendium groups them (by class, the page's own read of
   `getFullCatalogWithTierMeta`, first name wins, nothing filtered out: CatalogTabs.jsx 440 to 445), each with its facts
   (`institutionFacts`), its sizes, its fit and what it would take in; with the size filter and the search of the page.
   H3: nothing is left out for not fitting. End the turn after its push.
