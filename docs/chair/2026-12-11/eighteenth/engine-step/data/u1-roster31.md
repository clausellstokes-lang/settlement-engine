# UNIT 1 (b): THE STEP THAT PUTS A DEPOSIT HOUSE WITH NO GROUND ON THE ROSTER (125 houses in 110 towns of 720)

Tree: `e862bd542c6606aa24b69130883bffabe6b0bb28`. Tool: `tools/u1-roster31.mjs`. A row's step is the first step after which a row of
that house stood: by its catalogue id where the row carries one, else by its exact name (the adapter resolves it so).

| Step | Row marks (as stored) | House | Tier | Houses |
|---|---|---|---|---|
| assembleInstitutions | catalogId; source generated; isCustom false | mine_open_cast | hamlet | 7 |
| assembleInstitutions | catalogId; source generated; isCustom false | mine | city | 1 |
| assembleInstitutions | catalogId; source generated; isCustom false | mine | metropolis | 5 |
| assembleInstitutions | catalogId; source generated; isCustom false | mine | town | 5 |
| assembleInstitutions | catalogId; source generated; isCustom false | mine | village | 2 |
| assembleInstitutions | catalogId; source generated; isCustom false | salt_works | city | 4 |
| assembleInstitutions | catalogId; source generated; isCustom false | salt_works | hamlet | 8 |
| assembleInstitutions | catalogId; source generated; isCustom false | salt_works | metropolis | 3 |
| assembleInstitutions | catalogId; source generated; isCustom false | salt_works | town | 5 |
| assembleInstitutions | catalogId; source generated; isCustom false | salt_works | village | 11 |
| assembleInstitutions | catalogId; source generated; isCustom false | stone_quarry | city | 9 |
| assembleInstitutions | catalogId; source generated; isCustom false | stone_quarry | hamlet | 5 |
| assembleInstitutions | catalogId; source generated; isCustom false | stone_quarry | metropolis | 20 |
| assembleInstitutions | catalogId; source generated; isCustom false | stone_quarry | town | 4 |
| assembleInstitutions | catalogId; source generated; isCustom false | stone_quarry | village | 5 |
| cascadePass | no catalogId; source cascade; isCustom false | salt_works | city | 5 |
| cascadePass | no catalogId; source cascade; isCustom false | salt_works | metropolis | 7 |
| cascadePass | no catalogId; source cascade; isCustom false | salt_works | town | 5 |
| cascadePass | no catalogId; source cascade; isCustom false | stone_quarry | city | 2 |
| cascadePass | no catalogId; source cascade; isCustom false | stone_quarry | metropolis | 11 |
| cascadePass | no catalogId; source cascade; isCustom false | stone_quarry | town | 1 |

Rows with no catalogue id, first six as stored:

- r2r-town-2 (town): "Salt works" keys baseChance, cascadeAdded, cascadeBoost, category, desc, name, priorityCategory, required, source, tags, terrainAccess, tier, tradeRouteRequired
- r2r-town-33 (town): "Stone quarry" keys baseChance, cascadeAdded, cascadeBoost, category, desc, name, priorityCategory, required, source, tags, tier
- r2r-town-33 (town): "Salt works" keys baseChance, cascadeAdded, cascadeBoost, category, desc, name, priorityCategory, required, source, tags, terrainAccess, tier, tradeRouteRequired
- r2r-city-21 (city): "Stone quarry" keys baseChance, cascadeAdded, cascadeBoost, category, desc, name, priorityCategory, required, source, tags, tier
- r2r-city-28 (city): "Stone quarry" keys baseChance, cascadeAdded, cascadeBoost, category, desc, name, priorityCategory, required, source, tags, tier
- r2r-metropolis-6 (metropolis): "Salt works" keys baseChance, cascadeAdded, cascadeBoost, category, desc, name, priorityCategory, required, source, tags, terrainAccess, tier, tradeRouteRequired
