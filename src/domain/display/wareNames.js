/**
 * domain/display/wareNames.js: THE PRINTED NOUN OF EVERY WARE of the account of goods (data/goodsTable.js), lower case, as it stands in a
 * sentence: "Short of iron.", "Stopped for lack of charcoal.", "Grain is dearer." A page imports this file and never the table.
 *
 * Pure words: no import, so the first page carries nothing else with it.
 * @enforced-by tests/domain/display/wareNames.test.js
 */

/** @type {Readonly<Record<string, string>>} */
export const WARE_NAMES = Object.freeze({
  grain: 'grain', livestock: 'livestock', wool: 'wool', flax: 'flax', hops: 'hops', animal_feed: 'animal feed', raw_hides: 'raw hides',
  tallow: 'tallow', beeswax: 'beeswax', honey: 'honey', furs: 'furs', feathers: 'feathers', fish: 'fish', herbs: 'herbs', grapes: 'grapes', foreign_luxuries: 'luxury goods', dates: 'dates',
  camels: 'camels', pack_animals: 'pack animals', timber: 'timber', firewood: 'firewood', peat: 'peat', coal: 'coal', charcoal: 'charcoal',
  clay: 'clay', stone: 'stone', glass_sand: 'glass sand', iron_ore: 'iron ore', precious_ore: 'precious ore', copper: 'copper and tin', gems: 'gemstones', salt: 'salt',
  yew_wood: 'yew wood', reeds: 'reeds', sacred_wood: 'sacred wood', ritual_components: 'ritual components',
  recovered_artefacts: 'recovered artefacts', rare_texts: 'rare texts', healing_waters: 'healing waters', mineral_salts: 'mineral salts',
  alum: 'alum', sulfur: 'sulphur', hunting_trophies: 'hunting trophies', dyes: 'dyes', paper: 'paper', incense: 'incense',
  precious_metals: 'precious metals', bar_iron: 'iron', leather: 'leather', linen: 'linen', cloth: 'cloth', sawn_timber: 'sawn timber',
  cut_stone: 'cut stone', finished_cloth: 'dyed cloth', rope: 'rope', malt: 'malt', flour: 'flour', bread: 'bread', ale: 'ale', meat: 'meat',
  cheese: 'cheese', salted_fish: 'salted fish', wine: 'wine', vinegar: 'vinegar', tools: 'tools', clothing: 'clothing', boots: 'boots',
  furniture: 'furniture', pottery: 'pottery', bricks: 'bricks', barrels: 'barrels', candles: 'candles', soap: 'soap',
  herbal_remedies: 'herbal remedies', glassware: 'glassware', books: 'books', broadsheets: 'broadsheets', jewellery: 'jewellery',
  decorative_items: 'decorative items', arms: 'weapons and armour', fine_arms: 'fine weapons and armour', hunting_equipment: 'hunting equipment', bows: 'bows and arrows',
  reagents: 'reagents', potions: 'potions', alchemical_products: 'alchemical products', trained_horses: 'trained horses',
  hunting_dogs: 'hunting dogs', trained_falcons: 'trained falcons', river_craft: 'river boats', ships: 'ships', maps: 'maps',
  extraplanar_goods: 'goods from other planes',
});

/** The wares whose noun is counted ("too few herbs"); of every other there is too little ("too little leather"). @type {ReadonlySet<string>} */
const COUNTED = new Set([
  'hops', 'raw_hides', 'furs', 'feathers', 'herbs', 'grapes', 'foreign_luxuries', 'dates', 'camels', 'pack_animals', 'gems', 'reeds', 'ritual_components',
  'recovered_artefacts', 'rare_texts', 'healing_waters', 'mineral_salts', 'hunting_trophies', 'dyes', 'precious_metals', 'tools', 'boots', 'bricks', 'barrels',
  'candles', 'herbal_remedies', 'books', 'broadsheets', 'decorative_items', 'arms', 'fine_arms', 'bows', 'reagents', 'potions', 'alchemical_products',
  'trained_horses', 'hunting_dogs', 'trained_falcons', 'river_craft', 'ships', 'maps', 'extraplanar_goods',
]);

/** Whether a ware's noun is counted. @param {unknown} ware @returns {boolean} */
export const wareIsCounted = (ware) => typeof ware === 'string' && COUNTED.has(ware);

/** The noun of a ware, or null where there is no such ware. @param {unknown} ware @returns {string | null} */
export function wareNameOf(ware) {
  return typeof ware === 'string' && Object.hasOwn(WARE_NAMES, ware) ? WARE_NAMES[ware] : null;
}
