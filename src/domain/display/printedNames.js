/**
 * domain/display/printedNames.js: THE NAME A CARD, A GOOD OR A HOUSE PRINTS UNDER, WHERE THE SECOND PASS OF THE WORDS
 * CHANGED IT (sheet 6, rows 560, 563, 576, 592, 595, 618, 625, 631, 633, 634).
 *
 * A PRINT STEP, never a seam: the record keeps the stored name, and every key, match, link, price and neighbour's trade
 * reads the stored one. A name the table does not hold (a maker's own words among them) comes back as given. The
 * spelling table beside it (`goodNamesPrinted.js`) holds British spellings alone; this one holds the other changes.
 *
 * Pure: no import, no randomness, no clock, no write.
 */

/** A catalogue chain's card, group or source, as stored (key) and as printed. */
const CHAIN_WORDS = {
  'Food Security': 'Food security',
  'Grain & Bread': 'Grain & bread',
  'Livestock & Dairy': 'Livestock & dairy',
  'Salt & Preservation': 'Salt & preservation',
  'Foraging & Smallholding': 'Foraging & smallholding',
  'Fishing & Seafood': 'Fishing & seafood',
  'River Fishing': 'River fishing',
  'Hunting & Trapping': 'Hunting & trapping',
  'Brewing & Malting': 'Brewing & malting',
  'Horse & Animal Trade': 'Horse & animal trade',
  'Raw Materials & Fuel': 'Raw materials & fuel',
  'Timber & Lumber': 'Timber & lumber',
  'Iron & Metalwork': 'Iron & metalwork',
  'Stone & Construction': 'Stone & construction',
  'Fuel & Heating': 'Fuel & heating',
  'Clay & Ceramics': 'Clay & ceramics',
  'Smelting & Refining': 'Smelting & refining',
  'Reed & Marsh Harvest': 'Reed & marsh harvest',
  'Boatbuilding & River Transport': 'Boatbuilding & river transport',
  'Mining & Coinage': 'Mining & coinage',
  'Mining & Quarrying': 'Mining & quarrying',
  'Harbour and Maritime': 'Harbour and maritime',
  'Deep Natural Harbour': 'Deep natural harbour',
  'Shipbuilding and Timber': 'Shipbuilding and timber',
  'Coastal Timber': 'Coastal timber',
  'River Mill Industry': 'River mill industry',
  'Mill Sites': 'Mill sites',
  'Floodplain Agriculture': 'Floodplain agriculture',
  'Mountain Timber': 'Mountain timber',
  'Alpine Wool and Dairy': 'Alpine wool and dairy',
  'Alpine Pastures': 'Alpine pastures',
  'Oasis Water and Agriculture': 'Oasis water and agriculture',
  'Oasis and Water Rights': 'Oasis',
  'Desert Glass and Sand': 'Desert glass and sand',
  'Fine Glass Sand': 'Fine glass sand',
  'Manufacturing & Crafts': 'Manufacturing & crafts',
  'Textiles & Cloth': 'Textiles & cloth',
  'Leather & Hides': 'Leather & hides',
  'Food Processing': 'Food processing',
  'Weapons & Armor': 'Weapons & armour',
  'Luxury Goods': 'Luxury goods',
  'Glass & Print': 'Glass & print',
  'Cloth Finishing & Clothing': 'Cloth finishing & clothing',
  'Leatherworking & Cordwaining': 'Leatherworking & cordwaining',
  'Pottery & Brickmaking': 'Pottery & brickmaking',
  'Beekeeping & Wax': 'Beekeeping & wax',
  'Trade & Entrepôt': 'Trade & transit',
  'Spices & Dyes': 'Spices & dyes',
  'Silk & Luxury Textiles': 'Silk & luxury textiles',
  'Letters of Credit & Finance': 'Letters of credit & finance',
  'Storage & Logistics': 'Storage & logistics',
  'Furs & Pelts': 'Furs & pelts',
  'Wine & Spirits': 'Wine & spirits',
  'Caravan & Overland Trade': 'Caravan & overland trade',
  'Strategic Crossroads Toll': 'Crossroads toll',
  'Strategic Crossroads': 'Crossroads',
  'Camel Caravan Trade': 'Camel caravan trade',
  'Camel Herds': 'Camel herds',
  'Mountain Pass Control': 'Mountain pass control',
  'Mountain Pass': 'Mountain pass',
  'Defense & Security': 'Defence & security',
  'Standing Garrison': 'Standing garrison', 'Standing Watch': 'Standing watch',
  'Mercenary Forces': 'Mercenary forces',
  'Adventuring & Escort': 'Adventuring & escort',
  'Healing & Medicine': 'Healing & medicine',
  'Herbalism & Remedies': 'Herbalism & remedies',
  'Hospital & Surgery': 'Hospital & surgery',
  'Divine & Magical Healing': 'Divine & magical healing',
  'Knowledge & Information': 'Knowledge & information',
  'Maps & Cartography': 'Maps & cartography',
  'Scholarship & Publishing': 'Scholarship & publishing',
  'Intelligence & Communications': 'Intelligence & communications',
  'News & Public Information': 'News & public information',
  'Arcane & Magical': 'Arcane & magical',
  'Alchemy & Reagents': 'Alchemy & reagents',
  'Spellcasting Services': 'Spellcasting services',
  'Magical Items & Enchanting': 'Magical items & enchanting',
  'Planar Trade': 'Planar trade',
  'Religion & Civic': 'Religion & civic',
  'Faith & Worship': 'Faith & worship',
  'Law & Governance': 'Law & governance',
  'Pilgrimage & Holy Sites': 'Pilgrimage & holy sites',
  'Entertainment & Culture': 'Entertainment & culture',
  'Taverns & Social Life': 'Taverns & social life',
  'Performance & Theater': 'Performance & theatre',
  'Gambling & Arena': 'Gambling & arena',
  'Criminal Economy': 'Underground economy',
  'Smuggling & Contraband': 'Smuggling & contraband',
  'Organised Crime': 'Organized crime',
  'Forced Labour Economy': 'Forced labour economy',
  'Legal Services': 'Legal services', 'Medical Services': 'Medical services', 'Military Contracts': 'Military contracts', 'Port Revenue': 'Port revenue',
  'Arcane Services': 'Arcane services', 'Religious Revenue': 'Religious revenue', 'Scholarly Revenue': 'Scholarly revenue', 'Alchemical Trade': 'Alchemical trade',
  'Banking & Finance': 'Banking & finance', 'Education & Scholarship': 'Education & scholarship', 'Planar Commerce': 'Planar commerce',
  'Magical ley line node': 'Ley line',
  'River Toll': 'River toll',
  'Harbour Dues': 'Harbour dues',
};

