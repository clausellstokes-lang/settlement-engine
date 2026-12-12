# UNIT 3: THE GOODS' BUCKETS WITH THE CATALOGUE COLUMN (`tools/u5-buckets.mjs`)

Old tree `07f4e264dc`; new tree `b2f133ba98`.

## A. THE TABLE WHOLE

214 goods, every key of the goods' table. By bucket: arcane 11, condition 14, finished_good 48, food 34, fuel 5, luxury 15, military 7, people 1, raw_material 51, service 19, transport 9.

| Good (key) | Printed name | Kind | Bucket | Catalogue id (its category) | Between | Yielded by (houses; grounds) |
|---|---|---|---|---|---|---|
| alchemical_products | Alchemical products | finished | arcane | alchemical_goods (arcane) |  | alchemist_quarter, alchemist_shop |
| arcane_energy | Arcane energy | condition | arcane | none | condition | ground magical_node |
| extraplanar_goods | Extraplanar goods | finished | arcane | none | luxury | planar_traders |
| ley_line | Ley line | condition | arcane | none | condition | ground magical_node |
| magic | Magic | service | arcane | arcane_services (arcane) | service | enchanter_s_shop, scroll_scribe, wizard_s_tower, academy_of_magic, dream_parlors_high_magic, hedge_wizard, mages_district, mages_guild, teleportation_circle, traveling_hedge_wizard |
| monster_components | Monster components | raw | arcane | arcane_reagents (arcane) |  | none (carried or named only) |
| planar_energy | Planar energy | condition | arcane | arcane_reagents (arcane) | condition | none (carried or named only) |
| potions | Potions | finished | arcane | alchemical_goods (arcane) |  | alchemist_quarter, alchemist_shop |
| reagents | Reagents | worked | arcane | arcane_reagents (arcane) |  | alchemist_quarter |
| ritual_components | Ritual components | raw | arcane | arcane_reagents (arcane) |  | ground ancient_grove |
| spiritual_energy | Spiritual energy | condition | arcane | none | condition | none (carried or named only) |
| desert_routes | Desert routes | condition | condition | none | transport | none (carried or named only) |
| diplomatic_access | Diplomatic access | condition | condition | none |  | planar_embassy |
| divine_favour | Divine favour | condition | condition | none |  | none (carried or named only) |
| farmland | Farmland | condition | condition | none |  | ground fertile_floodplain, ground grain_fields |
| fresh_water | Fresh water | condition | condition | none |  | aqueduct_or_water_system, advanced_water_infrastructure, multiple_water_sources, water_source, ground oasis_water |
| harbour | Harbour | condition | condition | none | transport | ground deep_harbour |
| hot_springs | Hot springs | condition | condition | none |  | ground hot_springs, ground hot_springs_mineral |
| mountain_pass | Mountain pass | condition | condition | none | transport | ground defended_pass |
| pasture | Pasture | condition | condition | none |  | ground alpine_pasture, ground grazing_land |
| planar_access | Planar access | condition | condition | none |  | planar_embassy |
| sea_access | Sea access | condition | condition | none | transport | ground deep_harbour |
| strategic_position | Strategic position | condition | condition | none |  | ground defended_pass |
| trade_access | Trade access | condition | condition | none | transport | ground crossroads_position, ground defended_pass |
| water_power | Water power | condition | condition | none |  | ground river_mills |
| barrels | Barrels | finished | finished_good | none |  | cooper |
| basket_goods | Baskets | finished | finished_good | none |  | none (carried or named only) |
| bedding | Bedding | finished | finished_good | none |  | none (carried or named only) |
| belts | Belts | finished | finished_good | leather (finished_good) |  | none (carried or named only) |
| books | Books | finished | finished_good | none | luxury | multiple_monasteries, sage_s_quarter, major_monasteries_5_10, monastery_or_friary, printing_house |
| boots | Boots | finished | finished_good | leather (finished_good) |  | cobbler, cobbler_s_guild |
| broadsheets | Broadsheets | finished | finished_good | none |  | printing_house |
| candles | Candles | finished | finished_good | none |  | chandler |
| canvas | Canvas | worked | finished_good | textiles (finished_good) |  | none (carried or named only) |
| cast_iron_goods | Cast iron goods | finished | finished_good | iron (raw_material) |  | none (carried or named only) |
| cloth | Cloth | worked | finished_good | textiles (finished_good) |  | weavers_textile_workers |
| clothing | Clothing | finished | finished_good | textiles (finished_good) |  | furrier_s_district, luxury_goods_quarter, tailor_s_guild, tailor |
| coins | Coin | finished | finished_good | none | service | none (carried or named only) |
| contraband | Contraband | finished | finished_good | none | luxury | none (carried or named only) |
| cookware | Cookware | finished | finished_good | none |  | none (carried or named only) |
| decorative_glass | Decorative glass | finished | finished_good | none | luxury | glassblower |
| drainage_pipes | Drainage pipes | finished | finished_good | none |  | none (carried or named only) |
| felt | Felt | worked | finished_good | textiles (finished_good) |  | none (carried or named only) |
| finished_cloth | Finished cloth | worked | finished_good | textiles (finished_good) |  | fuller, dyer |
| furniture | Furniture | finished | finished_good | none |  | carpenters_5_15, carpenter, carpenter_part_time |
| glassware | Glassware | finished | finished_good | none |  | glassblower, glassmakers |
| healing_waters | Healing waters | finished | finished_good | none | food | ground hot_springs |
| herbal_remedies | Herbal remedies | finished | finished_good | none |  | apothecary_district, apothecary, apothecary_established |
| hunting_dogs | Hunting dogs | finished | finished_good | none | luxury | beast_trainers |
| hunting_equipment | Hunting equipment | finished | finished_good | none | military | dungeon_delving_supply_district |
| hunting_trophies | Hunting trophies | finished | finished_good | none | luxury | ground hunting_grounds |
| incense | Incense | finished (far road) | finished_good | none | luxury | none (carried or named only) |
| linen | Linen | worked | finished_good | textiles (finished_good) |  | none (carried or named only) |
| livery | Livery | finished | finished_good | textiles (finished_good) |  | tailor_s_guild, tailor |
| manufactured_goods | Manufactured goods | finished (class) | finished_good | none |  | none (carried or named only) |
| maps | Maps | finished | finished_good | none |  | cartographer_s_guild, cartographer_s_workshop |
| medicines | Medicines | finished | finished_good | none |  | apothecary_district, apothecary, apothecary_established |
| metal_goods | Metal goods | finished | finished_good | iron (raw_material) |  | blacksmith, blacksmiths_3_10, craft_guilds_100_150, resident_smith_part_time |
| nails | Nails | finished | finished_good | none |  | blacksmith, blacksmiths_3_10, resident_smith_part_time |
| optical_glass | Optical glass | finished | finished_good | none | luxury | none (carried or named only) |
| paper | Paper | worked (far road) | finished_good | none | raw_material | none (carried or named only) |
| pottery | Pottery | finished | finished_good | clay (raw_material) |  | potter |
| rare_texts | Rare texts | raw | finished_good | none | luxury | ground ancient_ruins |
| recovered_artefacts | Recovered artefacts | raw | finished_good | none | luxury | ground ancient_ruins |
| religious_supplies | Religious supplies | finished (class) | finished_good | none |  | none (carried or named only) |
| rope | Rope | worked | finished_good | none |  | ropemaker |
| saddles | Saddles | finished | finished_good | leather (finished_good) |  | none (carried or named only) |
| sails | Sails | finished | finished_good | none |  | none (carried or named only) |
| soap | Soap | finished | finished_good | none |  | chandler |
| tools | Tools | finished | finished_good | none |  | blacksmith, blacksmiths_3_10, resident_smith_part_time |
| trade_goods | Trade goods | finished (class) | finished_good | none |  | none (carried or named only) |
| window_glass | Window glass | finished | finished_good | none |  | glassblower, glassmakers |
| woven_palm_goods | Woven palm goods | finished | finished_good | none |  | none (carried or named only) |
| ale | Ale | finished | food | none |  | brewer, brewery |
| animal_feed | Animal feed | raw | food | none | raw_material | ground alpine_pasture, ground fertile_floodplain, ground grain_fields, ground grazing_land |
| beer | Beer | finished | food | none |  | brewer, brewery |
| bread | Bread | finished | food | provisions (food) |  | bakers_5_15 |
| cheese | Cheese | finished | food | livestock (food) |  | dairy_farmer |
| dairy | Dairy | raw | food | livestock (food) |  | dairy_farmer, ground alpine_pasture, ground camel_herds, ground grazing_land |
| dates | Dates | raw | food | none |  | ground date_palms, ground oasis_water |
| dried_fruit | Dried fruit | finished | food | provisions (food) |  | none (carried or named only) |
| eggs | Eggs | raw | food | none |  | none (carried or named only) |
| fish | Fish | raw | food | fish (food) |  | ground fishing_grounds, ground river_fish |
| flour | Flour | worked | food | flour (food) |  | mill, mills_2_5, access_to_external_mill |
| food | Food | raw (class) | food | grain (food) |  | none (carried or named only) |
| foraged_goods | Foraged goods | raw (class) | food | none | raw_material | none (carried or named only) |
| fruit | Fruit | raw | food | none |  | none (carried or named only) |
| game_meat | Game | raw | food | none |  | ground hunting_grounds |
| grain | Grain | raw | food | grain (food) |  | ground fertile_floodplain, ground grain_fields |
| grapes | Grapes | raw | food | none |  | none (carried or named only) |
| honey | Honey | raw | food | none |  | ground ancient_grove, ground foraging_areas, ground marshlands |
| livestock | Livestock | raw | food | livestock (food) |  | ground alpine_pasture, ground camel_herds, ground fertile_floodplain, ground grazing_land |
| malt | Malt | worked | food | grain (food) | raw_material | maltster |
| mead | Mead | finished | food | none |  | none (carried or named only) |
| meat | Meat | raw | food | livestock (food) |  | butchers_3_8 |
| mineral_water | Mineral water | raw | food | none |  | none (carried or named only) |
| palm_oil | Palm oil | worked | food | none |  | none (carried or named only) |
| palm_products | Palm products | raw | food | none | raw_material | none (carried or named only) |
| palm_sugar | Palm sugar | worked | food | none |  | none (carried or named only) |
| preserved_meat | Preserved meat | finished | food | provisions (food) |  | none (carried or named only) |
| produce | Farm produce | raw (class) | food | grain (food) |  | none (carried or named only) |
| provisions | Provisions | finished (class) | food | provisions (food) |  | none (carried or named only) |
| salt | Salt | raw | food | salt (food) |  | ground desert_salt, ground salt_flats |
| salted_fish | Salted fish | finished | food | fish (food) |  | fishmonger |
| vinegar | Vinegar | finished | food | none |  | vintner |
| waterfowl | Waterfowl | raw | food | none |  | ground marshlands |
| wine | Wine | finished | food | none | luxury | vintner |
| charcoal | Charcoal | worked | fuel | fuel (fuel) |  | charcoal_burner |
| coal | Coal | raw | fuel | fuel (fuel) |  | ground coal_deposits |
| firewood | Firewood | raw | fuel | fuel (fuel) |  | ground managed_forest, ground mountain_timber |
| fuel | Fuel | raw (class) | fuel | fuel (fuel) |  | none (carried or named only) |
| peat | Peat | raw | fuel | fuel (fuel) |  | ground coal_deposits, ground marshlands |
| amber | Amber | raw | luxury | luxury_goods (luxury) |  | none (carried or named only) |
| cut_gems | Cut gems | finished | luxury | luxury_goods (luxury) |  | none (carried or named only) |
| decorative_items | Decorative items | finished | luxury | luxury_goods (luxury) | finished_good | craft_guilds_30_80, luxury_goods_quarter, craft_guilds_100_150, woodcarver |
| dyes | Dyes | worked (far road) | luxury | luxury_goods (luxury) | raw_material | none (carried or named only) |
| fine_cloth | Fine cloth | finished (far road) | luxury | textiles (finished_good) |  | none (carried or named only) |
| gems | Gemstones | raw | luxury | luxury_goods (luxury) |  | ground gemstone_deposits |
| jewellery | Jewellery | finished | luxury | luxury_goods (luxury) |  | luxury_goods_quarter, specialized_metalworkers, craft_guilds_100_150, jeweller |
| luxury_goods | Luxury goods | finished (class) | luxury | luxury_goods (luxury) |  | none (carried or named only) |
| luxury_materials | Luxury materials | worked (class) | luxury | luxury_goods (luxury) |  | none (carried or named only) |
| mirrors | Mirrors | finished | luxury | luxury_goods (luxury) | finished_good | craft_guilds_30_80, glassmakers |
| rare_materials | Rare materials | raw (class) | luxury | luxury_goods (luxury) | raw_material | none (carried or named only) |
| sculpture | Sculpture | finished | luxury | luxury_goods (luxury) |  | none (carried or named only) |
| spices | Spices | finished (far road) | luxury | luxury_goods (luxury) |  | none (carried or named only) |
| tapestries | Tapestries | finished | luxury | luxury_goods (luxury) | finished_good | none (carried or named only) |
| trained_falcons | Trained falcons | finished | luxury | luxury_goods (luxury) |  | beast_trainers |
| arms | Arms | finished | military | arms (military) |  | specialized_metalworkers |
| arrows | Arrows | finished | military | arms (military) |  | bowyers_fletchers_guild, bowyer_fletcher |
| bows | Bows | finished | military | arms (military) |  | bowyers_fletchers_guild, bowyer_fletcher |
| crossbow_bolts | Crossbow bolts | finished | military | arms (military) |  | bowyers_fletchers_guild, bowyer_fletcher |
| defence | Defence | service | military | military_services (military) | service | citadel, city_walls_and_gates, garrison, hired_blades, multiple_adventurers_guilds, professional_city_watch, adventurers_charter_hall, barracks, citizen_militia, free_company_hall, gates_if_walled, household_levy, massive_walls_and_fortifications, mercenary_quarter, multiple_garrisons, palisade, palisade_or_earthworks, town_walls, town_watch, veteran_s_lodge, village_watch, warden_s_lodge |
| fine_arms | Fine arms | finished | military | arms (military) |  | dungeon_delving_supply_district, specialized_metalworkers |
| leather_armour | Leather armour | finished | military | leather (finished_good) | finished_good | none (carried or named only) |
| enslaved_people | (named by its id alone, the chair at 23:23 UTC) | finished (far road) | people | none |  | none (carried or named only) |
| alum | Alum | raw | raw_material | none |  | ground hot_springs_mineral |
| arrow_shafts | Arrow shafts | worked | raw_material | none | military | none (carried or named only) |
| ash_wood | Ash wood | raw | raw_material | timber (raw_material) |  | ground managed_forest |
| bar_iron | Iron | worked | raw_material | iron (raw_material) |  | smelter |
| beeswax | Beeswax | worked | raw_material | none |  | beekeeper |
| boat_components | Boat components | worked | raw_material | none |  | none (carried or named only) |
| bow_staves | Bow staves | worked | raw_material | none | military | none (carried or named only) |
| bricks | Bricks | finished | raw_material | clay (raw_material) |  | brickmaker |
| building_materials | Building materials | worked (class) | raw_material | stone (raw_material) |  | none (carried or named only) |
| clay | Clay | raw | raw_material | clay (raw_material) |  | ground river_clay |
| coin_blanks | Coin blanks | worked | raw_material | none |  | none (carried or named only) |
| copper | Copper | worked | raw_material | none |  | none (carried or named only) |
| copper_ore | Copper ore | raw | raw_material | none |  | none (carried or named only) |
| cut_stone | Cut stone | worked | raw_material | stone (raw_material) |  | stone_quarry |
| dressed_hides | Dressed hides | worked | raw_material | none |  | none (carried or named only) |
| feathers | Feathers | raw | raw_material | none |  | ground hunting_grounds, ground marshlands |
| fired_clay | Fired clay | worked | raw_material | clay (raw_material) |  | none (carried or named only) |
| fish_oil | Fish oil | worked | raw_material | none | fuel | none (carried or named only) |
| flax | Flax | raw | raw_material | none |  | ground grain_fields |
| furs | Furs | raw | raw_material | furs (raw_material) |  | ground hunting_grounds |
| glass | Glass | worked | raw_material | none |  | none (carried or named only) |
| glass_sand | Glass sand | raw | raw_material | none |  | ground glass_sand |
| herbs | Herbs | raw | raw_material | none | arcane | ground ancient_grove, ground foraging_areas, ground marshlands |
| hops | Hops | raw | raw_material | none | food | ground grain_fields |
| iron_ore | Iron ore | raw | raw_material | iron (raw_material) |  | ground iron_deposits |
| leather | Leather | worked | raw_material | leather (finished_good) | finished_good | tanner_established, tanners, tannery |
| linen_thread | Linen thread | worked | raw_material | none |  | none (carried or named only) |
| mineral_salts | Mineral salts | raw | raw_material | none |  | ground hot_springs_mineral |
| paper_materials | Paper materials | worked | raw_material | none |  | none (carried or named only) |
| pig_iron | Pig iron | worked | raw_material | iron (raw_material) |  | none (carried or named only) |
| precious_metals | Precious metals | worked (far road) | raw_material | none | luxury | none (carried or named only) |
| precious_ore | Precious ore | raw | raw_material | none |  | ground precious_metals |
| rags | Rags | raw | raw_material | none |  | none (carried or named only) |
| raw_hides | Raw hides | raw | raw_material | none |  | butchers_3_8, ground alpine_pasture, ground camel_herds, ground grazing_land, ground hunting_grounds |
| raw_materials | Raw materials | raw (class) | raw_material | raw_materials (raw_material) |  | none (carried or named only) |
| reeds | Reeds | raw | raw_material | none |  | ground marshlands |
| roof_tiles | Roof tiles | finished | raw_material | clay (raw_material) |  | brickmaker |
| sacred_wood | Sacred wood | raw | raw_material | none | arcane | ground ancient_grove |
| sand | Sand | raw | raw_material | none |  | ground glass_sand |
| sawn_timber | Sawn timber | worked | raw_material | timber (raw_material) |  | sawmill_commercial, sawmill |
| ship_timber | Ship timber | raw | raw_material | timber (raw_material) |  | ground shipbuilding_timber |
| silk_cocoons | Silk cocoons | raw | raw_material | none | luxury | none (carried or named only) |
| sinew | Sinew | raw | raw_material | none |  | none (carried or named only) |
| stone | Stone | raw | raw_material | stone (raw_material) |  | ground stone_quarry |
| sulfur | Sulfur | raw | raw_material | none | arcane | ground hot_springs_mineral |
| tallow | Tallow | raw | raw_material | none |  | butchers_3_8 |
| timber | Timber | raw | raw_material | timber (raw_material) |  | ground managed_forest, ground mountain_timber, ground shipbuilding_timber |
| wire | Wire | worked | raw_material | none |  | none (carried or named only) |
| wool | Wool | raw | raw_material | textiles (finished_good) |  | ground alpine_pasture, ground camel_herds, ground grazing_land |
| wort | Wort | worked | raw_material | none | food | none (carried or named only) |
| yew_wood | Yew wood | raw | raw_material | timber (raw_material) |  | ground managed_forest |
| adventuring | Adventuring | service | service | none | military | multiple_adventurers_guilds, adventurers_charter_hall |
| assay_certificates | Assay certificates | finished | service | none | finished_good | none (carried or named only) |
| bond_papers | Bond papers | finished | service | financial_services (service) | finished_good | none (carried or named only) |
| building | Building | service | service | none |  | carpenters_5_15, docks_port_facilities, carpenter, carpenter_part_time, shipyard, thatcher |
| commerce | Commerce | service | service | none |  | annual_fair, auction_house, caravan_masters_exchange, caravaneer_s_post, caravanserai, daily_markets, district_markets_5_10, fish_market, international_trade_center, major_annual_fairs, market_square, merchant_guilds_15_40, merchant_guilds_3_8, merchant_guilds_50_100, multiple_market_squares, periodic_market, weekly_market |
| crime | Crime | service | service | none |  | black_market, front_businesses, multiple_criminal_factions, assassins_guild, bandit_affiliate, black_market_bazaar, contract_killer, fence_word_of_mouth, human_trafficking_network, kidnapping_ring, local_fence, outlaw_shelter, smuggling_network, smuggling_operation, smuggling_waypoint, street_gang, thieves_guild_chapter, thieves_guild_powerful, underground_city, underground_network, whisper_market |
| entertainment | Entertainment | service | service | none |  | bardic_college, brothel_red_light_district, brothel, charlatan_fortune_tellers, colosseum_arena, dream_parlors_high_magic, fighting_pits, gambling_den, gambling_district, gambling_halls, gladiatorial_school, multiple_theaters, opera_house, red_light_district, theaters, traveling_performers, village_musician |
| finance | Finance | service | service | financial_services (service) |  | assay_office, banking_houses, international_trade_center, banking_district, mint, mint_official, money_changers, pawnbroker |
| forged_documents | Forged documents | finished | service | none | finished_good | none (carried or named only) |
| governance | Governance | service | service | none |  | city_hall, guild_consortium, city_administration, city_state_government, craft_guilds_5_15, democratic_assembly, elder_grove_council, guild_governance, harbour_master_s_office, head_of_household_consensus, household_elder, informal_elder_consensus, lord_s_appointee, lord_s_reeve, lord_s_steward, mayor_and_council, merchant_oligarchy, noble_governor, palace_government_complex, royal_seat, town_council, town_hall, village_elder, village_headman, village_reeve |
| healing | Healing | service | service | medical_services (service) |  | apothecary_district, multiple_monasteries, healer_divine_1st_level, hospital_network, major_hospital, major_monasteries_5_10, midwife, monastery_or_friary, small_hospital |
| hospitality | Hospitality | service | service | none |  | caravanserai, coaching_inn, inns_and_taverns_district, public_bathhouse, stable_district, ale_house, alehouse, inn_multiple, stable_master, stable_yard, taverns_5_20, travelers_inn, veteran_s_lodge, wayside_inn, waystation |
| information | Information | service | service | none |  | post_relay_station, rookery, sage_s_quarter, town_crier, chroniclers_exchange, great_library, listening_post, message_network_high_magic, planar_embassy, printing_house, village_scribe, whisper_market |
| justice | Justice | service | service | legal_services (service) |  | city_hall, multiple_courthouses, courthouse, large_prison, massive_prison, multiple_court_buildings, palace_government_complex, royal_seat, small_prison_stocks, town_hall |
| labour | Labour | service | service | none |  | workhouse, golem_workforce, hireling_hall, slave_market, slave_market_district, undead_labor |
| teaching | Teaching | service | service | education_services (service) |  | bardic_college, sage_s_quarter, wizard_s_tower, academy_of_magic, gladiatorial_school, great_library, mages_district, mages_guild |
| tolls | Tolls | service | service | none |  | customs_house, toll_bridge, harbour_master_s_office |
| way_bills | Way-bills | finished | service | none | finished_good | none (carried or named only) |
| worship | Worship | service | service | religious_services (service) |  | almshouse, burial_grounds_and_charnel_house, multiple_monasteries, parish_churches_10_30, burial_ground, cathedral_10_000_only, cemetery_network, druid_circle, elder_grove_council, foundling_home, graveyard, great_cathedral, major_monasteries_5_10, monastery_or_friary, parish_burial_grounds, parish_church, parish_churches_2_5, parish_churches_50_100, priest_resident, wayside_shrine |
| camels | Camels | raw | transport | none | food | ground camel_herds |
| coastal_craft | Coastal craft | finished | transport | none |  | shipyard |
| draft_horses | Draft horses | raw | transport | none |  | stable_master |
| fishing_boats | Fishing boats | finished | transport | none |  | river_boatyard |
| pack_animals | Pack animals | raw (far road) | transport | none |  | none (carried or named only) |
| river_craft | River craft | finished | transport | none |  | river_boatyard |
| ships | Ships | finished | transport | none |  | shipyard |
| trained_horses | Trained horses | finished | transport | none | military | beast_trainers, stable_master |
| transport | Transport | service | transport | transport_services (transport) | service | caravan_masters_exchange, caravaneer_s_post, coaching_inn, docks_port_facilities, merchant_warehouses, river_ferry, stable_district, warehouse_district, airship_docking_high_magic, barge_and_river_transport_company, carriers_guild, carriers_hiring_hall, pack_animal_trader |

