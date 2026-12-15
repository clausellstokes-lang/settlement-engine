# ENGINE STEP 10, (a3) the fingerprint: the trade lists read through the door, a measure (nothing committed)

The old tree `.` beside the new (the draft); the corpus `r2`, 720 births, each town's research fingerprint by each tree.

| Item | Read |
|---|---|
| Towns whose export ids move | 640 |
| Towns whose import ids move | 586 |
| Towns whose custom counts move | 634 (exports counted 1933 to 18; imports 1434 to 571) |
| Towns whose economy block moves at all | 678 |
| Towns with any field outside `economy` moved | 0 |
| Towns whose content hash moves | 678 |
| Ids leaving (distinct; occurrences) | 15; 1146 |
| Ids joining (distinct; occurrences) | 69; 5490 |
| Ids joining that are not of the goods' table or the catalogue (`supply.` from a key of the table, else a catalogue id) | 0 |

## Ids leaving, by occurrences (town-lists)

`medical_services` 305; `fuel` 175; `arcane_reagents` 127; `iron` 78; `salt` 76; `livestock` 74; `stone` 74; `fish` 46; `financial_services` 42; `arms` 41; `religious_services` 40; `timber` 25; `flour` 16; `textiles` 14; `transport_services` 13

## Ids joining, by occurrences

`supply.incense` 410; `supply.candles` 336; `supply.sacred_wood` 334; `supply.herbs` 322; `raw_materials` 254; `supply.commerce` 188; `supply.raw_hides` 187; `supply.rare_texts` 186; `supply.honey` 172; `supply.entertainment` 171; `arms` 165; `supply.paper_materials` 160; `supply.precious_metals` 142; `textiles` 138; `supply.paper` 126; `supply.reeds` 114; `education_services` 107; `supply.game_meat` 103; `supply.information` 103; `supply.books` 91; `supply.tools` 90; `supply.maps` 89; `supply.rope` 85; `supply.healing_waters` 84; `supply.hospitality` 82; `supply.tolls` 80; `luxury_goods` 80; `supply.waterfowl` 75; `supply.beeswax` 71; `supply.fish_oil` 63; `supply.recovered_artefacts` 53; `supply.foraged_goods` 51; `transport_services` 50; `supply.hunting_trophies` 48; `supply.trained_horses` 46; `supply.sea_access` 43; `arcane_reagents` 40; `supply.draft_horses` 38; `supply.manufactured_goods` 37; `supply.glassware` 37; `supply.river_craft` 30; `supply.mineral_salts` 29; `supply.alum` 29; `supply.sulfur` 29; `supply.herbal_remedies` 29; `fuel` 29; `supply.barrels` 25; `supply.planar_access` 24; `supply.dates` 22; `supply.glass_sand` 21; `timber` 18; `supply.building` 17; `supply.fresh_water` 15; `supply.extraplanar_goods` 14; `supply.arcane_energy` 13; `supply.trade_goods` 13; `supply.ale` 12; `supply.beer` 12; `grain` 12; `supply.contraband` 11; `supply.palm_sugar` 11; `supply.camels` 7; `supply.fruit` 5; `financial_services` 4; `supply.ships` 2; `supply.sand` 2; `supply.glass` 2; `arcane_services` 1; `supply.pack_animals` 1

## The entries whose reading moves (side | entry | old ids | new ids), by occurrences, the first 120

