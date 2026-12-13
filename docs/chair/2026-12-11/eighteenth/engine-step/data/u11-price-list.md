# ENGINE STEP 14, (a4) the printed price list read through the door: every printed row that moves, old beside new

The old tree the lane's tip `18c2557a95c5` beside the new the draft (`data/u11-a4-draft.patch.txt` applied to that tip); the corpus `r2`, 720 births. Each town's printed lists (`tradeListsAsPrinted`) priced by each tree's `deriveMarketPrices` with no world (every band adequate, as at a birth). An entry's rows are `priceListGoods` where the tree has it, else `priceListGood`.

| Item | Read |
|---|---|
| Towns whose price list moves at all | 658 |
| Towns whose highlight moves | 0 |
| Printed rows, old; new (after the page's dedupe by id) | 7911; 9139 |
| Entries read; entries whose rows move | 10092; 4400 |
| Distinct moves (side, entry, old, new) | 105 |
| THE BOUND: rows the new tree prints that name a good the entry does not name (and are not the old row) | 0 |

## EVERY MOVED ROW, OLD BESIDE NEW (for the owner)

| Side | Entry as printed | Old row(s) | New row(s) | Entries | Towns (first two) |
|---|---|---|---|---|---|
| export | "Sacred wood" | Sacred wood `custom.sacred_wood` | Sacred wood `supply.sacred_wood` | 279 | r2r-thorp-4, r2r-thorp-5 |
| import | "Clay and raw materials" | Clay and ceramics `clay` | Clay and ceramics `clay` + Bulk raw materials `raw_materials` | 270 | r2r-village-4, r2r-village-6 |
| import | "Incense and votive candles" | Incense and votive candles `custom.incense_and_votive_candles` | Incense `supply.incense` + Candles `supply.candles` | 251 | r2r-hamlet-1, r2r-hamlet-2 |
| export | "Scholarly services (research access, rare texts)" | (no row) | Rare texts `supply.rare_texts` | 186 | r2r-city-2, r2r-city-3 |
| import | "Luxury textiles and exotic goods" | Luxury goods `luxury_goods` | Textiles `textiles` + Luxury goods `luxury_goods` | 157 | r2r-city-0, r2r-city-1 |
| import | "Paper materials" | Paper materials `custom.paper_materials` | Paper materials `supply.paper_materials` | 155 | r2r-city-2, r2r-city-3 |
| import | "Raw hides and animal products" | Livestock and dairy `livestock` | Raw hides `supply.raw_hides` + Livestock and dairy `livestock` | 124 | r2r-town-0, r2r-town-1 |
| export | "Alchemical trade (potions, reagents)" | Alchemical goods `alchemical_goods` | Alchemical goods `alchemical_goods` + Arcane reagents `arcane_reagents` | 119 | r2r-town-1, r2r-town-10 |
| import | "Medicinal herbs" | (no row) | Herbs `supply.herbs` | 119 | r2r-thorp-41, r2r-village-50 |
| export | "Medicinal herbs" | (no row) | Herbs `supply.herbs` | 107 | r2r-thorp-2, r2r-thorp-5 |
| export | "Wild honey" | Wild honey `custom.wild_honey` | Honey `supply.honey` | 107 | r2r-thorp-2, r2r-thorp-5 |
| import | "Incense, ritual oil, and vestment materials" | Incense, ritual oil, and vestment materials `custom.incense_ritual_oil_and_vestment_materials` | Incense `supply.incense` + Textiles `textiles` | 101 | r2r-town-0, r2r-town-5 |
| import | "Replacement arms and basic equipment" | Replacement arms and basic equipment `custom.replacement_arms_and_basic_equipment` | Weapons and armour `arms` | 99 | r2r-hamlet-4, r2r-hamlet-6 |
| import | "Precious metals" | Precious metals `custom.precious_metals` | Precious metals `supply.precious_metals` | 92 | r2r-town-32, r2r-town-34 |
| import | "Paper" | Paper `custom.paper` | Paper `supply.paper` | 89 | r2r-metropolis-1, r2r-metropolis-2 |
| export | "Quality tools and weapons" | Quality tools and weapons `custom.quality_tools_and_weapons` | Tools `supply.tools` + Weapons and armour `arms` | 87 | r2r-hamlet-2, r2r-hamlet-5 |
| import | "Luxury materials" | Luxury materials `custom.luxury_materials` | Luxury goods `luxury_goods` | 80 | r2r-city-2, r2r-city-3 |
| export | "Healing waters (bottled)" | (no row) | Healing waters `supply.healing_waters` | 79 | r2r-thorp-0, r2r-thorp-3 |
| export | "News and information" | News and information `custom.news_and_information` | (no row) | 77 | r2r-town-14, r2r-town-50 |
| export | "Rare spices and exotic dyes (transit)" | Rare spices and exotic dyes `custom.rare_spices_and_exotic_dyes` | Luxury goods `luxury_goods` | 71 | r2r-town-4, r2r-town-6 |
| export | "Reeds and thatch" | Reeds and thatch `custom.reeds_and_thatch` | Reeds `supply.reeds` | 71 | r2r-thorp-3, r2r-thorp-4 |
| export | "Waterfowl" | Waterfowl `custom.waterfowl` | Waterfowl `supply.waterfowl` | 71 | r2r-thorp-3, r2r-thorp-4 |
| export | "Maps and charts" | Maps and charts `custom.maps_and_charts` | Maps `supply.maps` | 62 | r2r-town-14, r2r-town-50 |
| export | "Waterborne freight services (cargo, pilotage)" | Waterborne freight services `custom.waterborne_freight_services` | (no row) | 59 | r2r-town-3, r2r-town-4 |
| export | "Fish oil" | Fish oil `custom.fish_oil` | Fish oil `supply.fish_oil` | 58 | r2r-thorp-22, r2r-thorp-53 |
| import | "Game and hides (local hunting grounds exhausted)" | Game and hides `custom.game_and_hides` | Game `supply.game_meat` + Raw hides `supply.raw_hides` | 53 | r2r-town-17, r2r-town-24 |
| export | "Candles and wax" | Candles and wax `custom.candles_and_wax` | Candles `supply.candles` + Beeswax `supply.beeswax` | 52 | r2r-village-48, r2r-town-55 |
| export | "Fine metalwork and jewelry" | Fine metalwork and jewelry `custom.fine_metalwork_and_jewelry` | Luxury goods `luxury_goods` | 51 | r2r-city-4, r2r-city-10 |
| import | "Herbs and forage (local gathering areas exhausted)" | Herbs and forage `custom.herbs_and_forage` | Herbs `supply.herbs` + Foraged goods `supply.foraged_goods` | 51 | r2r-village-13, r2r-town-1 |
| export | "Game meat" | Game meat `custom.game_meat` | Game `supply.game_meat` | 48 | r2r-hamlet-38, r2r-village-49 |
| export | "Hunting trophies" | Hunting trophies `custom.hunting_trophies` | Hunting trophies `supply.hunting_trophies` | 48 | r2r-hamlet-38, r2r-village-49 |
| export | "Books and manuscripts" | Books and manuscripts `custom.books_and_manuscripts` | Books `supply.books` | 47 | r2r-town-51, r2r-city-2 |
| import | "Ritual wood and herbs (ancient grove damaged)" | Ritual wood and herbs `custom.ritual_wood_and_herbs` | Sacred wood `supply.sacred_wood` + Herbs `supply.herbs` | 47 | r2r-town-17, r2r-town-19 |
| export | "Freshwater catch" | Freshwater catch `custom.freshwater_catch` | Fish `fish` | 42 | r2r-thorp-44, r2r-thorp-50 |
| import | "Incense, ritual oil, sacred texts, and vestment cloth (bulk)" | Incense, ritual oil, sacred texts, and vestment cloth `custom.incense_ritual_oil_sacred_texts_and_vestment_cloth` | Incense `supply.incense` + Books `supply.books` + Textiles `textiles` | 40 | r2r-town-2, r2r-town-19 |
| import | "Reeds, peat, and marsh herbs (local wetlands exhausted)" | Reeds, peat, and marsh herbs `custom.reeds_peat_and_marsh_herbs` | Reeds `supply.reeds` + Fuel and charcoal `fuel` + Herbs `supply.herbs` | 38 | r2r-village-24, r2r-town-3 |
| export | "Guild-manufactured goods" | Guild-manufactured goods `custom.guild_manufactured_goods` | Manufactured goods `supply.manufactured_goods` | 37 | r2r-town-0, r2r-town-1 |
| import | "Cordage, canvas, and vessel-maintenance supplies" | Cordage, canvas, and vessel-maintenance supplies `custom.cordage_canvas_and_vessel_maintenance_supplies` | Rope `supply.rope` + Textiles `textiles` | 37 | r2r-village-2, r2r-village-11 |
| export | "Glassware" | Glassware `custom.glassware` | Glassware `supply.glassware` | 35 | r2r-city-1, r2r-city-4 |
| export | "Recovered artefacts" | Recovered artefacts `custom.recovered_artefacts` | Recovered artefacts `supply.recovered_artefacts` | 35 | r2r-hamlet-1, r2r-hamlet-11 |
| import | "Alchemical reagents and scribal supplies" | Alchemical reagents and scribal supplies `custom.alchemical_reagents_and_scribal_supplies` | Arcane reagents `arcane_reagents` + Paper `supply.paper` | 33 | r2r-town-5, r2r-town-10 |
| import | "Cordage, tar, timber fittings, and bulk vessel supplies" | Cordage, tar, timber fittings, and bulk vessel supplies `custom.cordage_tar_timber_fittings_and_bulk_vessel_supplies` | Rope `supply.rope` + Timber `timber` | 33 | r2r-town-4, r2r-town-25 |
| export | "Precious metals" | Precious metals `custom.precious_metals` | Precious metals `supply.precious_metals` | 30 | r2r-hamlet-32, r2r-hamlet-40 |
| export | "Alum" | Alum `custom.alum` | Alum `supply.alum` | 29 | r2r-thorp-7, r2r-thorp-16 |
| export | "Magical item market" | Magical item market `custom.magical_item_market` | (no row) | 29 | r2r-metropolis-11, r2r-metropolis-12 |
| export | "Mineral salts" | Salt `salt` | Mineral salts `supply.mineral_salts` | 29 | r2r-thorp-7, r2r-thorp-16 |
| export | "Sulfur" | Sulfur `custom.sulfur` | Sulfur `supply.sulfur` | 29 | r2r-thorp-7, r2r-thorp-16 |
| export | "Cavalry mounts" | Cavalry mounts `custom.cavalry_mounts` | Trained horses `supply.trained_horses` | 28 | r2r-hamlet-22, r2r-hamlet-48 |
| export | "Herbal remedies" | Herbal remedies `custom.herbal_remedies` | Herbal remedies `supply.herbal_remedies` | 28 | r2r-village-20, r2r-village-37 |
| export | "River craft" | River craft `custom.river_craft` | River craft `supply.river_craft` | 28 | r2r-village-2, r2r-village-11 |
| import | "Bulk raw materials and agricultural goods" | Bulk raw materials `raw_materials` | Bulk raw materials `raw_materials` + Grain `grain` | 28 | r2r-metropolis-0, r2r-metropolis-4 |
| export | "Cargo barges" | (no row) | River craft `supply.river_craft` | 26 | r2r-village-2, r2r-village-11 |
| export | "Barrels and containers" | Barrels and containers `custom.barrels_and_containers` | Barrels `supply.barrels` | 25 | r2r-town-21, r2r-town-28 |
| export | "Draft horses" | Draft horses `custom.draft_horses` | Draft horses `supply.draft_horses` | 22 | r2r-hamlet-22, r2r-hamlet-48 |
| export | "Meals and drink" | Meals and drink `custom.meals_and_drink` | (no row) | 22 | r2r-village-15, r2r-town-18 |
| export | "Bows and crossbows" | Bows and crossbows `custom.bows_and_crossbows` | Weapons and armour `arms` | 17 | r2r-town-10, r2r-town-27 |
| export | "Arrows (sheaf)" | Arrows `custom.arrows` | Weapons and armour `arms` | 15 | r2r-town-10, r2r-town-27 |
| export | "Water rights" | Water rights `custom.water_rights` | Fresh water `supply.fresh_water` | 15 | r2r-thorp-4, r2r-thorp-19 |
| import | "Recovered artefacts (local ruins exhausted)" | Recovered artefacts `custom.recovered_artefacts` | Recovered artefacts `supply.recovered_artefacts` | 15 | r2r-town-31, r2r-city-9 |
| export | "Date harvest" | Date harvest `custom.date_harvest` | Dates `supply.dates` | 14 | r2r-thorp-4, r2r-hamlet-14 |
| export | "Extraplanar goods (transit)" | Extraplanar goods `custom.extraplanar_goods` | Extraplanar goods `supply.extraplanar_goods` | 14 | r2r-metropolis-11, r2r-metropolis-12 |
| export | "Pressed dates" | Pressed dates `custom.pressed_dates` | Dates `supply.dates` | 14 | r2r-thorp-4, r2r-hamlet-14 |
| import | "Rope, oakum, and rigging supplies" | Rope, oakum, and rigging supplies `custom.rope_oakum_and_rigging_supplies` | Rope `supply.rope` | 13 | r2r-village-5, r2r-village-10 |
| export | "Caravan trade goods (transit)" | Caravan trade goods `custom.caravan_trade_goods` | Trade goods `supply.trade_goods` | 12 | r2r-town-15, r2r-town-20 |
| export | "Rare texts" | Rare texts `custom.rare_texts` | Rare texts `supply.rare_texts` | 12 | r2r-city-2, r2r-city-13 |
| import | "Glass sand" | Glass sand `custom.glass_sand` | Glass sand `supply.glass_sand` | 12 | r2r-town-8, r2r-town-35 |
| import | "Precious metals (local gold and silver veins exhausted)" | Precious metals `custom.precious_metals` | Precious metals `supply.precious_metals` | 12 | r2r-town-8, r2r-town-9 |
| export | "Ale (barrel)" | Ale `custom.ale` | Ale `supply.ale` | 11 | r2r-hamlet-5, r2r-hamlet-48 |
| export | "Beer (barrel)" | Beer `custom.beer` | Beer `supply.beer` | 11 | r2r-hamlet-5, r2r-hamlet-48 |
| export | "Exotic imports (transit)" | Exotic imports `custom.exotic_imports` | Luxury goods `luxury_goods` | 11 | r2r-town-15, r2r-town-20 |
| import | "Arcane reagents and energy (local ley node exhausted)" | Arcane reagents `arcane_reagents` | Arcane reagents `arcane_reagents` + Arcane energy `supply.arcane_energy` | 11 | r2r-town-6, r2r-town-18 |
| export | "Planar travel information" | Planar travel information `custom.planar_travel_information` | (no row) | 10 | r2r-metropolis-11, r2r-metropolis-12 |
| import | "Herbs" | Herbs `custom.herbs` | Herbs `supply.herbs` | 9 | r2r-city-12, r2r-city-16 |
| export | "Pine planks" | Pine planks `custom.pine_planks` | Timber `timber` | 8 | r2r-village-17, r2r-town-11 |
| import | "Alchemical reagents, rare minerals, and imported inks" | Alchemical reagents, rare minerals, and imported inks `custom.alchemical_reagents_rare_minerals_and_imported_inks` | Arcane reagents `arcane_reagents` + Luxury goods `luxury_goods` | 8 | r2r-city-7, r2r-city-15 |
| export | "Finished clothing" | Finished clothing `custom.finished_clothing` | Textiles `textiles` | 7 | r2r-village-6, r2r-village-50 |
| export | "Sacred wood (taxed by occupation)" | Sacred wood `custom.sacred_wood` | Sacred wood `supply.sacred_wood` | 7 | r2r-thorp-40, r2s-occupied-thorp-3 |
| import | "Precious metals and bullion" | Precious metals and bullion `custom.precious_metals_and_bullion` | Precious metals `supply.precious_metals` | 7 | r2r-metropolis-24, r2s-famine-city-3 |
| export | "Draft camels" | Draft camels `custom.draft_camels` | Camels `supply.camels` | 6 | r2r-hamlet-49, r2r-town-7 |
| export | "Palm sugar" | Palm sugar `custom.palm_sugar` | Palm sugar `supply.palm_sugar` | 6 | r2r-hamlet-14, r2r-hamlet-49 |
| export | "Water trade" | Water trade `custom.water_trade` | (no row) | 6 | r2r-village-58, r2r-town-9 |
| export | "Healing waters (bottled) (taxed by occupation)" | (no row) | Healing waters `supply.healing_waters` | 5 | r2r-thorp-1, r2r-thorp-27 |
| import | "Wool, dairy, and livestock (local alpine pasture depleted)" | Livestock and dairy `livestock` | Textiles `textiles` + Livestock and dairy `livestock` | 5 | r2r-town-58, r2r-metropolis-56 |
| export | "Freshwater catch (taxed by occupation)" | Freshwater catch `custom.freshwater_catch` | Fish `fish` | 4 | r2s-occupied-thorp-0, r2s-occupied-hamlet-3 |
| export | "Medicinal herbs (taxed by occupation)" | (no row) | Herbs `supply.herbs` | 4 | r2r-thorp-1, r2s-occupied-village-3 |
| export | "Reeds and thatch (taxed by occupation)" | Reeds and thatch `custom.reeds_and_thatch` | Reeds `supply.reeds` | 4 | r2s-occupied-thorp-3, r2s-occupied-town-0 |
| export | "Waterfowl (taxed by occupation)" | Waterfowl `custom.waterfowl` | Waterfowl `supply.waterfowl` | 4 | r2s-occupied-thorp-3, r2s-occupied-town-0 |
| export | "Wild honey (taxed by occupation)" | Wild honey `custom.wild_honey` | Honey `supply.honey` | 4 | r2r-thorp-1, r2s-occupied-village-3 |
| import | "Alchemical reagents, rare minerals, inks, and binding materials (bulk)" | Alchemical reagents, rare minerals, inks, and binding materials `custom.alchemical_reagents_rare_minerals_inks_and_binding_materials` | Arcane reagents `arcane_reagents` + Luxury goods `luxury_goods` | 4 | r2r-city-17, r2r-city-42 |
| export | "Dates and fruit" | Dates and fruit `custom.dates_and_fruit` | Dates `supply.dates` + Fruit `supply.fruit` | 3 | r2s-insurgency-village-3, r2s-slave_revolt-hamlet-1 |
| export | "Fine metalwork and jewelry (transit)" | Fine metalwork and jewelry `custom.fine_metalwork_and_jewelry` | Luxury goods `luxury_goods` | 3 | r2r-city-8, r2s-religious_conversion-city-1 |
| export | "Rare spices and exotic dyes (transit) (taxed by occupation)" | Rare spices and exotic dyes `custom.rare_spices_and_exotic_dyes` | Luxury goods `luxury_goods` | 3 | r2s-occupied-metropolis-1, r2s-occupied-metropolis-2 |
| import | "Dates and desert produce (local orchards unproductive)" | Dates and desert produce `custom.dates_and_desert_produce` | Dates `supply.dates` + Grain `grain` | 3 | r2r-city-39, r2r-metropolis-12 |
| export | "Baked goods" | Baked goods `custom.baked_goods` | Preserved provisions `provisions` | 2 | r2r-town-2, r2r-town-53 |
| export | "Fine metalwork and jewelry (taxed by occupation)" | Fine metalwork and jewelry `custom.fine_metalwork_and_jewelry` | Luxury goods `luxury_goods` | 2 | r2s-occupied-metropolis-1, r2s-occupied-metropolis-3 |
| export | "Fine wool cloth" | Fine wool cloth `custom.fine_wool_cloth` | Textiles `textiles` | 2 | r2r-town-12, r2s-plague_onset-city-3 |
| export | "Glass blanks" | Glass blanks `custom.glass_blanks` | Glass `supply.glass` | 2 | r2r-metropolis-19, r2s-indebted-metropolis-0 |
| export | "Ocean-going vessels" | Ocean-going vessels `custom.ocean_going_vessels` | Ships `supply.ships` | 2 | r2r-city-38, r2s-mass_migration-town-3 |
| export | "Raw sand" | Raw sand `custom.raw_sand` | Sand `supply.sand` | 2 | r2r-metropolis-19, r2s-indebted-metropolis-0 |
| export | "Recovered artefacts (taxed by occupation)" | Recovered artefacts `custom.recovered_artefacts` | Recovered artefacts `supply.recovered_artefacts` | 2 | r2r-thorp-24, r2s-occupied-thorp-2 |
| export | "River barges" | River barges `custom.river_barges` | River craft `supply.river_craft` | 2 | r2r-city-38, r2s-famine-town-2 |
| import | "Glass sand (local sand pits exhausted)" | Glass sand `custom.glass_sand` | Glass sand `supply.glass_sand` | 2 | r2r-metropolis-25, r2s-succession_void-metropolis-1 |
| export | "Fish oil (taxed by occupation)" | Fish oil `custom.fish_oil` | Fish oil `supply.fish_oil` | 1 | r2s-occupied-thorp-2 |
| export | "Herbal remedies (taxed by occupation)" | Herbal remedies `custom.herbal_remedies` | Herbal remedies `supply.herbal_remedies` | 1 | r2s-occupied-village-3 |
| import | "Camels and pack animals (local camel herds depleted)" | Camels and pack animals `custom.camels_and_pack_animals` | Camels `supply.camels` + Pack animals `supply.pack_animals` | 1 | r2r-city-43 |
