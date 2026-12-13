/**
 * data/entryMakingHouses.js: THE HOUSES THAT MAKE, WIN OR GIVE THE THING AN EXPORT ENTRY NAMES, entry by entry, by
 * catalogue id (ENGINE STEP 11, N-38 and N-39 point 2; the class ruled pair by pair, N-43 point 5, built by ENGINE STEP
 * 13). An export entry holds the chain of each house of the town named here for it, each house once across every entry
 * naming the good, unless a chain of that house already counts for it (`domain/worldPulse/supplyKernel.js ::
 * countMakingHouses`). By catalogue id: no word is matched by its letters. THE CUSTOM HOUSE IS NEVER COUNTED; a native
 * house is read by its id or, where its birth left it unstamped, by its exact catalogue name (N-39 point 2).
 *
 * A PAIR ENTERS WHERE THE HOUSE MAKES, WINS OR GIVES THE THING THE ENTRY ITSELF NAMES (N-43 point 5 (b)): a house
 * upstream of the entry's maker is not its maker; a house of access, of sale, or reached only by its letters does not
 * enter. THE TABLE HOLDS EXPORT ENTRIES AND NOTHING ELSE (N-44 point 3 (b)): a word of the made list takes no row. It
 * grows only by the chair's ruling, pair by pair.
 *
 * EVERY PAIR IS TIED TO THE EXPORT WRITER BY EXECUTION (N-43 point 5 (d); `tests/joins/listEntryGoodsKeyed.test.js`):
 * there is a roster on which the writer writes the entry WITH the house and does not write it WITHOUT it, the land at
 * hand, the entry's other gates opened by the companions `ENTRY_MAKING_COMPANIONS` names beside the pair. Where it
 * names none, THE HOUSE ALONE is the tie; it names companions only where the house alone does not tie. A pair that
 * ties neither way is not entered.
 */