| Side | Entry | Old | New | Occurrences |
|---|---|---|---|---|
| import | "Clay and raw materials" | clay | clay + raw_materials | 281 |
| export | "Sacred wood" | fuel | supply.sacred_wood | 279 |
| import | "Incense and votive candles" | (counted) | supply.incense + supply.candles | 265 |
| export | "Scholarly services (research access, rare texts)" | financial_services | education_services + supply.rare_texts | 186 |
| export | "Cultural tourism revenue" | (counted) | supply.entertainment | 171 |
| export | "Wild honey" | (counted) | supply.honey | 168 |
| import | "Luxury textiles and exotic goods" | luxury_goods | textiles + luxury_goods | 161 |
| import | "Paper materials" | stone | supply.paper_materials | 160 |
| import | "Raw hides and animal products" | livestock | supply.raw_hides + livestock | 132 |
| export | "Magical identification" | arcane_reagents | arcane_services | 130 |
| import | "Medicinal herbs" | medical_services | supply.herbs | 125 |
| export | "Alchemical trade (potions, reagents)" | alchemical_goods | alchemical_goods + arcane_reagents | 123 |
| export | "Medicinal herbs" | medical_services | supply.herbs | 107 |
| export | "Transit trade" | (counted) | supply.commerce | 104 |
| import | "Incense, ritual oil, and vestment materials" | (counted) | supply.incense + textiles | 103 |
| import | "Replacement arms and basic equipment" | (counted) | arms | 101 |
| import | "Precious metals" | iron | supply.precious_metals | 95 |
| import | "Paper" | (counted) | supply.paper | 93 |
| export | "Smoked seafood" | salt | fish | 90 |
| export | "Quality tools and weapons" | (counted) | supply.tools + arms | 90 |
| import | "Luxury materials" | stone | luxury_goods | 83 |
| export | "Healing waters (bottled)" | medical_services | supply.healing_waters | 79 |
| export | "News and information" | (counted) | supply.information | 77 |
| export | "Reeds and thatch" | (counted) | supply.reeds | 71 |
| export | "Waterfowl" | (counted) | supply.waterfowl | 71 |
| export | "Toll revenue" | (counted) | supply.tolls | 71 |
| export | "Candles and wax" | (counted) | supply.candles + supply.beeswax | 71 |
| export | "Rare spices and exotic dyes" | (counted) | luxury_goods | 71 |
| export | "Maps and charts" | (counted) | supply.maps | 63 |
| export | "Fish oil" | fish | supply.fish_oil | 61 |
| export | "Waterborne freight services (cargo, pilotage)" | (counted) | transport_services | 59 |
| export | "Pilgrim hospitality" | religious_services | supply.hospitality | 56 |
| export | "Magical item market" | (counted) | supply.commerce | 55 |
| import | "Game and hides (local hunting grounds exhausted)" | livestock | supply.game_meat + supply.raw_hides | 55 |
| export | "Fine metalwork and jewelry" | (counted) | luxury_goods | 54 |
| import | "Herbs and forage (local gathering areas exhausted)" | arcane_reagents | supply.herbs + supply.foraged_goods | 51 |
| export | "Weapon enchantment" | arms | arcane_services | 49 |
| export | "Books and manuscripts" | (counted) | supply.books | 49 |
| export | "Game meat" | livestock | supply.game_meat | 48 |
| export | "Hunting trophies" | (counted) | supply.hunting_trophies | 48 |
| import | "Ritual wood and herbs (ancient grove damaged)" | (counted) | supply.sacred_wood + supply.herbs | 48 |
| export | "Cavalry mounts" | (counted) | supply.trained_horses | 46 |
| export | "Freshwater catch" | (counted) | fish | 42 |
| import | "Incense, ritual oil, sacred texts, and vestment cloth (bulk)" | (counted) | supply.incense + supply.books + textiles | 42 |
| export | "Ship passage" | timber | transport_services | 42 |
| export | "Maritime trade access" | transport_services | supply.sea_access | 42 |
| import | "Cordage, canvas, and vessel-maintenance supplies" | (counted) | supply.rope + textiles | 39 |
| import | "Reeds, peat, and marsh herbs (local wetlands exhausted)" | (counted) | supply.reeds + fuel + supply.herbs | 39 |
| export | "Draft horses" | (counted) | supply.draft_horses | 38 |
| export | "Guild-manufactured goods" | (counted) | supply.manufactured_goods | 37 |
| export | "Glassware" | (counted) | supply.glassware | 37 |
| export | "Recovered artefacts" | (counted) | supply.recovered_artefacts | 35 |
| import | "Cordage, tar, timber fittings, and bulk vessel supplies" | (counted) | supply.rope + timber | 33 |
| import | "Alchemical reagents and scribal supplies" | arcane_reagents | arcane_reagents + supply.paper | 33 |
| export | "Precious metals" | iron | supply.precious_metals | 30 |
| export | "Mineral salts" | fish | supply.mineral_salts | 29 |
| export | "Alum" | (counted) | supply.alum | 29 |
| export | "Sulfur" | (counted) | supply.sulfur | 29 |
| export | "River craft" | fish | supply.river_craft | 28 |
| export | "Cargo barges" | transport_services | supply.river_craft | 28 |
| export | "Herbal remedies" | (counted) | supply.herbal_remedies | 28 |
| import | "Bulk raw materials and agricultural goods" | raw_materials | raw_materials + grain | 28 |
| import | "Route maps and intelligence" | (counted) | supply.maps + supply.information | 26 |
| export | "Barrels and containers" | (counted) | supply.barrels | 25 |
| export | "Pass transit trade" | (counted) | supply.commerce | 24 |
| export | "Maritime trade revenue" | transport_services | supply.commerce | 24 |
| export | "Planar trade access" | arcane_reagents | supply.planar_access | 24 |
| export | "Coin minting" | (counted) | financial_services | 23 |
| export | "Meals and drink" | (counted) | supply.hospitality | 22 |
| export | "Processed textiles" | flour | textiles | 22 |
| import | "Glass sand" | (counted) | supply.glass_sand | 18 |
| export | "Ship construction" | timber | supply.building | 17 |
| export | "Bows and crossbows" | (counted) | arms | 17 |
| import | "Recovered artefacts (local ruins exhausted)" | (counted) | supply.recovered_artefacts | 16 |
| export | "Water rights" | (counted) | supply.fresh_water | 15 |
| export | "Arrows (sheaf)" | (counted) | arms | 15 |
| export | "Date harvest" | (counted) | supply.dates | 14 |
| export | "Pressed dates" | (counted) | supply.dates | 14 |
| export | "Extraplanar goods" | iron | supply.extraplanar_goods | 14 |
| export | "Raw gemstones" | textiles | luxury_goods | 13 |
| import | "Rope, oakum, and rigging supplies" | (counted) | supply.rope | 13 |
| import | "Arcane reagents and energy (local ley node exhausted)" | arcane_reagents | arcane_reagents + supply.arcane_energy | 13 |
| export | "Caravan trade goods" | iron | supply.trade_goods | 13 |
| export | "Ale (barrel)" | (counted) | supply.ale | 12 |
| export | "Beer (barrel)" | (counted) | supply.beer | 12 |
| import | "Precious metals (local gold and silver veins exhausted)" | iron | supply.precious_metals | 12 |
| export | "Rare texts" | arcane_reagents | supply.rare_texts | 12 |
| export | "Date export" | (counted) | supply.dates | 11 |
| export | "Palm sugar" | (counted) | supply.palm_sugar | 11 |
| export | "Contraband goods (transit)" | iron | supply.contraband | 10 |
| import | "Herbs" | arcane_reagents | supply.herbs | 10 |
| export | "Planar travel information" | (counted) | supply.information | 10 |
| export | "Toll income (transit)" | (counted) | supply.tolls | 9 |
| export | "Pine planks" | (counted) | timber | 8 |
| import | "Alchemical reagents, rare minerals, and imported inks" | (counted) | arcane_reagents + luxury_goods | 8 |
| import | "Precious metals and bullion" | (counted) | supply.precious_metals | 8 |
| export | "Sacred wood (taxed by occupation)" | fuel | supply.sacred_wood | 7 |
| export | "Water trade" | (counted) | supply.hospitality | 7 |
| export | "Draft camels" | (counted) | supply.camels | 6 |
| import | "Wool, dairy, and livestock (local alpine pasture depleted)" | livestock | textiles + livestock | 6 |
| export | "Transit trade (taxed by occupation)" | (counted) | supply.commerce | 6 |
| export | "Healing waters (bottled) (taxed by occupation)" | medical_services | supply.healing_waters | 5 |
| export | "Dates and fruit" | (counted) | supply.dates + supply.fruit | 5 |
| export | "Toll revenue (taxed by occupation)" | (counted) | supply.tolls | 5 |
| export | "Medicinal herbs (taxed by occupation)" | medical_services | supply.herbs | 4 |
| export | "Wild honey (taxed by occupation)" | (counted) | supply.honey | 4 |
| import | "Alchemical reagents, rare minerals, inks, and binding materials (bulk)" | (counted) | arcane_reagents + luxury_goods | 4 |
| export | "Freshwater catch (taxed by occupation)" | (counted) | fish | 4 |
| export | "Reeds and thatch (taxed by occupation)" | (counted) | supply.reeds | 4 |
| export | "Waterfowl (taxed by occupation)" | (counted) | supply.waterfowl | 4 |
| import | "Dates and desert produce (local orchards unproductive)" | (counted) | supply.dates + grain | 3 |
| import | "Glass sand (local sand pits exhausted)" | (counted) | supply.glass_sand | 3 |
| export | "Rare spices and exotic dyes (taxed by occupation)" | (counted) | luxury_goods | 3 |
| export | "Recovered artefacts (taxed by occupation)" | (counted) | supply.recovered_artefacts | 2 |
| export | "Baked goods" | iron | provisions | 2 |
| export | "Fine wool cloth" | (counted) | textiles | 2 |
| export | "Ocean-going vessels" | (counted) | supply.ships | 2 |
| export | "River barges" | fish | supply.river_craft | 2 |
| export | "Raw sand" | textiles | supply.sand | 2 |
| export | "Glass blanks" | (counted) | supply.glass | 2 |

