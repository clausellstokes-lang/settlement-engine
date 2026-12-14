# U4, THE KINDS TERM: THE PROOF

STAPLE BUILD 2. The base: `d59d468d6a` (STAPLE BUILD 1's close; step 1 moved a test only). The unit's tree: the base with U4's changes.

## THE KINDS AND THE BANDS OVER THE 720 (`tools/u4-kinds-720.mjs`, dump at the base and at the unit, then compare)

| tier | births | short 0 / 1 / 2 / 3, old | short 0 / 1 / 2 / 3, new | lean, old | lean, new |
|---|---|---|---|---|---|
| thorp | 120 | 114 / 6 / 0 / 0 | 117 / 3 / 0 / 0 | 8 | 2 |
| hamlet | 120 | 111 / 0 / 9 / 0 | 114 / 0 / 6 / 0 | 0 | 0 |
| village | 120 | 58 / 48 / 10 / 4 | 96 / 19 / 5 / 0 | 0 | 0 |
| town | 120 | 50 / 51 / 16 / 3 | 103 / 10 / 5 / 2 | 0 | 0 |
| city | 120 | 62 / 47 / 10 / 1 | 113 / 3 / 3 / 1 | 0 | 0 |
| metropolis | 120 | 53 / 48 / 17 / 2 | 112 / 4 / 3 / 1 | 0 | 0 |

| tier | band moved | old band -> new band (count) |
|---|---|---|
| thorp | 1 | secure -> pressured (1) |
| hamlet | 2 | pressured -> importDependent (1); secure -> pressured (1) |
| village | 12 | secure -> pressured (10); pressured -> importDependent (2) |
| town | 5 | secure -> pressured (3); pressured -> importDependent (2) |
| city | 4 | secure -> pressured (3); secure -> importDependent (1) |
| metropolis | 4 | secure -> pressured (3); secure -> importDependent (1) |

The gap's share of the pounds (gapPct) moved in 0 births.

| town and above, still short | tier | short | lacks | route | sources | hinterland share | band |
|---|---|---|---|---|---|---|---|
| r2r-town-9 | town | 2 | starch, animal | isolated | none | 20% | importDependent |
| r2r-town-10 | town | 1 | starch | road | none | 0% | secure |
| r2r-town-12 | town | 3 | starch, animal, plants | isolated | none | 22% | importDependent |
| r2r-town-21 | town | 1 | starch | river | none | 0% | secure |
| r2r-town-34 | town | 1 | starch | crossroads | none | 0% | secure |
| r2r-town-35 | town | 1 | starch | river | fish | 0% | secure |
| r2r-town-54 | town | 2 | starch, animal | isolated | none | 21% | pressured |
| r2r-city-20 | city | 3 | starch, animal, plants | isolated | none | 39% | importDependent |
| r2r-city-48 | city | 2 | starch, animal | isolated | none | 36% | pressured |
| r2r-city-49 | city | 2 | starch, animal | isolated | none | 35% | pressured |
| r2r-city-51 | city | 2 | starch, animal | isolated | none | 36% | pressured |
| r2r-metropolis-9 | metropolis | 2 | starch, animal | isolated | none | 45% | pressured |
| r2r-metropolis-14 | metropolis | 1 | starch | crossroads | none | 0% | deficit |
| r2r-metropolis-44 | metropolis | 2 | starch, animal | isolated | none | 52% | pressured |
| r2r-metropolis-54 | metropolis | 2 | starch, animal | isolated | none | 52% | pressured |
| r2r-metropolis-56 | metropolis | 3 | starch, animal, plants | isolated | none | 53% | importDependent |
| r2s-under_siege-town-0 | town | 1 | starch | crossroads | fish | 0% | deficit |
| r2s-under_siege-town-1 | town | 1 | starch | road | none | 0% | deficit |
| r2s-under_siege-town-2 | town | 3 | starch, animal, plants | isolated | none | 12% | deficit |
| r2s-under_siege-town-3 | town | 1 | starch | road | none | 0% | deficit |
| r2s-under_siege-city-1 | city | 1 | starch | road | livestock | 0% | deficit |
| r2s-under_siege-city-2 | city | 1 | starch | road | none | 0% | deficit |
| r2s-under_siege-city-3 | city | 1 | starch | road | livestock | 0% | deficit |
| r2s-under_siege-metropolis-0 | metropolis | 1 | starch | road | none | 0% | deficit |
| r2s-under_siege-metropolis-1 | metropolis | 1 | starch | port | fish | 0% | importDependent |
| r2s-under_siege-metropolis-2 | metropolis | 1 | starch | road | none | 0% | importDependent |
| r2s-politically_fractured-town-2 | town | 2 | starch, animal | isolated | none | 16% | pressured |
| r2s-indebted-town-3 | town | 2 | starch, animal | isolated | none | 20% | pressured |
| r2s-recently_betrayed-town-3 | town | 1 | starch | road | livestock | 0% | secure |
| r2s-infiltrated-town-3 | town | 1 | starch | crossroads | none | 0% | secure |
| r2s-religious_conversion-town-1 | town | 1 | starch | river | none | 0% | secure |
| r2s-mass_migration-town-2 | town | 2 | starch, animal | isolated | none | 8% | importDependent |

The foodways line the page prints changed in 67 births:

| added after the old line | births | first |
|---|---|---|
| Its table is lean. | 2 | r2r-thorp-38 |
| Its table lacks variety for a place of its size. | 65 | r2r-hamlet-24 |

## THE PROOF BY FIELD (`tools/field-proof-cached.mjs` over `base.jsonl`, the base birthed once)

Births compared: 720 old, 720 new, 0 unmatched. TOWNS IN WHICH ANY FIELD MOVED: 360. FIELDS THAT MOVED: 30.

| Field (top two levels) | thorp | hamlet | village | town | city | metropolis | All |
|---|---|---|---|---|---|---|---|
| `economicState` | 50 | 45 | 53 | 65 | 56 | 66 | 335 |
| `economicState.foodSecurity` | 50 | 45 | 53 | 65 | 56 | 66 | 335 |
| `culturalIdentity` | 5 | 6 | 24 | 17 | 7 | 8 | 67 |
| `culturalIdentity.foodways` | 5 | 6 | 24 | 17 | 7 | 8 | 67 |
| `powerStructure` | 1 | 2 | 12 | 5 | 4 | 4 | 28 |
| `powerStructure.economyInputFingerprint` | 1 | 2 | 12 | 5 | 4 | 4 | 28 |
| `powerStructure.publicLegitimacy` | 1 | 2 | 12 | 5 | 4 | 4 | 28 |
| `simulationTrace` | 1 | 2 | 12 | 5 | 4 | 4 | 28 |
| `economicViability` | 0 | 0 | 6 | 0 | 0 | 0 | 6 |
| `economicViability.plotHooks` | 0 | 0 | 6 | 0 | 0 | 0 | 6 |
| `economicViability.summary` | 0 | 0 | 2 | 0 | 0 | 0 | 2 |
| `history` | 0 | 0 | 1 | 0 | 0 | 1 | 2 |
| `history.legacyAnnotations` | 0 | 0 | 1 | 0 | 0 | 1 | 2 |
| `powerStructure.factions` | 0 | 0 | 0 | 1 | 0 | 1 | 2 |
| `conflicts` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `npcs` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `powerStructure.conflicts` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `powerStructure.factionRelationships` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `prominentRelationship` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `prominentRelationship.full` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `prominentRelationship.npc1` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `prominentRelationship.npc2` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `prominentRelationship.phrasing` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `prominentRelationship.tension` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `prominentRelationship.type` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `relationships` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `stress` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `stress.cast` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `stressors` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| `stressors.cast` | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
