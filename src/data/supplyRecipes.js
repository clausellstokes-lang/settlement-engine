/**
 * data/supplyRecipes.js: THE RECIPES OF SUPPLY, one entry a house of the catalogue by its catalogue id, and the grounds
 * (SUPPLY 1, G2a; the chair's rulings E-83 point 6 (b), E-89 and its ruling of 05:45 UTC on 2026-12-12).
 *
 * A RECIPE writes three lists, each even when empty: `needs` (all of them, three at most; each need a list of goods of
 * src/data/supplyGoods.js, any one of which meets it, in the order the house wants them: the first wanted, the rest
 * stand-ins), `makes` (the goods and services it gives), `doesWorkOf` (the catalogue ids whose work it can do; their
 * recipes are never copied). `facts` says where its facts come from: `tables` (each a row of today's tables naming the
 * house exactly or by its id, held by the test's table of proofs) or `ruled` (by the chair, `ruling` its sentence). An
 * entry with no need or nothing made carries a `ruling` sentence that says why. Ids of a family that do not differ
 * share one written recipe by reference.
 *
 * NOTHING HERE IS A SOURCE. A need's sources are derived by the goods: the grounds that give one of its goods, the houses
 * here that make one, and trade where the good's kind is carried (supplyGoods.js :: CARRIED_KINDS). A handoff is derived
 * where one house makes what another needs. What a house takes and gives is derived too (takesOf, givesOf).
 *
 * THE GROUNDS (R5): one entry a ground of RESOURCE_DATA. `gives` the goods it gives (OWED: proposed in G2b, since today's
 * commodities are tags and not goods); `standsInFor` the grounds it stands in for, from the lines' substitute grounds
 * (SUPPLY_CHAIN_NEEDS :: resourceSubstitutes): for a good both give, the ground stood in for is the one wanted.
 *
 * SUPPLY_RECIPES_OWED: the catalogue ids still without a recipe, waiting on the chair's ruling of G2b's table. It may
 * only shrink.
 *
 * READ BY NOTHING under src: tests/joins/supplyRecipes.test.js and the supply program's tools read it.
 */
import { SUPPLY_GOODS, CARRIED_KINDS } from './supplyGoods.js';

/**
 * @typedef {{
 *   needs: readonly (readonly string[])[],
 *   makes: readonly string[],
 *   doesWorkOf: readonly string[],
 *   facts: 'tables' | 'ruled',
 *   ruling?: string,
 * }} SupplyRecipe
 */
/** @typedef {{ gives: readonly string[], standsInFor: readonly string[] }} SupplyGround */

/** @param {SupplyRecipe} r @returns {Readonly<SupplyRecipe>} */
const recipe = (r) => Object.freeze({
  ...r,
  needs: Object.freeze(r.needs.map((n) => Object.freeze([...n]))),
  makes: Object.freeze([...r.makes]),
  doesWorkOf: Object.freeze([...r.doesWorkOf]),
});

/** @param {string[]} standsInFor @returns {Readonly<SupplyGround>} */
const ground = (standsInFor) => Object.freeze({ gives: Object.freeze([]), standsInFor: Object.freeze(standsInFor) });

// ── THE TABLES' OWN (G2a). The glassblower: RESOURCE_CHAINS.sand names it its only processor, takes glass sand and makes
// windows, bottles and decorative glass. The measure's 66 whole recipes rest on likenesses of names but for four, and
// three of those four were circular (SUPPLY 1's STATE, G2a); every other house waits on G2b.
const GLASSBLOWER = recipe({ needs: [['glass_sand']], makes: ['window_glass', 'glassware', 'decorative_glass'], doesWorkOf: [], facts: 'tables' });

/** One entry a catalogue id. @type {Readonly<Record<string, Readonly<SupplyRecipe>>>} */
export const SUPPLY_RECIPES = Object.freeze({
  glassblower: GLASSBLOWER,
});

