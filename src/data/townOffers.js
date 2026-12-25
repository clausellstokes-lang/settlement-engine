/**
 * data/townOffers.js — WHAT A TOWN OFFERS, BY FAMILY: THE ONE TABLE (BH, the owner's "what you can buy and
 * hire in this town", ruled by the chair 2026-12-05).
 *
 * A FAMILY is one kind of good or service a buyer asks for ("potions", "enchanting"). The table names, for
 * each family:
 *   label     — the family's plain word;
 *   services  — the Services-menu rows (`data/institutionServices.js :: INSTITUTION_SERVICES`, by their exact
 *               names) that sell it;
 *   at        — rows that sell it at one institution only, by that institution's catalogue name: a coaching inn's "Lodging" is beds, meals
 *               and stabling, another inn's is beds;
 *   labels    — the chain outputs, trade goods and export labels (`data/supplyChainData.js`,
 *               `data/resourceData.js`, `generators/computeActiveChains.js`'s export labels) that name it.
 *
 * ONE TABLE, EVERY READER: the Services rows and the chain cards and Exports lists read the same families
 * through `domain/display/townOffers.js`, so "the town sells it" and "the town makes it for export" are one
 * answer and cannot disagree. A label naming two families (an export label written as "(potions,
 * reagents)") carries both.
 *
 * NAMED BY EXACT NAME, NEVER BY A WORD MATCH: a row joins a family by being listed. The census
 * (`tests/domain/display/townOffers.test.js`) holds every menu row, chain output and export label that names
 * a magical good either in a family or in `NOT_A_GOOD`, so a new row cannot arrive unread.
 *
 * PURE DATA: no imports, no draw. Changing this table moves no birth.
 *
 * @enforced-by tests/domain/display/townOffers.test.js
 */

/**
 * @typedef {{ label: string, services: ReadonlyArray<string>, labels: ReadonlyArray<string>, at?: Readonly<Record<string, ReadonlyArray<string>>> }} OfferFamily
 */

/** @param {Record<string, 1>} keyed @returns {ReadonlyArray<string>} the keys, in their order */
const namesOf = (keyed) => Object.freeze(Object.keys(keyed));

/** One family: its word, the menu rows that sell it, the chain, trade and export names that name it.
 * @param {string} label @param {string[]} services @param {string[]} labels @param {Record<string, string[]>} [at] @returns {OfferFamily} */
const family = (label, services, labels, at) => Object.freeze({ label, services: Object.freeze(services), labels: Object.freeze(labels), ...(at ? { at: Object.freeze(at) } : {}) });
/** A coaching inn's one row: "Beds, meals, and stabling for travellers on the road." */
const COACHING_INN = { 'Coaching inn': ['Lodging'] };