## B. THE 36 OLD LABEL ROWS, OLD BESIDE NEW

| Row (label) | Its goods (bucket) | Band, old | Band, new |
|---|---|---|---|
| Camel Herds | names no good: the label match stands | yes | yes |
| Cut gemstones | cut_gems (luxury) | yes | yes |
| Dyed cloth | finished_cloth (finished_good) | yes | NO |
| Exotic imports | luxury_goods (luxury) | yes | yes |
| Extreme luxury goods | luxury_goods (luxury) | yes | yes |
| Fine textiles | fine_cloth (luxury) | yes | yes |
| Fine wool cloth | fine_cloth (luxury) | yes | yes |
| Gem Mining & Lapidary | names no good: the label match stands | yes | yes |
| Gem appraisal | finance (service) | yes | NO |
| Gemstones | gems (luxury) | yes | yes |
| Highest luxury goods | luxury_goods (luxury) | yes | yes |
| Luxury Goods | luxury_goods (luxury) | yes | yes |
| Luxury goods | luxury_goods (luxury) | yes | yes |
| Luxury imports | luxury_goods (luxury) | yes | yes |
| Luxury manufactured goods | luxury_goods (luxury) | yes | yes |
| Luxury materials | luxury_materials (luxury) | yes | yes |
| Luxury textiles | fine_cloth (luxury) | yes | yes |
| Luxury textiles and exotic goods | fine_cloth (luxury), luxury_goods (luxury) | yes | yes |
| Metal ore + gems | iron_ore (raw_material), gems (luxury) | yes | yes |
| Rare materials | rare_materials (luxury) | yes | yes |
| Rare spices and dyes | spices (luxury), dyes (luxury) | yes | yes |
| Rare spices and exotic dyes | spices (luxury), dyes (luxury) | yes | yes |
| Raw gemstones | gems (luxury) | yes | yes |
| Silk & Luxury Textiles | names no good: the label match stands | yes | yes |
| Silk, fine dyes, and imported cloth | fine_cloth (luxury), dyes (luxury), cloth (finished_good) | yes | yes |
| Silk, fine dyes, exotic textiles, and finished luxury garments | fine_cloth (luxury), dyes (luxury), clothing (finished_good) | yes | yes |
| Spices & Dyes | names no good: the label match stands | yes | yes |
| Spices and exotic dyes | spices (luxury), dyes (luxury) | yes | yes |
| Spices | spices (luxury) | yes | yes |
| Silk | names no good: the label match stands | yes | yes |
| Gems | names no good: the label match stands | yes | yes |
| Exotic goods | names no good: the label match stands | yes | yes |
| Fine cloth | fine_cloth (luxury) | yes | yes |
| Quality textiles | names no good: the label match stands | yes | yes |
| Quality textiles and cloth | names no good: the label match stands | yes | yes |
| camel_herds | camels (transport) | yes | NO |

