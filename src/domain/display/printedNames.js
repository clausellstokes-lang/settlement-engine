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
  'Food Security': 'Food',
  'Grain & Bread': 'Grain and bread',
  'Livestock & Dairy': 'Livestock and dairy',
  'Salt & Preservation': 'Salt and preservation',
  'Foraging & Smallholding': 'Foraging and smallholding',
  'Fishing & Seafood': 'Fishing',
  'River Fishing': 'River fishing',
  'Hunting & Trapping': 'Hunting and trapping',
  'Brewing & Malting': 'Brewing and malting',
  'Horse & Animal Trade': 'Horse and animal trade',
  'Raw Materials & Fuel': 'Raw materials and fuel',
  'Timber & Lumber': 'Timber and lumber',
  'Iron & Metalwork': 'Iron and metalwork',
  'Stone & Construction': 'Stone and construction',
  'Fuel & Heating': 'Fuel and heating',
  'Clay & Ceramics': 'Clay and ceramics',
  'Smelting & Refining': 'Smelting and refining',
  'Reed & Marsh Harvest': 'Reed and marsh harvest',
  'Boatbuilding & River Transport': 'Boatbuilding and water transport',
  'Mining & Coinage': 'Mining and coinage',
  'Mining & Quarrying': 'Mining and quarrying',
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
  'Manufacturing & Crafts': 'Manufacturing and crafts',
  'Textiles & Cloth': 'Textiles and cloth',
  'Leather & Hides': 'Leather and hides',
  'Food Processing': 'Food processing',
  'Weapons & Armor': 'Weapons and armour',
  'Luxury Goods': 'Luxury goods',
  'Glass & Print': 'Glass and print',
  'Cloth Finishing & Clothing': 'Cloth finishing and clothing',
  'Leatherworking & Cordwaining': 'Leatherworking and cordwaining',
  'Pottery & Brickmaking': 'Pottery and brickmaking',
  'Beekeeping & Wax': 'Beekeeping and wax',
  'Trade & Entrepôt': 'Trade and transit',
  'Spices & Dyes': 'Spices and dyes',
  'Silk & Luxury Textiles': 'Silk and luxury textiles',
  'Letters of Credit & Finance': 'Letters of credit and finance',
  'Storage & Logistics': 'Storage and logistics',
  'Furs & Pelts': 'Furs and pelts',
  'Wine & Spirits': 'Wine and spirits',
  'Caravan & Overland Trade': 'Caravan and overland trade',
  'Strategic Crossroads Toll': 'Crossroads toll',
  'Strategic Crossroads': 'Crossroads',
  'Camel Caravan Trade': 'Camel caravan trade',
  'Camel Herds': 'Camel herds',
  'Mountain Pass Control': 'Mountain pass control',
  'Mountain Pass': 'Mountain pass',
  'Defense & Security': 'Defence and security',
  'Standing Garrison': 'Standing garrison', 'Standing Watch': 'Keeping watch', 'Almshouse Care': 'Care of the poor', // round 1, place.md class 10: the work, whichever house carries it
 
  'Mercenary Forces': 'Mercenary forces',
  'Adventuring & Escort': 'Adventuring and escort',
  'Healing & Medicine': 'Healing and medicine',
  'Herbalism & Remedies': 'Herbalism and remedies',
  'Hospital & Surgery': 'Hospital and surgery',
  'Divine & Magical Healing': 'Divine and magical healing',
  'Knowledge & Information': 'Knowledge and information',
  'Maps & Cartography': 'Maps and cartography',
  'Scholarship & Publishing': 'Scholarship and publishing',
  'Intelligence & Communications': 'Intelligence and communications',
  'News & Public Information': 'News and public information',
  'Arcane & Magical': 'Arcane and magical',
  'Alchemy & Reagents': 'Alchemy and reagents',
  'Spellcasting Services': 'Spellcasting services',
  'Magical Items & Enchanting': 'Magical items and enchanting',
  'Planar Trade': 'Planar trade',
  'Religion & Civic': 'Religion and civic',
  'Faith & Worship': 'Faith and worship',
  'Law & Governance': 'Law and governance',
  'Pilgrimage & Holy Sites': 'Pilgrimage and holy sites',
  'Entertainment & Culture': 'Entertainment and culture',
  'Taverns & Social Life': 'Taverns and social life',
  'Performance & Theater': 'Performance and theatre',
  'Gambling & Arena': 'Gambling and arena',
  'Criminal Economy': 'Underground economy',
  'Smuggling & Contraband': 'Smuggling and contraband',
  'Organised Crime': 'Organized crime',
  'Forced Labour Economy': 'Forced labour economy',
  'Legal Services': 'Legal services', 'Medical Services': 'Medical services', 'Military Contracts': 'Military contracts', 'Port Revenue': 'Port revenue',
  'Arcane Services': 'Arcane services', 'Religious Revenue': 'Religious revenue', 'Scholarly Revenue': 'Scholarly revenue', 'Alchemical Trade': 'Alchemical trade',
  'Banking & Finance': 'Banking and finance', 'Education & Scholarship': 'Education and scholarship', 'Planar Commerce': 'Planar commerce',
  'Magical ley line node': 'Ley line',
  'River Toll': 'River toll',
  'Harbour Dues': 'Harbour dues',
  'Bowyer & fletcher': 'Bowyer and fletcher',
  'Gem Mining & Lapidary': 'Gem mining and lapidary',
};