Distinct entries whose reading moves: 131.

## Two worked examples (the economy block, old then new)

r2r-thorp-0: OLD `{"prosperity":"Prosperous","food_resilience":61,"primaryExports":["medical_services"],"primaryImports":[],"custom_export_count":0,"custom_import_count":0}`

r2r-thorp-0: NEW `{"prosperity":"Prosperous","food_resilience":61,"primaryExports":["supply.healing_waters"],"primaryImports":[],"custom_export_count":0,"custom_import_count":0}`

r2r-thorp-1: OLD `{"prosperity":"Poor","food_resilience":39,"primaryExports":["medical_services","iron"],"primaryImports":[],"custom_export_count":1,"custom_import_count":0}`

r2r-thorp-1: NEW `{"prosperity":"Poor","food_resilience":39,"primaryExports":["supply.herbs","supply.honey","supply.healing_waters","supply.contraband"],"primaryImports":[],"custom_export_count":0,"custom_import_count":0}`
## THE DRAFT (`u7-a3-draft.patch.txt`, inert; `git apply` it at `78045cdb4`)

`tradeGoodIdList` reads each entry through the door (`catalogueGoodsOfEntry`): every good the entry names, keyed, its id copied once; an entry whose only reading is the catalogue's custom fold is counted, as today. The import of `normalizeGood` gives way to the door's. Its JSDoc (which names `normalizeGood`) is to be reworded in the build.