/** @type {Readonly<Record<string, OfferFamily>>} */
export const OFFER_FAMILIES = Object.freeze({
  scrolls: Object.freeze({
    label: 'spell scrolls',
    services: Object.freeze(['Arcane scribing']),
    labels: Object.freeze([]),
  }),
  spellcasting: Object.freeze({
    label: 'spellcasting',
    services: Object.freeze([
      'Spellcasting (minor)', 'Spellcasting (greater)', 'Spellcasting services (1st-6th)', 'Spell services',
      'Full spell services', 'Minor spells', 'Minor spells for hire', 'Divination and scrying', 'Scrying (limited)',
      'Nature magic services', 'High-level nature magic',
    ]),
    labels: Object.freeze(['Spellcasting (minor)', 'Magical services', 'Arcane & spellcasting services']),
  }),
  identification: Object.freeze({
    label: 'identification of magic items',
    services: Object.freeze(['Arcane identification', 'Magical identification', 'Item identification', 'Magic item appraisal', 'Item appraisal']),
    labels: Object.freeze(['Magical identification', 'Arcane services (identification, enchanting)', 'Arcane & spellcasting services']),
  }),
  enchanting: Object.freeze({
    label: 'enchanting',
    services: Object.freeze([
      'Enchantment services', 'Enchanting services', 'Custom enchanting', 'Weapon enchantment', 'Armour warding',
      'Utility enchantments', 'Rune inscription', 'Magic item repair',
    ]),
    labels: Object.freeze(['Enchanting services', 'Arcane services (identification, enchanting)', 'Arcane & spellcasting services']),
  }),
  magic_items: Object.freeze({
    label: 'magic items',
    // Names of goods, never a claim that the town holds a market: held as keys, the shape every other
    // table of service names uses (`institutionServices.js`, `crisisDependence.js`).
    services: namesOf({ 'Magic item sales': 1, 'Magical item market': 1 }),
    labels: namesOf({ 'Magical item market': 1 }),
  }),
  potions: Object.freeze({
    label: 'potions',
    services: Object.freeze(['Potions and elixirs', 'Potion brewing', 'Potion production', 'Alchemical products']),
    labels: Object.freeze(['Potions and elixirs', 'Alchemical products', 'Alchemical trade (potions, reagents)', 'Alchemical products & services']),
  }),
  reagents: Object.freeze({
    label: 'reagents',
    services: Object.freeze([
      'Alchemical components', 'Alchemical reagents', 'Alchemical ingredients', 'Alchemical products',
      'Component sourcing', 'Exotic components', 'Monster components', 'Ingredient sourcing',
    ]),
    labels: Object.freeze(['Alchemical reagents', 'Arcane reagents', 'Alchemical products', 'Alchemical trade (potions, reagents)', 'Alchemical products & services']),
  }),
  teleportation: Object.freeze({
    label: 'teleportation',
    services: Object.freeze(['Long-distance teleportation', 'Teleportation', 'Planar transit']),
    labels: Object.freeze(['Teleportation']),
  }),
  planar: Object.freeze({
    label: 'planar goods and passage',
    services: Object.freeze([
      'Exotic extraplanar goods', 'Extraplanar relations', 'Planar information', 'Planar trade brokerage',
      'Planar transit', 'Portal access',
    ]),
    labels: Object.freeze(['Extraplanar goods', 'Extraplanar goods & services', 'Planar trade access']),
  }),
  magical_entertainment: Object.freeze({
    label: 'magical entertainment',
    services: Object.freeze([]),
    labels: Object.freeze(['Magical entertainment']),
  }),
  // ── THE SERVICES THE CHAINS NAME (E1, E2 of the economics-true order): each service a chain's output, a trade good or
  // an export label names, with the menu rows that ARE that service, by their exact names. A row is listed where its own
  // line says the service, never because a word of it matches; where no row of a town's menu is listed for it, no page
  // names the service there (`domain/display/tradeListDisplay.js`, `economicsCrisisMarks.js`).
  // the magic trades, each by its own rows (a house that mends a magic item wards no armour)
  weapon_enchantment: family('weapon enchantment', ['Weapon enchantment', 'Enchantment services', 'Enchanting services', 'Custom enchanting'], ['Weapon enchantment']),
  armour_warding: family('armour warding', ['Armour warding', 'Enchantment services', 'Enchanting services', 'Custom enchanting'], ['Armour warding']),
  utility_enchantments: family('utility enchantments', ['Utility enchantments', 'Enchantment services', 'Enchanting services', 'Custom enchanting', 'Rune inscription'], ['Utility enchantments']),
  spellcasting_greater: family('greater spellcasting', ['Spellcasting (greater)', 'Spellcasting services (1st-6th)', 'Full spell services', 'Spell services', 'High-level nature magic'], ['Spellcasting (greater)']),
  divination: family('divination', ['Divination and scrying', 'Scrying (limited)'], ['Divination and scrying']),
  planar_travel: family('planar travel', ['Planar information', 'Planar transit', 'Portal access'], ['Planar travel information']),
  // the inn, the road and the yard
  lodging: family('lodging', ['Lodging', 'Lodging (all grades)', 'Lodging (rooms to let)', 'Accommodation', 'Full accommodation', 'Short accommodation'], ['Lodging']),
  meals: family('meals and drink', ['Meals and drink', 'Meals', 'Food and drink (all grades)', 'Drink service', 'Basic food'], ['Meals and drink'], COACHING_INN),
  stabling: family('stabling', ['Stabling', 'Overnight stabling', 'Overnight boarding', 'Horse boarding', 'Livery and boarding'], ['Stabling'], COACHING_INN),
  hospitality: family('hospitality for travellers', ['Hospitality', 'Pilgrim shelter'], ['Hospitality for travellers', 'Pilgrim hospitality'], COACHING_INN),
  labour_hire: family('labour hire', ['Hiring hall', 'Hiring day', 'Laborer hire', 'Labour hire'], ['Hiring hall']),
  gambling: family('gambling', ['Gambling', 'Games of chance', 'Dice games', 'Organised games', 'High-stakes tables', 'Full gambling services'], ['Gambling', 'Games of chance']),
  messages: family('messages', ['Message relay', 'Bird message', 'Emergency dispatch', 'Long-distance messages', 'Instant messaging'], ['Message relay']),
  long_messages: family('long-distance messages', ['Long-distance messages', 'Instant messaging', 'Bird message', 'Emergency dispatch'], ['Long-distance messages'], { 'Post relay station': ['Message relay'] }),
  road_freight: family('road freight', ['Freight haulage', 'Delivery contracts', 'Caravan organization', 'Caravan assembly'], ['Overland cargo transport', 'Overland freight revenue']),
  caravan_escort: family('caravan escort', ['Guard hire (caravan)', 'Armed escort', 'Escort', 'Escort contracts', 'Caravan organization'], ['Escorted caravan']),
  pack_animal_hire: family('pack animal hire', ['Pack animal hire'], ['Pack animal hire']),
  route_intelligence: family('route intelligence', ['Route intelligence', 'Route information', 'Route planning', 'Route consultation', 'Road intelligence'], ['Route intelligence']),
  cargo_handling: family('cargo handling', ['Cargo loading and unloading', 'Cargo loading', 'Porterage', 'Labour hire'], ['Cargo handling']),
  storage: family('storage', ['Goods storage', 'Cargo storage', 'Cold storage', 'Bonded storage', 'Warehousing (bonded)'], ['Goods storage']),
  water_freight: family('water freight', ['Cargo freight', 'International shipping', 'Cargo loading and unloading', 'Cargo storage', 'Pilotage', 'River piloting'],
    ['Waterborne freight services', 'Waterborne freight services (cargo, pilotage)', 'Port & maritime services', 'Maritime services (cargo, pilotage)', 'Maritime trade revenue']),
  air_freight: family('air freight', ['Cargo shipping', 'Airship berths', 'Cargo loading'], ['Airship freight services', 'Airship freight services (cargo, mooring)']),
  sea_passage: family('sea passage', ['Passenger vessel', 'Passenger transport', 'Ferry service'], ['Ship passage']),
  port_access: family('port access', ['Vessel mooring', 'Berth assignment', 'International shipping'], ['Maritime trade access', 'maritime_access']),
  shipbuilding: family('shipbuilding', ['Ship construction', 'Barge construction'], ['Ship construction']),
  ship_repair: family('ship repair', ['Repair and refit', 'Boat repair', 'Dry dock'], ['Vessel maintenance']),
  water_supply: family('water for caravans', ['Basic provisions', 'Clean water supply', 'Clean water distribution'], ['Caravan resupply', 'Water rights']),
  // what is levied: sums of money, earned by letting people and goods pass
  tolls: family('tolls', ['Crossing fee', 'Toll collection', 'Duties and tariffs', 'Taxation and tolls', 'Market charter and tolls'],
    ['Toll income', 'Toll revenue', 'Trade access fees', 'Strategic control', 'trade_access']),
  market_dues: family('market dues', ['Tax collection', 'Taxation and tolls', 'Market charter and tolls', 'Duties and tariffs'], ['Market taxes']),
  carriage_trade: family('the carrying trade', ['Trade brokerage', 'Caravan organization', 'Caravan assembly', 'Freight haulage', 'Goods storage', 'Cargo storage'], ['Transit trade', 'Pass transit trade', 'Transit trade profit']),
  // money
  finance: family('banking', ['Currency exchange', 'Money changing', 'Deposit accounts', 'Commercial loans', 'Small loans', 'Large loans', 'Loans', 'Letters of credit', 'Credit letters', 'Safe deposit', 'Safekeeping', 'Investment brokering'], ['Financial services']),
  credit_letters: family('letters of credit', ['Letters of credit', 'Credit letters'], ['International banking services', 'Financial services (letters of credit)']),
  minting: family('minting', ['Coin production', 'Coin exchange'], ['Coin minting']),
  assaying: family('assaying', ['Assay service', 'Assay (informal)', 'Metal purity testing', 'Hallmarking'], ['Assay certificates']),
  gem_appraisal: family('gem appraisal', ['Jewellery appraisal'], ['Gem appraisal']),
  // arms and escort
  defence: family('defence', ['Defence services', 'Guard hire', 'Night watch hire', 'Night watch', 'Night patrol', 'Patrol service', 'Gate duty', 'District security', 'Rapid response', 'Emergency defense', 'Military command'], ['Defence services']),
  weapons_training: family('weapons training', ['Weapons training', 'Combat instruction', 'Military training'], ['Weapons training']),
  hired_training: family('training', ['Military training', 'Combat instruction', 'Weapons training', 'Training', 'Gladiator training'], ['Training services']),
  armed_escort: family('armed escort', ['Armed escort', 'Escort', 'Escort contracts', 'Escort service', 'Military escort', 'Convoy escort', 'Guard hire (caravan)', 'Bodyguard service'],
    ['Armed escort', 'Armed escort & mercenary hire', 'Military contract services', 'Military services — garrison contracts and armed escort'], { Garrison: ['Mercenary hire'] }),
  mercenary_hire: family('mercenary hire', ['Mercenary hire', 'Muscle for hire'], ['Mercenary hire', 'Armed escort & mercenary hire', 'Military contract services', 'Mercenary services — trained companies available for hire',
    'Military services — garrison contracts and armed escort', 'Military services — standing army leasing, siege engineering, garrison contracts']),
  monster_hunting: family('monster hunting', ['Monster bounties', 'Contract board', 'Quest coordination'], ['Monster hunting services']),
  dungeon_clearance: family('dungeon clearance', ['Dungeon clearance', 'Contract board'], ['Dungeon clearance']),
  // healing and faith
  basic_care: family('basic medical care', ['Medical care (basic)', 'Healing', 'Healing (nature)', 'Higher healing', 'Herbalism and healing', 'Basic wound care', 'Wound treatment', 'Wound closing', 'Medical treatment'], ['Medical care (basic)']),
  medical_treatment: family('medical treatment', ['Medical treatment', 'Fever and illness', 'Wound treatment', 'Emergency treatment', 'Specialist care', 'Specialist physicians', 'Long-term recovery', 'Surgery', 'Surgical procedures', 'Recovery wards'], ['Medical treatment', 'Medical & surgical services']),
  surgery: family('surgery', ['Surgery', 'Surgical procedures'], ['Surgery', 'Medical & surgical services']),
  quarantine: family('quarantine', ['Quarantine'], ['Quarantine']),
  medical_training: family('medical training', ['Medical training'], ['Medical training']),
  worship: family('worship', ['Religious services', 'Major religious services', 'Full religious coverage', 'High religious ceremony', 'Citywide religious infrastructure'], ['Religious services']),
  pilgrimage: family('pilgrimage', ['Pilgrimage destination', 'Pilgrimage services', 'Pilgrim shelter', 'Reliquary access'], ['Pilgrimage & religious tourism']),
  schooling: family('schooling', ['Education (basic)', 'Education', 'Educational network'], ['Education (basic)', 'Educational services']),
  poor_relief: family('poor relief', ['Poor relief', 'Alms'], ['Poor relief']),
  record_keeping: family('record keeping', ['Record keeping', 'Records', 'Record filing', 'Public records', 'Central register'], ['Record keeping']),
  sanctuary: family('sanctuary', ['Sanctuary'], ['Sanctuary']),
  // the law
  civil_disputes: family('civil disputes', ['Civil disputes', 'Civil litigation', 'Courts and adjudication', 'Dispute adjudication', 'Dispute arbitration'], ['Civil disputes', 'Legal services']),
  criminal_trials: family('criminal trials', ['Criminal trials', 'Criminal proceedings', 'Courts and adjudication'], ['Criminal trials', 'Legal services']),
  notary: family('notary services', ['Notary services', 'Contract recording', 'Contract witnessing', 'Legal documents'], ['Notary services', 'Legal services', 'Legal services (contracts, notarial)']),
  diplomacy: family('diplomacy', ['Extraplanar relations', 'Diplomatic functions'], ['Diplomatic access']),
  // learning, news and what is known
  higher_education: family('higher education', ['Higher education', 'Advanced education', 'Arcane instruction'], ['Higher education', 'Educational services', 'Educational services (degrees, training)']),
  research: family('research', ['Research', 'Research access', 'Research facilities', 'Historical research', 'Arcane research', 'Spell research', 'Magical research access'],
    ['Research', 'Research & scholarly services', 'Scholarly services (research access, rare texts)']),
  rare_texts: family('rare texts', ['Rare texts'], ['Scholarly services (research access, rare texts)']),
  scholarly_advice: family('scholarly advice', ['Expert consultation', 'Archival search', 'Library access'], ['Research & scholarly services']),
  publishing: family('publishing', ['Publishing', 'Broadsheet publication', 'Book reproduction'], ['Publishing']),
  printing: family('printing', ['Document printing', 'Custom printing', 'Book reproduction', 'Broadsheet publication'], ['Printing services']),
  news: family('news', ['News and information', 'Information', 'Information hub', 'Broadsheet publication'], ['News and information']),
  building: family('building', ['Building construction', 'Construction work', 'Simple construction'], ['Architectural services']),
  influence: family('political influence', ['Political influence', 'Political lobbying'], ['Political influence']),
  proclamations: family('proclamations', ['Official announcements', 'Civic announcements', 'Commercial announcements'], ['Public proclamations']),
  intelligence: family('intelligence', ['Intelligence services', 'Intelligence gathering', 'Intelligence network', 'Intelligence', 'Market intelligence'], ['Intelligence services']),
  information_brokerage: family('information brokerage', ['Information brokerage', 'Rumour brokering', 'Discreet information', 'Faction information', 'Graded purchase', 'Written answer', 'Road register', 'Standing question'], ['Information brokerage']),
  // shows and games
  performances: family('performances', ['Performances', 'Performance', 'Public performance', 'Performance tickets', 'Regular performances', 'Music and song', 'Entertainment'], ['Performances', 'Entertainment & cultural tourism', 'Cultural tourism revenue', 'High art and culture']),
  music: family('music', ['Music and song', 'Music and entertainment', 'Performance', 'Public performance'], ['Music and song']),
  music_teaching: family('music teaching', ['Musical training', 'Music lessons'], ['Musical education']),
  arena_combat: family('arena combat', ['Gladiatorial combat', 'Combat entertainment', 'Grudge matches'], ['Gladiatorial combat', 'Entertainment & cultural tourism']),
  beast_shows: family('beast shows', ['Monster exhibitions', 'Animal spectacles'], ['Monster exhibitions', 'Entertainment & cultural tourism']),
  public_games: family('public games', ['Public games', 'Sporting events', 'Tournament events'], ['Public games', 'Entertainment & cultural tourism']),
  // the underworld's
  guild_protection: family('criminal protection', ['Guild protection', 'Criminal protection', 'Protection', 'Protection racket', 'Protection rackets'], ['Guild protection']),
  contract_killing: family('contract killing', ['Contract killing', 'Assassination', 'Assassination contracts', 'Witness removal'], ['Contract killing']),
  intimidation: family('intimidation', ['Intimidation only', 'Low-level enforcement', 'Muscle for hire'], ['Intimidation services']),
  fencing: family('fencing', ['Fencing stolen goods', 'Fence services', 'Fencing', 'Contraband fencing', 'Sell stolen goods', 'Stolen goods', 'Discreet sale'], ['Fencing stolen goods']),
  illicit_services: family('illicit services', ['Illicit services', 'Illicit goods', 'Money laundering'], ['Illegal services']),
  black_market: family('black market', ['Black market bazaar', 'Black market access', 'No-questions sales', 'Illicit goods'], ['Comprehensive black market']),
  evading_customs: family('passing the customs', ['Customs bypass', 'Untaxed goods import', 'Contraband delivery', 'Contraband transport', 'No-questions transport', 'Route handoff'], ['Import/export bypass']),
  safe_houses: family('safe houses', ['Safe house', 'Safe houses', 'Hideout rental', 'Hidden quarter access'], ['Safe houses']),
  enslaved_labour: family('forced labour', ['Slave auction', 'Labor placement', 'Hard labour contracts', 'Textile labour'], ['Forced labour services']),
  enslaved_servants: family('servants', ['Slave auction', 'Labor placement', 'Skilled labor matching', 'Domestic staff'], ['Domestic servants']),
  enslaved_field_hands: family('field and mine labour', ['Slave auction', 'Labor placement'], ['Agricultural labour', 'Mine labour']),
});

