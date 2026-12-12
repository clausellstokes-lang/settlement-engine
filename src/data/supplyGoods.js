/**
 * data/supplyGoods.js: THE GOODS OF SUPPLY, one entry a good (SUPPLY 1, G1; the chair's ruling E-83 point 6 (a)).
 *
 * A closed, curated table (its rulings: E-83 point 6 (a), E-89). Each entry: a key that never changes; ONE printed name; its KIND; and every name of today's
 * supply tables that means the good, written as the table writes it. A name of today's tables that says several goods at
 * once is written out in SUPPLY_COMPOUND_NAMES. Names are compared letter for letter, case and outer spaces aside: nothing
 * splits a name, strikes a plural or a bracket, or matches a part of a word. A mark the code appends to a good's name in a
 * trailing bracket is struck by the caller; a bracket that belongs to a table's own name resolves whole.
 *
 * THE KIND is said of what the good is, not of what one town does with it. Trade can be a source of a raw, a worked or a
 * finished good, and never of a service or a condition (CARRIED_KINDS).
 *
 * A FAULT OF TODAY'S TABLES, OWED TO THE ENGINE STEP (the chair's ruling of 05:45 UTC on 2026-12-12, its point 2 (d)): "Leather goods" means the tanner's leather in
 * four lines and the grounds' trade goods, and the finished goods of leather in one (the leather goods line's outputs).
 * It resolves to leather here; the recipe of the house concerned writes what it truly makes.
 *
 * THE MARKS (SUPPLY 2, G2b batch 1, the chair's rulings E-92 point 3 and its ruling of batch 1): `class: true` on a name
 * that stands for a set of goods and that nothing yields (no recipe and no ground names one); `reach` on every service,
 * 'road' where it is also had over an open road, else 'here'. A GOOD RULED IN by the chair, named by no table of today,
 * is held by the test's closed list of such goods (tallow).
 *
 * A GOOD OF THE FAR ROAD (list W, the chair's ruling of 16:48 UTC on 2026-12-12): `farRoad: true` on a closed set of eight
 * (pack animals, dyes, paper, enslaved people, fine cloth, incense; refined precious metals, the chair at 17:10 UTC; spices,
 * the chair at 18:01 UTC): always brought in where taken and the road is open,
 * never made here (no ground gives one and no house makes one); the law of the world reads it as closed.
 *
 * READ BY NOTHING under src but src/data/supplyRecipes.js and the account under src/domain/supply/ (the chair's unit T),
 * and by their tests and the supply program's tools:
 * tests/joins/supplyGoods.test.js walks today's tables and reds on a name this table does not resolve.
 * src/domain/region/goodsCatalog.js is a different table (27 classes for regional trade) and is not this identity.
 */

/** @typedef {'raw' | 'worked' | 'finished' | 'service' | 'condition'} SupplyGoodKind */
/** @typedef {'here' | 'road'} SupplyReach */
/** @typedef {{ name: string, kind: SupplyGoodKind, names: readonly string[], class?: true, reach?: SupplyReach, farRoad?: true }} SupplyGood */

/** The five kinds. @type {readonly SupplyGoodKind[]} */
export const SUPPLY_GOOD_KINDS = Object.freeze(/** @type {SupplyGoodKind[]} */ (['raw', 'worked', 'finished', 'service', 'condition']));

/** The kinds trade can be a source of. @type {readonly SupplyGoodKind[]} */
export const CARRIED_KINDS = Object.freeze(/** @type {SupplyGoodKind[]} */ (['raw', 'worked', 'finished']));

/**
 * @param {string} name @param {SupplyGoodKind} kind @param {string[]} names
 * @param {{ class?: true, reach?: SupplyReach, farRoad?: true }} [mark] @returns {Readonly<SupplyGood>}
 */
const good = (name, kind, names, mark = {}) => Object.freeze({ name, kind, names: Object.freeze(names), ...mark });