/** Goods, a house and two lines of an export's detail. */
const OTHER_WORDS = {
  'Advanced weapons and armor': 'Advanced weapons and armour',
  'advanced weapons and armor': 'advanced weapons and armour',
  'Import/export bypass': 'Goods moved past customs',
  'Military services — standing army leasing, siege engineering, garrison contracts':
    'Military services (army hire, siege engineering, garrison contracts)',
  'Military services — garrison contracts and armed escort': 'Military services (garrison contracts, armed escort)',
  'Mercenary services — trained companies available for hire': 'Mercenary services (trained companies for hire)',
  "Jewelers' guild": 'Jewellers’ guild',
  "jewelers' guild": 'jewellers’ guild',
  'Partial processing - worked only to semi-finished goods': 'Worked here only as far as half-finished goods.',
  'Complete production chain in place': 'Every step of the work is done here.',
};

/** @type {Readonly<Record<string, string>>} */
export const PRINTED_NAMES = Object.freeze({ ...CHAIN_WORDS, ...OTHER_WORDS });

/**
 * The printed name: the table's word for an exact key, every other value as given.
 * @template T
 * @param {T} name
 * @returns {T | string}
 */
export const printedName = (name) =>
  typeof name === 'string' && Object.hasOwn(PRINTED_NAMES, name) ? PRINTED_NAMES[name] : name;

/** The land's stored names against the Forge's own list, which decides (row 627). */
const TERRAIN_PRINTED = Object.freeze(/** @type {Record<string, string>} */ ({
  Plains: 'Farmland', Hills: 'Rolling hills', Riverside: 'River valley', 'Desert/Arid': 'Desert',
}));

/** The printed name of a land: the Forge's word, every other value as given.
 * @template T @param {T} name @returns {T | string} */
export const terrainPrinted = (name) =>
  typeof name === 'string' && Object.hasOwn(TERRAIN_PRINTED, name) ? TERRAIN_PRINTED[name] : name;
