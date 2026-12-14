# U5, SECOND CUT: THE RICE KEYS' WET GROUND AND THE BLEND'S TWO KEYS: THE PROOF

STAPLE BUILD 5. Old: `2b61153e9f` (a worktree outside the repository). New: the cut. Tools: `tools/u5-staple-births.mjs`
(dump, then `rice`, `blends`, `moved`) over the 720 and the golden corpus (1245 births); `tools/u5-blend-sample.mjs` (the
corpus holds no blend, so 84 blended births of its own); `tools/field-proof-cached.mjs` over the 720.

THE CUT: (1) a rice-leaning key (`east_asian`, `south_asian`) reads its ground wet for the mix on riverside, coastal and
plains terrain, dry on hills, forest, mountain and desert (`stapleOf.js :: RICE_WET_TERRAINS`); every other key keeps the
strict `isWetGround`. (2) A blend's two keys (`culturalIdentity.sourceKeys`) reach the food writer whose record is stored,
each key read on its own ground: the economy step hands them to `generateEconomicState`, which hands them to the stored
call of `generateFoodSecurity`, which hands them to `stapleOfLand`. They travel as an argument: the config is stored, so
no config key is added. No new stored field and no new stored shape.

NOT THREADED, and why: `economy/tradeGoods.js` and `steps/assembleInstitutions.js` read the staple's NEED alone, which no
culture key moves; the roster step takes the keys in the third cut, where it first reads the mix. The economic state's
first food-writer call (read for prosperity and the surplus line, never for the mix) is not handed them: a plant there
redded nothing, so the line was taken back.

## OVER THE 1245: WHAT MOVED

births 1245 (old 1245); moved 70; by field: mix 70, need 0, mills 0, bakers 0, hullers 0, band 0, tier 0, terrain 0, keys 0

No need, mill, Bakers, huller or band moved. No birth lost rice: every birth that read rice before reads it now.

## THE RICE-LEANING BIRTHS, EACH KEY APART, BY TERRAIN AND BY TIER, OLD BESIDE NEW (rice above nothing)

### east_asian: 109 births hold the key (0 of them blends); rice above nothing, old 20, new 49

| terrain | births | rice old | rice new |
|---|---|---|---|
| coastal | 16 | 0 | 16 |
| desert | 9 | 0 | 0 |
| forest | 22 | 0 | 0 |
| hills | 18 | 0 | 0 |
| mountain | 11 | 0 | 0 |
| plains | 13 | 0 | 13 |
| riverside | 20 | 20 | 20 |

| tier | births | rice old | rice new |
|---|---|---|---|
| city | 15 | 4 | 8 |
| hamlet | 14 | 4 | 6 |
| metropolis | 25 | 4 | 11 |
| thorp | 17 | 2 | 6 |
| town | 17 | 2 | 7 |
| village | 21 | 4 | 11 |


### south_asian: 116 births hold the key (0 of them blends); rice above nothing, old 10, new 51

| terrain | births | rice old | rice new |
|---|---|---|---|
| coastal | 18 | 0 | 18 |
| desert | 12 | 0 | 0 |
| forest | 14 | 0 | 0 |
| hills | 22 | 0 | 0 |
| mountain | 17 | 0 | 0 |
| plains | 23 | 0 | 23 |
| riverside | 10 | 10 | 10 |

| tier | births | rice old | rice new |
|---|---|---|---|
| city | 18 | 2 | 9 |
| hamlet | 15 | 1 | 4 |
| metropolis | 19 | 2 | 8 |
| thorp | 21 | 2 | 11 |
| town | 23 | 2 | 13 |
| village | 20 | 1 | 6 |


## THE 70 BIRTHS WHOSE MIX MOVED, BY NAME