/** One entry a good. @type {Readonly<Record<string, Readonly<SupplyGood>>>} */
export const SUPPLY_GOODS = Object.freeze({
  // ── RAW: as a ground gives it
  alum: good('Alum', 'raw', ['Alum']),
  amber: good('Amber', 'raw', ['amber']),
  // UNIT AF (E-123 point 2 (b), form (a)): raw, fodder, hay and grain as the land gives it; given by four grounds.
  animal_feed: good('Animal feed', 'raw', ['animal feed']),
  ash_wood: good('Ash wood', 'raw', ['Ash wood']),
  camels: good('Camels', 'raw', ['camels', 'camel_herds', 'Draft camels']),
  clay: good('Clay', 'raw', ['Clay', 'Clay and ceramics materials (local clay pits exhausted)']),
  coal: good('Coal', 'raw', ['Coal']),
  copper_ore: good('Copper ore', 'raw', ['copper ore']),
  dates: good('Dates', 'raw', ['Dates', 'Dried dates', 'Pressed dates', 'Date harvest', 'Date surplus', 'Date export']),
  draft_horses: good('Draft horses', 'raw', ['Draft horses']),
  eggs: good('Eggs', 'raw', ['Eggs']),
  feathers: good('Feathers', 'raw', ['Feathers']),
  firewood: good('Firewood', 'raw', ['Firewood', 'Fuel wood']),
  fish: good('Fish', 'raw', ['fish', 'Fish catch', 'Fresh fish', 'River fish', 'Freshwater catch', 'Gutted catch']),
  flax: good('Flax', 'raw', ['flax']),
  food: good('Food', 'raw', ['Bulk food', 'Bulk food exports', 'Food surplus', 'Surplus food', 'Massive food requirements'], { class: true }),
  foraged_goods: good('Foraged goods', 'raw', ['Foraged goods'], { class: true }),
  fruit: good('Fruit', 'raw', []),
  fuel: good('Fuel', 'raw', [], { class: true }),
  furs: good('Furs', 'raw', ['furs', 'Furs and pelts', 'Raw furs and pelts']),
  game_meat: good('Game', 'raw', ['Game meat', 'Dressed game', 'Small game']),
  gems: good('Gemstones', 'raw', ['Gemstones', 'Raw gemstones', 'Gemstones (local gem deposits exhausted)']),
  glass_sand: good('Glass sand', 'raw', ['glass sand', 'Fine glass sand', 'glass_sand', 'Desert silica', 'Glass sand (local sand pits exhausted)']),
  grain: good('Grain', 'raw', ['grain', 'Grain for milling', 'Grain surplus', 'Grain export', 'stored grain', 'Flood-fed grain', 'Bulk grain (local grain fields depleted)', 'Grain (a little, beside its own harvest)']),
  grapes: good('Grapes', 'raw', ['grapes']),
  herbs: good('Herbs', 'raw', ['forest herbs', 'Medicinal herbs', 'medicinal_herbs']),
  honey: good('Honey', 'raw', ['Honey', 'Wild honey', 'Medicinal honey']),
  hops: good('Hops', 'raw', ['Hops']),
  iron_ore: good('Iron ore', 'raw', ['Iron ore', 'Raw ore', 'Rough ore', 'Iron ore (local iron mines exhausted)']),
  livestock: good('Livestock', 'raw', ['Livestock', 'Live sheep']),
  meat: good('Meat', 'raw', ['meat']),
  mineral_salts: good('Mineral salts', 'raw', ['Mineral salts']),
  mineral_water: good('Mineral water', 'raw', ['mineral water', 'water from the hot springs']),
  monster_components: good('Monster components', 'raw', ['Monster components']),
  pack_animals: good('Pack animals', 'raw', ['Pack animals', 'Draft animals', 'Working animals'], { farRoad: true }),
  palm_products: good('Palm products', 'raw', ['Palm products']),
  peat: good('Peat', 'raw', ['peat', 'Peat blocks', 'Peat fuel']),
  precious_ore: good('Precious ore', 'raw', ['gold or silver ore', 'gold/silver ore']),
  produce: good('Farm produce', 'raw', ['Agricultural produce', 'Agricultural surplus', 'fresh produce', 'Diverse crops', 'Alluvial soil crops', 'Oasis crops', 'Desert produce'], { class: true }),
  rags: good('Rags', 'raw', []),
  rare_materials: good('Rare materials', 'raw', ['Rare materials'], { class: true }),
  raw_hides: good('Raw hides', 'raw', ['Raw hides', 'animal hides', 'hides', 'raw leather']),
  raw_materials: good('Raw materials', 'raw', ['Raw materials'], { class: true }),
  recovered_artefacts: good('Recovered artefacts', 'raw', ['Recovered artefacts', 'Recovered artefacts (local ruins exhausted)']),
  reeds: good('Reeds', 'raw', ['Dried reeds', 'Reeds and thatch']),
  ritual_components: good('Ritual components', 'raw', ['Ritual components']),
  sacred_wood: good('Sacred wood', 'raw', ['Sacred wood']),
  salt: good('Salt', 'raw', ['salt', 'Sea salt', 'Salt for preservation', 'Rock salt', 'Salt blocks', 'Evaporated salt', 'salt for trade', 'salts', 'table salt', 'purified salt', 'raw salt', 'salt_flat', 'desert_salt', 'Salt (local desert pans exhausted)', 'Salt (local salt flats exhausted)']),
  sand: good('Sand', 'raw', ['Raw sand']),
  ship_timber: good('Ship timber', 'raw', ['Ship timber', 'Shipbuilding timber', 'Boatbuilding timber', 'Shipbuilding wood', 'Coastal timber', 'Shipbuilding timber (local shipbuilding stands cleared)']),
  silk_cocoons: good('Silk cocoons', 'raw', ['silk cocoons']),
  sinew: good('Sinew', 'raw', ['Sinew']),
  stone: good('Stone', 'raw', ['stone', 'Quarried stone', 'Quarry rubble']),
  sulfur: good('Sulfur', 'raw', ['Sulfur']),
  tallow: good('Tallow', 'raw', ['Tallow']),
  timber: good('Timber', 'raw', ['timber', 'Structural timber', 'building timber', 'Hewn timber', 'rough timber', 'Mountain timber', 'mountain_timber', 'High-altitude wood', 'Timber (local managed woodland cleared)', 'Timber (local mountain timber cleared)']),
  waterfowl: good('Waterfowl', 'raw', ['Waterfowl']),
  wool: good('Wool', 'raw', ['wool', 'Raw wool', 'highland wool', 'Mountain wool', 'Camel wool', 'washed fleece']),
  yew_wood: good('Yew wood', 'raw', ['Yew wood']),

  // ── WORKED: made to be made into something else
  arrow_shafts: good('Arrow shafts', 'worked', ['Arrow shafts']),
  bar_iron: good('Iron', 'worked', ['iron', 'iron bars', 'Refined iron', 'Refined iron ingots', 'Refined ingots', 'Iron (weapons)']),
  beeswax: good('Beeswax', 'worked', ['Beeswax', 'Refined beeswax', 'candle wax']),
  boat_components: good('Boat components', 'worked', ['Boat components']),
  bow_staves: good('Bow staves', 'worked', ['Bow staves']),
  building_materials: good('Building materials', 'worked', ['Building materials'], { class: true }),
  canvas: good('Canvas', 'worked', ['canvas']),
  charcoal: good('Charcoal', 'worked', ['Charcoal', 'charcoal fuel']),
  cloth: good('Cloth', 'worked', ['cloth', 'Raw cloth', 'woolen cloth']),
  coin_blanks: good('Coin blanks', 'worked', ['Coin blanks']),
  copper: good('Copper', 'worked', ['copper bars']),
  cut_stone: good('Cut stone', 'worked', ['cut stone', 'Cut stone and masonry', 'Dressed stone', 'Dressed stone (local quarry depleted)', 'stone blocks']),
  dressed_hides: good('Dressed hides', 'worked', ['Dressed hides', 'Prepared hides']),
  dyes: good('Dyes', 'worked', ['Dyes'], { farRoad: true }),
  felt: good('Felt', 'worked', ['felt']),
  finished_cloth: good('Finished cloth', 'worked', ['Finished cloth', 'Fulled cloth', 'Dyed cloth', 'dyed fabric', 'Processed textiles', 'processed_textiles']),
  fired_clay: good('Fired clay', 'worked', ['Fired clay', 'ceramic blanks', 'Unfired pottery']),
  fish_oil: good('Fish oil', 'worked', ['Fish oil']),
  flour: good('Flour', 'worked', ['flour', 'Flour and meal', 'Milled flour', 'Processed grain']),
  glass: good('Glass', 'worked', ['glass', 'Raw glass', 'Glass blanks']),
  leather: good('Leather', 'worked', ['leather', 'Tanned leather', 'Camel leather', 'Leather goods']),
  linen: good('Linen', 'worked', ['linen cloth']),
  linen_thread: good('Linen thread', 'worked', ['linen thread']),
  luxury_materials: good('Luxury materials', 'worked', ['Luxury materials'], { class: true }),
  malt: good('Malt', 'worked', ['Malt', 'Malted barley']),
  palm_oil: good('Palm oil', 'worked', ['Palm oil']),
  palm_sugar: good('Palm sugar', 'worked', ['Palm sugar']),
  paper: good('Paper', 'worked', [], { farRoad: true }),
  paper_materials: good('Paper materials', 'worked', ['Paper materials']),
  pig_iron: good('Pig iron', 'worked', ['Pig iron']),
  precious_metals: good('Precious metals', 'worked', ['Precious metals', 'Precious metals and bullion', 'gold', 'silver', 'gold/silver bars', 'Precious metals (local gold and silver veins exhausted)'], { farRoad: true }), // the far road's seventh (the chair, 17:10 UTC): "while metal comes in"
  reagents: good('Reagents', 'worked', ['Alchemical reagents', 'Arcane reagents']),
  rope: good('Rope', 'worked', ['Rope and cordage', 'Rope, oakum, and rigging supplies']),
  sawn_timber: good('Sawn timber', 'worked', ['Sawn timber', 'cut lumber', 'lumber', 'Milled lumber', 'Milled timber', 'planks', 'Planks and beams', 'Pine planks', 'Hardwood beams']),
  wire: good('Wire', 'worked', ['wire']),
  wort: good('Wort', 'worked', ['Wort']),

  // ── FINISHED: made to be used
  alchemical_products: good('Alchemical products', 'finished', ['Alchemical products']),
  ale: good('Ale', 'finished', ['Ale (barrel)', 'Ale (wholesale)']),
  arms: good('Arms', 'finished', ['weapons', 'armor', 'Weapons and armour', 'Quality weapons and armour', 'Replacement arms and basic equipment']),
  arrows: good('Arrows', 'finished', ['Arrows (sheaf)']),
  assay_certificates: good('Assay certificates', 'finished', ['Assay certificates']),
  barrels: good('Barrels', 'finished', ['barrels', 'Barrels and containers']),
  basket_goods: good('Baskets', 'finished', ['Basket goods']),
  bedding: good('Bedding', 'finished', ['bedding']),
  beer: good('Beer', 'finished', ['beer', 'Beer (barrel)']),
  belts: good('Belts', 'finished', ['belts', 'Belts and straps']),
  bond_papers: good('Bond papers', 'finished', ['Bond papers']),
  books: good('Books', 'finished', ['Books and manuscripts', 'Illuminated manuscripts']),
  boots: good('Boots', 'finished', ['boots', 'Boots and shoes', 'Quality boots and shoes']),
  bows: good('Bows', 'finished', ['Bows and crossbows']),
  bread: good('Bread', 'finished', ['bread', 'Baked goods']),
  bricks: good('Bricks', 'finished', ['bricks', 'baked bricks', 'Fired brick']),
  broadsheets: good('Broadsheets', 'finished', ['Broadsheets']),
  candles: good('Candles', 'finished', []),
  cast_iron_goods: good('Cast iron goods', 'finished', ['Cast iron goods']),
  cheese: good('Cheese', 'finished', ['cheese', 'Aged cheese', 'Alpine cheese', 'Mountain cheese']),
  clothing: good('Clothing', 'finished', ['clothing', 'Finished clothing', 'Finished garments', 'Tailored garments']),
  coastal_craft: good('Coastal craft', 'finished', ['Coastal craft']),
  coins: good('Coin', 'finished', ['coins']),
  contraband: good('Contraband', 'finished', ['Contraband goods', 'Comprehensive black market']),
  cookware: good('Cookware', 'finished', ['cookware']),
  crossbow_bolts: good('Crossbow bolts', 'finished', ['Crossbow bolts']),
  cut_gems: good('Cut gems', 'finished', ['cut gems', 'Cut gemstones']),
  // LIST G (the chair, 16:48 UTC): raw, the herds' milk as the grounds give it; the dairy farmer keeps its recipe.
  dairy: good('Dairy', 'raw', ['dairy', 'Dairy products', 'Alpine dairy', 'Fresh milk and dairy', 'Luxury dairy products', 'Mountain butter']),
  decorative_glass: good('Decorative glass', 'finished', ['decorative glass', 'coloured glass']),
  decorative_items: good('Decorative items', 'finished', ['decorative items']),
  drainage_pipes: good('Drainage pipes', 'finished', ['Drainage pipes']),
  dried_fruit: good('Dried fruit', 'finished', ['Dried fruit', 'Preserved fruit']),
  enslaved_people: good('Enslaved people', 'finished', ['Enslaved persons', 'War captives'], { farRoad: true }),
  extraplanar_goods: good('Extraplanar goods', 'finished', ['Extraplanar goods']),
  fine_arms: good('Fine arms', 'finished', ['Advanced weapons and armor', 'Advanced weapons and armour (bulk contract)', 'Master-crafted weapons']),
  fine_cloth: good('Fine cloth', 'finished', ['Fine textiles', 'Luxury textiles', 'Fine wool cloth', 'Quality cloth'], { farRoad: true }),
  fishing_boats: good('Fishing boats', 'finished', ['Fishing boats']),
  forged_documents: good('Forged documents', 'finished', ['Forged documents']),
  furniture: good('Furniture', 'finished', ['furniture']),
  glassware: good('Glassware', 'finished', ['Glassware', 'blown glass', 'glass vessels', 'bottles']),
  healing_waters: good('Healing waters', 'finished', ['Healing waters (bottled)', 'Healing waters (local hot springs unavailable)']),
  herbal_remedies: good('Herbal remedies', 'finished', ['Herbal remedies']),
  hunting_dogs: good('Hunting dogs', 'finished', ['Hunting dogs']),
  hunting_equipment: good('Hunting equipment', 'finished', ['Hunting equipment']),
  hunting_trophies: good('Hunting trophies', 'finished', ['Hunting trophies']),
  incense: good('Incense', 'finished', [], { farRoad: true }),
  jewellery: good('Jewellery', 'finished', ['Jewellery', 'jewelry', 'Fine metalwork and jewelry']),
  leather_armour: good('Leather armour', 'finished', ['Leather armour']),
  livery: good('Livery', 'finished', ['Livery and uniforms']),
  luxury_goods: good('Luxury goods', 'finished', ['Luxury goods', 'luxury', 'Luxury imports', 'Exotic imports', 'Highest luxury goods', 'Extreme luxury goods', 'Luxury manufactured goods'], { class: true }),
  manufactured_goods: good('Manufactured goods', 'finished', ['Manufactured goods', 'Guild-manufactured goods', 'Specialized guild crafts'], { class: true }),
  maps: good('Maps', 'finished', ['Maps and charts', 'Route maps']),
  mead: good('Mead', 'finished', ['Mead']),
  medicines: good('Medicines', 'finished', ['medicines']),
  metal_goods: good('Metal goods', 'finished', ['Metal goods', 'metalwork', 'Basic metalwork']),
  mirrors: good('Mirrors', 'finished', ['mirrors']),
  nails: good('Nails', 'finished', ['nails']),
  optical_glass: good('Optical glass', 'finished', ['Optical glass']),
  potions: good('Potions', 'finished', ['potions', 'Potions and elixirs', 'healing potions', 'antidotes', 'tinctures']),
  pottery: good('Pottery', 'finished', ['pottery', 'clay pots', 'Pottery and ceramics']),
  preserved_meat: good('Preserved meat', 'finished', ['preserved meat']),
  provisions: good('Provisions', 'finished', ['Provisions', 'Preserved provisions', 'Preserved foods', 'Oasis provisions'], { class: true }),
  // LIST G (the chair, 16:48 UTC): raw, a find, as the ruins give it, like the recovered artefacts beside it.
  rare_texts: good('Rare texts', 'raw', ['Rare texts']),
  religious_supplies: good('Religious supplies', 'finished', ['religious items'], { class: true }),
  river_craft: good('River craft', 'finished', ['River craft', 'River barges', 'Cargo barges']),
  roof_tiles: good('Roof tiles', 'finished', ['Roof tiles']),
  saddles: good('Saddles', 'finished', ['saddles', 'Saddles and harness']),
  sails: good('Sails', 'finished', ['sails']),
  salted_fish: good('Salted fish', 'finished', ['Salted fish', 'preserved fish', 'Smoked seafood', 'Salted fish (local river fishery exhausted)', 'Salted fish (local sea fisheries exhausted)']),
  sculpture: good('Sculpture', 'finished', ['sculpture']),
  ships: good('Ships', 'finished', ['ships', 'Ocean-going vessels']),
  soap: good('Soap', 'finished', []),
  spices: good('Spices', 'finished', [], { farRoad: true }), // the far road's eighth (the chair, 18:01 UTC)
  tapestries: good('Tapestries', 'finished', ['tapestries']),
  tools: good('Tools', 'finished', ['tools', 'Metal tools', 'Specialized tools']),
  trade_goods: good('Trade goods', 'finished', ['Trade goods', 'Caravan trade goods', 'Basic goods for resale'], { class: true }),
  trained_falcons: good('Trained falcons', 'finished', ['Trained falcons']),
  trained_horses: good('Trained horses', 'finished', ['Trained horses', 'Cavalry mounts', 'riding animals']),
  vinegar: good('Vinegar', 'finished', ['vinegar']),
  way_bills: good('Way-bills', 'finished', ['Way-bills']),
  window_glass: good('Window glass', 'finished', ['Window glass', 'windows']),
  wine: good('Wine', 'finished', ['wine', 'aged wine', 'date wine']),
  woven_palm_goods: good('Woven palm goods', 'finished', ['Woven palm goods']),

  // ── SERVICE: given where it is made, never carried
  adventuring: good('Adventuring', 'service', ['Dungeon clearance', 'Monster hunting services'], { reach: 'here' }),
  building: good('Building', 'service', ['buildings', 'monuments', 'Architectural services', 'Ship construction', 'Ship repair', 'Vessel maintenance'], { reach: 'here' }),
  commerce: good('Commerce', 'service', ['Market taxes', 'Transit trade', 'Pass transit trade', 'Trade traffic', 'Transit trade profit', 'Maritime trade revenue', 'Magical item market'], { reach: 'here' }),
  crime: good('Crime', 'service', ['Illegal services', 'Fencing stolen goods', 'Import/export bypass', 'Intimidation services', 'Contract killing', 'Safe houses'], { reach: 'here' }),
  defence: good('Defence', 'service', ['Armed escort & mercenary hire', 'Military contract services', 'Defence services', 'Armed escort', 'Escorted caravan', 'Mercenary hire', 'Military revenue', 'Guild protection'], { reach: 'here' }),
  entertainment: good('Entertainment', 'service', ['Performances', 'Music and song', 'High art and culture', 'Entertainment & cultural tourism', 'Cultural tourism revenue', 'Public games', 'Gladiatorial combat', 'Magical entertainment', 'Monster exhibitions', 'Gambling', 'Games of chance'], { reach: 'here' }),
  finance: good('Finance', 'service', ['Banking services', 'Financial services', 'Financial services (letters of credit)', 'International banking', 'International banking services', 'Coin minting', 'Gem appraisal'], { reach: 'road' }),
  governance: good('Governance', 'service', ['Political influence', 'Political legitimacy', 'Record keeping', 'Slave registration'], { reach: 'road' }),
  healing: good('Healing', 'service', ['Medical treatment', 'Medical care (basic)', 'Advanced medical care', 'Medical & surgical services', 'Surgery', 'restorative treatments', 'therapeutic pools', 'Quarantine'], { reach: 'road' }),
  hospitality: good('Hospitality', 'service', ['Lodging', 'Hospitality for travellers', 'Pilgrim hospitality', 'Meals and drink', 'Stabling', 'caravan services', 'Caravan resupply', 'Water trade'], { reach: 'here' }),
  information: good('Information', 'service', ['News and information', 'Official notices', 'Official proclamations', 'Public proclamations', 'Letters', 'Letters and dispatches', 'Long-distance messages', 'Message relay', 'Printing services', 'Publishing', 'Intelligence services', 'Information brokerage', 'Route intelligence', 'Planar travel information'], { reach: 'road' }),
  justice: good('Justice', 'service', ['Legal services', 'Legal services (contracts, notarial)', 'Advanced legal expertise', 'Notary services', 'Civil disputes', 'Criminal trials'], { reach: 'road' }),
  labour: good('Labour', 'service', ['Agricultural labour', 'Mine labour', 'Hiring hall', 'Domestic servants', 'Forced labour services', 'Debt bondage'], { reach: 'here' }),
  magic: good('Magic', 'service', ['Arcane & spellcasting services', 'Magical services', 'Spellcasting (greater)', 'Spellcasting (minor)', 'Enchanting services', 'Utility enchantments', 'Weapon enchantment', 'Armour warding', 'Magical identification', 'Divination and scrying', 'Arcane scribing', 'Teleportation', 'Arcane services (identification, enchanting)'], { reach: 'here' }),
  teaching: good('Teaching', 'service', ['Education (basic)', 'Educational services', 'Educational services (degrees, training)', 'Higher education', 'Musical education', 'Medical training', 'Training services', 'Weapons training', 'Research', 'Research & scholarly services'], { reach: 'here' }),
  tolls: good('Tolls', 'service', ['Toll income', 'Toll revenue', 'Transit fees', 'Pass fees', 'Pass control', 'Harbour fees', 'Trade access fees'], { reach: 'here' }),
  transport: good('Transport', 'service', ['Long-distance freight', 'Overland cargo transport', 'transport capacity', 'Camel transport capacity', 'Desert transport', 'Overland freight revenue', 'Waterborne freight services', 'Waterborne freight services (cargo, pilotage)', 'Ferries', 'Ship passage', 'Pack animal hire', 'Cargo handling', 'Warehousing and logistics services', 'Goods storage', 'Bonded cargo'], { reach: 'road' }),
  worship: good('Worship', 'service', ['Religious services', 'Pilgrimage & religious tourism', 'Pilgrim donations', 'Sanctuary', 'Poor relief'], { reach: 'here' }),

  // ── CONDITION: a thing of the place that cannot be carried
  arcane_energy: good('Arcane energy', 'condition', ['Arcane energy']),
  desert_routes: good('Desert routes', 'condition', ['Desert routes']),
  diplomatic_access: good('Diplomatic access', 'condition', ['Diplomatic access']),
  divine_favour: good('Divine favour', 'condition', ['Divine favor']),
  farmland: good('Farmland', 'condition', ['Farmland']),
  fresh_water: good('Fresh water', 'condition', ['Fresh water', 'Fresh water (local oasis unavailable)', 'Fresh water supply', 'water supply', 'water', 'oasis_water', 'Water rights']),
  harbour: good('Harbour', 'condition', ['Harbour capacity', 'Dockside access', 'Deepwater harbour access (local anchorage unavailable)']),
  hot_springs: good('Hot springs', 'condition', ['hot_springs_mineral']),
  ley_line: good('Ley line', 'condition', ['Ley line access', 'Magical ley lines']),
  mountain_pass: good('Mountain pass', 'condition', ['Mountain-route access (local pass unavailable)']),
  pasture: good('Pasture', 'condition', ['Grazing land', 'alpine_pasture']),
  planar_access: good('Planar access', 'condition', ['Planar trade access']),
  planar_energy: good('Planar energy', 'condition', ['Planar energy']),
  sea_access: good('Sea access', 'condition', ['Maritime trade access', 'maritime_access']),
  spiritual_energy: good('Spiritual energy', 'condition', ['Spiritual energy']),
  strategic_position: good('Strategic position', 'condition', ['Strategic chokepoint', 'Strategic control']),
  trade_access: good('Trade access', 'condition', ['Trade access', 'trade_access', 'Trade route access', 'Overland trade access (local crossroads unavailable)']),
  water_power: good('Water power', 'condition', ['Water power', 'Milling capacity (local mill sites unavailable)']),
});

