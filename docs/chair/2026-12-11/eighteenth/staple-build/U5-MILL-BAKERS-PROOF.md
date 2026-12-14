# U5, THIRD CUT: THE MILL ROW AND THE BAKERS' CHANCE BY THE BREAD SHARE: BUILT, NOT PUSHED TO THE PRODUCT; A STOP

STAPLE BUILD 5. Old: `1758198fd` (the second cut and its amendment). New: the cut, held as
`U5-CUT3-MILL-BAKERS.patch` beside this file (it applies clean on `1758198fd`; sha256
`0a2e8fe649fe33d5e8e591e5b86bac71fda130356c626b2bd0f29651ec94ec18`). Tools: `tools/u5-staple-births.mjs` (the 1245);
`tools/field-proof-cached.mjs` over the 720 against the second cut's births.

THE CUT: (1) a place whose staple holds no bread grain (maize whole) keeps no required row that works bread grain: the
roster step withdraws it after every draw, as U3 does for a substitute place, and the cascade withholds such a row
after its draw, as the land withholds a house (its place under the cap taken, so no later draw moves); (2) the Bakers'
chance, in the roster step's draw and in the cascade's second chance, is the authored chance times the bread share
(`stapleOf.js :: chanceByBreadShare`), the draw taken as before; (3) N-10 point 7 (a): the line printed where a mill
is withheld says what the place lives on. The roster step and the cascade read the blend's keys.

RED FIRST: `tests/generators/stapleMillBakersByBread.test.js`, red 8 of 9 at `1758198fd`, green 9 of 9 (with
`stapleMillOnNeed` and `dataFlowContract`, 30 of 30). Plants, each red, each file restored with sha256 equal: the Bakers'
chance unscaled (3 red); the roster step's withdrawal on need alone (4); the cascade's withholding without the bread
clause (1); the old trace line (3). The named tests were NOT run on the cut: the stop came first.

## OVER THE 1245, BESIDE `1758198fd`

births 1245 (old 1245); moved 108; by field: mix 0, need 1, mills 75, bakers 71, hullers 0, band 1, tier 0, terrain 0, keys 0

- THE MILL ROWS: lost in 75 births, every one holding the Mesoamerican-inspired key alone (maize whole). Of the 97 such
  births none keeps a mill row now (75 held one).
- THE BAKERS: lost in 71: 38 maize-whole births (every one that held them) and 33 rice births whose bread share is .2.
  Gained in none.
- THE BAND MOVES IN ONE BIRTH, A STOP: `r2s-succession_void-town-1`, a town on a mountain road holding the
  Mesoamerican-inspired key, loses its `Mills (2-5)` and its Bakers; its band Secure to Pressured. Its record, old
  beside new: the gap 2% to 5%, the stores 5.8 to 4.3 months, the grown share 71% both, no food source named both, the
  need `bought` both. The mill carries a stores term in the food writer (`foodGenerator.js`, the storage months times
  1.25 where a mill stands); the seat names that as the cause the figures show and has not traced the gap's 3 points
  further.
- The need's kind moves in one birth (the dump's own count); the mix and the huller in none.

## THE VISIBLE LINE, OLD BESIDE NEW (the owner's to veto)