| birth | tier | terrain | keys | moved, old -> new |
|---|---|---|---|---|
| r2r-thorp-59 | thorp | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-hamlet-38 | hamlet | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-village-1 | village | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-village-4 | village | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-village-41 | village | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-village-53 | village | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-town-4 | town | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-town-18 | town | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-town-25 | town | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-town-45 | town | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-town-49 | town | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-town-52 | town | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-city-2 | city | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-city-9 | city | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-city-10 | city | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-city-11 | city | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-city-13 | city | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-city-32 | city | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-metropolis-2 | metropolis | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-metropolis-14 | metropolis | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-metropolis-40 | metropolis | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-metropolis-45 | metropolis | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2r-metropolis-57 | metropolis | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-famine-thorp-1 | thorp | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-occupied-thorp-2 | thorp | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-politically_fractured-thorp-3 | thorp | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-politically_fractured-metropolis-2 | metropolis | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-politically_fractured-metropolis-3 | metropolis | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-recently_betrayed-town-2 | town | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-infiltrated-thorp-1 | thorp | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-infiltrated-town-3 | town | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-plague_onset-thorp-1 | thorp | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-plague_onset-thorp-3 | thorp | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-plague_onset-city-2 | city | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-succession_void-town-0 | town | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-monster_pressure-thorp-0 | thorp | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-monster_pressure-village-2 | village | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-insurgency-metropolis-3 | metropolis | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-religious_conversion-village-1 | village | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-religious_conversion-town-0 | town | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-slave_revolt-thorp-2 | thorp | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-slave_revolt-town-3 | town | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-wartime-town-2 | town | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-wartime-metropolis-3 | metropolis | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-mass_migration-village-0 | village | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| r2s-mass_migration-village-1 | village | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:thorp|east_asian|plains|road|civilized|golden-master-v3 | thorp | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:thorp|east_asian|coastal|port|civilized|golden-master-v3 | thorp | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:thorp|south_asian|plains|road|civilized|golden-master-v3 | thorp | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:thorp|south_asian|coastal|port|civilized|golden-master-v3 | thorp | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:hamlet|east_asian|plains|road|civilized|golden-master-v3 | hamlet | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:hamlet|east_asian|coastal|port|civilized|golden-master-v3 | hamlet | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:hamlet|south_asian|plains|road|civilized|golden-master-v3 | hamlet | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:hamlet|south_asian|coastal|port|civilized|golden-master-v3 | hamlet | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:village|east_asian|plains|road|civilized|golden-master-v3 | village | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:village|east_asian|coastal|port|civilized|golden-master-v3 | village | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:village|south_asian|plains|road|civilized|golden-master-v3 | village | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:village|south_asian|coastal|port|civilized|golden-master-v3 | village | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:town|east_asian|plains|road|civilized|golden-master-v3 | town | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:town|east_asian|coastal|port|civilized|golden-master-v3 | town | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:town|south_asian|plains|road|civilized|golden-master-v3 | town | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:town|south_asian|coastal|port|civilized|golden-master-v3 | town | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:city|east_asian|plains|road|civilized|golden-master-v3 | city | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:city|east_asian|coastal|port|civilized|golden-master-v3 | city | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:city|south_asian|plains|road|civilized|golden-master-v3 | city | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:city|south_asian|coastal|port|civilized|golden-master-v3 | city | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:metropolis|east_asian|plains|road|civilized|golden-master-v3 | metropolis | plains | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:metropolis|east_asian|coastal|port|civilized|golden-master-v3 | metropolis | coastal | east_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:metropolis|south_asian|plains|road|civilized|golden-master-v3 | metropolis | plains | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |
| golden:metropolis|south_asian|coastal|port|civilized|golden-master-v3 | metropolis | coastal | south_asian | mix: bread 1, rice 0, maize 0 -> bread 0.2, rice 0.8, maize 0 |

## THE BLENDS

The 720 and the golden corpus hold no blend (`blends`: 0). The sample (`u5-blend-sample.mjs`, six tiers by seven routes by two seeds):

blended births 84; mix moved 25; band moved 0; keys, tier or terrain differ 0