/**
 * @typedef {{ key: string, name: string, desc: string, category: string, family: string,
 *   bearers: ReadonlyArray<string>, needsMagic: boolean, soldAs?: ReadonlyArray<string>,
 *   needs?: ReadonlyArray<string>, notWhere?: ReadonlyArray<OfferHold>, yieldsTo?: string,
 *   fallback?: ReadonlyArray<string> }} DerivedOffer
 */

/**
 * The town's conditions that hold a row back, each read by its existing reader (`domain/display/townOffers.js`):
 *   seatVacant     the governing seat stands empty (`seat/seatCircumstances.js :: seatVacantOf`)
 *   occupied       the town is occupied (`seat/seatCircumstances.js :: seatCircumstancesOf`, "occupation")
 *   underSiege     the town is under siege (`facts/siegeMotion.js :: siegeMotionOf`)
 *   faithContested the town's faith is contested (`people/stressPowerFaces.js :: stressTypesOf`, `religious_conversion`)
 * @typedef {'seatVacant' | 'occupied' | 'underSiege' | 'faithContested'} OfferHold
 */

/** @param {...OfferHold} names @returns {ReadonlyArray<OfferHold>} */
const holds = (...names) => Object.freeze(names);

/**
 * THE ROWS DERIVED AT PRINT (BH): a row a town offers because it holds the house that sells it,
 * though the house's stored menu has no such row. Read by `domain/display/townOffers.js`; nothing
 * here is stored on a town, so a town saved before these rows existed gains them when opened.
 *   name, desc — the card's own pattern: a plain noun name and one terse line (the owner's veto list)
 *   category   — the Services tab's category key (`domain/display/servicesDisplay.js :: SERVICE_LABELS`)
 *   family     — the family it sells (a key of `OFFER_FAMILIES`, or a family of its own)
 *   bearers    — the houses that sell it, by catalogue name, IN ORDER: a town prints the row once,
 *                under the first of these it holds whose own menu sells nothing of that family
 *   needsMagic — printed only where magic works (`domain/facts/magic.js :: magicOf`)
 *   soldAs     — stored menu rows that already sell the same family (the row yields beside them, rule (a))
 *   notWhere   — the town's conditions that hold it back (`OfferHold`)
 *   yieldsTo   — another derived row's key: where that row prints in the town, this one does not
 *   fallback   — houses that bear the row, in order, only in a thorp, hamlet or village where no house of the land rows'
 *                own bearers stands (`LAND_GOVERNORS` in the reader)
 *   needs      — the facts its line names (`domain/facts/factVocabulary.js` atoms: travellers on an open route, the
 *                caravans' house, a lord above the land, a church), admitted through
 *                `domain/facts/drawDeclared.js :: filterDeclared` on the town's own facts
 * House and row names are held as keys (`namesOf`): they are names to look up, never a line the page prints.
 * @type {ReadonlyArray<DerivedOffer>}
 */