WHAT IS COPIED STAYS CLOSED VOCABULARY: the door mints `supply.<key>` only for a key of the goods' table (`listEntryGoods.js :: ownGoodOfKey`), so no user-authored text enters the copied ids; the joining ids are all `supply.` ids of the table or catalogue ids (0 `custom.`).

## WHAT READS A FINGERPRINT, AND WHAT A CHANGED ONE DOES THERE (read from the code)

| Reader | Reads the trade lists? | What a changed fingerprint does there |
|---|---|---|
| `lib/researchCapture.js :: captureFingerprint` (called at save moments, PDF exports, the campaign's advance, renames, the canon lifecycle, the AI polish; only with essential consent, the full fingerprint only with research consent) | YES: `extractSettlementFingerprint`'s `economy` | the research snapshot's `structural` payload carries the new ids and counts; its `fingerprintHash` moves, and the research event `SETTLEMENT_FINGERPRINT_CAPTURED` links it to the town's previous hash (`prev_fingerprint_hash`), so a town captured before and after the change shows a new hash with no change of its own. Nothing in the product reads it back |
| `extractReducedFingerprint` (the generate action's `content_hash`, the instant world's `fp`, the hot columns) | NO trade list | nothing moves |
| `regionalFingerprint.js`, `pulseFingerprint.js` | import only `band5`, `severityBand` | nothing moves |
| `settlementId.js`, `settlementFingerprint.js` | their own fingerprints, not this file's | nothing moves |

CORRECTED BY READING: the census of ENGINE STEP 6 (STATE, its unit 2 (a)) said `tradeGoodIdList` feeds the regional, pulse, instant-world and generate-action fingerprints too; it feeds the research fingerprint alone.

NAMED FOR THE CHAIR, NOT BUILT: (1) `FINGERPRINT_SHAPE` (2) is "bumped by the cause that changes the shape"; the keys do not change, the ids' vocabulary does, so research rows before and after cannot be told apart by shape. Whether this is such a cause is the chair's. (2) The payload is "clamped again server-side" by its own comment; no clamp of the trade ids is in this tree by search, so whether the server keeps `supply.` ids is not traced here.

## EVERY PIN OR GOLDEN THAT HOLDS A FINGERPRINT (named; nothing taken again)

| Holder | Holds | The tip | The draft |
|---|---|---|---|
| The 14 test files naming `structuralFingerprint` or `researchCapture` (`tests/lib/{structuralFingerprint,editFingerprint,pulseFingerprint,regionalFingerprint,analyticsQueue}`, `tests/security/ipPrivacy`, `tests/joins/resourceDynamicsLifecycle`, `tests/store/{aiSlice.orchestration,saveMoments}`, the walkers `beastsGradeOneReader`, `goalPrintSites`, `institutionTable`, `negativeAssertionAnchor`, `tradeListWriters`) | `structuralFingerprint.test`: the fixture's ids (`salt`, `grain`) and custom counts (2, 1), the shape 2; the walkers: the file by name | 137 passed, 3 failed (institutionTable 1, negativeAssertionAnchor 2) | the same 3, by title; NO HOLDER MOVES |
| Goldens, snapshots, stored figures | by search, none holds a fingerprint | | |
| `tests/build/*` (chunk and first-paint guards) | read a built bundle; the door joins the fingerprint's lazily loaded graph | NOT RUN (no build made; a size is the owner's) | NOT RUN |