Rows that move: 3 of 36.

## C. EVERY GOOD WHOSE BUCKET DIFFERS FROM ITS CATALOGUE ENTRY'S CATEGORY

7 goods.

| Good | Bucket | Catalogue id | Its category |
|---|---|---|---|
| cast_iron_goods | finished_good | iron | raw_material |
| metal_goods | finished_good | iron | raw_material |
| pottery | finished_good | clay | raw_material |
| fine_cloth | luxury | textiles | finished_good |
| leather_armour | military | leather | finished_good |
| leather | raw_material | leather | finished_good |
| wool | raw_material | textiles | finished_good |

Goods with no catalogue id: 125.

## D. THE NEW TAGS AND THE GOODS BETWEEN TWO BUCKETS

| New tag | Goods |
|---|---|
| condition | desert_routes, diplomatic_access, divine_favour, farmland, fresh_water, harbour, hot_springs, mountain_pass, pasture, planar_access, sea_access, strategic_position, trade_access, water_power |
| people | enslaved_people |

55 goods placed between two buckets (placed in the first, the other named):

| Good | Placed | Between |
|---|---|---|
| arcane_energy | arcane | condition |
| extraplanar_goods | arcane | luxury |
| ley_line | arcane | condition |
| magic | arcane | service |
| planar_energy | arcane | condition |
| spiritual_energy | arcane | condition |
| desert_routes | condition | transport |
| harbour | condition | transport |
| mountain_pass | condition | transport |
| sea_access | condition | transport |
| trade_access | condition | transport |
| books | finished_good | luxury |
| coins | finished_good | service |
| contraband | finished_good | luxury |
| decorative_glass | finished_good | luxury |
| healing_waters | finished_good | food |
| hunting_dogs | finished_good | luxury |
| hunting_equipment | finished_good | military |
| hunting_trophies | finished_good | luxury |
| incense | finished_good | luxury |
| optical_glass | finished_good | luxury |
| paper | finished_good | raw_material |
| rare_texts | finished_good | luxury |
| recovered_artefacts | finished_good | luxury |
| animal_feed | food | raw_material |
| foraged_goods | food | raw_material |
| malt | food | raw_material |
| palm_products | food | raw_material |
| wine | food | luxury |
| decorative_items | luxury | finished_good |
| dyes | luxury | raw_material |
| mirrors | luxury | finished_good |
| rare_materials | luxury | raw_material |
| tapestries | luxury | finished_good |
| defence | military | service |
| leather_armour | military | finished_good |
| arrow_shafts | raw_material | military |
| bow_staves | raw_material | military |
| fish_oil | raw_material | fuel |
| herbs | raw_material | arcane |
| hops | raw_material | food |
| leather | raw_material | finished_good |
| precious_metals | raw_material | luxury |
| sacred_wood | raw_material | arcane |
| silk_cocoons | raw_material | luxury |
| sulfur | raw_material | arcane |
| wort | raw_material | food |
| adventuring | service | military |
| assay_certificates | service | finished_good |
| bond_papers | service | finished_good |
| forged_documents | service | finished_good |
| way_bills | service | finished_good |
| camels | transport | food |
| trained_horses | transport | military |
| transport | transport | service |