export const DERIVED_OFFERS = Object.freeze([
  Object.freeze({
    key: 'spell_scrolls', name: 'Spell scrolls', desc: 'Written spells, from minor charms to greater workings.',
    category: 'magic', family: 'scrolls', bearers: namesOf({ 'Scroll scribe': 1 }), needsMagic: true,
  }),
  Object.freeze({
    key: 'magic_items', name: 'Magic items', desc: 'Finished pieces, and work to order.',
    category: 'magic', family: 'magic_items', bearers: namesOf({ "Enchanter's shop": 1 }), needsMagic: true,
  }),
  Object.freeze({
    key: 'spellcasting', name: 'Spellcasting', desc: 'Spells cast for a fee.',
    category: 'magic', family: 'spellcasting', bearers: namesOf({ "Wizard's tower": 1 }), needsMagic: true,
  }),
  Object.freeze({
    key: 'illusion_shows', name: 'Illusion shows', desc: 'Performances with illusion and conjured light.',
    category: 'entertainment', family: 'magical_entertainment', bearers: namesOf({ 'Multiple theaters': 1, 'Theaters': 1, 'Bardic college': 1 }), needsMagic: true, // BH-8 (BARDS, the fifteenth chair, 2026-12-05): the college, LAST
  }),
  // HIRE: a person the house can spare, at a house that is itself many (the catalogue's own scale names).
  Object.freeze({
    key: 'mage_hire', name: 'Mage hire', desc: 'Contract a mage for a journey or a season. One can be spared.',
    category: 'employment', family: 'mage_hire', bearers: namesOf({ "Mages' guild": 1, "Mages' district": 1, 'Academy of magic': 1 }), needsMagic: true,
  }),
  Object.freeze({
    key: 'priest_hire', name: 'Priest hire', desc: 'A priest to travel with a company. Others keep the rites.',
    category: 'employment', family: 'priest_hire', needs: ['church'], notWhere: holds('faithContested'),
    bearers: namesOf({ 'Great cathedral': 1, 'Cathedral (10,000+ only)': 1, 'Parish churches (50-100+)': 1, 'Parish churches (10-30)': 1, 'Parish churches (2-5)': 1 }),
    needsMagic: false,
  }),
  Object.freeze({
    key: 'grove_guide_hire', name: 'Grove guide hire', desc: 'A keeper of the grove to lead travellers through wild country.',
    category: 'employment', family: 'grove_guide_hire', bearers: namesOf({ 'Elder Grove Council': 1 }), needsMagic: false,
    needs: ['route open'],
  }),
  Object.freeze({
    key: 'thief_hire', name: 'Thief hire', desc: 'Locks, ledgers, and quiet entries. For a fee or a share.',
    category: 'criminal', family: 'thief_hire', bearers: namesOf({ "Thieves' guild (powerful)": 1, "Thieves' guild chapter": 1, 'Underground city': 1 }),
    needsMagic: false, soldAs: namesOf({ 'Burglary': 1 }),
  }),
  Object.freeze({
    key: 'pit_fighter_hire', name: 'Pit-fighter hire', desc: 'A trained fighter as guard or champion.',
    category: 'employment', family: 'pit_fighter_hire', bearers: namesOf({ 'Gladiatorial school': 1, 'Colosseum/arena': 1, 'Fighting pits': 1 }),
    needsMagic: false, soldAs: namesOf({ 'Gladiator hire': 1 }),
  }),
  Object.freeze({
    key: 'route_guide_hire', name: 'Route guide hire', desc: 'An experienced guide for a party or caravan.',
    category: 'employment', family: 'route_guide_hire', bearers: namesOf({ "Caravan masters' exchange": 1 }), needsMagic: false,
    needs: ['house: caravans'],
  }),
  Object.freeze({
    key: 'performer_hire', name: 'Performer hire', desc: "A singer or player for the road or a patron's hall.",
    category: 'employment', family: 'performer_hire', bearers: namesOf({ 'Bardic college': 1, 'Multiple theaters': 1 }), needsMagic: false,
  }),
  Object.freeze({
    key: 'pilgrim_escort', name: 'Pilgrim escort', desc: 'A brother or sister to travel with pilgrims.',
    category: 'employment', family: 'pilgrim_escort', bearers: namesOf({ 'Major monasteries (5-10)': 1, 'Multiple monasteries': 1 }), needsMagic: false,
    needs: ['route open'],
  }),
  Object.freeze({
    key: 'artisan_hire', name: 'Artisan hire', desc: 'A maker to brew and mend on the road.',
    category: 'employment', family: 'artisan_hire', bearers: namesOf({ 'Alchemist quarter': 1, "Enchanter's shop": 1 }), needsMagic: false,
  }),
  // OWN: what the house that would grant it offers. The hall (one required catalogue family, "Town hall" at a town and
  // "City hall" above it) sells houses, shops and land around the town; the lord's man (and a village's reeve, who keeps
  // the strips and collects the dues owed to the lord) lets land held from the lord; the
  // voice of a small place lets open ground go to whoever works it. Recording who owns what is not here.
  Object.freeze({
    key: 'land_tenancy', name: 'Land tenancy', desc: 'Hold fields or a plot from the lord, for rent or service.',
    category: 'legal', family: 'land_tenancy',
    bearers: namesOf({ "Lord's steward": 1, "Lord's reeve": 1, 'Village reeve': 1, "Lord's appointee": 1, 'Noble governor': 1, 'Royal seat': 1 }),
    needsMagic: false, notWhere: holds('seatVacant', 'occupied'), needs: ['sovereign'],
  }),
  Object.freeze({
    key: 'land_claims', name: 'Land claims', desc: 'Claim unworked ground by clearing it. First to work it holds it.',
    category: 'legal', family: 'land_claims',
    bearers: namesOf({ 'Village headman': 1, 'Village elder': 1, 'Informal elder consensus': 1, 'Household elder': 1, 'Head-of-household consensus': 1 }),
    needsMagic: false, notWhere: holds('underSiege', 'occupied'),
    // A rural place with no governing house that bears a land row lets its open ground go by custom all the same: the
    // claim prints under the place's own land house, in this order (BH-7).
    fallback: namesOf({ 'Common grazing land': 1, 'Farmland': 1, 'Subsistence farming': 1 }),
  }),
  Object.freeze({
    key: 'property_sales', name: 'Property sales', desc: 'Buy or lease a house or shop.',
    category: 'legal', family: 'property_sales', bearers: namesOf({ 'Town hall': 1, 'City hall': 1 }),
    needsMagic: false, notWhere: holds('seatVacant', 'occupied', 'underSiege'),
  }),
  Object.freeze({
    key: 'land_sales', name: 'Land sales', desc: 'Buy or rent fields, pasture, or building plots.',
    category: 'legal', family: 'land_sales', bearers: namesOf({ 'Town hall': 1, 'City hall': 1 }),
    needsMagic: false, notWhere: holds('seatVacant', 'occupied'), yieldsTo: 'land_tenancy',
  }),
  Object.freeze({
    key: 'building_permits', name: 'Building permits', desc: 'Permission to build or extend.',
    category: 'legal', family: 'building_permits', bearers: namesOf({ 'City hall': 1 }),
    needsMagic: false, notWhere: holds('seatVacant', 'occupied'), soldAs: namesOf({ 'Permit applications': 1 }),
  }),
]);

