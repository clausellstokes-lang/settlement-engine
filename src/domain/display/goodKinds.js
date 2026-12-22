/**
 * domain/display/goodKinds.js: WHAT KIND OF GOOD A TRADE GOOD IS (LISTS 1; the owner's word of 02:25 UTC on 2026-12-22, "all default
 * lists are grouped where appropriate"): one of SIX kinds, wherever a good is chosen from a long list. The kinds are the ones the Forge
 * already prints beside its own goods; the eleven needs of the supply chains stay over the chains on Economics, which they sort.
 *
 * The table is read by the word a good PRINTS (goodNamesPrinted.js), so a stored name and its printed form have one kind. It names
 * every good the adding page can list, those nobody can carry among them. It decides where a name stands and nothing else.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/goodKinds.test.js
 */
import { goodNamePrinted } from './goodNamesPrinted.js';

/** The six headings, as a person reads them, A to Z. */
export const GOOD_KINDS = Object.freeze(['Agricultural', 'Luxury', 'Manufactured', 'Processed food', 'Raw materials', 'Services']);

/** Each kind's goods, by the printed name. */
const GOODS_OF_KIND = Object.freeze({
  Agricultural: [
    'Agricultural produce', 'Agricultural surplus', 'Bulk food exports', 'Cavalry mounts', 'Date export', 'Date harvest',
    'Date surplus', 'Dates and fruit', 'Draught camels', 'Draught horses', 'Foraged goods', 'Grain', 'Grain export',
    'Grain surplus', 'Hunting dogs', 'Live sheep', 'Livestock', 'Livestock and dairy', 'Medicinal herbs', 'Surplus food',
    'Trained falcons', 'Waterfowl', 'Working animals',
  ],
  Luxury: [
    'Books and manuscripts', 'Caravan trade goods', 'Contraband goods', 'Cut gemstones', 'Exotic goods', 'Exotic imports',
    'Extraplanar goods', 'Extreme luxury goods', 'Fine metalwork and jewellery', 'Fine textiles', 'Fine wool cloth',
    'Hunting trophies', 'Illuminated manuscripts', 'Jewellery', 'Luxury goods', 'Luxury manufactured goods',
    'Master-crafted weapons', 'Rare spices and exotic dyes', 'Rare texts', 'Recovered artefacts',
  ],
  Manufactured: [
    'Advanced weapons and armour', 'Alchemical goods', 'Alchemical products', 'Arrows (sheaf)', 'Barrels and containers',
    'Basic metalwork', 'Basket goods', 'Belts and straps', 'Boots and shoes', 'Bows and crossbows', 'Broadsheets',
    'Candles and wax', 'Cargo barges', 'Cast iron goods', 'Coastal craft', 'Crossbow bolts', 'Drainage pipes', 'Dyed cloth',
    'Ferries', 'Finished clothing', 'Fired brick', 'Fishing boats', 'Forged documents', 'Fulled cloth', 'Glassware',
    'Guild-manufactured goods', 'Herbal remedies', 'Hunting equipment', 'Leather armour', 'Leather goods',
    'Livery and uniforms', 'Maps and charts', 'Ocean-going vessels', 'Optical glass', 'Potions and elixirs',
    'Pottery and ceramics', 'Processed textiles', 'Quality tools and weapons', 'River barges', 'River craft', 'Roof tiles',
    'Saddles and harness', 'Tailored garments', 'Textiles', 'Weapons and armour', 'Window glass',
  ],
  'Processed food': [
    'Aged cheese', 'Ale (barrel)', 'Baked goods', 'Beer (barrel)', 'Dairy products', 'Dried fruit', 'Fish', 'Flour and meal',
    'Freshwater catch', 'Game meat', 'Healing waters (bottled)', 'Honey and beeswax', 'Luxury dairy products', 'Mead',
    'Medicinal honey', 'Milled flour', 'Mountain cheese', 'Oasis provisions', 'Palm sugar', 'Preserved foods',
    'Preserved fruit', 'Preserved provisions', 'Pressed dates', 'Processed grain', 'River fish', 'Salted fish',
    'Smoked seafood', 'Wild honey',
  ],
  'Raw materials': [
    'Alchemical reagents', 'Alum', 'Arcane reagents', 'Building materials', 'Bulk raw materials', 'Camel leather', 'Camel wool',
    'Charcoal', 'Clay and ceramics', 'Coal', 'Dressed stone', 'Evaporated salt', 'Fish oil', 'Fuel and charcoal', 'Fuel wood',
    'Furs and pelts', 'Glass blanks', 'Hardwood beams', 'Hewn timber', 'Iron', 'Iron ore', 'Malt', 'Milled lumber',
    'Milled timber', 'Mineral salts', 'Peat fuel', 'Pig iron', 'Pine planks', 'Precious metals', 'Quarried stone',
    'Raw gemstones', 'Raw sand', 'Raw wool', 'Reeds and thatch', 'Refined ingots', 'Refined iron ingots', 'Ritual components',
    'Rock salt', 'Sacred wood', 'Salt', 'Salt blocks', 'Salt for preservation', 'Sea salt', 'Shipbuilding timber',
    'Structural timber', 'Sulphur', 'Timber',
  ],
  Services: [
    'Agricultural labour', 'Armed escort', 'Armour warding', 'Assay certificates', 'Caravan resupply', 'Cargo handling',
    'Civil disputes', 'Coin minting', 'Comprehensive black market', 'Contract killing', 'Criminal trials', 'Defence services',
    'Diplomatic access', 'Divination and scrying', 'Domestic servants', 'Dungeon clearance', 'Education (basic)',
    'Enchanting services', 'Escorted caravan', 'Fencing stolen goods', 'Financial services', 'Forced labour services',
    'Gambling', 'Games of chance', 'Gladiatorial combat', 'Goods storage', 'Guild protection', 'Higher education',
    'Hiring hall', 'Hospitality for travellers', 'Illegal services', 'Import/export bypass', 'Information brokerage',
    'Intelligence services', 'International banking services', 'Intimidation services', 'Legal services', 'Lodging',
    'Long-distance messages', 'Magical entertainment', 'Magical identification', 'Magical item market', 'Magical services',
    'Maritime trade access', 'Maritime trade revenue', 'Market taxes', 'Meals and drink', 'Medical care (basic)',
    'Medical training', 'Medical treatment', 'Mercenary hire', 'Message relay', 'Mine labour', 'Monster exhibitions',
    'Monster hunting services', 'Music and song', 'Musical education', 'News and information', 'Notary services',
    'Overland cargo transport', 'Overland freight revenue', 'Pack animal hire', 'Pass transit trade', 'Performances',
    'Pilgrim hospitality', 'Planar travel information', 'Poor relief', 'Printing services', 'Public games',
    'Public proclamations', 'Publishing', 'Quarantine', 'Record keeping', 'Religious services', 'Research',
    'Route intelligence', 'Safe houses', 'Sanctuary', 'Ship construction', 'Ship passage', 'Spellcasting (greater)',
    'Spellcasting (minor)', 'Stabling', 'Strategic control', 'Surgery', 'Teleportation', 'Toll income', 'Toll revenue',
    'Trade access fees', 'Training services', 'Transit trade', 'Transit trade profit', 'Utility enchantments',
    'Vessel maintenance', 'Water rights', 'Water trade', 'Weapon enchantment', 'Weapons training',
  ],
});
/** @type {ReadonlyMap<string, string>} */
const KIND_OF = new Map(Object.entries(GOODS_OF_KIND).flatMap(([kind, names]) => names.map((name) => /** @type {[string, string]} */ ([name, kind]))));