- Old: "This <tier> feeds itself from what its own land gives." (printed for every substitute place's withheld mill).
- New: "This <tier> lives on the fish of its own waters." / "... lives on its own herds." / "... lives on the game of its
  own land." (by the stored substitute), and for a maize-whole place "This <tier> lives on maize, which it grinds at
  home."

## THE BIRTHS THAT MOVED, BY NAME

| birth | tier | terrain | keys | moved, old -> new |
|---|---|---|---|---|
| r2r-thorp-11 | thorp | plains | mesoamerican | mills: ["Access to external mill"] -> [] |
| r2r-hamlet-2 | hamlet | mountain | mesoamerican | mills: ["Access to external mill"] -> [] |
| r2r-hamlet-14 | hamlet | desert | mesoamerican | mills: ["Access to external mill"] -> [] |
| r2r-hamlet-40 | hamlet | plains | mesoamerican | mills: ["Access to external mill"] -> [] |
| r2r-village-7 | village | plains | mesoamerican | mills: ["Mill"] -> [] |
| r2r-village-43 | village | hills | mesoamerican | mills: ["Mill"] -> [] |
| r2r-village-49 | village | hills | mesoamerican | mills: ["Mill"] -> [] |
| r2r-village-57 | village | mountain | mesoamerican | mills: ["Mill"] -> [] |
| r2r-town-36 | town | plains | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2r-town-41 | town | forest | mesoamerican | mills: ["Mills (2-5)"] -> [] |
| r2r-town-45 | town | plains | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-town-49 | town | plains | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-2 | city | coastal | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-11 | city | plains | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-13 | city | coastal | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-16 | city | coastal | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-20 | city | mountain | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-21 | city | plains | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-32 | city | plains | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-33 | city | hills | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-34 | city | coastal | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-37 | city | coastal | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-38 | city | coastal | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-42 | city | riverside | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-city-58 | city | coastal | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2r-metropolis-2 | metropolis | plains | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-metropolis-6 | metropolis | riverside | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2r-metropolis-14 | metropolis | plains | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-metropolis-15 | metropolis | riverside | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-metropolis-35 | metropolis | riverside | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-metropolis-40 | metropolis | plains | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-metropolis-45 | metropolis | coastal | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2r-metropolis-54 | metropolis | forest | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2r-metropolis-57 | metropolis | plains | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2s-under_siege-village-0 | village | hills | mesoamerican | mills: ["Mill"] -> [] |
| r2s-under_siege-village-3 | village | plains | mesoamerican | mills: ["Mill"] -> [] |
| r2s-occupied-city-2 | city | riverside | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2s-occupied-city-3 | city | mountain | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2s-politically_fractured-thorp-1 | thorp | hills | mesoamerican | mills: ["Access to external mill"] -> [] |
| r2s-politically_fractured-city-3 | city | riverside | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2s-politically_fractured-metropolis-0 | metropolis | plains | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2s-indebted-village-0 | village | plains | mesoamerican | mills: ["Mill"] -> [] |
| r2s-indebted-city-0 | city | forest | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2s-recently_betrayed-town-1 | town | riverside | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2s-infiltrated-village-3 | village | plains | mesoamerican | mills: ["Mill"] -> [] |
| r2s-infiltrated-metropolis-1 | metropolis | hills | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2s-infiltrated-metropolis-2 | metropolis | plains | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2s-plague_onset-city-0 | city | riverside | slavic | bakers: ["Bakers (5-15)"] -> [] |
| r2s-plague_onset-city-3 | city | mountain | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2s-succession_void-thorp-2 | thorp | mountain | mesoamerican | mills: ["Access to external mill"] -> [] |
| r2s-succession_void-town-1 | town | mountain | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> []; band: "secure" -> "pressured" |
| r2s-succession_void-town-2 | town | desert | mesoamerican | mills: ["Mills (2-5)"] -> [] |
| r2s-succession_void-metropolis-0 | metropolis | coastal | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2s-insurgency-thorp-2 | thorp | forest | mesoamerican | mills: ["Access to external mill"] -> [] |
| r2s-insurgency-town-1 | town | hills | mesoamerican | mills: ["Mills (2-5)"] -> [] |
| r2s-insurgency-metropolis-1 | metropolis | mountain | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2s-insurgency-metropolis-3 | metropolis | plains | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2s-slave_revolt-metropolis-1 | metropolis | hills | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2s-wartime-town-2 | town | plains | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| r2s-wartime-city-3 | city | riverside | mesoamerican | need: "farmed" -> "bought"; mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| r2s-mass_migration-hamlet-3 | hamlet | hills | mesoamerican | mills: ["Access to external mill"] -> [] |
| r2s-mass_migration-town-1 | town | riverside | greek | bakers: ["Bakers (5-15)"] -> [] |
| r2s-mass_migration-metropolis-0 | metropolis | riverside | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:thorp|mesoamerican|forest|isolated|civilized|golden-master-v3 | thorp | forest | mesoamerican | mills: ["Access to external mill"] -> [] |
| golden:thorp|mesoamerican|mountain|road|civilized|golden-master-v3 | thorp | mountain | mesoamerican | mills: ["Access to external mill"] -> [] |
| golden:thorp|mesoamerican|desert|road|civilized|golden-master-v3 | thorp | desert | mesoamerican | mills: ["Access to external mill"] -> [] |
| golden:hamlet|mesoamerican|forest|isolated|civilized|golden-master-v3 | hamlet | forest | mesoamerican | mills: ["Access to external mill"] -> [] |
| golden:hamlet|mesoamerican|mountain|road|civilized|golden-master-v3 | hamlet | mountain | mesoamerican | mills: ["Access to external mill"] -> [] |
| golden:hamlet|mesoamerican|desert|road|civilized|golden-master-v3 | hamlet | desert | mesoamerican | mills: ["Access to external mill"] -> [] |
| golden:village|mesoamerican|plains|road|civilized|golden-master-v3 | village | plains | mesoamerican | mills: ["Mill"] -> [] |
| golden:village|mesoamerican|hills|road|civilized|golden-master-v3 | village | hills | mesoamerican | mills: ["Mill"] -> [] |
| golden:village|mesoamerican|forest|isolated|civilized|golden-master-v3 | village | forest | mesoamerican | mills: ["Mill"] -> [] |
| golden:village|mesoamerican|riverside|river|civilized|golden-master-v3 | village | riverside | mesoamerican | mills: ["Mill"] -> [] |
| golden:village|mesoamerican|mountain|road|civilized|golden-master-v3 | village | mountain | mesoamerican | mills: ["Mill"] -> [] |
| golden:village|mesoamerican|desert|road|civilized|golden-master-v3 | village | desert | mesoamerican | mills: ["Mill"] -> [] |
| golden:town|east_asian|plains|road|civilized|golden-master-v3 | town | plains | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:town|east_asian|riverside|river|civilized|golden-master-v3 | town | riverside | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:town|mesoamerican|plains|road|civilized|golden-master-v3 | town | plains | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:town|mesoamerican|hills|road|civilized|golden-master-v3 | town | hills | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:town|mesoamerican|forest|isolated|civilized|golden-master-v3 | town | forest | mesoamerican | mills: ["Mills (2-5)"] -> [] |
| golden:town|mesoamerican|riverside|river|civilized|golden-master-v3 | town | riverside | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:town|mesoamerican|coastal|port|civilized|golden-master-v3 | town | coastal | mesoamerican | mills: ["Mills (2-5)"] -> [] |
| golden:town|mesoamerican|mountain|road|civilized|golden-master-v3 | town | mountain | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:town|mesoamerican|desert|road|civilized|golden-master-v3 | town | desert | mesoamerican | mills: ["Mills (2-5)"] -> [] |
| golden:town|south_asian|plains|road|civilized|golden-master-v3 | town | plains | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:town|south_asian|riverside|river|civilized|golden-master-v3 | town | riverside | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:city|east_asian|plains|road|civilized|golden-master-v3 | city | plains | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:city|east_asian|riverside|river|civilized|golden-master-v3 | city | riverside | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:city|east_asian|coastal|port|civilized|golden-master-v3 | city | coastal | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:city|mesoamerican|plains|road|civilized|golden-master-v3 | city | plains | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:city|mesoamerican|hills|road|civilized|golden-master-v3 | city | hills | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:city|mesoamerican|forest|isolated|civilized|golden-master-v3 | city | forest | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:city|mesoamerican|riverside|river|civilized|golden-master-v3 | city | riverside | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:city|mesoamerican|coastal|port|civilized|golden-master-v3 | city | coastal | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:city|mesoamerican|mountain|road|civilized|golden-master-v3 | city | mountain | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:city|mesoamerican|desert|road|civilized|golden-master-v3 | city | desert | mesoamerican | mills: ["Mills (2-5)"] -> [] |
| golden:city|south_asian|plains|road|civilized|golden-master-v3 | city | plains | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:city|south_asian|riverside|river|civilized|golden-master-v3 | city | riverside | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:city|south_asian|coastal|port|civilized|golden-master-v3 | city | coastal | south_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:metropolis|east_asian|riverside|river|civilized|golden-master-v3 | metropolis | riverside | east_asian | bakers: ["Bakers (5-15)"] -> [] |
| golden:metropolis|mesoamerican|plains|road|civilized|golden-master-v3 | metropolis | plains | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:metropolis|mesoamerican|hills|road|civilized|golden-master-v3 | metropolis | hills | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:metropolis|mesoamerican|forest|isolated|civilized|golden-master-v3 | metropolis | forest | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:metropolis|mesoamerican|riverside|river|civilized|golden-master-v3 | metropolis | riverside | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:metropolis|mesoamerican|coastal|port|civilized|golden-master-v3 | metropolis | coastal | mesoamerican | mills: ["Mills (2-5)"] -> []; bakers: ["Bakers (5-15)"] -> [] |
| golden:metropolis|mesoamerican|mountain|road|civilized|golden-master-v3 | metropolis | mountain | mesoamerican | mills: ["Mills (2-5)"] -> [] |
| golden:metropolis|mesoamerican|desert|road|civilized|golden-master-v3 | metropolis | desert | mesoamerican | mills: ["Mills (2-5)"] -> [] |
| golden:metropolis|south_asian|riverside|river|civilized|golden-master-v3 | metropolis | riverside | south_asian | bakers: ["Bakers (5-15)"] -> [] |

## THE PROOF BY FIELD OVER THE 720 (beside the second cut's births)

Births compared: 720 old, 720 new, 0 unmatched. TOWNS IN WHICH ANY FIELD MOVED: 170. FIELDS THAT MOVED: 88.

| Field (top two levels) | thorp | hamlet | village | town | city | metropolis | All |
|---|---|---|---|---|---|---|---|
| `simulationTrace` | 46 | 48 | 28 | 10 | 20 | 18 | 170 |
| `availableServices` | 4 | 4 | 8 | 10 | 20 | 18 | 64 |
| `economicState` | 4 | 4 | 8 | 10 | 20 | 18 | 64 |
| `economicState.compound` | 4 | 4 | 8 | 10 | 20 | 18 | 64 |
| `economicState.safetyProfile` | 4 | 4 | 8 | 10 | 20 | 18 | 64 |
| `institutions` | 4 | 4 | 8 | 10 | 20 | 18 | 64 |
| `availableServices.food` | 4 | 4 | 8 | 10 | 20 | 17 | 63 |
| `generationCoherenceReceipt` | 4 | 2 | 8 | 9 | 20 | 18 | 61 |
| `generationCoherenceReceipt.judgments` | 4 | 2 | 8 | 9 | 20 | 18 | 61 |
| `npcs` | 2 | 1 | 8 | 10 | 20 | 18 | 59 |
| `relationships` | 0 | 0 | 8 | 10 | 20 | 18 | 56 |
| `defenseProfile` | 1 | 1 | 8 | 8 | 18 | 14 | 50 |
| `defenseProfile.scores` | 1 | 1 | 8 | 8 | 16 | 12 | 46 |
| `economicViability` | 0 | 0 | 2 | 9 | 18 | 17 | 46 |
| `availableServices.equipment` | 0 | 0 | 2 | 7 | 17 | 18 | 44 |
| `economicState.tradeDependencies` | 0 | 0 | 0 | 9 | 17 | 17 | 43 |
| `economicState.foodSecurity` | 1 | 1 | 8 | 7 | 15 | 10 | 42 |
| `powerStructure` | 2 | 1 | 2 | 8 | 15 | 14 | 42 |
| `resourceAnalysis` | 0 | 0 | 0 | 6 | 18 | 17 | 41 |
| `economicState.activeChains` | 0 | 2 | 1 | 7 | 15 | 14 | 39 |
| `economicViability.warnings` | 0 | 0 | 0 | 9 | 16 | 13 | 38 |
| `resourceAnalysis.gaps` | 0 | 0 | 0 | 6 | 15 | 16 | 37 |
| `availableServices.legal` | 0 | 0 | 0 | 6 | 16 | 14 | 36 |
| `conflicts` | 0 | 0 | 1 | 7 | 14 | 14 | 36 |
| `powerStructure.conflicts` | 0 | 0 | 1 | 7 | 14 | 14 | 36 |
| `availableServices.employment` | 0 | 0 | 0 | 5 | 18 | 10 | 33 |
| `availableServices.information` | 0 | 0 | 0 | 5 | 15 | 11 | 31 |
| `defenseProfile.readiness` | 1 | 1 | 3 | 6 | 13 | 2 | 26 |
| `availableServices.healing` | 0 | 0 | 0 | 2 | 14 | 8 | 24 |
| `economicViability.plotHooks` | 0 | 0 | 1 | 3 | 8 | 11 | 23 |
| `prominentRelationship` | 0 | 0 | 4 | 4 | 7 | 8 | 23 |
| `prominentRelationship.full` | 0 | 0 | 4 | 4 | 7 | 8 | 23 |
| `prominentRelationship.phrasing` | 0 | 0 | 4 | 4 | 7 | 8 | 23 |
| `prominentRelationship.tension` | 0 | 0 | 4 | 4 | 7 | 8 | 23 |
| `economicState.primaryExports` | 0 | 0 | 0 | 4 | 11 | 7 | 22 |
| `availableServices.magic` | 0 | 0 | 0 | 2 | 10 | 9 | 21 |
| `powerStructure.factionRelationships` | 0 | 0 | 2 | 5 | 6 | 8 | 21 |
| `defenseProfile.institutions` | 0 | 0 | 0 | 3 | 11 | 6 | 20 |
| `prominentRelationship.npc2` | 0 | 0 | 2 | 4 | 7 | 7 | 20 |
| `availableServices.entertainment` | 0 | 0 | 0 | 1 | 10 | 8 | 19 |
| `economicState.primaryImports` | 0 | 0 | 1 | 3 | 9 | 6 | 19 |
| `prominentRelationship.npc1` | 0 | 0 | 3 | 4 | 5 | 6 | 18 |
| `economicViability.summary` | 0 | 0 | 2 | 4 | 5 | 5 | 16 |
| `economicState.localProduction` | 0 | 0 | 0 | 4 | 8 | 2 | 14 |
| `resourceAnalysis.imports` | 0 | 0 | 0 | 1 | 9 | 4 | 14 |
| `availableServices.criminal` | 0 | 0 | 0 | 1 | 4 | 8 | 13 |
| `economicState.institutionalServices` | 0 | 0 | 0 | 2 | 6 | 5 | 13 |
| `economicViability.metrics` | 0 | 0 | 1 | 5 | 5 | 2 | 13 |
| `prominentRelationship.type` | 0 | 0 | 2 | 3 | 5 | 3 | 13 |
| `spatialLayout` | 0 | 0 | 0 | 3 | 6 | 4 | 13 |
| `spatialLayout.quarters` | 0 | 0 | 0 | 3 | 6 | 4 | 13 |
| `arrivalScene` | 0 | 0 | 2 | 4 | 4 | 2 | 12 |
| `powerStructure.factions` | 2 | 0 | 1 | 3 | 5 | 1 | 12 |
| `pressureSentence` | 0 | 0 | 0 | 1 | 5 | 6 | 12 |
| `economicState.incomeSources` | 0 | 0 | 0 | 2 | 5 | 4 | 11 |
| `history` | 1 | 0 | 0 | 3 | 3 | 1 | 8 |
| `powerStructure.publicLegitimacy` | 2 | 1 | 1 | 4 | 0 | 0 | 8 |
| `stress` | 1 | 0 | 2 | 1 | 2 | 2 | 8 |
| `stress.cast` | 1 | 0 | 2 | 1 | 2 | 2 | 8 |
| `stressors` | 1 | 0 | 2 | 1 | 2 | 2 | 8 |
| `stressors.cast` | 1 | 0 | 2 | 1 | 2 | 2 | 8 |
| `economicState.prosperity` | 2 | 1 | 1 | 3 | 0 | 0 | 7 |
| `economicState.prosperityStanding` | 2 | 1 | 1 | 3 | 0 | 0 | 7 |
| `powerStructure.economyInputFingerprint` | 2 | 1 | 1 | 3 | 0 | 0 | 7 |
| `defenseProfile.traditions` | 0 | 0 | 0 | 1 | 3 | 2 | 6 |
| `availableServices.transport` | 0 | 0 | 0 | 1 | 3 | 1 | 5 |
| `history.founding` | 1 | 0 | 0 | 2 | 1 | 1 | 5 |
| `history.legacyAnnotations` | 1 | 0 | 0 | 3 | 1 | 0 | 5 |
| `defenseProfile.economicGates` | 1 | 1 | 0 | 2 | 0 | 0 | 4 |
| `economicViability.dependencies` | 0 | 0 | 1 | 3 | 0 | 0 | 4 |
| `generationCoherenceReceipt.repairs` | 0 | 0 | 0 | 0 | 3 | 1 | 4 |
| `history.currentTensions` | 0 | 0 | 0 | 2 | 2 | 0 | 4 |
| `history.historicalEvents` | 0 | 0 | 0 | 2 | 1 | 1 | 4 |
| `activeConditions` | 1 | 0 | 0 | 2 | 0 | 0 | 3 |
| `defenseProfile.magicDependency` | 0 | 0 | 0 | 1 | 1 | 1 | 3 |
| `economicViability.issues` | 0 | 0 | 0 | 0 | 2 | 1 | 3 |
| `economicViability.suggestions` | 0 | 0 | 0 | 0 | 2 | 1 | 3 |
| `history.eventsTimeline` | 0 | 0 | 0 | 2 | 1 | 0 | 3 |
| `history.historicalCharacter` | 0 | 0 | 0 | 2 | 1 | 0 | 3 |
| `resourceAnalysis.exports` | 0 | 0 | 0 | 0 | 2 | 1 | 3 |
| `structuralSuggestions` | 1 | 0 | 1 | 0 | 0 | 0 | 2 |
| `culturalIdentity` | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| `culturalIdentity.foodways` | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| `economicState.factionWants` | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| `economicState.situationDesc` | 0 | 1 | 0 | 0 | 0 | 0 | 1 |
| `powerStructure.stability` | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| `resourceAnalysis.economicStrengths` | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| `spatialLayout.layout` | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