## E. `r2r-town-0`, OLD BESIDE NEW

| Read | Old | New |
|---|---|---|
| exports stored | Raw wool · Sacred wood · Ritual components · Processed textiles · Guild-manufactured goods · Legal services (contracts, notarial) | Raw wool · Sacred wood · Ritual components · Processed textiles · Guild-manufactured goods · Legal services (contracts, notarial) |
| imports stored | Iron ore (local iron mines exhausted) · Grain · Salt · Raw hides and animal products · Replacement arms and basic equipment · Incense, ritual oil, and vestment materials · Stolen silver plate · Undeclared wine and oil | Iron ore (local iron mines exhausted) · Grain · Salt · Raw hides and animal products · Replacement arms and basic equipment · Incense, ritual oil, and vestment materials · Stolen silver plate · Undeclared wine and oil |
| exports carrying the band | none | none |
| imports carrying the band | none | none |
| exports printed (tier town) | Raw wool · Sacred wood · Ritual components · Processed textiles · Guild-manufactured goods · Legal services (contracts, notarial) | Raw wool · Sacred wood · Ritual components · Processed textiles · Guild-manufactured goods · Legal services (contracts, notarial) |
| imports printed | Iron ore (local iron mines exhausted) · Grain · Salt · Raw hides and animal products · Replacement arms and basic equipment · Incense, ritual oil, and vestment materials · Stolen silver plate · Undeclared wine and oil | Iron ore (local iron mines exhausted) · Grain · Salt · Raw hides and animal products · Replacement arms and basic equipment · Incense, ritual oil, and vestment materials · Stolen silver plate · Undeclared wine and oil |