/** The kind a good stands under; the empty word for a good the table does not hold. @param {string} label a stored or a printed name @returns {string} */
export const kindOfGood = (label) => KIND_OF.get(String(goodNamePrinted(label))) || '';

/** The words by which a good the table does not name is told, asked in this order (REMOVING 1). */
const BY_WORDS = Object.freeze([
  ['Services', /\b(?:services|tourism|revenue|route maps|capital)\b/i],
  ['Processed food', /\b(?:mead|ale|must|grapes)\b/i],
  ['Luxury', /\b(?:incense|ritual|votive|libations?|vestment|silver|amber|gemstones?|luxury|bullion|sacred)\b/i],
  ['Manufactured', /\b(?:fittings|arms|arrowheads|weapons|armou?r|rims|gear|cloth|textiles|rope|candles|paper|inks?|vessels|pottery|metalwork|tools)\b/i],
  ['Agricultural', /\b(?:livestock|grain|herbs|forage|horses|game)\b/i],
]);

/**
 * The kind of a good a settlement already has, whose words the forge may have written for it alone ("Iron ore (local iron mines
 * exhausted)", "Rope and sailcloth"): by the table, then without what stands in brackets, then by its words; what is left is a material.
 * @param {unknown} label @returns {string} one of the six, never none
 */
export function kindOfHeldGood(label) {
  const words = String(label ?? '');
  return kindOfGood(words) || kindOfGood(words.replace(/\s*\([^)]*\)\s*$/, '')) || BY_WORDS.find(([, re]) => /** @type {RegExp} */ (re).test(words))?.[0].toString() || 'Raw materials';
}