/** Goods, a house and two lines of an export's detail. */
const OTHER_WORDS = {
  'Advanced weapons and armor': 'Advanced weapons and armour',
  'advanced weapons and armor': 'advanced weapons and armour',
  // round 1 of 2026-12-25, place.md class 9: the stored goods are of a river or of the sea, and either water may be here
  'River craft': 'Small boats', 'River barges': 'Barges', 'Smoked seafood': 'Smoked fish',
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

/** What the services of a town bring in or put out, and three goods, whose stored names have the short sign: "and" is written out. */
const SIGNED_WORDS = Object.fromEntries([
  'Alchemical products & services', 'Arcane & spellcasting services', 'Armed escort & mercenary hire', 'Entertainment & cultural tourism',
  'Extraplanar goods & services', 'Medical & surgical services', 'Pilgrimage & religious tourism', 'Port & maritime services',
  'Research & scholarly services', 'Weapons & armour',
].map((name) => [name, name.replace(' & ', ' and ')]));

/** @type {Readonly<Record<string, string>>} */
export const PRINTED_NAMES = Object.freeze({ ...CHAIN_WORDS, ...OTHER_WORDS, ...SIGNED_WORDS });

/**
 * The printed name: the table's word for an exact key, every other value as given.
 * @template T
 * @param {T} name
 * @returns {T | string}
 */
export const printedName = (name) =>
  typeof name === 'string' && Object.hasOwn(PRINTED_NAMES, name) ? PRINTED_NAMES[name] : name;

/** A person's stored want that names the one house whose stored name has the short sign ("the bowyers & fletchers"), as it is printed.
 * @template T @param {T} text @returns {T | string} */
export const houseWordsPrinted = (text) =>
  (typeof text === 'string' ? text.replace(/\b(bowyers?) & (fletchers?)\b/gi, '$1 and $2') : text);

/** The land's stored names against the Forge's own list, which decides (row 627). */
const TERRAIN_PRINTED = Object.freeze(/** @type {Record<string, string>} */ ({
  Plains: 'Farmland', Hills: 'Rolling hills', Riverside: 'River valley', 'Desert/Arid': 'Desert',
}));

/** The printed name of a land: the Forge's word, every other value as given.
 * @template T @param {T} name @returns {T | string} */
export const terrainPrinted = (name) =>
  typeof name === 'string' && Object.hasOwn(TERRAIN_PRINTED, name) ? TERRAIN_PRINTED[name] : name;