/** The families, in the table's order. */
export const OFFER_FAMILY_KEYS = Object.freeze(Object.keys(OFFER_FAMILIES));

/**
 * Menu rows whose names carry a magical word but sell no magical good: teaching, research, advice, a
 * courier, a ward of a hospital. Listed so the census reads every such row once, on purpose.
 */
export const NOT_A_GOOD = Object.freeze([
  'Arcane instruction', 'Arcane research', 'Arcane training', 'Spell research', 'Spell consultation',
  'Magical training', 'Magical research access', 'Magical consultation', 'Magical courier',
  'Component identification', 'Recovery wards', 'Parcel forwarding',
]);

/**
 * EVERY WARE THE CATALOGUE'S OUTPUTS, TRADE GOODS AND EXPORT NAMES HOLD, by its exact name (E1 of the economics-true order):
 * a thing made here and carried off or sold. Every other such name is a SERVICE (done, taught, let or lent for somebody, or a
 * sum taken for one) and stands as a label of a family above. A name in neither is in no list, and
 * tests/domain/display/outputKinds.test.js names it. Four magical wares stand in a family as well, since a page names them
 * only where the settlement sells them.
 */
export const WARES = Object.freeze([
  'Baked goods', 'Grain surplus', 'Agricultural surplus', 'Bulk food exports', 'Preserved foods', 'Leather goods',
  'Honey and beeswax', 'Foraged goods', 'Salted fish', 'Smoked seafood', 'Fish oil', 'Freshwater catch',
  'River fish', 'Game meat', 'Furs and pelts', 'Hunting trophies', 'Ale (barrel)', 'Beer (barrel)', 'Malt', 'Mead',
  'Cavalry mounts', 'Draft horses', 'Working animals', 'Hunting dogs', 'Trained falcons', 'Barrels and containers',
  'Milled lumber', 'Quality tools and weapons', 'Advanced weapons and armor', 'Master-crafted weapons',
  'Quarried stone', 'Building materials', 'Coal', 'Peat fuel', 'Pottery and ceramics', 'Refined iron ingots',
  'Pig iron', 'Cast iron goods', 'Reeds and thatch', 'Waterfowl', 'Basket goods', 'River craft', 'Cargo barges',
  'Fishing boats', 'Ferries', 'Precious metals', 'Refined ingots', 'Raw gemstones', 'Cut gemstones', 'Iron ore',
  'Ocean-going vessels', 'River barges', 'Coastal craft', 'Flour and meal', 'Fulled cloth', 'Grain export',
  'Agricultural produce', 'Surplus food', 'Structural timber', 'Fuel wood', 'Charcoal', 'Fine wool cloth',
  'Aged cheese', 'Luxury dairy products', 'Water trade', 'Dates and fruit', 'Date export', 'Palm sugar',
  'Preserved fruit', 'Glassware', 'Window glass', 'Optical glass', 'Processed textiles', 'Guild-manufactured goods',
  'Dyed cloth', 'Fine textiles', 'Luxury manufactured goods', 'Fine metalwork and jewelry', 'Extreme luxury goods',
  'Books and manuscripts', 'Bows and crossbows', 'Arrows (sheaf)', 'Crossbow bolts', 'Hunting equipment',
  'Finished clothing', 'Tailored garments', 'Livery and uniforms', 'Boots and shoes', 'Saddles and harness',
  'Leather armour', 'Belts and straps', 'Fired brick', 'Roof tiles', 'Drainage pipes', 'Wild honey',
  'Candles and wax', 'Medicinal honey', 'Rare spices and exotic dyes', 'Caravan trade goods', 'Exotic imports',
  'Herbal remedies', 'Maps and charts', 'Broadsheets', 'Illuminated manuscripts', 'Contraband goods',
  'Forged documents', 'fish', 'salt', 'Sea salt', 'Salt for preservation', 'Shipbuilding timber', 'timber',
  'Milled flour', 'Processed grain', 'flour', 'processed_textiles', 'clay', 'pottery', 'Livestock', 'grain',
  'livestock', 'game meat', 'animal hides', 'furs', 'Milled timber', 'Hardwood beams', 'Medicinal herbs', 'honey',
  'medicinal_herbs', 'Sacred wood', 'Ritual components', 'Raw wool', 'Dairy products', 'wool', 'dairy',
  'Basic metalwork', 'Weapons and armour', 'iron', 'metalwork', 'stone', 'Jewellery', 'luxury', 'Luxury goods',
  'coal', 'Recovered artefacts', 'Rare texts', 'Healing waters (bottled)', 'peat', 'Date surplus',
  'Oasis provisions', 'water', 'dates', 'Date harvest', 'Dried fruit', 'Pressed dates', 'Raw sand', 'Glass blanks',
  'glass', 'Rock salt', 'Salt blocks', 'Evaporated salt', 'Draft camels', 'Camel leather', 'Camel wool',
  'Mountain cheese', 'Live sheep', 'Hewn timber', 'Pine planks', 'Mineral salts', 'Alum', 'Sulfur',
  'Potions and elixirs', 'Alchemical products', 'Alchemical reagents', 'Arcane reagents', 'Extraplanar goods',
  'Timber', 'Honey', 'Finished cloth', 'Raw hides', 'Cloth', 'Animal feed', 'Clothing', 'Salt', 'Silk', 'Wine',
  'Magic items',
  // the goods catalogue's own names (`data/supplyGoods.js`), and the goods the maker may choose before the forging
  'Amber', 'Ash wood', 'Camels', 'Copper ore', 'Eggs', 'Feathers', 'Firewood', 'Flax', 'Food', 'Fruit', 'Fuel',
  'Game', 'Gemstones', 'Glass sand', 'Grapes', 'Herbs', 'Hops', 'Meat', 'Mineral water', 'Monster components',
  'Pack animals', 'Palm products', 'Precious ore', 'Farm produce', 'Rags', 'Rare materials', 'Raw materials',
  'Reeds', 'Sand', 'Ship timber', 'Silk cocoons', 'Sinew', 'Tallow', 'Yew wood', 'Arrow shafts', 'Beeswax',
  'Boat components', 'Bow staves', 'Canvas', 'Coin blanks', 'Copper', 'Cut stone', 'Dressed hides', 'Dyes', 'Felt',
  'Fired clay', 'Leather', 'Linen', 'Linen thread', 'Luxury materials', 'Palm oil', 'Paper', 'Paper materials',
  'Reagents', 'Rope', 'Sawn timber', 'Wire', 'Wort', 'Ale', 'Arms', 'Arrows', 'Barrels', 'Baskets', 'Bedding',
  'Beer', 'Belts', 'Bond papers', 'Books', 'Boots', 'Bows', 'Bread', 'Bricks', 'Candles', 'Cheese', 'Coin',
  'Contraband', 'Cookware', 'Cut gems', 'Decorative glass', 'Decorative items', 'Enslaved people', 'Fine arms',
  'Fine cloth', 'Furniture', 'Healing waters', 'Incense', 'Livery', 'Manufactured goods', 'Maps', 'Medicines',
  'Metal goods', 'Mirrors', 'Nails', 'Potions', 'Preserved meat', 'Provisions', 'Religious supplies', 'Saddles',
  'Sails', 'Sculpture', 'Ships', 'Soap', 'Spices', 'Tapestries', 'Tools', 'Trade goods', 'Trained horses', 'Vinegar',
  'Way-bills', 'Woven palm goods',
  'Small game', 'Malted barley', 'Fresh fish', 'Raw wool and hides', 'Eggs and dairy', 'Tanned leather',
  'Fresh milk and dairy', 'Enslaved persons', 'Rope and cordage', 'Ale (wholesale)', 'Quality boots and shoes',
  'Finished garments', 'Candles and soap', 'Specialized guild crafts', 'Rare spices and dyes',
  // the trade in people, as the forge words it where the maker allows it
  'Slave trade: transit market for human trafficking; imported labour and exported captives',
  'Slave labour: purchased workforce for agricultural estates, mines, and domestic service',
  'Captive trade: war captives and debtors sold through established trafficking networks',
  'Slave trade: human trafficking and forced labour; legally tolerated or actively regulated',
]);

const WARE_NAMES = new Set(WARES.map((name) => name.toLowerCase()));
const SERVICE_NAMES = new Set(OFFER_FAMILY_KEYS.flatMap((key) => OFFER_FAMILIES[key].labels).map((name) => name.toLowerCase()).filter((name) => !WARE_NAMES.has(name)));

/**
 * What an output's name is: a ware, a service, or null where the table does not hold it.
 * @param {unknown} name a chain's output, a trade good or an export name, without its trade marks
 * @returns {'ware' | 'service' | null}
 */
export function outputKindOf(name) {
  const key = String(name ?? '').trim().toLowerCase();
  if (WARE_NAMES.has(key)) return 'ware';
  return SERVICE_NAMES.has(key) ? 'service' : null;
}