## F. THE BAND OVER THE 720, OLD BESIDE NEW

Towns: 720 and 720. Towns whose stored lists differ between the two trees: 0. Towns whose banded entries differ: 98. Entries carrying the band, summed over the towns: 449 old, 547 new.

| Entry carrying the band | Towns, old | Towns, new |
|---|---|---|
| Alchemical reagents, rare minerals, and imported inks | 0 | 8 |
| Alchemical reagents, rare minerals, inks, and binding materials (bulk) | 0 | 4 |
| Cut gemstones | 2 | 2 |
| Dyed cloth | 4 | 0 |
| Exotic imports | 11 | 11 |
| Fine metalwork and jewelry | 0 | 54 |
| Fine metalwork and jewelry (taxed by occupation) | 0 | 2 |
| Fine textiles | 20 | 20 |
| Fine wool cloth | 2 | 2 |
| Gemstones (local gem deposits exhausted) | 0 | 34 |
| Luxury goods | 13 | 13 |
| Luxury manufactured goods | 64 | 64 |
| Luxury manufactured goods (taxed by occupation) | 2 | 2 |
| Luxury materials | 83 | 83 |
| Luxury textiles and exotic goods | 161 | 161 |
| Rare spices and exotic dyes | 71 | 71 |
| Rare spices and exotic dyes (taxed by occupation) | 3 | 3 |
| Raw gemstones | 13 | 13 |

| Each kind of move (entry: band old to new) | Towns |
|---|---|
| Alchemical reagents, rare minerals, and imported inks: no to yes | 8 |
| Alchemical reagents, rare minerals, inks, and binding materials (bulk): no to yes | 4 |
| Dyed cloth: yes to no | 4 |
| Fine metalwork and jewelry (taxed by occupation): no to yes | 2 |
| Fine metalwork and jewelry: no to yes | 54 |
| Gemstones (local gem deposits exhausted): no to yes | 34 |

Towns whose PRINTED lists differ, by tier: none.

