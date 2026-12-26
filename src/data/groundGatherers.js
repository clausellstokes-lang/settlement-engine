/**
 * data/groundGatherers.js: WHO WINS OR WORKS A GOOD THAT A GROUND LISTS AND NO HOUSEHOLD BRINGS HOME, by catalogue id. What households cut, shear, pick
 * or herd (wood, wool, herbs, honey, reeds, dates, camels) is theirs by the account of goods (`domain/supply/settleTradeLists.js :: idleWares`) and has no
 * row here. What is worked up first (salted fish, sawn planks, pots) has its workers' row, for the ground alone yields none of it. Read by `domain/facts/gatheredHere.js`.
 */
const frozen = (/** @type {string[]} */ ...ids) => Object.freeze(ids);
const FISHERS = ['fisher_s_landing', 'fishing_community', 'fishmonger', 'fish_market'];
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
  'Pine planks': SAWMILLS,
  Charcoal: frozen('charcoal_burner', 'woodcutter_s_camp'),
  'Pottery and ceramics': frozen('potter'),
  'Precious metals': frozen('mine', 'mine_open_cast', 'smelter'),
  'Raw gemstones': frozen('mine', 'mine_open_cast'),
  'Healing waters (bottled)': frozen('public_bathhouse', 'monastery_or_friary', 'multiple_monasteries', 'major_monasteries_5_10', 'small_hospital', 'major_hospital', 'hospital_network', 'healer_divine_1st_level',
    'apothecary', 'apothecary_established', 'apothecary_district'),
  'Mineral salts': SPRING_WORKERS,
  Alum: SPRING_WORKERS,
  Sulfur: SPRING_WORKERS,
  'Sacred wood': GROVE_KEEPERS,
  'Ritual components': GROVE_KEEPERS,
  'Recovered artefacts': DELVERS,
  'Rare texts': DELVERS,
});