/** One entry a ground of RESOURCE_DATA. @type {Readonly<Record<string, Readonly<SupplyGround>>>} */
export const SUPPLY_GROUNDS = Object.freeze({
  alpine_pasture: ground(['grazing_land']),
  ancient_grove: ground(['foraging_areas']),
  ancient_ruins: ground([]),
  camel_herds: ground(['grazing_land']),
  coal_deposits: ground(['iron_deposits']),
  crossroads_position: ground([]),
  date_palms: ground(['grain_fields']),
  deep_harbour: ground([]),
  defended_pass: ground([]),
  desert_salt: ground(['salt_flats']),
  fertile_floodplain: ground(['grain_fields', 'grazing_land']),
  fishing_grounds: ground([]),
  foraging_areas: ground([]),
  gemstone_deposits: ground(['precious_metals']),
  glass_sand: ground([]),
  grain_fields: ground([]),
  grazing_land: ground([]),
  hot_springs: ground([]),
  hot_springs_mineral: ground([]),
  hunting_grounds: ground(['grazing_land']),
  iron_deposits: ground([]),
  magical_node: ground([]),
  managed_forest: ground([]),
  marshlands: ground(['foraging_areas']),
  mountain_timber: ground(['managed_forest']),
  oasis_water: ground([]),
  precious_metals: ground([]),
  river_clay: ground([]),
  river_fish: ground(['fishing_grounds']),
  river_mills: ground([]),
  salt_flats: ground([]),
  shipbuilding_timber: ground(['managed_forest']),
  stone_quarry: ground(['iron_deposits']),
});