/** @type {Readonly<Record<string, readonly string[]>>} */
export const ENTRY_MAKING_HOUSES = Object.freeze({
  'Advanced weapons and armor': Object.freeze(['blacksmiths_3_10', 'specialized_metalworkers']),
  'Airship freight services (cargo, mooring)': Object.freeze(['airship_docking_high_magic']),
  'Alchemical reagents': Object.freeze(['alchemist_quarter', 'alchemist_shop']),
  'Alchemical trade (potions, reagents)': Object.freeze(['alchemist_quarter', 'alchemist_shop']),
  'Arcane reagents': Object.freeze(['alchemist_quarter', 'alchemist_shop']),
  'Arcane services (identification, enchanting)': Object.freeze(['academy_of_magic', 'mages_guild']),
  'Arrows (sheaf)': Object.freeze(['bowyer_fletcher', 'bowyers_fletchers_guild']),
  'Baked goods': Object.freeze(['bakers_5_15']),
  'Barrels and containers': Object.freeze(['cooper']),
  'Basic metalwork': Object.freeze(['blacksmith', 'blacksmiths_3_10']),
  'Books and manuscripts': Object.freeze(['major_monasteries_5_10', 'monastery_or_friary', 'multiple_monasteries', 'printing_house', 'sage_s_quarter', 'scroll_scribe', 'village_scribe']),
  'Boots and shoes': Object.freeze(['cobbler', 'cobbler_s_guild']),
  'Bows and crossbows': Object.freeze(['bowyer_fletcher', 'bowyers_fletchers_guild']),
  'Camel leather': Object.freeze(['tanner_established', 'tanners', 'tannery']),
  'Charcoal': Object.freeze(['charcoal_burner']),
  'Coin minting': Object.freeze(['mint', 'mint_official']),
  'Cultural tourism revenue': Object.freeze(['bardic_college', 'colosseum_arena', 'multiple_theaters', 'opera_house']),
  'Cut gemstones': Object.freeze(['jeweller']),
  'Dairy products': Object.freeze(['dairy_farmer']),
  'Dyed cloth': Object.freeze(['dyer']),
  'Educational services (degrees, training)': Object.freeze(['academy_of_magic']),
  'Financial services (letters of credit)': Object.freeze(['banking_district', 'banking_houses', 'money_changers']),
  'Fine metalwork and jewelry': Object.freeze(['specialized_metalworkers']),
  'Fine textiles': Object.freeze(['tailor', 'tailor_s_guild', 'weavers_textile_workers']),
  'Fine wool cloth': Object.freeze(['fuller', 'weavers_textile_workers']),
  'Finished clothing': Object.freeze(['tailor', 'tailor_s_guild']),
  'Fired brick': Object.freeze(['brickmaker']),
  'Fish oil': Object.freeze(['fisher_s_landing', 'fishing_community']),
  'Flour and meal': Object.freeze(['mill', 'mills_2_5']),
  'Freshwater catch': Object.freeze(['fisher_s_landing', 'fishing_community']),
  'Fulled cloth': Object.freeze(['fuller']),
  'Furs and pelts': Object.freeze(['furrier_s_district', 'hunter_s_lodge']),
  'Game meat': Object.freeze(['hunter_s_lodge', 'wildfowler']),
  'Glass blanks': Object.freeze(['glassblower', 'glassmakers']),
  'Glassware': Object.freeze(['glassblower', 'glassmakers']),
  'Hardwood beams': Object.freeze(['carpenter', 'carpenter_part_time', 'carpenters_5_15']),
  'Hewn timber': Object.freeze(['carpenter', 'carpenter_part_time', 'carpenters_5_15', 'sawmill', 'sawmill_commercial']),
  'Hunting trophies': Object.freeze(['hunter_s_lodge']),
  'Iron ore': Object.freeze(['mine', 'mine_open_cast']),
  'Jewellery': Object.freeze(['jeweller']),
  'Leather goods': Object.freeze(['cobbler', 'cobbler_s_guild']),
  'Legal services (contracts, notarial)': Object.freeze(['courthouse', 'multiple_court_buildings', 'multiple_courthouses']),
  'Luxury goods': Object.freeze(['jeweller']),
  'Magical services': Object.freeze(['hedge_wizard', 'traveling_hedge_wizard', 'wizard_s_tower']),
  'Maritime trade access': Object.freeze(['docks_port_facilities']),
  'Military contract services': Object.freeze(['free_company_hall', 'hired_blades', 'mercenary_quarter']),
  'Milled flour': Object.freeze(['mill', 'mills_2_5']),
  'Milled lumber': Object.freeze(['sawmill', 'sawmill_commercial']),
  'Milled timber': Object.freeze(['sawmill', 'sawmill_commercial']),
  'Ocean-going vessels': Object.freeze(['shipyard']),
  'Pilgrim hospitality': Object.freeze(['ale_house', 'alehouse', 'caravanserai', 'coaching_inn', 'inn_multiple', 'inns_and_taverns_district', 'taverns_5_20', 'travelers_inn', 'wayside_inn', 'waystation']),
  'Pilgrimage & religious tourism': Object.freeze(['cathedral_10_000_only', 'great_cathedral', 'major_monasteries_5_10', 'monastery_or_friary']),
  'Pine planks': Object.freeze(['sawmill', 'sawmill_commercial']),
  'Planar trade access': Object.freeze(['planar_traders', 'planar_embassy']),
  'Pottery and ceramics': Object.freeze(['potter']),
  'Precious metals': Object.freeze(['mine', 'mine_open_cast', 'smelter']),
  'Processed grain': Object.freeze(['mill', 'mills_2_5']),
  'Processed textiles': Object.freeze(['fuller', 'weavers_textile_workers']),
  'Quality tools and weapons': Object.freeze(['blacksmith', 'blacksmiths_3_10', 'resident_smith_part_time', 'specialized_metalworkers']),
  'Quarried stone': Object.freeze(['stone_quarry']),
  'Rare texts': Object.freeze(['sage_s_quarter']),
  'Raw gemstones': Object.freeze(['mine', 'mine_open_cast']),
  'River barges': Object.freeze(['river_boatyard', 'shipyard']),
  'River craft': Object.freeze(['river_boatyard', 'shipyard']),
  'River fish': Object.freeze(['fisher_s_landing', 'fishing_community']),
  'Roof tiles': Object.freeze(['brickmaker']),
  'Saddles and harness': Object.freeze(['cobbler', 'cobbler_s_guild']),
  'Salt for preservation': Object.freeze(['salt_works']),
  'Salted fish': Object.freeze(['fisher_s_landing', 'fishing_community']),
  'Scholarly services (research access, rare texts)': Object.freeze(['great_library', 'sage_s_quarter']),
  'Sea salt': Object.freeze(['salt_works']),
  'Ship construction': Object.freeze(['river_boatyard', 'shipyard']),
  'Ship passage': Object.freeze(['docks_port_facilities']),
  'Shipbuilding timber': Object.freeze(['sawmill', 'sawmill_commercial']),
  'Smoked seafood': Object.freeze(['fisher_s_landing', 'fishing_community']),
  'Toll revenue': Object.freeze(['city_walls_and_gates', 'customs_house', 'gates_if_walled', 'toll_bridge']),
  'Waterborne freight services (cargo, pilotage)': Object.freeze(['docks_port_facilities']),
  'Weapons and armour': Object.freeze(['blacksmith', 'blacksmiths_3_10']),
  'Window glass': Object.freeze(['glassblower', 'glassmakers']),
});

