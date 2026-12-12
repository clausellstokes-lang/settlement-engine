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
 * trade itself; it gives a service and takes no good of the trade). No house needs or uses what it makes. THE K-RULINGS
 * (the chair, 09:03 UTC on 2026-12-12) add two: `deposit` (true: a house that wins works a deposit only where the record
 * names its ground; every other winner works land the record does not name, for the town's own use, from its home
 * ground, the FIRST of its `wins`); `ownUse` (true: what the house makes is taken here and never sold). K5 (the chair,
 * 10:07 UTC) adds `wants`, the shape of `needs`: taken at home where made, brought in where the road is open and none is
 * made here, done without where it is closed; never a shortage (the engine's demand table, a consumer of finished goods).
 * UNIT K (E-107 point 2 (c) to (g)) writes the rest of that table's rows as the chair ruled them; the bows follow arms in
 * every military need; a recipe shared by an id the change is not true of is split, equal to what it was. UNIT K2 (E-111
 * point 2 (b)) adds `toOrder`: the carried goods a house makes TO ORDER, a home source for every taker here, with no end of
 * its own (where no one here takes one it is not made, sold or listed); never also its `makes`.
 *
 * THE GROUNDS (R5): one entry a ground of RESOURCE_DATA. `gives` the goods it gives (G2b batch 1, ruled E-94 point 5;
 * a ground gives its goods with no house that wins it, and a terrain gives none); `standsInFor` the grounds it stands
 * in for, from the lines' substitute grounds (SUPPLY_CHAIN_NEEDS :: resourceSubstitutes), but a pair whose grounds share
 * no good, which stands in for nothing (four, removed by E-94 point 5): for a good both give, the ground stood in for is
 * the one wanted.
 *
 * SUPPLY_PLACE_GIVES: the facts of the place that give a condition (E-90 point 5, accepted in form; E-94 point 5), and
 * fish, the one carried good a route gives (unit F: the engine's LAND_GIVERS):
 * `water:river`, `water:coast` (facts/water.js :: waterOf, as economy/viability.js :: deriveWaterDependencyAnalysis
 * reads water for a works), `route:<road|river|port|crossroads>` (facts/terrain.js :: tradeRouteOf). A condition's
 * other sources are the grounds' `gives` and a recipe's `makes` (the water rows).
 *
 * SUPPLY_RECIPES_OWED: the catalogue ids still without a recipe. It may only shrink, and is EMPTY since G2b batch 2.
 *
 * READ BY NOTHING under src but the account of supply under src/domain/supply/ (the chair's unit T, 07:58 UTC on
 * 2026-12-12); tests/joins/supplyRecipes.test.js and the supply program's tools read it.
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
 *   deposit?: true,
 *   ownUse?: true,
 *   wants?: readonly (readonly string[])[],
 *   toOrder?: readonly string[],
 * }} SupplyRecipe
 */
/** @typedef {{ gives: readonly string[], standsInFor: readonly string[] }} SupplyGround */

/** @param {SupplyRecipe} r @returns {Readonly<SupplyRecipe>} */
// LIST W (the chair's rulings of 16:48 UTC on 2026-12-12): the stable master makes draft horses (and trains them from livestock,
// so its own need of them goes); the weavers make canvas and linen TO ORDER, the glassmakers and the glassblower glass TO
// ORDER; the later members never reached struck (staves, shafts, coin blanks, cut gems, paper materials, rags); pig iron
// and palm products struck; the druids and the elder grove council use the grove's ritual components and sacred wood, the
// woodcarver sacred wood. UNIT AF (E-123 point 2 (b), form (a)): animal feed, the one row W held, is raw and given by grazing
// land, alpine pasture, grain fields and the fertile floodplain; no house makes it.
const recipe = (r) => Object.freeze({
  ...r,
  ...(r.wins ? { wins: Object.freeze([...r.wins]) } : {}),
  ...(r.uses ? { uses: Object.freeze(r.uses.map((n) => Object.freeze([...n]))) } : {}),
  ...(r.wants ? { wants: Object.freeze(r.wants.map((n) => Object.freeze([...n]))) } : {}),
  ...(r.toOrder ? { toOrder: Object.freeze([...r.toOrder]) } : {}),
  needs: Object.freeze(r.needs.map((n) => Object.freeze([...n]))),
  makes: Object.freeze([...r.makes]),
  doesWorkOf: Object.freeze([...r.doesWorkOf]),
});

/** @param {string[]} gives @param {string[]} standsInFor @returns {Readonly<SupplyGround>} */
const ground = (gives, standsInFor) => Object.freeze({ gives: Object.freeze(gives), standsInFor: Object.freeze(standsInFor) });

// ── THE TABLES' OWN (G2a). The glassblower: RESOURCE_CHAINS.sand names it its only processor, takes glass sand and makes
// windows, bottles and decorative glass. The measure's 66 whole recipes rest on likenesses of names but for four, and
// three of those four were circular (SUPPLY 1's STATE, G2a); every other house waits on G2b.
const GLASSBLOWER = recipe({ needs: [['glass_sand']], makes: ['window_glass', 'glassware', 'decorative_glass'], toOrder: ['glass'], doesWorkOf: [], facts: 'tables' });