/** The catalogue ids still without a recipe; it may only shrink. @type {readonly string[]} */
export const SUPPLY_RECIPES_OWED = Object.freeze([
  'academy_of_magic', 'access_to_external_mill', 'access_to_parish_church', 'advanced_water_infrastructure',
  'adventurers_charter_hall', 'airship_docking_high_magic', 'alchemist_quarter', 'alchemist_shop', 'ale_house',
  'alehouse', 'almshouse', 'annual_fair', 'apothecary', 'apothecary_district', 'apothecary_established',
  'aqueduct_or_water_system', 'assassins_guild', 'assay_office', 'auction_house', 'bakers_5_15', 'bandit_affiliate',
  'banking_district', 'banking_houses', 'bardic_college', 'barge_and_river_transport_company', 'barracks',
  'beast_trainers', 'beekeeper', 'black_market', 'black_market_bazaar', 'blacksmith', 'blacksmiths_3_10',
  'bowyer_fletcher', 'bowyers_fletchers_guild', 'brewer', 'brewery', 'brickmaker', 'brothel',
  'brothel_red_light_district', 'burial_ground', 'burial_grounds_and_charnel_house', 'butchers_3_8',
  'caravan_masters_exchange', 'caravaneer_s_post', 'caravanserai', 'carpenter', 'carpenter_part_time',
  'carpenters_5_15', 'carriers_guild', 'carriers_hiring_hall', 'cartographer_s_guild', 'cartographer_s_workshop',
  'cathedral_10_000_only', 'cemetery_network', 'chandler', 'charcoal_burner', 'charlatan_fortune_tellers',
  'chroniclers_exchange', 'citadel', 'citizen_militia', 'city_administration', 'city_granaries', 'city_hall',
  'city_state_government', 'city_walls_and_gates', 'coaching_inn', 'cobbler', 'cobbler_s_guild', 'colosseum_arena',
  'common_grazing_land', 'communal_root_cellar', 'contract_killer', 'cooper', 'courthouse', 'craft_guilds_100_150',
  'craft_guilds_30_80', 'craft_guilds_5_15', 'customs_house', 'daily_markets', 'dairy_farmer', 'democratic_assembly',
  'district_markets_5_10', 'docks_port_facilities', 'dragon_resident', 'dream_parlors_high_magic', 'druid_circle',
  'dungeon_delving_supply_district', 'dwellings_15_100', 'dwellings_1_8', 'dwellings_5_25', 'dyer',
  'elder_grove_council', 'enchanter_s_shop', 'farmland', 'fence_word_of_mouth', 'fighting_pits', 'fish_market',
  'fisher_s_landing', 'fishing_community', 'fishmonger', 'foundling_home', 'free_company_hall', 'front_businesses',
  'fuller', 'furrier_s_district', 'gambling_den', 'gambling_district', 'gambling_halls', 'garrison',
  'gates_if_walled', 'gladiatorial_school', 'glassmakers', 'golem_workforce', 'graveyard', 'great_cathedral',
  'great_library', 'guild_consortium', 'guild_governance', 'harbour_master_s_office', 'head_of_household_consensus',
  'healer_divine_1st_level', 'hedge_wizard', 'hired_blades', 'hireling_hall', 'hospital_network', 'household_elder',
  'household_levy', 'housing_3500_households', 'housing_500_4000_households', 'housing_75_650_households',
  'human_trafficking_network', 'hunter_s_lodge', 'informal_elder_consensus', 'inn_multiple',
  'inns_and_taverns_district', 'international_trade_center', 'jeweller', 'kidnapping_ring', 'large_prison',
  'listening_post', 'local_fence', 'lord_s_appointee', 'lord_s_reeve', 'lord_s_steward', 'luxury_goods_quarter',
  'mages_district', 'mages_guild', 'major_annual_fairs', 'major_hospital', 'major_monasteries_5_10', 'maltster',
  'market_square', 'massive_prison', 'massive_walls_and_fortifications', 'mayor_and_council', 'mercenary_quarter',
  'merchant_guilds_15_40', 'merchant_guilds_3_8', 'merchant_guilds_50_100', 'merchant_oligarchy',
  'merchant_warehouses', 'message_network_high_magic', 'midwife', 'mill', 'mills_2_5', 'mine', 'mine_open_cast',
  'mint', 'mint_official', 'monastery_or_friary', 'money_changers', 'multiple_adventurers_guilds',
  'multiple_court_buildings', 'multiple_courthouses', 'multiple_criminal_factions', 'multiple_garrisons',
  'multiple_market_squares', 'multiple_monasteries', 'multiple_theaters', 'multiple_water_sources', 'noble_governor',
  'opera_house', 'outlaw_shelter', 'pack_animal_trader', 'palace_government_complex', 'palisade',
  'palisade_or_earthworks', 'parish_burial_grounds', 'parish_church', 'parish_churches_10_30', 'parish_churches_2_5',
  'parish_churches_50_100', 'pawnbroker', 'peat_cutter', 'periodic_market', 'planar_embassy', 'planar_traders',
  'post_relay_station', 'potter', 'priest_resident', 'printing_house', 'professional_city_watch', 'public_bathhouse',
  'red_light_district', 'resident_smith_part_time', 'river_boatyard', 'river_ferry', 'rookery', 'ropemaker',
  'royal_seat', 'sage_s_quarter', 'salt_works', 'sawmill', 'sawmill_commercial', 'scroll_scribe', 'sewage_system',
  'shepherd', 'shepherd_collective', 'shipyard', 'slave_market', 'slave_market_district', 'small_hospital',
  'small_prison_stocks', 'smelter', 'smuggling_network', 'smuggling_operation', 'smuggling_waypoint',
  'specialized_metalworkers', 'stable_district', 'stable_master', 'stable_yard', 'state_granary_complex',
  'stone_quarry', 'street_gang', 'subsistence_farming', 'tailor', 'tailor_s_guild', 'tanner_established', 'tanners',
  'tannery', 'taverns_5_20', 'teleportation_circle', 'thatcher', 'theaters', 'thieves_guild_chapter',
  'thieves_guild_powerful', 'toll_bridge', 'town_council', 'town_crier', 'town_granary', 'town_hall', 'town_walls',
  'town_watch', 'travelers_inn', 'traveling_hedge_wizard', 'traveling_performers', 'undead_labor', 'underground_city',
  'underground_network', 'veteran_s_lodge', 'village_elder', 'village_headman', 'village_musician', 'village_reeve',
  'village_scribe', 'village_watch', 'vintner', 'warden_s_lodge', 'warehouse_district', 'water_source', 'wayside_inn',
  'wayside_shrine', 'waystation', 'weavers_textile_workers', 'weekly_market', 'whisper_market', 'wildfowler',
  'wizard_s_tower', 'woodcarver', 'woodcutter_s_camp', 'workhouse',
]);

/**
 * What a house takes, derived from its needs.
 * @param {Readonly<SupplyRecipe>} r @returns {'supply' | 'none'}
 */
export function takesOf(r) {
  return r.needs.length > 0 ? 'supply' : 'none';
}

/**
 * What a house gives, derived from the kinds of what it makes: `carried` (raw, worked or finished goods), `service`,
 * `condition`, `mixed` (more than one of the three), or `nothing`.
 * @param {Readonly<SupplyRecipe>} r @returns {'carried' | 'service' | 'condition' | 'mixed' | 'nothing'}
 */
export function givesOf(r) {
  /** @type {Set<'carried' | 'service' | 'condition'>} */
  const sorts = new Set();
  for (const key of r.makes) {
    const kind = SUPPLY_GOODS[key]?.kind;
    if (!kind) continue;
    sorts.add(CARRIED_KINDS.includes(kind) ? 'carried' : kind === 'service' ? 'service' : 'condition');
  }
  if (sorts.size === 0) return 'nothing';
  if (sorts.size > 1) return 'mixed';
  return [...sorts][0];
}