/**
 * THE WALKER'S COMPANIONS (N-43 point 5 (d)): for a pair of `ENTRY_MAKING_HOUSES` whose house alone does not make the
 * writer write the entry, the houses, by catalogue id, that open the entry's other gates on the roster that ties it.
 * Read by the walker alone; the kernel counts the pair's house and never its companions.
 * @type {Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>}
 */
export const ENTRY_MAKING_COMPANIONS = Object.freeze({
  'Airship freight services (cargo, mooring)': Object.freeze({ airship_docking_high_magic: Object.freeze(['docks_port_facilities']) }),
  'Barrels and containers': Object.freeze({ cooper: Object.freeze(['sawmill']) }),
  'Books and manuscripts': Object.freeze({ major_monasteries_5_10: Object.freeze(['glassblower']), monastery_or_friary: Object.freeze(['glassblower']), multiple_monasteries: Object.freeze(['glassblower']), scroll_scribe: Object.freeze(['glassblower']), village_scribe: Object.freeze(['glassblower']) }),
  'Boots and shoes': Object.freeze({ cobbler: Object.freeze(['tannery']), cobbler_s_guild: Object.freeze(['tannery']) }),
  'Camel leather': Object.freeze({ tanner_established: Object.freeze(['stable_yard']), tanners: Object.freeze(['stable_yard']), tannery: Object.freeze(['stable_yard']) }),
  'Coin minting': Object.freeze({ mint: Object.freeze(['mine_open_cast']), mint_official: Object.freeze(['mine_open_cast']) }),
  'Fine textiles': Object.freeze({ tailor: Object.freeze(['luxury_goods_quarter']), tailor_s_guild: Object.freeze(['luxury_goods_quarter']), weavers_textile_workers: Object.freeze(['luxury_goods_quarter']) }),
  'Fulled cloth': Object.freeze({ fuller: Object.freeze(['maltster']) }),
  'Jewellery': Object.freeze({ jeweller: Object.freeze(['mine_open_cast']) }),
  'Leather goods': Object.freeze({ cobbler: Object.freeze(['tannery']), cobbler_s_guild: Object.freeze(['tannery']) }),
  'Luxury goods': Object.freeze({ jeweller: Object.freeze(['mine_open_cast']) }),
  'Military contract services': Object.freeze({ free_company_hall: Object.freeze(['multiple_garrisons']), hired_blades: Object.freeze(['multiple_garrisons']) }),
  'River craft': Object.freeze({ shipyard: Object.freeze(['barge_and_river_transport_company']) }),
  'Saddles and harness': Object.freeze({ cobbler: Object.freeze(['tannery']), cobbler_s_guild: Object.freeze(['tannery']) }),
  'Ship construction': Object.freeze({ river_boatyard: Object.freeze(['harbour_master_s_office']) }),
});
