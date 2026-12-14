# U4 AGAIN, THE TWO POINTS OF E-158 POINT 4: THE PROOF

STAPLE BUILD 3. The base: `cd9be397ba` (U4 at `8a002f4e11`, the two commits of E-155 point 4, and step 1's comment). The
unit's tree: the base with this commit's changes. Tools: `tools/u4-kinds-720.mjs` (dump at the base and at the cure,
then compare), `tools/u4again-moves.mjs` (every birth whose stored kinds moved, by cause), `tools/field-proof-cached.mjs`.

## (b) FIRST, THE MEASURE: WHAT FEEDS THE EIGHT TOWNS, BY THEIR OWN FOOD RECORDS (at the base)

Each of the eight lists no grain source: the writer names grain only where the land rolled grain fields or a floodplain.
Seven are plains towns, not besieged, buying nothing (import share 0%), whose own land grows 100% or more of the need
(the record's grown share); the reader held a starch only from a named grain or mill, a field row (a thorp, hamlet or
village row), or a flowing hinterland share, so it missed the starch the record counts. `r2r-metropolis-14` is NOT as
E-158 point 4 (b) reads it: it is BESIEGED (its record's `hasSiege` is true; its siege is drawn, not in its name), its land
grows 17% of its need, and its band is Deficit. It falls under (a).

| birth | land | route | sources | grown share, land read / record | import share | the roster's grain houses | at the base | with the cure |
|---|---|---|---|---|---|---|---|---|
| r2r-town-10 | plains, agri 1.5 | road | none | 99% / 107% | 0% | Town granary, Mills (2-5) | plants; bought animal, short 1, Secure | starch+plants; bought animal, short 0, Secure |
| r2r-town-21 | plains, agri 1.5 | river | none | 99% / 100% | 0% | Town granary, Mills (2-5), Sawmill (commercial) | plants; bought animal, short 1, Secure | starch+plants; bought animal, short 0, Secure |
| r2r-town-34 | plains, agri 1.5 | crossroads | none | 99% / 101% | 0% | Town granary, Mills (2-5), Sawmill (commercial), Bakers (5-15) | plants; bought animal, short 1, Secure | starch+plants; bought animal, short 0, Secure |
| r2r-town-35 | plains, agri 1.5 | river | fish | 101% / 103% | 0% | Town granary, Mills (2-5), Sawmill (commercial), Bakers (5-15) | animal+plants; bought none, short 1, Secure | starch+animal+plants; bought none, short 0, Secure |
| r2r-metropolis-14 | plains, agri 1.5 | crossroads | none | 59% / 17% | 0% | State granary complex, Mills (2-5), Sawmill (commercial), Bakers (5-15) | plants; bought animal, short 1, Deficit | starch+plants; bought none, short 1, Deficit |
| r2s-recently_betrayed-town-3 | plains, agri 1.5 | road | livestock | 99% / 100% | 0% | Town granary, Mills (2-5) | animal+plants; bought none, short 1, Secure | starch+animal+plants; bought none, short 0, Secure |
| r2s-infiltrated-town-3 | plains, agri 1.5 | crossroads | none | 99% / 100% | 0% | Town granary, Mills (2-5), Bakers (5-15) | plants; bought animal, short 1, Secure | starch+plants; bought animal, short 0, Secure |
| r2s-religious_conversion-town-1 | plains, agri 1.5 | river | none | 99% / 104% | 0% | Town granary, Mills (2-5), Sawmill (commercial) | plants; bought animal, short 1, Secure | starch+plants; bought animal, short 0, Secure |

## THE CURE

- (a) THE SIEGE: the food writer hands the staple reader the route trade travels, `effectiveRoute`, which a siege sets
  to isolated exactly as the hinterland's carts read it (`foodGenerator.js`; `foodLand.js :: stapleOfLand`'s new last
  argument, `tradeRoute`). Under a siege nothing is bought by route: neither the animal and plant kinds nor the
  hinterland's starch. The land read keeps the configured route (its water access is the land's, not the siege's).
- (b) THE STARCH THE RECORD COUNTS: `stapleOf.js`: a town and above on workable ground whose own land grows a share of
  the need it feeds itself (`grownShareOfNeed`, the land read the writer's record is built on) holds the starch, as the
  field row does at a thorp, hamlet or village (E-144 point 3 (a)). The need is not touched: it still reads a named
  grain or mill (an OPTIONAL FOLLOW-UP in STATE: a town that buys nothing reads its need "bought").

## WHICH BIRTHS MOVE, OLD BESIDE NEW

- By the siege alone (a bought kind lost), 5; by both, 6; by the grown starch alone, 224 (78 towns, 68 cities, 78
  metropolises), of which 22 change their shortfall (below) and the rest only how the starch is held (their own, beside
  or in place of the hinterland's).

siege: 5

| birth | tier | terrain | route | kinds, old | kinds, new | short | band |
|---|---|---|---|---|---|---|---|
| r2r-hamlet-0 | hamlet | plains | crossroads | starch+plants; bought animal | starch+plants; bought none | 0 -> 0 | deficit -> deficit |
| r2s-under_siege-thorp-1 | thorp | coastal | port | starch+plants; bought animal | starch+plants; bought none | 0 -> 0 | deficit -> deficit |
| r2s-under_siege-village-0 | village | hills | road | starch+plants; bought animal | starch+plants; bought none | 0 -> 1 | deficit -> deficit |
| r2s-under_siege-town-1 | town | desert | road | none; bought animal+plants | none; bought none | 1 -> 3 | deficit -> deficit |
| r2s-under_siege-metropolis-0 | metropolis | mountain | road | none; bought animal+plants | none; bought none | 1 -> 3 | deficit -> deficit |

both: 6

| birth | tier | terrain | route | kinds, old | kinds, new | short | band |
|---|---|---|---|---|---|---|---|
| r2r-metropolis-14 | metropolis | plains | crossroads | plants; bought animal | starch+plants; bought none | 1 -> 1 | deficit -> deficit |
| r2s-under_siege-town-3 | town | hills | road | plants; bought animal | starch+plants; bought none | 1 -> 1 | deficit -> deficit |
| r2s-under_siege-city-0 | city | coastal | port | animal+plants; bought starch | starch+animal+plants; bought none | 0 -> 0 | importDependent -> importDependent |
| r2s-under_siege-city-2 | city | plains | road | plants; bought animal | starch+plants; bought none | 1 -> 1 | deficit -> deficit |
| r2s-under_siege-metropolis-2 | metropolis | hills | road | plants; bought animal | starch+plants; bought none | 1 -> 1 | importDependent -> importDependent |
| r2s-under_siege-metropolis-3 | metropolis | plains | river | animal+plants; bought starch | starch+animal+plants; bought none | 0 -> 0 | importDependent -> importDependent |

The grown starch alone, the 22 whose shortfall moved:

| birth | tier | terrain | route | kinds, old | kinds, new | short | band |
|---|---|---|---|---|---|---|---|
| r2r-town-9 | town | desert | isolated | plants; bought none | starch+plants; bought none | 2 -> 1 | importDependent -> pressured |
| r2r-town-10 | town | plains | road | plants; bought animal | starch+plants; bought animal | 1 -> 0 | secure -> secure |
| r2r-town-21 | town | plains | river | plants; bought animal | starch+plants; bought animal | 1 -> 0 | secure -> secure |
| r2r-town-34 | town | plains | crossroads | plants; bought animal | starch+plants; bought animal | 1 -> 0 | secure -> secure |
| r2r-town-35 | town | plains | river | animal+plants; bought none | starch+animal+plants; bought none | 1 -> 0 | secure -> secure |
| r2r-town-54 | town | desert | isolated | plants; bought none | starch+plants; bought none | 2 -> 1 | pressured -> pressured |
| r2r-city-48 | city | hills | isolated | plants; bought none | starch+plants; bought none | 2 -> 1 | pressured -> pressured |
| r2r-city-49 | city | hills | isolated | plants; bought none | starch+plants; bought none | 2 -> 1 | pressured -> secure |
| r2r-city-51 | city | hills | isolated | plants; bought none | starch+plants; bought none | 2 -> 1 | pressured -> pressured |
| r2r-metropolis-9 | metropolis | hills | isolated | plants; bought none | starch+plants; bought none | 2 -> 1 | pressured -> secure |
| r2r-metropolis-44 | metropolis | forest | isolated | plants; bought none | starch+plants; bought none | 2 -> 1 | pressured -> pressured |
| r2r-metropolis-54 | metropolis | forest | isolated | plants; bought none | starch+plants; bought none | 2 -> 1 | pressured -> pressured |
| r2s-under_siege-town-0 | town | riverside | crossroads | animal+plants; bought none | starch+animal+plants; bought none | 1 -> 0 | deficit -> deficit |
| r2s-under_siege-city-1 | city | forest | road | animal+plants; bought none | starch+animal+plants; bought none | 1 -> 0 | deficit -> deficit |
| r2s-under_siege-city-3 | city | hills | road | animal+plants; bought none | starch+animal+plants; bought none | 1 -> 0 | deficit -> deficit |
| r2s-under_siege-metropolis-1 | metropolis | coastal | port | animal+plants; bought none | starch+animal+plants; bought none | 1 -> 0 | importDependent -> importDependent |
| r2s-politically_fractured-town-2 | town | hills | isolated | plants; bought none | starch+plants; bought none | 2 -> 1 | pressured -> secure |
| r2s-indebted-town-3 | town | forest | isolated | plants; bought none | starch+plants; bought none | 2 -> 1 | pressured -> pressured |
| r2s-recently_betrayed-town-3 | town | plains | road | animal+plants; bought none | starch+animal+plants; bought none | 1 -> 0 | secure -> secure |
| r2s-infiltrated-town-3 | town | plains | crossroads | plants; bought animal | starch+plants; bought animal | 1 -> 0 | secure -> secure |
| r2s-religious_conversion-town-1 | town | plains | river | plants; bought animal | starch+plants; bought animal | 1 -> 0 | secure -> secure |
| r2s-mass_migration-town-2 | town | forest | isolated | plants; bought none | starch+plants; bought none | 2 -> 1 | importDependent -> importDependent |

## THE KINDS AND THE BANDS OVER THE 720 (`tools/u4-kinds-720.mjs compare`)

| tier | births | short 0 / 1 / 2 / 3, old | short 0 / 1 / 2 / 3, new | lean, old | lean, new |
|---|---|---|---|---|---|
| thorp | 120 | 117 / 3 / 0 / 0 | 117 / 3 / 0 / 0 | 2 | 2 |
| hamlet | 120 | 114 / 0 / 6 / 0 | 114 / 0 / 6 / 0 | 0 | 0 |
| village | 120 | 96 / 19 / 5 / 0 | 95 / 20 / 5 / 0 | 0 | 0 |
| town | 120 | 103 / 10 / 5 / 2 | 111 / 6 / 0 / 3 | 0 | 0 |
| city | 120 | 113 / 3 / 3 / 1 | 115 / 4 / 0 / 1 | 0 | 0 |
| metropolis | 120 | 112 / 4 / 3 / 1 | 113 / 5 / 0 / 2 | 0 | 0 |

| tier | band moved | old band -> new band (count) |
|---|---|---|
| thorp | 0 | none |
| hamlet | 0 | none |
| village | 0 | none |
| town | 2 | importDependent -> pressured (1); pressured -> secure (1) |
| city | 1 | pressured -> secure (1) |
| metropolis | 1 | pressured -> secure (1) |

The gap's share of the pounds (gapPct) moved in 0 births.

| town and above, still short | tier | short | lacks | route | sources | hinterland share | band |
|---|---|---|---|---|---|---|---|
| r2r-town-9 | town | 1 | animal | isolated | none | 20% | pressured |
| r2r-town-12 | town | 3 | starch, animal, plants | isolated | none | 22% | importDependent |
| r2r-town-54 | town | 1 | animal | isolated | none | 21% | pressured |
| r2r-city-20 | city | 3 | starch, animal, plants | isolated | none | 39% | importDependent |
| r2r-city-48 | city | 1 | animal | isolated | none | 36% | pressured |
| r2r-city-49 | city | 1 | animal | isolated | none | 35% | secure |
| r2r-city-51 | city | 1 | animal | isolated | none | 36% | pressured |
| r2r-metropolis-9 | metropolis | 1 | animal | isolated | none | 45% | secure |
| r2r-metropolis-14 | metropolis | 1 | animal | crossroads | none | 0% | deficit |
| r2r-metropolis-44 | metropolis | 1 | animal | isolated | none | 52% | pressured |
| r2r-metropolis-54 | metropolis | 1 | animal | isolated | none | 52% | pressured |
| r2r-metropolis-56 | metropolis | 3 | starch, animal, plants | isolated | none | 53% | importDependent |
| r2s-under_siege-town-1 | town | 3 | starch, animal, plants | road | none | 0% | deficit |
| r2s-under_siege-town-2 | town | 3 | starch, animal, plants | isolated | none | 12% | deficit |
| r2s-under_siege-town-3 | town | 1 | animal | road | none | 0% | deficit |
| r2s-under_siege-city-2 | city | 1 | animal | road | none | 0% | deficit |
| r2s-under_siege-metropolis-0 | metropolis | 3 | starch, animal, plants | road | none | 0% | deficit |
| r2s-under_siege-metropolis-2 | metropolis | 1 | animal | road | none | 0% | importDependent |
| r2s-politically_fractured-town-2 | town | 1 | animal | isolated | none | 16% | secure |
| r2s-indebted-town-3 | town | 1 | animal | isolated | none | 20% | pressured |
| r2s-mass_migration-town-2 | town | 1 | animal | isolated | none | 8% | importDependent |

The foodways line the page prints changed in 12 births (11 lose the line, 1 gains it; by name in STATE):

| added after the old line | births | first |
|---|---|---|
| (rewritten) | 11 | r2r-town-10 |
| Its table lacks variety for a place of its size. | 1 | r2s-under_siege-village-0 |

## THE PROOF BY FIELD

Births compared: 720 old, 720 new, 0 unmatched. TOWNS IN WHICH ANY FIELD MOVED: 235. FIELDS THAT MOVED: 9.

| Field (top two levels) | thorp | hamlet | village | town | city | metropolis | All |
|---|---|---|---|---|---|---|---|
| `economicState` | 1 | 1 | 1 | 80 | 70 | 82 | 235 |
| `economicState.foodSecurity` | 1 | 1 | 1 | 80 | 70 | 82 | 235 |
| `culturalIdentity` | 0 | 0 | 1 | 8 | 2 | 1 | 12 |
| `culturalIdentity.foodways` | 0 | 0 | 1 | 8 | 2 | 1 | 12 |
| `powerStructure` | 0 | 0 | 0 | 2 | 1 | 2 | 5 |
| `simulationTrace` | 0 | 0 | 0 | 2 | 1 | 2 | 5 |
| `powerStructure.economyInputFingerprint` | 0 | 0 | 0 | 2 | 1 | 1 | 4 |
| `powerStructure.publicLegitimacy` | 0 | 0 | 0 | 2 | 1 | 1 | 4 |
| `powerStructure.factions` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