/** A name of today's tables that says several goods at once, written out. @type {Readonly<Record<string, readonly string[]>>} */
export const SUPPLY_COMPOUND_NAMES = Object.freeze({
  'Alchemical products & services': Object.freeze(['alchemical_products', 'magic']),
  'Alchemical reagents and scribal supplies': Object.freeze(['reagents', 'paper']),
  'Alchemical reagents, rare minerals, and imported inks': Object.freeze(['reagents', 'rare_materials']),
  'Alchemical reagents, rare minerals, inks, and binding materials (bulk)': Object.freeze(['reagents', 'rare_materials']),
  'Alchemical trade (potions, reagents)': Object.freeze(['potions', 'reagents']),
  'Arcane reagents and energy (local ley node exhausted)': Object.freeze(['reagents', 'arcane_energy']),
  'Bulk grain and foodstuffs': Object.freeze(['grain', 'food']),
  'Bulk raw materials and agricultural goods': Object.freeze(['raw_materials', 'produce']),
  'Camels and pack animals (local camel herds depleted)': Object.freeze(['camels', 'pack_animals']),
  'Candles and soap': Object.freeze(['candles', 'soap']),
  'Candles and wax': Object.freeze(['candles', 'beeswax']),
  'Capital + trade access': Object.freeze(['finance', 'trade_access']),
  'Charcoal and fuel': Object.freeze(['charcoal', 'fuel']),
  'Clay and raw materials': Object.freeze(['clay', 'raw_materials']),
  'Coal and fuel (local seams exhausted)': Object.freeze(['coal', 'fuel']),
  'Cordage, canvas, and vessel-maintenance supplies': Object.freeze(['rope', 'canvas']),
  'Cordage, tar, timber fittings, and bulk vessel supplies': Object.freeze(['rope', 'sawn_timber']),
  'Dates and desert produce (local orchards unproductive)': Object.freeze(['dates', 'produce']),
  'Dates and fruit': Object.freeze(['dates', 'fruit']),
  'Eggs and dairy': Object.freeze(['eggs', 'dairy']),
  'Extraplanar goods & services': Object.freeze(['extraplanar_goods', 'magic']),
  'Fishing + timber': Object.freeze(['fish', 'timber']),
  'Game and hides (local hunting grounds exhausted)': Object.freeze(['game_meat', 'raw_hides']),
  'Grain + water power': Object.freeze(['grain', 'water_power']),
  'Grain and malt': Object.freeze(['grain', 'malt']),
  'Grain and produce (local floodplain unproductive)': Object.freeze(['grain', 'produce']),
  'Herbs + metals': Object.freeze(['herbs', 'bar_iron']),
  'Herbs and forage (local gathering areas exhausted)': Object.freeze(['herbs', 'foraged_goods']),
  'Honey and beeswax': Object.freeze(['honey', 'beeswax']),
  'Incense and votive candles': Object.freeze(['incense', 'candles']),
  'Incense, ritual oil, and vestment materials': Object.freeze(['incense', 'cloth']),
  'Incense, ritual oil, sacred texts, and vestment cloth (bulk)': Object.freeze(['incense', 'books', 'cloth']),
  'Iron + fuel': Object.freeze(['bar_iron', 'fuel']),
  'Iron + grain': Object.freeze(['bar_iron', 'grain']),
  'Iron + grain + fuel': Object.freeze(['bar_iron', 'grain', 'fuel']),
  'Livestock / game': Object.freeze(['livestock', 'game_meat']),
  'Livestock and dairy (local grazing land depleted)': Object.freeze(['livestock', 'dairy']),
  'Luxury textiles and exotic goods': Object.freeze(['fine_cloth', 'luxury_goods']),
  'Medicinal herbs + supplies': Object.freeze(['herbs', 'medicines']),
  'Metal ore + fuel': Object.freeze(['iron_ore', 'fuel']),
  'Metal ore + gems': Object.freeze(['iron_ore', 'gems']),
  'Mineral salts and medicinal waters (local mineral springs unavailable)': Object.freeze(['mineral_salts', 'mineral_water']),
  'Paper + knowledge sources': Object.freeze(['paper', 'books']),
  'Quality cloth and clothing': Object.freeze(['fine_cloth', 'clothing']),
  'Quality tools and weapons': Object.freeze(['tools', 'arms']),
  'Rare spices and dyes': Object.freeze(['spices', 'dyes']),
  'Rare spices and exotic dyes': Object.freeze(['spices', 'dyes']),
  'Raw hides and animal products': Object.freeze(['raw_hides', 'meat']),
  'Raw wool and hides': Object.freeze(['wool', 'raw_hides']),
  'Reeds, peat, and marsh herbs (local wetlands exhausted)': Object.freeze(['reeds', 'peat', 'herbs']),
  'Refined iron and metalwork': Object.freeze(['bar_iron', 'metal_goods']),
  'Ritual wood and herbs (ancient grove damaged)': Object.freeze(['sacred_wood', 'herbs']),
  'Route maps and intelligence': Object.freeze(['maps', 'information']),
  'Scholarly services (research access, rare texts)': Object.freeze(['teaching', 'rare_texts']),
  'Silk, fine dyes, and imported cloth': Object.freeze(['fine_cloth', 'dyes', 'cloth']),
  'Silk, fine dyes, exotic textiles, and finished luxury garments': Object.freeze(['fine_cloth', 'dyes', 'clothing']),
  'Spices and exotic dyes': Object.freeze(['spices', 'dyes']),
  'Stone + iron': Object.freeze(['stone', 'bar_iron']),
  'Stone + iron + grain': Object.freeze(['stone', 'bar_iron', 'grain']),
  'Timber + iron': Object.freeze(['timber', 'bar_iron']),
  'Timber/rags (paper)': Object.freeze(['timber', 'rags']),
  'Trade access + commodities': Object.freeze(['trade_access', 'trade_goods']),
  'Trade access + grain': Object.freeze(['trade_access', 'grain']),
  'Trade access + harbour': Object.freeze(['trade_access', 'harbour']),
  'Wool / flax': Object.freeze(['wool', 'flax']),
  'Wool, dairy, and livestock (local alpine pasture depleted)': Object.freeze(['wool', 'dairy', 'livestock']),
});

/** @param {string} name */
const fold = (name) => String(name).trim().toLowerCase();

// The index never throws (the chair, E-89 point 2 (a)): a name written under two entries is refused by the test,
// and here the first written stands, so one bad edit cannot take down a page that reads the table.
/** @type {Map<string, readonly string[]>} */
const BY_NAME = new Map();
for (const [key, entry] of Object.entries(SUPPLY_GOODS)) {
  for (const n of entry.names) if (!BY_NAME.has(fold(n))) BY_NAME.set(fold(n), Object.freeze([key]));
}
for (const [n, keys] of Object.entries(SUPPLY_COMPOUND_NAMES)) if (!BY_NAME.has(fold(n))) BY_NAME.set(fold(n), keys);

/**
 * The goods a name of today's supply tables means, by key; null where it means none. Letter for letter, case and outer
 * spaces aside.
 * @param {string} name @returns {readonly string[] | null}
 */
export function supplyGoodsOfName(name) {
  return BY_NAME.get(fold(name)) ?? null;
}