// ── G2b BATCH 1, RULED (E-94 point 5): the owner's sample city, the seven cases, the houses of trade. One const a
// written recipe; an id that shares one names its const. The rows and each fact's mark:
// docs/chair/2026-12-11/eighteenth/supply/data/G2b-batch1.tsv.
// Unit K: the engine's "rare minerals", no class name: the table's own minerals, sulfur first (E-107 point 2 (d) (ii)).
const R_ALCHEMIST_QUARTER = recipe({ wants: [['sulfur', 'alum', 'mineral_salts']], needs: [['herbs'], ['precious_metals', 'bar_iron']], makes: ['alchemical_products', 'potions', 'reagents'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; unit K, E-107 point 2' });
const R_ALMSHOUSE = recipe({ needs: [['grain', 'bread']], makes: ['worship'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_APOTHECARY_DISTRICT = recipe({ uses: [['honey']], needs: [['herbs']], makes: ['medicines', 'herbal_remedies', 'healing'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// A water row: it draws the place's water (the row's sentence; unit W moved it here).
const R_AQUEDUCT_OR_WATER_SYSTEM = recipe({ needs: [], makes: ['fresh_water'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// An assay: its work depends on no supply (the row's sentence; unit W moved it here).
const R_ASSAY_OFFICE = recipe({ uses: [['precious_metals', 'precious_ore']], needs: [], makes: ['finance'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5 and unit T' });
const R_BAKERS_5_15 = recipe({ uses: [['charcoal', 'firewood']], needs: [['flour', 'grain']], makes: ['bread'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_BANKING_HOUSES = recipe({ needs: [['precious_metals']], makes: ['finance'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// Music and teaching: instruments have no good (the row's sentence; unit W moved it here). Unit K: performers' dress,
// wanted.
const R_BARDIC_COLLEGE = recipe({ wants: [['clothing']], needs: [], makes: ['teaching', 'entertainment'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; unit K, E-107 point 2' });
const R_BEAST_TRAINERS = recipe({ uses: [['meat', 'animal_feed']], needs: [['livestock', 'draft_horses']], makes: ['trained_horses', 'hunting_dogs', 'trained_falcons'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// A market of crime: no house of crime makes a carried good (the row's sentence; unit W moved it here).
const R_BLACK_MARKET = recipe({ needs: [], makes: ['crime'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_BOWYERS_FLETCHERS_GUILD = recipe({ needs: [['yew_wood'], ['ash_wood'], ['feathers']], makes: ['bows', 'arrows', 'crossbow_bolts'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// Its work depends on no supply (the row's sentence; unit W moved it here).
const R_BROTHEL_RED_LIGHT_DISTRICT = recipe({ uses: [['wine', 'ale', 'beer']], needs: [], makes: ['entertainment'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// A ground of the dead: its work takes no carried supply (the row's sentence; unit W moved it here).
const R_BURIAL_GROUNDS_AND_CHARNEL_HOUSE = recipe({ needs: [], makes: ['worship'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_BUTCHERS_3_8 = recipe({ needs: [['livestock', 'game_meat']], makes: ['meat', 'raw_hides', 'tallow'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CARAVAN_MASTERS_EXCHANGE = recipe({ needs: [['trade_access'], ['finance']], makes: ['commerce', 'transport'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_CARAVANEER_S_POST = recipe({ needs: [['trade_access']], makes: ['commerce', 'transport'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_CARAVANSERAI = recipe({ needs: [['trade_access'], ['animal_feed', 'grain']], makes: ['hospitality', 'commerce'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_CARPENTERS_5_15 = recipe({ needs: [['sawn_timber', 'timber']], makes: ['building', 'furniture'], doesWorkOf: ['cooper'], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CARTOGRAPHER_S_GUILD = recipe({ needs: [['paper']], makes: ['maps'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CHANDLER = recipe({ needs: [['tallow', 'beeswax']], makes: ['candles', 'soap'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CHARCOAL_BURNER = recipe({ needs: [['timber', 'firewood']], makes: ['charcoal'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CITADEL = recipe({ needs: [['cut_stone', 'stone'], ['arms', 'bows', 'bar_iron'], ['grain', 'bread']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; unit K, E-107 point 2' });
// A store: it hands on the grain it takes, unchanged (the row's sentence; unit W moved it here).
const R_CITY_GRANARIES = recipe({ needs: [['grain']], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// Rule and record: its work depends on no supply (the row's sentence; unit W moved it here).
const R_CITY_HALL = recipe({ uses: [['paper']], needs: [], makes: ['governance', 'justice'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CITY_WALLS_AND_GATES = recipe({ needs: [['cut_stone', 'stone']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_COACHING_INN = recipe({ needs: [['ale', 'beer', 'wine', 'grain'], ['grain', 'bread', 'meat'], ['animal_feed', 'grain']], makes: ['hospitality', 'transport'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_COBBLER_S_GUILD = recipe({ needs: [['leather']], makes: ['boots'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_COOPER = recipe({ needs: [['timber', 'sawn_timber']], makes: ['barrels'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CRAFT_GUILDS_30_80 = recipe({ needs: [['precious_metals'], ['glass']], makes: ['mirrors', 'decorative_items'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_CUSTOMS_HOUSE = recipe({ needs: [['trade_access']], makes: ['tolls'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// A market of the town's own exchange: it takes no carried supply and needs no road (the row's sentence; unit W
// moved it here).
const R_DAILY_MARKETS = recipe({ needs: [], makes: ['commerce'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
// Unit K: a dock moors and hoists by rope, wanted over whatever road is open (the water route is not carried).
const R_DOCKS_PORT_FACILITIES = recipe({ wants: [['rope']], needs: [['timber', 'sawn_timber', 'ship_timber']], makes: ['transport', 'building'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; unit K, E-107 point 2' });
const R_DUNGEON_DELVING_SUPPLY_DISTRICT = recipe({ uses: [['rope']], needs: [['arms', 'bar_iron'], ['precious_metals']], makes: ['fine_arms', 'hunting_equipment'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_ENCHANTER_S_SHOP = recipe({ uses: [['gems', 'precious_metals']], needs: [['reagents']], makes: ['magic'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_FISH_MARKET = recipe({ needs: [['fish', 'salted_fish']], makes: ['commerce'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// Covers for crime: no carried supply of their own (the row's sentence; unit W moved it here).
const R_FRONT_BUSINESSES = recipe({ needs: [], makes: ['crime'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_FULLER = recipe({ needs: [['cloth']], makes: ['finished_cloth'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_FURRIER_S_DISTRICT = recipe({ needs: [['furs']], makes: ['clothing'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_GARRISON = recipe({ needs: [['grain', 'bread', 'meat'], ['arms', 'bows', 'bar_iron'], ['charcoal', 'coal']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; unit K, E-107 point 2' });
// A body of guild masters: rule takes no carried supply (the row's sentence; unit W moved it here).
const R_GUILD_CONSORTIUM = recipe({ needs: [], makes: ['governance'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// Fighters for hire: their work depends on no supply (the row's sentence; unit W moved it here).
const R_HIRED_BLADES = recipe({ uses: [['arms']], needs: [], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// A dwelling: no supply and nothing made (E-89) (the row's sentence; unit W moved it here).
const R_HOUSING_500_4000_HOUSEHOLDS = recipe({ needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_INNS_AND_TAVERNS_DISTRICT = recipe({ needs: [['ale', 'beer', 'wine', 'grain'], ['grain', 'bread', 'meat']], makes: ['hospitality'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_INTERNATIONAL_TRADE_CENTER = recipe({ needs: [['trade_access', 'harbour']], makes: ['commerce', 'finance'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_LUXURY_GOODS_QUARTER = recipe({ needs: [['precious_metals'], ['gems'], ['fine_cloth']], makes: ['jewellery', 'clothing', 'decorative_items'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_MAJOR_ANNUAL_FAIRS = recipe({ needs: [['trade_access'], ['finance']], makes: ['commerce'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_MERCHANT_GUILDS_15_40 = recipe({ needs: [['trade_access']], makes: ['commerce'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_MILL = recipe({ needs: [['grain']], makes: ['flour'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_MILLS_2_5 = recipe({ uses: [['water_power']], needs: [['grain']], makes: ['flour'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; K1, the chair\'s K-rulings (09:03 UTC on 2026-12-12)' });
// Adventurers: their work depends on no supply (the row's sentence; unit W moved it here). Unit K: their use of arms is a
// want, the bows after arms; both ids that share it are rows of the engine's table.
const R_MULTIPLE_ADVENTURERS_GUILDS = recipe({ uses: [['potions', 'herbal_remedies']], wants: [['arms', 'bows', 'fine_arms']], needs: [], makes: ['adventuring', 'defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; unit K, E-107 point 2' });
// Courts: their work depends on no supply (the row's sentence; unit W moved it here).
const R_MULTIPLE_COURTHOUSES = recipe({ uses: [['paper']], needs: [], makes: ['justice'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// Gangs: their work takes no carried supply (the row's sentence; unit W moved it here).
const R_MULTIPLE_CRIMINAL_FACTIONS = recipe({ needs: [], makes: ['crime'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// A house of prayer: its work depends on no supply (the row's sentence; unit W moved it here).
const R_MULTIPLE_MONASTERIES = recipe({ uses: [['paper']], wants: [['candles'], ['incense']], needs: [], makes: ['worship', 'books', 'healing'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; K5, the chair\'s ruling of 10:07 UTC on 2026-12-12' });
// A house of prayer: its work depends on no supply (the row's sentence; unit W moved it here).
const R_PARISH_CHURCHES_10_30 = recipe({ wants: [['candles'], ['incense']], needs: [], makes: ['worship'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; K5, the chair\'s ruling of 10:07 UTC on 2026-12-12' });
const R_POST_RELAY_STATION = recipe({ needs: [['draft_horses'], ['animal_feed', 'grain']], makes: ['information'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_POTTER = recipe({ needs: [['clay'], ['firewood', 'peat', 'charcoal']], makes: ['pottery'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_PROFESSIONAL_CITY_WATCH = recipe({ needs: [['arms', 'bows', 'bar_iron'], ['charcoal', 'coal', 'firewood']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; unit K, E-107 point 2' });
const R_PUBLIC_BATHHOUSE = recipe({ uses: [['firewood', 'charcoal', 'coal']], needs: [['fresh_water']], makes: ['hospitality'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_RIVER_BOATYARD = recipe({ needs: [['ship_timber', 'sawn_timber', 'timber'], ['rope']], makes: ['river_craft', 'fishing_boats'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// A crossing: its work depends on no supply (the row's sentence; unit W moved it here). Unit K: a ferry warped across on
// its rope, wanted.
const R_RIVER_FERRY = recipe({ uses: [['river_craft']], wants: [['rope']], needs: [], makes: ['transport'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; unit K, E-107 point 2' });
// A loft of message birds: its work depends on no supply (the row's sentence; unit W moved it here).
const R_ROOKERY = recipe({ uses: [['grain']], needs: [], makes: ['information'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_SAGE_S_QUARTER = recipe({ uses: [['rare_texts']], needs: [['paper']], makes: ['teaching', 'books', 'information'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_SAWMILL_COMMERCIAL = recipe({ needs: [['timber', 'ship_timber']], makes: ['sawn_timber'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_SCROLL_SCRIBE = recipe({ needs: [['paper'], ['reagents']], makes: ['magic'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// Drainage under the streets: nothing taken, nothing carried out (the row's sentence; unit W moved it here).
const R_SEWAGE_SYSTEM = recipe({ needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_SPECIALIZED_METALWORKERS = recipe({ needs: [['bar_iron', 'iron_ore'], ['charcoal', 'coal'], ['precious_metals']], makes: ['fine_arms', 'arms', 'jewellery'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_STABLE_DISTRICT = recipe({ needs: [['animal_feed', 'grain'], ['draft_horses', 'livestock']], makes: ['hospitality', 'transport'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_STONE_QUARRY = recipe({ wins: ['stone_quarry'], deposit: true, needs: [], makes: ['cut_stone'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; K2, the chair\'s K-rulings (09:03 UTC on 2026-12-12)' });
const R_TAILOR_S_GUILD = recipe({ needs: [['finished_cloth', 'cloth']], makes: ['clothing', 'livery'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_TANNERY = recipe({ needs: [['raw_hides'], ['fresh_water']], makes: ['leather'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_TOLL_BRIDGE = recipe({ uses: [['stone', 'timber']], needs: [['trade_access']], makes: ['tolls'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
// A voice in the square: it takes no carried supply (the row's sentence; unit W moved it here).
const R_TOWN_CRIER = recipe({ needs: [], makes: ['information'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });
const R_WAREHOUSE_DISTRICT = recipe({ needs: [['trade_access']], makes: ['transport'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5' });
const R_WEAVERS_TEXTILE_WORKERS = recipe({ needs: [['wool', 'flax']], makes: ['cloth'], toOrder: ['canvas', 'linen'], doesWorkOf: ['tailor_s_guild', 'dyer'], facts: 'ruled', ruling: 'E-94 point 5' });
// Unit L (the chair, 10:54 UTC on 2026-12-12): the ley line is a use, had where a ground here gives it; the house is sound without one.
const R_WIZARD_S_TOWER = recipe({ uses: [['ley_line'], ['paper', 'books']], needs: [['reagents']], makes: ['magic', 'teaching'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; unit L' });
// Unit K split it from the wizard's tower, the one id of the four the engine's table names: its paper a want, books a use.
const R_ACADEMY_OF_MAGIC = recipe({ uses: [['ley_line'], ['books']], wants: [['paper']], needs: [['reagents']], makes: ['magic', 'teaching'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5; unit L; unit K, E-107 point 2' });
const R_WORKHOUSE = recipe({ needs: [['grain', 'bread']], makes: ['labour'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });


// ── G2b BATCH 2, RULED (the chair's ruling of batch 2, its message of 06:59 UTC on 2026-12-12): every other house. An
// id that shares a recipe of batch 1 names that const. The rows and each fact's mark:
// docs/chair/2026-12-11/eighteenth/supply/data/G2b-batch2-{economy,civic,other}.tsv.
const R_ACCESS_TO_EXTERNAL_MILL = recipe({ needs: [['grain']], makes: ['flour'], doesWorkOf: ['mill'], ownUse: true, facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); K3, the chair\'s K-rulings (09:03 UTC on 2026-12-12)' });
// Worship is had at another settlement's church: nothing taken, nothing carried (the row's sentence; unit W moved it
// here).
const R_ACCESS_TO_PARISH_CHURCH = recipe({ needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Mooring towers: their work depends on no supply (the row's sentence; unit W moved it here).
const R_AIRSHIP_DOCKING_HIGH_MAGIC = recipe({ uses: [['sawn_timber', 'timber']], needs: [], makes: ['transport'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Unit K: a potion takes reagents beside its herbs, wanted.
const R_ALCHEMIST_SHOP = recipe({ wants: [['reagents']], needs: [['herbs']], makes: ['potions', 'alchemical_products'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2' });
const R_ALE_HOUSE = recipe({ needs: [['ale', 'beer', 'malt', 'grain']], makes: ['hospitality'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_APOTHECARY = recipe({ needs: [['herbs']], makes: ['herbal_remedies', 'medicines'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Criminal work: it takes no carried supply (the row's sentence; unit W moved it here).
const R_BANDIT_AFFILIATE = recipe({ needs: [], makes: ['crime'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// A fleet on the river: its work depends on no supply (the row's sentence; unit W moved it here). Unit K: tow and
// mooring lines, wanted.
const R_BARGE_AND_RIVER_TRANSPORT_COMPANY = recipe({ uses: [['river_craft']], wants: [['rope']], needs: [], makes: ['transport'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2' });
// Its own hives forage the land: it takes no supply (the row's sentence; unit W moved it here). By K2 (c) it wins the
// foraging grounds, its home ground first, and makes their honey and wax by derivation.
const R_BEEKEEPER = recipe({ wins: ['foraging_areas', 'ancient_grove', 'marshlands'], needs: [], makes: ['beeswax'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); K2, the chair\'s K-rulings (09:03 UTC on 2026-12-12); list G, the chair (16:48 UTC): beeswax its own, by the catalogue: "Maintains hives for honey and beeswax"' });
// Unit K: the blacksmith and the blacksmiths (3 to 10) make arms (the engine's "Quality tools and weapons"); unit K2: TO ORDER,
// for whoever here takes them (the engine's smith covers local demand); its tools, nails and metal goods stay its trade.
const R_BLACKSMITH = recipe({ needs: [['bar_iron', 'iron_ore'], ['charcoal', 'coal']], makes: ['tools', 'nails', 'metal_goods'], toOrder: ['arms'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2; unit K2, E-111 point 2 (b)' });
// Unit K split it from the blacksmith, equal to that recipe before K: it repairs tools and makes no arms.
const R_RESIDENT_SMITH_PART_TIME = recipe({ needs: [['bar_iron', 'iron_ore'], ['charcoal', 'coal']], makes: ['tools', 'nails', 'metal_goods'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2 (d) (v)' });
const R_BREWER = recipe({ needs: [['malt', 'grain'], ['hops'], ['fresh_water']], makes: ['ale', 'beer'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_BRICKMAKER = recipe({ needs: [['clay'], ['firewood', 'peat', 'coal', 'charcoal']], makes: ['bricks', 'roof_tiles'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_CARPENTER = recipe({ needs: [['sawn_timber', 'timber']], makes: ['building', 'furniture'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_CARRIERS_GUILD = recipe({ needs: [['trade_access'], ['draft_horses', 'pack_animals'], ['animal_feed', 'grain']], makes: ['transport'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_CATHEDRAL_10_000_ONLY = recipe({ wants: [['candles'], ['incense']], needs: [['cut_stone', 'stone']], makes: ['worship'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); K5, the chair\'s ruling of 10:07 UTC on 2026-12-12' });
// Readings for coin: no supply (the row's sentence; unit W moved it here).
const R_CHARLATAN_FORTUNE_TELLERS = recipe({ needs: [], makes: ['entertainment'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_CHRONICLERS_EXCHANGE = recipe({ uses: [['paper']], needs: [['trade_access']], makes: ['information'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_CITIZEN_MILITIA = recipe({ needs: [['arms', 'bows', 'bar_iron']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2' });
// Clerks and officers: their work depends on no supply (the row's sentence; unit W moved it here).
const R_CITY_ADMINISTRATION = recipe({ uses: [['paper']], needs: [], makes: ['governance'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Games and fights: their work depends on no supply (the row's sentence; unit W moved it here).
const R_COLOSSEUM_ARENA = recipe({ uses: [['arms']], needs: [], makes: ['entertainment'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_COMMON_GRAZING_LAND = recipe({ wins: ['grazing_land', 'fertile_floodplain'], needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_CRAFT_GUILDS_100_150 = recipe({ needs: [['precious_metals'], ['gems'], ['bar_iron']], makes: ['jewellery', 'decorative_items', 'metal_goods'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// A body of guilds that regulates: it takes no carried supply (the row's sentence; unit W moved it here).
const R_CRAFT_GUILDS_5_15 = recipe({ needs: [], makes: ['governance'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_DAIRY_FARMER = recipe({ needs: [['livestock']], makes: ['dairy', 'cheese'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// A wyrm in the city: it eats, and gives nothing the town trades (the row's sentence; unit W moved it here).
const R_DRAGON_RESIDENT = recipe({ uses: [['livestock']], needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Dream-walking: it takes no carried supply (the row's sentence; unit W moved it here).
const R_DREAM_PARLORS_HIGH_MAGIC = recipe({ needs: [], makes: ['entertainment', 'magic'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// The land is its temple: it takes no carried supply (the row's sentence; unit W moved it here).
const R_DRUID_CIRCLE = recipe({ uses: [['ritual_components'], ['sacred_wood']], needs: [], makes: ['worship'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_DYER = recipe({ needs: [['cloth'], ['dyes'], ['fresh_water']], makes: ['finished_cloth'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// A council of druids: it takes no carried supply (the row's sentence; unit W moved it here).
const R_ELDER_GROVE_COUNCIL = recipe({ uses: [['ritual_components'], ['sacred_wood']], needs: [], makes: ['governance', 'worship'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_FARMLAND = recipe({ wins: ['grain_fields', 'fertile_floodplain'], needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_FISHER_S_LANDING = recipe({ wins: ['fishing_grounds', 'river_fish'], uses: [['salt']], needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_FISHING_COMMUNITY = recipe({ wins: ['fishing_grounds', 'river_fish'], needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_FISHMONGER = recipe({ needs: [['fish'], ['salt']], makes: ['salted_fish'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_FREE_COMPANY_HALL = recipe({ needs: [['arms', 'bows', 'bar_iron'], ['grain', 'bread', 'meat']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2' });
// Games of chance: no carried supply (the row's sentence; unit W moved it here).
const R_GAMBLING_DEN = recipe({ needs: [], makes: ['entertainment'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Gatekeepers at the walls' gates: no supply of their own (the row's sentence; unit W moved it here).
const R_GATES_IF_WALLED = recipe({ needs: [], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// A school of fighters: its work depends on no supply (the row's sentence; unit W moved it here).
const R_GLADIATORIAL_SCHOOL = recipe({ uses: [['arms'], ['grain', 'bread', 'meat']], needs: [], makes: ['entertainment', 'teaching'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_GLASSMAKERS = recipe({ uses: [['charcoal', 'coal', 'firewood']], needs: [['glass_sand', 'sand']], makes: ['window_glass', 'glassware', 'mirrors'], toOrder: ['glass'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Constructed servants: no supply (the row's sentence; unit W moved it here).
const R_GOLEM_WORKFORCE = recipe({ needs: [], makes: ['labour'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_GREAT_LIBRARY = recipe({ needs: [['paper', 'books'], ['rare_texts', 'recovered_artefacts']], makes: ['teaching', 'information'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_HARBOUR_MASTER_S_OFFICE = recipe({ needs: [['harbour', 'trade_access']], makes: ['tolls', 'governance'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_HEDGE_WIZARD = recipe({ needs: [['reagents', 'herbs']], makes: ['magic'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// A job board for porters: it takes no carried supply (the row's sentence; unit W moved it here).
const R_HIRELING_HALL = recipe({ needs: [], makes: ['labour'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Householders muster with their own bows and tools: no supply (the row's sentence; unit W moved it here).
const R_HOUSEHOLD_LEVY = recipe({ needs: [], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Clandestine logistics: no house of crime makes or takes a carried good (the row's sentence; unit W moved it here).
const R_HUMAN_TRAFFICKING_NETWORK = recipe({ needs: [], makes: ['crime'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_HUNTER_S_LODGE = recipe({ wins: ['hunting_grounds'], needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_JEWELLER = recipe({ needs: [['precious_metals'], ['gems']], makes: ['jewellery'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Crime against persons: no house of crime makes or takes a carried good (the row's sentence; unit W moved it here).
const R_KIDNAPPING_RING = recipe({ needs: [], makes: ['crime'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// A prison: its work depends on no supply (the row's sentence; unit W moved it here).
const R_LARGE_PRISON = recipe({ uses: [['grain', 'bread']], needs: [], makes: ['justice'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_LISTENING_POST = recipe({ needs: [['trade_access']], makes: ['information'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Unit K: as the small hospital; the hospital network shares it and is a row of the engine's table.
const R_MAJOR_HOSPITAL = recipe({ wants: [['candles'], ['incense']], needs: [['herbs'], ['linen', 'cloth']], makes: ['healing'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2' });
const R_MALTSTER = recipe({ needs: [['grain']], makes: ['malt'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_MASSIVE_WALLS_AND_FORTIFICATIONS = recipe({ needs: [['cut_stone', 'stone'], ['bar_iron']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Rule by council or custom: it takes no carried supply (the row's sentence; unit W moved it here).
const R_MAYOR_AND_COUNCIL = recipe({ needs: [], makes: ['governance'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Speaking stones: no supply (the row's sentence; unit W moved it here).
const R_MESSAGE_NETWORK_HIGH_MAGIC = recipe({ needs: [], makes: ['information'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_MIDWIFE = recipe({ needs: [['herbs']], makes: ['healing'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_MINE = recipe({ wins: ['iron_deposits', 'coal_deposits', 'stone_quarry', 'gemstone_deposits', 'precious_metals'], deposit: true, needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); K2, the chair\'s K-rulings (09:03 UTC on 2026-12-12); list G, the chair (16:48 UTC): it wins the gem deposits and the precious-metal ground too, which no other house wins' });
const R_MINT = recipe({ needs: [['precious_metals']], makes: ['finance'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_PACK_ANIMAL_TRADER = recipe({ needs: [['pack_animals', 'draft_horses', 'camels'], ['animal_feed', 'grain']], makes: ['transport'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_PALISADE = recipe({ needs: [['timber']], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Lends against pledges: it takes no carried supply (the row's sentence; unit W moved it here).
const R_PAWNBROKER = recipe({ needs: [], makes: ['finance'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_PEAT_CUTTER = recipe({ wins: ['marshlands', 'coal_deposits'], needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Unit L: the ley line is a use (as the wizard's tower).
const R_PLANAR_EMBASSY = recipe({ uses: [['ley_line']], needs: [], makes: ['diplomatic_access', 'planar_access', 'information'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit L' });
const R_PLANAR_TRADERS = recipe({ needs: [['planar_access']], makes: ['extraplanar_goods'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_PRINTING_HOUSE = recipe({ needs: [['paper']], makes: ['books', 'broadsheets', 'information'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_ROPEMAKER = recipe({ needs: [['flax', 'reeds']], makes: ['rope'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_SALT_WORKS = recipe({ wins: ['salt_flats', 'desert_salt'], deposit: true, needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); K2, the chair\'s K-rulings (09:03 UTC on 2026-12-12)' });
const R_SHEPHERD = recipe({ wins: ['grazing_land', 'alpine_pasture'], needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Unit K: the catalogue's "ropewalk, sail loft": it rigs and sails the ships it makes, rope and canvas wanted.
const R_SHIPYARD = recipe({ wants: [['rope'], ['canvas']], needs: [['ship_timber', 'timber', 'sawn_timber'], ['bar_iron', 'nails']], makes: ['ships', 'coastal_craft', 'building'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2' });
const R_SLAVE_MARKET = recipe({ needs: [['enslaved_people']], makes: ['labour'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Unit K: the engine's comment on the hospitals' row, "add ritual": the goods of the houses of prayer, wanted.
const R_SMALL_HOSPITAL = recipe({ wants: [['candles'], ['incense']], needs: [['herbs']], makes: ['healing'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2' });
// Unit K split it from the small hospital, equal to that recipe before K: the engine's table does not name it.
const R_HEALER_DIVINE_1ST_LEVEL = recipe({ needs: [['herbs']], makes: ['healing'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2 (d) (v)' });
// Cells and stocks: it takes no carried supply (the row's sentence; unit W moved it here).
const R_SMALL_PRISON_STOCKS = recipe({ needs: [], makes: ['justice'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_SMELTER = recipe({ needs: [['iron_ore'], ['charcoal', 'coal']], makes: ['bar_iron'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_SMUGGLING_NETWORK = recipe({ needs: [['trade_access']], makes: ['crime'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_STABLE_MASTER = recipe({ needs: [['animal_feed', 'grain'], ['livestock']], makes: ['trained_horses', 'hospitality', 'draft_horses'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_STABLE_YARD = recipe({ needs: [['animal_feed', 'grain']], makes: ['hospitality'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Unit L: the ley line is a use (as the wizard's tower).
const R_TELEPORTATION_CIRCLE = recipe({ uses: [['ley_line']], needs: [], makes: ['magic'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit L' });
// A roofer: its work depends on no supply (the row's sentence; unit W moved it here).
const R_THATCHER = recipe({ uses: [['reeds']], needs: [], makes: ['building'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// A stage: its work depends on no supply (the row's sentence; unit W moved it here). Unit K: its use of cloth is a want;
// candles stay a use; the three ids that share it (theaters, multiple theaters, the opera house) are rows of the engine's
// table.
const R_THEATERS = recipe({ uses: [['candles']], wants: [['cloth', 'fine_cloth']], needs: [], makes: ['entertainment'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2' });
// Players and musicians: no carried supply (the row's sentence; unit W moved it here).
const R_TRAVELING_PERFORMERS = recipe({ needs: [], makes: ['entertainment'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_VETERAN_S_LODGE = recipe({ needs: [['ale', 'beer', 'wine']], makes: ['hospitality', 'defence'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_VILLAGE_SCRIBE = recipe({ needs: [['paper']], makes: ['information'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Its own vines: no ground of today reads grapes (RC.grapes depends on "hillside vineyards") (the row's sentence; unit W
// moved it here).
const R_VINTNER = recipe({ needs: [], makes: ['wine', 'vinegar'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Rangers live off the wild they watch: no carried supply (the row's sentence; unit W moved it here). Unit K: it wants arms,
// then bows (never short without them).
const R_WARDEN_S_LODGE = recipe({ wants: [['arms', 'bows']], needs: [], makes: ['defence'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12); unit K, E-107 point 2' });
// A prayer marker: it takes no carried supply (the row's sentence; unit W moved it here).
const R_WAYSIDE_SHRINE = recipe({ needs: [], makes: ['worship'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_WAYSTATION = recipe({ needs: [['trade_access'], ['animal_feed', 'grain']], makes: ['hospitality'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
// Brokers of knowledge: no carried supply (the row's sentence; unit W moved it here).
const R_WHISPER_MARKET = recipe({ needs: [], makes: ['information', 'crime'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_WILDFOWLER = recipe({ wins: ['marshlands', 'hunting_grounds'], needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_WOODCARVER = recipe({ uses: [['sacred_wood']], needs: [['timber', 'sawn_timber']], makes: ['decorative_items'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });
const R_WOODCUTTER_S_CAMP = recipe({ wins: ['managed_forest', 'mountain_timber', 'shipbuilding_timber'], needs: [], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' });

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
  // G2b batch 2
  academy_of_magic: R_ACADEMY_OF_MAGIC,
  access_to_external_mill: R_ACCESS_TO_EXTERNAL_MILL,
  access_to_parish_church: R_ACCESS_TO_PARISH_CHURCH,
  advanced_water_infrastructure: R_AQUEDUCT_OR_WATER_SYSTEM,
  adventurers_charter_hall: R_MULTIPLE_ADVENTURERS_GUILDS,
  airship_docking_high_magic: R_AIRSHIP_DOCKING_HIGH_MAGIC,
  alchemist_shop: R_ALCHEMIST_SHOP,
  ale_house: R_ALE_HOUSE,
  alehouse: R_ALE_HOUSE,
  apothecary: R_APOTHECARY,
  apothecary_established: R_APOTHECARY,
  assassins_guild: R_BANDIT_AFFILIATE,
  bandit_affiliate: R_BANDIT_AFFILIATE,
  banking_district: R_BANKING_HOUSES,
  barge_and_river_transport_company: R_BARGE_AND_RIVER_TRANSPORT_COMPANY,
  barracks: R_GARRISON,
  beekeeper: R_BEEKEEPER,
  black_market_bazaar: R_BLACK_MARKET,
  blacksmith: R_BLACKSMITH,
  blacksmiths_3_10: R_BLACKSMITH,
  bowyer_fletcher: R_BOWYERS_FLETCHERS_GUILD,
  brewer: R_BREWER,
  brewery: R_BREWER,
  brickmaker: R_BRICKMAKER,
  brothel: R_BROTHEL_RED_LIGHT_DISTRICT,
  burial_ground: R_BURIAL_GROUNDS_AND_CHARNEL_HOUSE,
  carpenter: R_CARPENTER,
  carpenter_part_time: R_CARPENTER,
  carriers_guild: R_CARRIERS_GUILD,
  carriers_hiring_hall: R_CARRIERS_GUILD,
  cartographer_s_workshop: R_CARTOGRAPHER_S_GUILD,
  cathedral_10_000_only: R_CATHEDRAL_10_000_ONLY,
  cemetery_network: R_BURIAL_GROUNDS_AND_CHARNEL_HOUSE,
  charlatan_fortune_tellers: R_CHARLATAN_FORTUNE_TELLERS,
  chroniclers_exchange: R_CHRONICLERS_EXCHANGE,
  citizen_militia: R_CITIZEN_MILITIA,
  city_administration: R_CITY_ADMINISTRATION,
  city_state_government: R_MAYOR_AND_COUNCIL,
  colosseum_arena: R_COLOSSEUM_ARENA,
  common_grazing_land: R_COMMON_GRAZING_LAND,
  communal_root_cellar: R_CITY_GRANARIES,
  contract_killer: R_BANDIT_AFFILIATE,
  courthouse: R_MULTIPLE_COURTHOUSES,
  craft_guilds_100_150: R_CRAFT_GUILDS_100_150,
  craft_guilds_5_15: R_CRAFT_GUILDS_5_15,
  dairy_farmer: R_DAIRY_FARMER,
  democratic_assembly: R_MAYOR_AND_COUNCIL,
  dragon_resident: R_DRAGON_RESIDENT,
  dream_parlors_high_magic: R_DREAM_PARLORS_HIGH_MAGIC,
  druid_circle: R_DRUID_CIRCLE,
  dwellings_15_100: R_HOUSING_500_4000_HOUSEHOLDS,
  dwellings_1_8: R_HOUSING_500_4000_HOUSEHOLDS,
  dwellings_5_25: R_HOUSING_500_4000_HOUSEHOLDS,
  dyer: R_DYER,
  elder_grove_council: R_ELDER_GROVE_COUNCIL,
  farmland: R_FARMLAND,
  fence_word_of_mouth: R_BANDIT_AFFILIATE,
  fighting_pits: R_COLOSSEUM_ARENA,
  fisher_s_landing: R_FISHER_S_LANDING,
  fishing_community: R_FISHING_COMMUNITY,
  fishmonger: R_FISHMONGER,
  foundling_home: R_ALMSHOUSE,
  free_company_hall: R_FREE_COMPANY_HALL,
  gambling_den: R_GAMBLING_DEN,
  gambling_district: R_GAMBLING_DEN,
  gambling_halls: R_GAMBLING_DEN,
  gates_if_walled: R_GATES_IF_WALLED,
  gladiatorial_school: R_GLADIATORIAL_SCHOOL,
  glassmakers: R_GLASSMAKERS,
  golem_workforce: R_GOLEM_WORKFORCE,
  graveyard: R_BURIAL_GROUNDS_AND_CHARNEL_HOUSE,
  great_cathedral: R_CATHEDRAL_10_000_ONLY,
  great_library: R_GREAT_LIBRARY,
  guild_governance: R_GUILD_CONSORTIUM,
  harbour_master_s_office: R_HARBOUR_MASTER_S_OFFICE,
  head_of_household_consensus: R_MAYOR_AND_COUNCIL,
  healer_divine_1st_level: R_HEALER_DIVINE_1ST_LEVEL,
  hedge_wizard: R_HEDGE_WIZARD,
  hireling_hall: R_HIRELING_HALL,
  hospital_network: R_MAJOR_HOSPITAL,
  household_elder: R_MAYOR_AND_COUNCIL,
  household_levy: R_HOUSEHOLD_LEVY,
  housing_3500_households: R_HOUSING_500_4000_HOUSEHOLDS,
  housing_75_650_households: R_HOUSING_500_4000_HOUSEHOLDS,
  human_trafficking_network: R_HUMAN_TRAFFICKING_NETWORK,
  hunter_s_lodge: R_HUNTER_S_LODGE,
  informal_elder_consensus: R_MAYOR_AND_COUNCIL,
  inn_multiple: R_INNS_AND_TAVERNS_DISTRICT,
  jeweller: R_JEWELLER,
  kidnapping_ring: R_KIDNAPPING_RING,
  large_prison: R_LARGE_PRISON,
  listening_post: R_LISTENING_POST,
  local_fence: R_BANDIT_AFFILIATE,
  lord_s_appointee: R_MAYOR_AND_COUNCIL,
  lord_s_reeve: R_MAYOR_AND_COUNCIL,
  lord_s_steward: R_MAYOR_AND_COUNCIL,
  mages_district: R_WIZARD_S_TOWER,
  mages_guild: R_WIZARD_S_TOWER,
  major_hospital: R_MAJOR_HOSPITAL,
  major_monasteries_5_10: R_MULTIPLE_MONASTERIES,
  maltster: R_MALTSTER,
  massive_prison: R_LARGE_PRISON,
  massive_walls_and_fortifications: R_MASSIVE_WALLS_AND_FORTIFICATIONS,
  mayor_and_council: R_MAYOR_AND_COUNCIL,
  mercenary_quarter: R_FREE_COMPANY_HALL,
  merchant_oligarchy: R_MAYOR_AND_COUNCIL,
  message_network_high_magic: R_MESSAGE_NETWORK_HIGH_MAGIC,
  midwife: R_MIDWIFE,
  mine: R_MINE,
  mine_open_cast: R_MINE,
  mint: R_MINT,
  mint_official: R_MINT,
  monastery_or_friary: R_MULTIPLE_MONASTERIES,
  money_changers: R_BANKING_HOUSES,
  multiple_court_buildings: R_MULTIPLE_COURTHOUSES,
  multiple_garrisons: R_GARRISON,
  multiple_theaters: R_THEATERS,
  multiple_water_sources: R_AQUEDUCT_OR_WATER_SYSTEM,
  noble_governor: R_MAYOR_AND_COUNCIL,
  opera_house: R_THEATERS,
  outlaw_shelter: R_BANDIT_AFFILIATE,
  pack_animal_trader: R_PACK_ANIMAL_TRADER,
  palace_government_complex: R_CITY_HALL,
  palisade: R_PALISADE,
  palisade_or_earthworks: R_PALISADE,
  parish_burial_grounds: R_BURIAL_GROUNDS_AND_CHARNEL_HOUSE,
  parish_church: R_PARISH_CHURCHES_10_30,
  parish_churches_2_5: R_PARISH_CHURCHES_10_30,
  parish_churches_50_100: R_PARISH_CHURCHES_10_30,
  pawnbroker: R_PAWNBROKER,
  peat_cutter: R_PEAT_CUTTER,
  planar_embassy: R_PLANAR_EMBASSY,
  planar_traders: R_PLANAR_TRADERS,
  priest_resident: R_PARISH_CHURCHES_10_30,
  printing_house: R_PRINTING_HOUSE,
  red_light_district: R_BROTHEL_RED_LIGHT_DISTRICT,
  resident_smith_part_time: R_RESIDENT_SMITH_PART_TIME,
  ropemaker: R_ROPEMAKER,
  royal_seat: R_CITY_HALL,
  salt_works: R_SALT_WORKS,
  sawmill: R_SAWMILL_COMMERCIAL,
  shepherd: R_SHEPHERD,
  shepherd_collective: R_SHEPHERD,
  shipyard: R_SHIPYARD,
  slave_market: R_SLAVE_MARKET,
  slave_market_district: R_SLAVE_MARKET,
  small_hospital: R_SMALL_HOSPITAL,
  small_prison_stocks: R_SMALL_PRISON_STOCKS,
  smelter: R_SMELTER,
  smuggling_network: R_SMUGGLING_NETWORK,
  smuggling_operation: R_SMUGGLING_NETWORK,
  smuggling_waypoint: R_SMUGGLING_NETWORK,
  stable_master: R_STABLE_MASTER,
  stable_yard: R_STABLE_YARD,
  state_granary_complex: R_CITY_GRANARIES,
  street_gang: R_BANDIT_AFFILIATE,
  subsistence_farming: R_FARMLAND,
  tailor: R_TAILOR_S_GUILD,
  taverns_5_20: R_INNS_AND_TAVERNS_DISTRICT,
  teleportation_circle: R_TELEPORTATION_CIRCLE,
  thatcher: R_THATCHER,
  theaters: R_THEATERS,
  thieves_guild_chapter: R_BANDIT_AFFILIATE,
  thieves_guild_powerful: R_BANDIT_AFFILIATE,
  town_council: R_MAYOR_AND_COUNCIL,
  town_granary: R_CITY_GRANARIES,
  town_hall: R_CITY_HALL,
  town_walls: R_CITY_WALLS_AND_GATES,
  town_watch: R_CITIZEN_MILITIA,
  travelers_inn: R_INNS_AND_TAVERNS_DISTRICT,
  traveling_hedge_wizard: R_HEDGE_WIZARD,
  traveling_performers: R_TRAVELING_PERFORMERS,
  undead_labor: R_GOLEM_WORKFORCE,
  underground_city: R_BANDIT_AFFILIATE,
  underground_network: R_BANDIT_AFFILIATE,
  veteran_s_lodge: R_VETERAN_S_LODGE,
  village_elder: R_MAYOR_AND_COUNCIL,
  village_headman: R_MAYOR_AND_COUNCIL,
  village_musician: R_TRAVELING_PERFORMERS,
  village_reeve: R_MAYOR_AND_COUNCIL,
  village_scribe: R_VILLAGE_SCRIBE,
  village_watch: R_HOUSEHOLD_LEVY,
  vintner: R_VINTNER,
  warden_s_lodge: R_WARDEN_S_LODGE,
  water_source: R_AQUEDUCT_OR_WATER_SYSTEM,
  wayside_inn: R_INNS_AND_TAVERNS_DISTRICT,
  wayside_shrine: R_WAYSIDE_SHRINE,
  waystation: R_WAYSTATION,
  whisper_market: R_WHISPER_MARKET,
  wildfowler: R_WILDFOWLER,
  woodcarver: R_WOODCARVER,
  woodcutter_s_camp: R_WOODCUTTER_S_CAMP,
});

/** One entry a ground of RESOURCE_DATA. @type {Readonly<Record<string, Readonly<SupplyGround>>>} */
export const SUPPLY_GROUNDS = Object.freeze({
  alpine_pasture: ground(['wool', 'livestock', 'dairy', 'raw_hides', 'pasture', 'animal_feed'], ['grazing_land']), // unit AF: animal feed
  ancient_grove: ground(['herbs', 'honey', 'sacred_wood', 'ritual_components'], ['foraging_areas']),
  ancient_ruins: ground(['recovered_artefacts', 'rare_texts'], []),
  camel_herds: ground(['camels', 'livestock', 'dairy', 'wool', 'raw_hides'], ['grazing_land']),
  coal_deposits: ground(['coal', 'peat'], []),
  crossroads_position: ground(['trade_access'], []),
  date_palms: ground(['dates'], []), // list W: palm products struck
  deep_harbour: ground(['harbour', 'sea_access'], []),
  defended_pass: ground(['mountain_pass', 'strategic_position', 'trade_access'], []),
  desert_salt: ground(['salt'], ['salt_flats']),
  fertile_floodplain: ground(['grain', 'livestock', 'farmland', 'animal_feed'], ['grain_fields', 'grazing_land']), // unit AF: animal feed
  fishing_grounds: ground(['fish'], []),
  foraging_areas: ground(['herbs', 'honey'], []), // list G: beeswax the beekeeper's
  gemstone_deposits: ground(['gems'], []),
  glass_sand: ground(['glass_sand', 'sand'], []),
  grain_fields: ground(['grain', 'flax', 'hops', 'farmland', 'animal_feed'], []), // unit AF: animal feed
  grazing_land: ground(['livestock', 'wool', 'dairy', 'raw_hides', 'pasture', 'animal_feed'], []), // unit AF: animal feed
  hot_springs: ground(['hot_springs', 'healing_waters'], []),
  hot_springs_mineral: ground(['hot_springs', 'mineral_salts', 'alum', 'sulfur'], []),
  hunting_grounds: ground(['game_meat', 'furs', 'raw_hides', 'hunting_trophies', 'feathers'], ['grazing_land']),
  iron_deposits: ground(['iron_ore'], []),
  magical_node: ground(['ley_line', 'arcane_energy'], []), // list G: reagents the alchemists'
  managed_forest: ground(['timber', 'firewood', 'yew_wood', 'ash_wood'], []),
  marshlands: ground(['reeds', 'peat', 'waterfowl', 'herbs', 'honey', 'feathers'], ['foraging_areas']), // list G: feathers
  mountain_timber: ground(['timber', 'firewood'], ['managed_forest']),
  oasis_water: ground(['fresh_water', 'dates'], []),
  precious_metals: ground(['precious_ore'], []), // list G: refined metal comes in
  river_clay: ground(['clay'], []),
  river_fish: ground(['fish'], ['fishing_grounds']),
  river_mills: ground(['water_power'], []),
  salt_flats: ground(['salt'], []),
  shipbuilding_timber: ground(['ship_timber', 'timber'], ['managed_forest']),
  stone_quarry: ground(['stone'], []),
});

/** The catalogue ids still without a recipe: EMPTY since G2b batch 2; it may only shrink. @type {readonly string[]} */
export const SUPPLY_RECIPES_OWED = Object.freeze(/** @type {string[]} */ ([]));

/** The facts of the place that give a condition. @type {Readonly<Record<string, readonly string[]>>} */
export const SUPPLY_PLACE_GIVES = Object.freeze({
  fresh_water: Object.freeze(['water:river', 'water:coast']),
  trade_access: Object.freeze(['route:road', 'route:river', 'route:port', 'route:crossroads']),
  harbour: Object.freeze(['route:port']),
  water_power: Object.freeze(['water:river']),
  // Unit F (the chair, 11:01 UTC on 2026-12-12): a port or river route gives fish, by the engine's own
  // geographyData.js :: LAND_GIVERS (its routes; the join test holds the two equal).
  fish: Object.freeze(['route:port', 'route:river']),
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