| birth | tier | terrain | keys | mix old | mix new |
|---|---|---|---|---|---|
| u5-blend|thorp|road|0 | thorp | plains | east_asian+south_asian | bread 1, rice 0, maize 0 | bread 0.2, rice 0.8, maize 0 |
| u5-blend|thorp|road|1 | thorp | plains | mesoamerican+celtic | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|thorp|crossroads|1 | thorp | plains | slavic+mesoamerican | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|thorp|river|0 | thorp | riverside | east_asian+germanic | bread 0.8, rice 0.2, maize 0 | bread 0.5, rice 0.5, maize 0 |
| u5-blend|thorp|desert_road|1 | thorp | desert | mesoamerican+steppe | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|hamlet|crossroads|1 | hamlet | plains | east_asian+slavic | bread 1, rice 0, maize 0 | bread 0.6, rice 0.4, maize 0 |
| u5-blend|hamlet|port|0 | hamlet | coastal | east_asian+slavic | bread 1, rice 0, maize 0 | bread 0.6, rice 0.4, maize 0 |
| u5-blend|hamlet|isolated|0 | hamlet | forest | latin+mesoamerican | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|village|road|1 | village | plains | east_asian+norse | bread 1, rice 0, maize 0 | bread 0.6, rice 0.4, maize 0 |
| u5-blend|village|crossroads|0 | village | plains | greek+south_asian | bread 1, rice 0, maize 0 | bread 0.6, rice 0.4, maize 0 |
| u5-blend|village|river|0 | village | riverside | east_asian+slavic | bread 0.8, rice 0.2, maize 0 | bread 0.5, rice 0.5, maize 0 |
| u5-blend|village|mountain_pass|0 | village | mountain | norse+mesoamerican | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|village|desert_road|1 | village | desert | norse+mesoamerican | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|town|crossroads|0 | town | plains | east_asian+mesoamerican | bread 1, rice 0, maize 0 | bread 0.1, rice 0.4, maize 0.5 |
| u5-blend|town|isolated|0 | town | forest | mesoamerican+norse | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|town|isolated|1 | town | forest | norse+mesoamerican | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|city|road|1 | city | plains | greek+mesoamerican | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|city|port|1 | city | coastal | celtic+east_asian | bread 1, rice 0, maize 0 | bread 0.6, rice 0.4, maize 0 |
| u5-blend|city|isolated|0 | city | forest | norse+mesoamerican | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|city|isolated|1 | city | forest | mesoamerican+norse | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|metropolis|road|0 | metropolis | plains | mesoamerican+arabic | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|metropolis|road|1 | metropolis | plains | steppe+south_asian | bread 1, rice 0, maize 0 | bread 0.6, rice 0.4, maize 0 |
| u5-blend|metropolis|crossroads|0 | metropolis | plains | steppe+mesoamerican | bread 1, rice 0, maize 0 | bread 0.5, rice 0, maize 0.5 |
| u5-blend|metropolis|river|0 | metropolis | riverside | norse+mesoamerican | bread 0.8, rice 0.2, maize 0 | bread 0.4, rice 0.1, maize 0.5 |
| u5-blend|metropolis|port|1 | metropolis | coastal | celtic+south_asian | bread 1, rice 0, maize 0 | bread 0.6, rice 0.4, maize 0 |

Every blend in the sample that holds a rice or maize key on ground where that grain grows reads it now; before, every blend read bread grain whole, or rice two parts in ten on wet ground by the strict reading.

## THE PROOF BY FIELD OVER THE 720

Births compared: 720 old, 720 new, 0 unmatched. TOWNS IN WHICH ANY FIELD MOVED: 46. FIELDS THAT MOVED: 2.

| Field (top two levels) | thorp | hamlet | village | town | city | metropolis | All |
|---|---|---|---|---|---|---|---|
| `economicState` | 9 | 1 | 8 | 12 | 7 | 9 | 46 |
| `economicState.foodSecurity` | 9 | 1 | 8 | 12 | 7 | 9 | 46 |

No printed word reads the mix (searched: `src` holds no reader of `staple.mix` outside `stapleOf.js`).
