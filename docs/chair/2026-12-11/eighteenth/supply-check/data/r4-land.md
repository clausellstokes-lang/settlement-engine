# R4: THE LAND

By `tools/c6-r4.mjs` over the one run's file (the census's 720 births), on K-tables 1 `d95705a9df6a38209f0befee842b344c7c4a4a05` in the worktree (sha256 goods 8831fe06ca59, recipes af9cb068dc4d); the run at 2026-12-12T10:26:50.216Z.

## (a) Goods made where the land withholds them (the engine's own withholding)

Towns whose land withholds at least one thing: 34. Towns where the account makes such a good anyway: 0.

| Thing | Good | Maker | Ends | Towns |
|---|---|---|---|---|

## (b) The land the record does not name

Towns with a house on unnamed land: 356.

| House | Towns | Home ground | By terrain | By the place's water | Won from the home ground (towns) | Example towns |
|---|---|---|---|---|---|---|
| subsistence_farming | 199 | grain_fields | plains 44; coastal 37; hills 33; riverside 27; forest 26; mountain 22; desert 10 | no water 124; water:river 38; water:coast 37 | grain 199 | r2r-thorp-0, r2r-thorp-1, r2r-thorp-2 |
| common_grazing_land | 152 | grazing_land | coastal 37; hills 36; plains 28; riverside 27; forest 18; desert 4; mountain 2 | no water 76; water:river 39; water:coast 37 | dairy 152; livestock 37; raw_hides 4 | r2r-hamlet-0, r2r-hamlet-1, r2r-hamlet-3 |
| farmland | 97 | grain_fields | hills 21; riverside 19; coastal 18; mountain 13; forest 11; plains 11; desert 4 | no water 55; water:river 24; water:coast 18 | grain 97; hops 8 | r2r-village-0, r2r-village-2, r2r-village-5 |
| fisher_s_landing | 29 | fishing_grounds | coastal 10; riverside 10; plains 7; forest 2 | water:river 19; water:coast 10 | fish 29 | r2r-hamlet-1, r2r-hamlet-3, r2r-hamlet-4 |
| woodcutter_s_camp | 28 | managed_forest | forest 28 | no water 18; water:river 10 | firewood 28; timber 15; ash_wood 1; yew_wood 1 | r2r-thorp-0, r2r-thorp-33, r2r-thorp-35 |
| shepherd_collective | 22 | grazing_land | plains 13; hills 9 | no water 22 | dairy 22 | r2r-thorp-2, r2r-thorp-5, r2r-thorp-6 |
| hunter_s_lodge | 21 | hunting_grounds | riverside 6; hills 5; plains 5; coastal 4; mountain 1 | no water 10; water:river 7; water:coast 4 | game_meat 21; raw_hides 6; feathers 4 | r2r-hamlet-18, r2r-hamlet-47, r2r-hamlet-52 |
| shepherd | 18 | grazing_land | plains 5; hills 4; riverside 4; coastal 3; forest 2 | no water 9; water:river 6; water:coast 3 | dairy 18; livestock 7; raw_hides 1 | r2r-hamlet-9, r2r-hamlet-18, r2r-hamlet-20 |
| fishing_community | 13 | fishing_grounds | plains 4; riverside 4; coastal 3; forest 2 | water:river 10; water:coast 3 | fish 13 | r2r-thorp-0, r2r-thorp-3, r2r-thorp-27 |
| peat_cutter | 9 | marshlands | coastal 3; hills 2; plains 2; mountain 1; riverside 1 | no water 5; water:coast 3; water:river 1 | honey 9; peat 9; waterfowl 9 | r2r-hamlet-39, r2r-hamlet-48, r2r-hamlet-52 |
| beekeeper | 2 | foraging_areas | coastal 2 | water:coast 2 | honey 2; herbs 1 | r2r-village-46, r2s-religious_conversion-village-1 |
| wildfowler | 2 | marshlands | forest 1; riverside 1 | no water 1; water:river 1 | honey 2; peat 2; waterfowl 2; herbs 1; reeds 1 | r2r-village-20, r2r-village-52 |

Houses of the living land (wins, no deposit) SHORT for "no ground" where a ground that stands in for one of their own is named (K2 does not put them on unnamed land; their wins need takes no stand-in):

| House | The stand-in named | Towns | Example towns |
|---|---|---|---|
| common_grazing_land | hunting_grounds | 28 | r2r-hamlet-2, r2r-hamlet-6, r2r-hamlet-24 |
| common_grazing_land | alpine_pasture | 11 | r2r-hamlet-2, r2r-hamlet-6, r2r-hamlet-24 |
| common_grazing_land | alpine_pasture+hunting_grounds | 4 | r2r-hamlet-2, r2r-hamlet-6, r2r-hamlet-24 |
| common_grazing_land | camel_herds | 4 | r2r-hamlet-2, r2r-hamlet-6, r2r-hamlet-24 |
| shepherd | hunting_grounds | 4 | r2r-hamlet-32, r2r-hamlet-45, r2s-under_siege-hamlet-3 |
| shepherd_collective | hunting_grounds | 2 | r2r-thorp-8, r2s-slave_revolt-thorp-0 |

## (d) The grounds no house works (no recipe wins them)

| Ground | Gives (kind) | Towns naming it usable | Use (towns) | Its goods sold here (goods in towns) |
|---|---|---|---|---|
| ancient_ruins | recovered_artefacts (raw), rare_texts (finished) | 39 | worked 39 | rare_texts 38; recovered_artefacts 38 |
| camel_herds | camels (raw), livestock (raw), dairy (finished), wool (raw), raw_hides (raw) | 8 | worked 8 | camels 8; wool 6; livestock 5; raw_hides 4 |
| crossroads_position | trade_access (condition) | 115 | worked 68; unworked 47 |  |
| date_palms | dates (raw), palm_products (raw) | 15 | worked 15 | palm_products 14 |
| deep_harbour | harbour (condition), sea_access (condition) | 70 | worked 38; unworked 32 |  |
| defended_pass | mountain_pass (condition), strategic_position (condition), trade_access (condition) | 29 | worked 16; unworked 13 |  |
| gemstone_deposits | gems (raw) | 115 | soldRaw 70; worked 39; unworked 6 | gems 70 |
| glass_sand | glass_sand (raw), sand (raw) | 9 | soldRaw 5; unworked 2; worked 2 | glass_sand 5; sand 5 |
| hot_springs | hot_springs (condition), healing_waters (finished) | 109 | worked 109 | healing_waters 92 |
| hot_springs_mineral | hot_springs (condition), mineral_salts (raw), alum (raw), sulfur (raw) | 41 | soldRaw 33; unworked 8 | alum 33; mineral_salts 33; sulfur 33 |
| magical_node | ley_line (condition), arcane_energy (condition), reagents (worked) | 45 | soldRaw 35; worked 10 | reagents 45 |
| oasis_water | fresh_water (condition), dates (raw) | 16 | worked 16 |  |
| precious_metals | precious_ore (raw), precious_metals (worked) | 91 | soldRaw 48; worked 32; unworked 11 | precious_ore 79; precious_metals 50 |
| river_clay | clay (raw) | 11 | worked 6; soldRaw 5 | clay 5 |
| river_mills | water_power (condition) | 50 | worked 27; unworked 23 |  |
