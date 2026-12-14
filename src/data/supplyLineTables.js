/**
 * data/supplyLineTables.js: THREE TABLES OF THE SUPPLY LINES, MOVED FROM `generators/computeActiveChains.js` (LOOK LEDGER
 * 6, unit W1; the chair's ruling E-87 point 3, as amended on the stop at W1a; output-neutral, word for word). The generator
 * imports them back; the word a surface prints for a line's state (`domain/display/supplyLineWord.js`) reads the same
 * tables, so no copy of them stands anywhere. Imports nothing.
 *
 *   CHAIN_DEPS               the code's own table of feeders: a line that runs, below an impaired feeder or one whose
 *                            ground is spent, is lowered (`computeActiveChains`, the inter-chain cascade).
 *   UPSTREAM_IMPORT_LABELS   the good a line buys where its feeder line is missing (`deriveImportsFromChains`, step 3).
 *   NOT_CARRIED_NEEDS        the things that cannot be carried: needs the import list refuses by design
 *                            (`deriveImportsFromChains`, whose filter joins them to its own labels of access to trade).
 */

/** The code's own table of feeders, downstream line by the lines that feed it (the order is the cascade's). */
export const CHAIN_DEPS = Object.freeze({
  brewing:          ['grain'],
  food_processing:  ['grain'],
  animal_husbandry: ['livestock','forage'],
  smelting:         ['fuel','timber'],
  weapons_armor:    ['iron','smelting'],
  ceramics_brick:   ['fuel','reed_marsh'],
  textile_finishing:['textiles'],
  leather_goods:    ['leather','livestock','hunting'],
  bowyer_fletcher:  ['timber'],
  shipbuilding:     ['timber'],
  coastal_shipbuilding: ['timber'],
  beekeeping_wax:   ['forage'],
  precious_metals_mining: ['fuel'],
  caravan_trade:    ['animal_husbandry','grain'],
});

/** The good a line buys where its feeder line is missing, by the feeder's id. */
export const UPSTREAM_IMPORT_LABELS = Object.freeze({
  'iron':              'Iron ore',
  'fuel':              'Charcoal and fuel',
  'grain':             'Grain and malt',
  'livestock':         'Raw hides and animal products',
  'textiles':          'Raw cloth',
  'clay':              'Clay and raw materials',
  'food_processing':   'Preserved provisions',
  'smelting':          'Refined iron and metalwork',
  'warehouse_logistics': 'Warehousing and logistics services',
  'cartography':       'Route maps and intelligence',
  'hunting':           'Raw furs and pelts',
  'precious_metals_mining': 'Precious metals and bullion',
  'stone':             'Cut stone and masonry',
});

/** THE THINGS THAT CANNOT BE CARRIED: a need of the place itself, which no road brings. */
export const NOT_CARRIED_NEEDS = new Set([
  'Magical ley lines', 'Ley line access', 'Arcane energy',
  'Planar energy', 'Divine favor', 'Spiritual energy',
]);
