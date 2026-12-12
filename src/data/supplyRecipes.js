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
 * G2b (SUPPLY 2; the chair's rulings E-92 point 3 and E-94 point 5) adds four closed fields to a recipe: `wins` (the
 * grounds whose goods the house wins, any one serves; it counts as one of the three needs; the house makes what that
 * ground gives here, by derivation, and its `makes` lists only what it adds, as the quarry's cut stone); `uses` (at most
 * three lists, ordered like a need: what the house takes where it is made here and NEVER BUYS; it is never brought in,
 * never makes the house short and never stops a sale); `tradeHouse` (true: the one shape of a house whose work is
 * trade itself; it gives a service and takes no good of the trade). No house needs or uses what it makes.
 *
 * THE GROUNDS (R5): one entry a ground of RESOURCE_DATA. `gives` the goods it gives (G2b batch 1, ruled E-94 point 5;
 * a ground gives its goods with no house that wins it, and a terrain gives none); `standsInFor` the grounds it stands
 * in for, from the lines' substitute grounds (SUPPLY_CHAIN_NEEDS :: resourceSubstitutes), but a pair whose grounds share
 * no good, which stands in for nothing (four, removed by E-94 point 5): for a good both give, the ground stood in for is
 * the one wanted.
 *
 * SUPPLY_PLACE_GIVES: the facts of the place that give a condition (E-90 point 5, accepted in form; E-94 point 5):
 * `water:river`, `water:coast` (facts/water.js :: waterOf, as economy/viability.js :: deriveWaterDependencyAnalysis
 * reads water for a works), `route:<road|river|port|crossroads>` (facts/terrain.js :: tradeRouteOf). A condition's
 * other sources are the grounds' `gives` and a recipe's `makes` (the water rows).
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
 *   wins?: readonly string[],
 *   uses?: readonly (readonly string[])[],
 *   tradeHouse?: true,
 * }} SupplyRecipe
 */
/** @typedef {{ gives: readonly string[], standsInFor: readonly string[] }} SupplyGround */

/** @param {SupplyRecipe} r @returns {Readonly<SupplyRecipe>} */
const recipe = (r) => Object.freeze({
  ...r,
  ...(r.wins ? { wins: Object.freeze([...r.wins]) } : {}),
  ...(r.uses ? { uses: Object.freeze(r.uses.map((n) => Object.freeze([...n]))) } : {}),
  needs: Object.freeze(r.needs.map((n) => Object.freeze([...n]))),
  makes: Object.freeze([...r.makes]),
  doesWorkOf: Object.freeze([...r.doesWorkOf]),
});

/** @param {string[]} gives @param {string[]} standsInFor @returns {Readonly<SupplyGround>} */
const ground = (gives, standsInFor) => Object.freeze({ gives: Object.freeze(gives), standsInFor: Object.freeze(standsInFor) });

// ── THE TABLES' OWN (G2a). The glassblower: RESOURCE_CHAINS.sand names it its only processor, takes glass sand and makes
// windows, bottles and decorative glass. The measure's 66 whole recipes rest on likenesses of names but for four, and
// three of those four were circular (SUPPLY 1's STATE, G2a); every other house waits on G2b.
const GLASSBLOWER = recipe({ needs: [['glass_sand']], makes: ['window_glass', 'glassware', 'decorative_glass'], doesWorkOf: [], facts: 'tables' });

