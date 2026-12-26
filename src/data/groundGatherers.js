/**
 * data/groundGatherers.js: WHO WINS OR WORKS A GOOD THAT A GROUND LISTS AND NO HOUSEHOLD BRINGS HOME, by catalogue id. What households cut, shear, pick
 * or herd (wood, wool, herbs, honey, reeds, dates, camels) is theirs by the account of goods (`domain/supply/settleTradeLists.js :: idleWares`) and has no
 * row here. A good has a row for each name a list gives it, the account's own (`data/supplyGoods.js`) among them. What is worked up first (salted fish, sawn planks, pots) has its workers' row, for the ground alone yields none of it. Read by `domain/facts/gatheredHere.js`.
 */
const frozen = (/** @type {string[]} */ ...ids) => Object.freeze(ids);
const FISHERS = ['fisher_s_landing', 'fishing_community', 'fishmonger', 'fish_market'];
const POTTERS = frozen('potter');
const MINES = frozen('mine', 'mine_open_cast');
const BOTTLERS = frozen('public_bathhouse', 'monastery_or_friary', 'multiple_monasteries', 'major_monasteries_5_10', 'small_hospital', 'major_hospital', 'hospital_network', 'healer_divine_1st_level',
  'apothecary', 'apothecary_established', 'apothecary_district');
const SAWMILLS = frozen('sawmill', 'sawmill_commercial');
const HUNTERS = frozen('hunter_s_lodge', 'warden_s_lodge', 'wildfowler', 'furrier_s_district');
const SPRING_WORKERS = frozen('mine', 'mine_open_cast', 'salt_works', 'alchemist_shop', 'alchemist_quarter', 'apothecary', 'apothecary_established', 'apothecary_district');
const GROVE_KEEPERS = frozen('elder_grove_council', 'druid_circle', 'warden_s_lodge', 'woodcutter_s_camp', 'woodcarver', 'hedge_wizard', 'traveling_hedge_wizard', 'wizard_s_tower', 'mages_guild', 'alchemist_shop',
  'alchemist_quarter', 'apothecary', 'apothecary_established', 'apothecary_district');
const DELVERS = frozen('adventurers_charter_hall', 'multiple_adventurers_guilds', 'veteran_s_lodge', 'dungeon_delving_supply_district', 'sage_s_quarter', 'great_library', 'academy_of_magic', 'mages_guild', 'wizard_s_tower');

/** @type {Readonly<Record<string, ReadonlyArray<string>>>} */
export const GROUND_GATHERERS = Object.freeze({
  'Salted fish': frozen(...FISHERS, 'salt_works'),
  'Smoked seafood': frozen(...FISHERS, 'salt_works'),
  'Fish oil': frozen('fisher_s_landing', 'fishing_community', 'chandler'),
  'Hunting trophies': HUNTERS,
  'Milled lumber': SAWMILLS,
  'Milled timber': SAWMILLS,
  'Sawn timber': SAWMILLS,
  'Pine planks': SAWMILLS,
  Charcoal: frozen('charcoal_burner', 'woodcutter_s_camp'),
  'Pottery and ceramics': POTTERS,
  Pottery: POTTERS,
  'Precious metals': frozen('mine', 'mine_open_cast', 'smelter'),
  'Raw gemstones': MINES,
  Gemstones: MINES,
  'Healing waters (bottled)': BOTTLERS,
  'Healing waters': BOTTLERS,
  'Mineral salts': SPRING_WORKERS,
  Alum: SPRING_WORKERS,
  Sulfur: SPRING_WORKERS,
  'Sacred wood': GROVE_KEEPERS,
  'Ritual components': GROVE_KEEPERS,
  'Recovered artefacts': DELVERS,
  'Rare texts': DELVERS,
});

const [FISH, HUNT, SAW, DIG, BATHS, CLOISTER, SICK_HOUSE, HERBALIST, ALCHEMY, MAGIC, ADVENTURE] = [
  ['fish', 'fisher', 'fishery', 'fisheries', 'fishing', 'fisherman', 'fishermen', 'fishmonger'], ['hunter', 'hunting', 'huntsman', 'huntsmen', 'trapper', 'warden'], ['sawmill', 'sawyer', 'sawpit'],
  ['mine', 'miner', 'mining'], ['bath', 'bathhouse', 'spa'], ['monastery', 'monasteries', 'friary', 'friaries', 'abbey', 'priory', 'priories', 'convent', 'cloister'],
  ['hospital', 'infirmary', 'infirmaries'], ['apothecary', 'apothecaries'], ['alchemist', 'alchemy'], ['wizard', 'mage'], ['adventurer', 'adventuring', 'delver'],
].map((words) => frozen(...words));

/** The words by which an institution of no catalogue (a maker's own, "Bathhouse of Oren") is known for one of these trades, by the id whose work it does. A word and its plural. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
export const GATHERER_WORDS = Object.freeze({
  fisher_s_landing: FISH, fishing_community: FISH, fishmonger: FISH, fish_market: FISH,
  salt_works: frozen('salt', 'salter', 'saltern', 'saltworks'), chandler: frozen('chandler', 'chandlery'),
  hunter_s_lodge: HUNT, warden_s_lodge: frozen('warden'), wildfowler: frozen('wildfowler', 'fowler'), furrier_s_district: frozen('furrier'),
  sawmill: SAW, sawmill_commercial: SAW, charcoal_burner: frozen('charcoal', 'collier'), woodcutter_s_camp: frozen('woodcutter', 'woodcutting', 'logger', 'logging'), woodcarver: frozen('woodcarver', 'woodcarving'),
  potter: frozen('potter', 'pottery', 'potteries'), mine: DIG, mine_open_cast: DIG, smelter: frozen('smelter', 'smelting'),
  public_bathhouse: BATHS, monastery_or_friary: CLOISTER, multiple_monasteries: CLOISTER, major_monasteries_5_10: CLOISTER, small_hospital: SICK_HOUSE, major_hospital: SICK_HOUSE, hospital_network: SICK_HOUSE,
  healer_divine_1st_level: frozen('healer'), apothecary: HERBALIST, apothecary_established: HERBALIST, apothecary_district: HERBALIST, alchemist_shop: ALCHEMY, alchemist_quarter: ALCHEMY,
  elder_grove_council: frozen('grove'), druid_circle: frozen('druid'), hedge_wizard: MAGIC, traveling_hedge_wizard: MAGIC, wizard_s_tower: MAGIC, mages_guild: MAGIC, academy_of_magic: MAGIC,
  adventurers_charter_hall: ADVENTURE, multiple_adventurers_guilds: ADVENTURE, veteran_s_lodge: frozen('veteran'), dungeon_delving_supply_district: frozen('dungeon'),
  sage_s_quarter: frozen('sage', 'scholar'), great_library: frozen('library', 'libraries', 'archive'),
});