// ── G2b BATCH 1, RULED (E-94 point 5): the owner's sample city, the seven cases, the houses of trade. One const a
// written recipe; an id that shares one names its const. The rows and each fact's mark:
// docs/chair/2026-12-11/eighteenth/supply/data/G2b-batch1.tsv.
const R_ALCHEMIST_QUARTER = recipe({ needs: [['herbs'], ['precious_metals', 'bar_iron']], makes: ['alchemical_products', 'potions', 'reagents'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_ALMSHOUSE = recipe({ needs: [['grain', 'bread']], makes: ['worship'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_APOTHECARY_DISTRICT = recipe({ uses: [['honey']], needs: [['herbs']], makes: ['medicines', 'herbal_remedies', 'healing'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_AQUEDUCT_OR_WATER_SYSTEM = recipe({ needs: [], makes: ['fresh_water'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a water row: it draws the place\'s water' });
const R_ASSAY_OFFICE = recipe({ uses: [['precious_metals', 'precious_ore']], needs: [], makes: ['assay_certificates'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: an assay: its work depends on no supply' });
const R_BAKERS_5_15 = recipe({ uses: [['charcoal', 'firewood']], needs: [['flour', 'grain']], makes: ['bread'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_BANKING_HOUSES = recipe({ needs: [['precious_metals']], makes: ['finance'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_BARDIC_COLLEGE = recipe({ needs: [], makes: ['teaching', 'entertainment'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: music and teaching: instruments have no good' });
const R_BEAST_TRAINERS = recipe({ uses: [['meat', 'animal_feed']], needs: [['livestock', 'draft_horses']], makes: ['trained_horses', 'hunting_dogs', 'trained_falcons'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_BLACK_MARKET = recipe({ needs: [], makes: ['crime'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a market of crime: no house of crime makes a carried good' });
const R_BOWYERS_FLETCHERS_GUILD = recipe({ needs: [['yew_wood', 'bow_staves'], ['ash_wood', 'arrow_shafts'], ['feathers']], makes: ['bows', 'arrows', 'crossbow_bolts'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_BROTHEL_RED_LIGHT_DISTRICT = recipe({ uses: [['wine', 'ale', 'beer']], needs: [], makes: ['entertainment'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: its work depends on no supply' });
const R_BURIAL_GROUNDS_AND_CHARNEL_HOUSE = recipe({ needs: [], makes: ['worship'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a ground of the dead: its work takes no carried supply' });
const R_BUTCHERS_3_8 = recipe({ needs: [['livestock', 'game_meat']], makes: ['meat', 'raw_hides', 'tallow'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CARAVAN_MASTERS_EXCHANGE = recipe({ needs: [['trade_access'], ['finance']], makes: ['commerce', 'transport'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_CARAVANEER_S_POST = recipe({ needs: [['trade_access']], makes: ['commerce', 'transport'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_CARAVANSERAI = recipe({ needs: [['trade_access'], ['animal_feed', 'grain']], makes: ['hospitality', 'commerce'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_CARPENTERS_5_15 = recipe({ needs: [['sawn_timber', 'timber']], makes: ['building', 'furniture'], doesWorkOf: ['cooper'], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CARTOGRAPHER_S_GUILD = recipe({ needs: [['paper']], makes: ['maps'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CHANDLER = recipe({ needs: [['tallow', 'beeswax']], makes: ['candles', 'soap'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CHARCOAL_BURNER = recipe({ needs: [['timber', 'firewood']], makes: ['charcoal'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CITADEL = recipe({ needs: [['cut_stone', 'stone'], ['arms', 'bar_iron'], ['grain', 'bread']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CITY_GRANARIES = recipe({ needs: [['grain']], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a store: it hands on the grain it takes, unchanged' });
const R_CITY_HALL = recipe({ uses: [['paper']], needs: [], makes: ['governance', 'justice'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: rule and record: its work depends on no supply' });
const R_CITY_WALLS_AND_GATES = recipe({ needs: [['cut_stone', 'stone']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_COACHING_INN = recipe({ needs: [['ale', 'beer', 'wine', 'grain'], ['grain', 'bread', 'meat'], ['animal_feed', 'grain']], makes: ['hospitality', 'transport'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_COBBLER_S_GUILD = recipe({ needs: [['leather']], makes: ['boots'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_COOPER = recipe({ needs: [['timber', 'sawn_timber']], makes: ['barrels'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CRAFT_GUILDS_30_80 = recipe({ needs: [['precious_metals'], ['glass']], makes: ['mirrors', 'decorative_items'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CUSTOMS_HOUSE = recipe({ needs: [['trade_access']], makes: ['tolls'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_DAILY_MARKETS = recipe({ needs: [], makes: ['commerce'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5: a market of the town\'s own exchange: it takes no carried supply and needs no road' });
const R_DOCKS_PORT_FACILITIES = recipe({ needs: [['timber', 'sawn_timber', 'ship_timber']], makes: ['transport', 'building'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_DUNGEON_DELVING_SUPPLY_DISTRICT = recipe({ uses: [['rope']], needs: [['arms', 'bar_iron'], ['precious_metals']], makes: ['fine_arms', 'hunting_equipment'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_ENCHANTER_S_SHOP = recipe({ uses: [['gems', 'precious_metals']], needs: [['reagents']], makes: ['magic'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_FISH_MARKET = recipe({ needs: [['fish', 'salted_fish']], makes: ['commerce'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_FRONT_BUSINESSES = recipe({ needs: [], makes: ['crime'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: covers for crime: no carried supply of their own' });
const R_FULLER = recipe({ needs: [['cloth']], makes: ['finished_cloth'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_FURRIER_S_DISTRICT = recipe({ needs: [['furs']], makes: ['clothing'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_GARRISON = recipe({ needs: [['grain', 'bread', 'meat'], ['arms', 'bar_iron'], ['charcoal', 'coal']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_GUILD_CONSORTIUM = recipe({ needs: [], makes: ['governance'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a body of guild masters: rule takes no carried supply' });
const R_HIRED_BLADES = recipe({ uses: [['arms']], needs: [], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: fighters for hire: their work depends on no supply' });
const R_HOUSING_500_4000_HOUSEHOLDS = recipe({ needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a dwelling: no supply and nothing made (E-89)' });
const R_INNS_AND_TAVERNS_DISTRICT = recipe({ needs: [['ale', 'beer', 'wine', 'grain'], ['grain', 'bread', 'meat']], makes: ['hospitality'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_INTERNATIONAL_TRADE_CENTER = recipe({ needs: [['trade_access', 'harbour']], makes: ['commerce', 'finance'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_LUXURY_GOODS_QUARTER = recipe({ needs: [['precious_metals'], ['gems', 'cut_gems'], ['fine_cloth']], makes: ['jewellery', 'clothing', 'decorative_items'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_MAJOR_ANNUAL_FAIRS = recipe({ needs: [['trade_access'], ['finance']], makes: ['commerce'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_MERCHANT_GUILDS_15_40 = recipe({ needs: [['trade_access']], makes: ['commerce'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_MILL = recipe({ needs: [['grain']], makes: ['flour'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_MILLS_2_5 = recipe({ needs: [['grain'], ['water_power']], makes: ['flour'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_MULTIPLE_ADVENTURERS_GUILDS = recipe({ uses: [['arms', 'fine_arms'], ['potions', 'herbal_remedies']], needs: [], makes: ['adventuring', 'defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: adventurers: their work depends on no supply' });
const R_MULTIPLE_COURTHOUSES = recipe({ uses: [['paper']], needs: [], makes: ['justice'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: courts: their work depends on no supply' });
const R_MULTIPLE_CRIMINAL_FACTIONS = recipe({ needs: [], makes: ['crime'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: gangs: their work takes no carried supply' });
const R_MULTIPLE_MONASTERIES = recipe({ uses: [['candles', 'incense'], ['paper']], needs: [], makes: ['worship', 'books', 'healing'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a house of prayer: its work depends on no supply' });
const R_PARISH_CHURCHES_10_30 = recipe({ uses: [['candles', 'incense']], needs: [], makes: ['worship'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a house of prayer: its work depends on no supply' });
const R_POST_RELAY_STATION = recipe({ needs: [['draft_horses'], ['animal_feed', 'grain']], makes: ['information'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_POTTER = recipe({ needs: [['clay'], ['firewood', 'peat', 'charcoal']], makes: ['pottery'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_PROFESSIONAL_CITY_WATCH = recipe({ needs: [['arms', 'bar_iron'], ['charcoal', 'coal', 'firewood']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_PUBLIC_BATHHOUSE = recipe({ uses: [['firewood', 'charcoal', 'coal']], needs: [['fresh_water']], makes: ['hospitality'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_RIVER_BOATYARD = recipe({ needs: [['ship_timber', 'sawn_timber', 'timber'], ['rope']], makes: ['river_craft', 'fishing_boats'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_RIVER_FERRY = recipe({ uses: [['river_craft']], needs: [], makes: ['transport'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a crossing: its work depends on no supply' });
const R_ROOKERY = recipe({ uses: [['grain']], needs: [], makes: ['information'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a loft of message birds: its work depends on no supply' });
const R_SAGE_S_QUARTER = recipe({ uses: [['rare_texts']], needs: [['paper', 'paper_materials']], makes: ['teaching', 'books', 'information'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_SAWMILL_COMMERCIAL = recipe({ needs: [['timber', 'ship_timber']], makes: ['sawn_timber'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_SCROLL_SCRIBE = recipe({ needs: [['paper'], ['reagents']], makes: ['magic'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_SEWAGE_SYSTEM = recipe({ needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: drainage under the streets: nothing taken, nothing carried out' });
const R_SPECIALIZED_METALWORKERS = recipe({ needs: [['bar_iron', 'iron_ore'], ['charcoal', 'coal'], ['precious_metals']], makes: ['fine_arms', 'arms', 'jewellery'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_STABLE_DISTRICT = recipe({ needs: [['animal_feed', 'grain'], ['draft_horses', 'livestock']], makes: ['hospitality', 'transport'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_STONE_QUARRY = recipe({ wins: ['stone_quarry'], needs: [], makes: ['cut_stone'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_TAILOR_S_GUILD = recipe({ needs: [['finished_cloth', 'cloth']], makes: ['clothing', 'livery'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_TANNERY = recipe({ needs: [['raw_hides'], ['fresh_water']], makes: ['leather'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_TOLL_BRIDGE = recipe({ uses: [['stone', 'timber']], needs: [['trade_access']], makes: ['tolls'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_TOWN_CRIER = recipe({ needs: [], makes: ['information'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a voice in the square: it takes no carried supply' });
const R_WAREHOUSE_DISTRICT = recipe({ needs: [['trade_access']], makes: ['transport'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_WEAVERS_TEXTILE_WORKERS = recipe({ needs: [['wool', 'flax']], makes: ['cloth'], doesWorkOf: ['tailor_s_guild', 'dyer'], facts: 'ruled', ruling: 'E-94 point 5' });
const R_WIZARD_S_TOWER = recipe({ uses: [['paper', 'books']], needs: [['ley_line'], ['reagents']], makes: ['magic', 'teaching'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_WORKHOUSE = recipe({ needs: [['grain', 'bread']], makes: ['labour'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });

/** One entry a catalogue id. @type {Readonly<Record<string, Readonly<SupplyRecipe>>>} */
export const SUPPLY_RECIPES = Object.freeze({
  glassblower: GLASSBLOWER,
  alchemist_quarter: R_ALCHEMIST_QUARTER,
  almshouse: R_ALMSHOUSE,
  annual_fair: R_MERCHANT_GUILDS_15_40,
  apothecary_district: R_APOTHECARY_DISTRICT,
  aqueduct_or_water_system: R_AQUEDUCT_OR_WATER_SYSTEM,
  assay_office: R_ASSAY_OFFICE,
  auction_house: R_DAILY_MARKETS,
  bakers_5_15: R_BAKERS_5_15,
  banking_houses: R_BANKING_HOUSES,
  bardic_college: R_BARDIC_COLLEGE,
  beast_trainers: R_BEAST_TRAINERS,
  black_market: R_BLACK_MARKET,
  bowyers_fletchers_guild: R_BOWYERS_FLETCHERS_GUILD,
  brothel_red_light_district: R_BROTHEL_RED_LIGHT_DISTRICT,
  burial_grounds_and_charnel_house: R_BURIAL_GROUNDS_AND_CHARNEL_HOUSE,
  butchers_3_8: R_BUTCHERS_3_8,
  caravan_masters_exchange: R_CARAVAN_MASTERS_EXCHANGE,
  caravaneer_s_post: R_CARAVANEER_S_POST,
  caravanserai: R_CARAVANSERAI,
  carpenters_5_15: R_CARPENTERS_5_15,
  cartographer_s_guild: R_CARTOGRAPHER_S_GUILD,
  chandler: R_CHANDLER,
  charcoal_burner: R_CHARCOAL_BURNER,
  citadel: R_CITADEL,
  city_granaries: R_CITY_GRANARIES,
  city_hall: R_CITY_HALL,
  city_walls_and_gates: R_CITY_WALLS_AND_GATES,
  coaching_inn: R_COACHING_INN,
  cobbler: R_COBBLER_S_GUILD,
  cobbler_s_guild: R_COBBLER_S_GUILD,
  cooper: R_COOPER,
  craft_guilds_30_80: R_CRAFT_GUILDS_30_80,
  customs_house: R_CUSTOMS_HOUSE,
  daily_markets: R_DAILY_MARKETS,
  district_markets_5_10: R_DAILY_MARKETS,
  docks_port_facilities: R_DOCKS_PORT_FACILITIES,
  dungeon_delving_supply_district: R_DUNGEON_DELVING_SUPPLY_DISTRICT,
  enchanter_s_shop: R_ENCHANTER_S_SHOP,
  fish_market: R_FISH_MARKET,
  front_businesses: R_FRONT_BUSINESSES,
  fuller: R_FULLER,
  furrier_s_district: R_FURRIER_S_DISTRICT,
  garrison: R_GARRISON,
  guild_consortium: R_GUILD_CONSORTIUM,
  hired_blades: R_HIRED_BLADES,
  housing_500_4000_households: R_HOUSING_500_4000_HOUSEHOLDS,
  inns_and_taverns_district: R_INNS_AND_TAVERNS_DISTRICT,
  international_trade_center: R_INTERNATIONAL_TRADE_CENTER,
  luxury_goods_quarter: R_LUXURY_GOODS_QUARTER,
  major_annual_fairs: R_MAJOR_ANNUAL_FAIRS,
  market_square: R_DAILY_MARKETS,
  merchant_guilds_15_40: R_MERCHANT_GUILDS_15_40,
  merchant_guilds_3_8: R_MERCHANT_GUILDS_15_40,
  merchant_guilds_50_100: R_MERCHANT_GUILDS_15_40,
  merchant_warehouses: R_WAREHOUSE_DISTRICT,
  mill: R_MILL,
  mills_2_5: R_MILLS_2_5,
  multiple_adventurers_guilds: R_MULTIPLE_ADVENTURERS_GUILDS,
  multiple_courthouses: R_MULTIPLE_COURTHOUSES,
  multiple_criminal_factions: R_MULTIPLE_CRIMINAL_FACTIONS,
  multiple_market_squares: R_DAILY_MARKETS,
  multiple_monasteries: R_MULTIPLE_MONASTERIES,
  parish_churches_10_30: R_PARISH_CHURCHES_10_30,
  periodic_market: R_DAILY_MARKETS,
  post_relay_station: R_POST_RELAY_STATION,
  potter: R_POTTER,
  professional_city_watch: R_PROFESSIONAL_CITY_WATCH,
  public_bathhouse: R_PUBLIC_BATHHOUSE,
  river_boatyard: R_RIVER_BOATYARD,
  river_ferry: R_RIVER_FERRY,
  rookery: R_ROOKERY,
  sage_s_quarter: R_SAGE_S_QUARTER,
  sawmill_commercial: R_SAWMILL_COMMERCIAL,
  scroll_scribe: R_SCROLL_SCRIBE,
  sewage_system: R_SEWAGE_SYSTEM,
  specialized_metalworkers: R_SPECIALIZED_METALWORKERS,
  stable_district: R_STABLE_DISTRICT,
  stone_quarry: R_STONE_QUARRY,
  tailor_s_guild: R_TAILOR_S_GUILD,
  tanner_established: R_TANNERY,
  tanners: R_TANNERY,
  tannery: R_TANNERY,
  toll_bridge: R_TOLL_BRIDGE,
  town_crier: R_TOWN_CRIER,
  warehouse_district: R_WAREHOUSE_DISTRICT,
  weavers_textile_workers: R_WEAVERS_TEXTILE_WORKERS,
  weekly_market: R_DAILY_MARKETS,
  wizard_s_tower: R_WIZARD_S_TOWER,
  workhouse: R_WORKHOUSE,
});

/** One entry a ground of RESOURCE_DATA. @type {Readonly<Record<string, Readonly<SupplyGround>>>} */
export const SUPPLY_GROUNDS = Object.freeze({
  alpine_pasture: ground(['wool', 'livestock', 'dairy', 'raw_hides', 'pasture'], ['grazing_land']),
  ancient_grove: ground(['herbs', 'honey', 'sacred_wood', 'ritual_components'], ['foraging_areas']),
  ancient_ruins: ground(['recovered_artefacts', 'rare_texts'], []),
  camel_herds: ground(['camels', 'livestock', 'dairy', 'wool', 'raw_hides'], ['grazing_land']),
  coal_deposits: ground(['coal', 'peat'], []),
  crossroads_position: ground(['trade_access'], []),
  date_palms: ground(['dates', 'palm_products'], []),
  deep_harbour: ground(['harbour', 'sea_access'], []),
  defended_pass: ground(['mountain_pass', 'strategic_position', 'trade_access'], []),
  desert_salt: ground(['salt'], ['salt_flats']),
  fertile_floodplain: ground(['grain', 'livestock', 'farmland'], ['grain_fields', 'grazing_land']),
  fishing_grounds: ground(['fish'], []),
  foraging_areas: ground(['herbs', 'honey', 'beeswax'], []),
  gemstone_deposits: ground(['gems'], []),
  glass_sand: ground(['glass_sand', 'sand'], []),
  grain_fields: ground(['grain', 'flax', 'hops', 'farmland'], []),
  grazing_land: ground(['livestock', 'wool', 'dairy', 'raw_hides', 'pasture'], []),
  hot_springs: ground(['hot_springs', 'healing_waters'], []),
  hot_springs_mineral: ground(['hot_springs', 'mineral_salts', 'alum', 'sulfur'], []),
  hunting_grounds: ground(['game_meat', 'furs', 'raw_hides', 'hunting_trophies', 'feathers'], ['grazing_land']),
  iron_deposits: ground(['iron_ore'], []),
  magical_node: ground(['ley_line', 'arcane_energy', 'reagents'], []),
  managed_forest: ground(['timber', 'firewood', 'yew_wood', 'ash_wood'], []),
  marshlands: ground(['reeds', 'peat', 'waterfowl', 'herbs', 'honey'], ['foraging_areas']),
  mountain_timber: ground(['timber', 'firewood'], ['managed_forest']),
  oasis_water: ground(['fresh_water', 'dates'], []),
  precious_metals: ground(['precious_ore'], []),
  river_clay: ground(['clay'], []),
  river_fish: ground(['fish'], ['fishing_grounds']),
  river_mills: ground(['water_power'], []),
  salt_flats: ground(['salt'], []),
  shipbuilding_timber: ground(['ship_timber', 'timber'], ['managed_forest']),
  stone_quarry: ground(['stone'], []),
});

/** The catalogue ids still without a recipe; it may only shrink. @type {readonly string[]} */
export const SUPPLY_RECIPES_OWED = Object.freeze([
  'academy_of_magic', 'access_to_external_mill', 'access_to_parish_church', 'advanced_water_infrastructure',
  'adventurers_charter_hall', 'airship_docking_high_magic', 'alchemist_shop', 'ale_house', 'alehouse', 'apothecary',
  'apothecary_established', 'assassins_guild', 'bandit_affiliate', 'banking_district',
  'barge_and_river_transport_company', 'barracks', 'beekeeper', 'black_market_bazaar', 'blacksmith', 'blacksmiths_3_10',
  'bowyer_fletcher', 'brewer', 'brewery', 'brickmaker', 'brothel', 'burial_ground', 'carpenter', 'carpenter_part_time',
  'carriers_guild', 'carriers_hiring_hall', 'cartographer_s_workshop', 'cathedral_10_000_only', 'cemetery_network',
  'charlatan_fortune_tellers', 'chroniclers_exchange', 'citizen_militia', 'city_administration',
  'city_state_government', 'colosseum_arena', 'common_grazing_land', 'communal_root_cellar', 'contract_killer',
  'courthouse', 'craft_guilds_100_150', 'craft_guilds_5_15', 'dairy_farmer', 'democratic_assembly', 'dragon_resident',
  'dream_parlors_high_magic', 'druid_circle', 'dwellings_15_100', 'dwellings_1_8', 'dwellings_5_25', 'dyer',
  'elder_grove_council', 'farmland', 'fence_word_of_mouth', 'fighting_pits', 'fisher_s_landing', 'fishing_community',
  'fishmonger', 'foundling_home', 'free_company_hall', 'gambling_den', 'gambling_district', 'gambling_halls',
  'gates_if_walled', 'gladiatorial_school', 'glassmakers', 'golem_workforce', 'graveyard', 'great_cathedral',
  'great_library', 'guild_governance', 'harbour_master_s_office', 'head_of_household_consensus',
  'healer_divine_1st_level', 'hedge_wizard', 'hireling_hall', 'hospital_network', 'household_elder', 'household_levy',
  'housing_3500_households', 'housing_75_650_households', 'human_trafficking_network', 'hunter_s_lodge',
  'informal_elder_consensus', 'inn_multiple', 'jeweller', 'kidnapping_ring', 'large_prison', 'listening_post',
  'local_fence', 'lord_s_appointee', 'lord_s_reeve', 'lord_s_steward', 'mages_district', 'mages_guild',
  'major_hospital', 'major_monasteries_5_10', 'maltster', 'massive_prison', 'massive_walls_and_fortifications',
  'mayor_and_council', 'mercenary_quarter', 'merchant_oligarchy', 'message_network_high_magic', 'midwife', 'mine',
  'mine_open_cast', 'mint', 'mint_official', 'monastery_or_friary', 'money_changers', 'multiple_court_buildings',
  'multiple_garrisons', 'multiple_theaters', 'multiple_water_sources', 'noble_governor', 'opera_house',
  'outlaw_shelter', 'pack_animal_trader', 'palace_government_complex', 'palisade', 'palisade_or_earthworks',
  'parish_burial_grounds', 'parish_church', 'parish_churches_2_5', 'parish_churches_50_100', 'pawnbroker',
  'peat_cutter', 'planar_embassy', 'planar_traders', 'priest_resident', 'printing_house', 'red_light_district',
  'resident_smith_part_time', 'ropemaker', 'royal_seat', 'salt_works', 'sawmill', 'shepherd', 'shepherd_collective',
  'shipyard', 'slave_market', 'slave_market_district', 'small_hospital', 'small_prison_stocks', 'smelter',
  'smuggling_network', 'smuggling_operation', 'smuggling_waypoint', 'stable_master', 'stable_yard',
  'state_granary_complex', 'street_gang', 'subsistence_farming', 'tailor', 'taverns_5_20', 'teleportation_circle',
  'thatcher', 'theaters', 'thieves_guild_chapter', 'thieves_guild_powerful', 'town_council', 'town_granary',
  'town_hall', 'town_walls', 'town_watch', 'travelers_inn', 'traveling_hedge_wizard', 'traveling_performers',
  'undead_labor', 'underground_city', 'underground_network', 'veteran_s_lodge', 'village_elder', 'village_headman',
  'village_musician', 'village_reeve', 'village_scribe', 'village_watch', 'vintner', 'warden_s_lodge', 'water_source',
  'wayside_inn', 'wayside_shrine', 'waystation', 'whisper_market', 'wildfowler', 'woodcarver', 'woodcutter_s_camp',
]);

/** The facts of the place that give a condition. @type {Readonly<Record<string, readonly string[]>>} */
export const SUPPLY_PLACE_GIVES = Object.freeze({
  fresh_water: Object.freeze(['water:river', 'water:coast']),
  trade_access: Object.freeze(['route:road', 'route:river', 'route:port', 'route:crossroads']),
  harbour: Object.freeze(['route:port']),
  water_power: Object.freeze(['water:river']),
});

/**
 * What a house takes, derived from its needs and the grounds it wins.
 * @param {Readonly<SupplyRecipe>} r @returns {'supply' | 'none'}
 */
export function takesOf(r) {
  return r.needs.length > 0 || (r.wins?.length ?? 0) > 0 ? 'supply' : 'none';
}

/**
 * What a house gives, derived from the kinds of what it makes and of what the grounds it wins give: `carried` (raw,
 * worked or finished goods), `service`, `condition`, `mixed` (more than one of the three), or `nothing`.
 * @param {Readonly<SupplyRecipe>} r @returns {'carried' | 'service' | 'condition' | 'mixed' | 'nothing'}
 */
export function givesOf(r) {
  /** @type {Set<'carried' | 'service' | 'condition'>} */
  const sorts = new Set();
  for (const key of [...r.makes, ...(r.wins ?? []).flatMap((g) => SUPPLY_GROUNDS[g]?.gives ?? [])]) {
    const kind = SUPPLY_GOODS[key]?.kind;
    if (!kind) continue;
    sorts.add(CARRIED_KINDS.includes(kind) ? 'carried' : kind === 'service' ? 'service' : 'condition');
  }
  if (sorts.size === 0) return 'nothing';
  if (sorts.size > 1) return 'mixed';
  return [...sorts][0];
}
