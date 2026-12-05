/**
 * data/townOffers.js — WHAT A TOWN OFFERS, BY FAMILY: THE ONE TABLE (BH, the owner's "what you can buy and
 * hire in this town", ruled by the chair 2026-12-05).
 *
 * A FAMILY is one kind of good or service a buyer asks for ("potions", "enchanting"). The table names, for
 * each family:
 *   label     — the family's plain word;
 *   services  — the Services-menu rows (`data/institutionServices.js :: INSTITUTION_SERVICES`, by their exact
 *               names) that sell it;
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
 * @typedef {{ label: string, services: ReadonlyArray<string>, labels: ReadonlyArray<string> }} OfferFamily
 */

/** @param {Record<string, 1>} keyed @returns {ReadonlyArray<string>} the keys, in their order */
const namesOf = (keyed) => Object.freeze(Object.keys(keyed));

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
    labels: Object.freeze(['Spellcasting (minor)', 'Spellcasting (greater)', 'Divination and scrying', 'Magical services']),
  }),
  identification: Object.freeze({
    label: 'identification of magic items',
    services: Object.freeze(['Arcane identification', 'Magical identification', 'Item identification', 'Magic item appraisal', 'Item appraisal']),
    labels: Object.freeze(['Magical identification', 'Arcane services (identification, enchanting)']),
  }),
  enchanting: Object.freeze({
    label: 'enchanting',
    services: Object.freeze([
      'Enchantment services', 'Enchanting services', 'Custom enchanting', 'Weapon enchantment', 'Armour warding',
      'Utility enchantments', 'Rune inscription', 'Magic item repair',
    ]),
    labels: Object.freeze([
      'Enchanting services', 'Weapon enchantment', 'Armour warding', 'Utility enchantments',
      'Arcane services (identification, enchanting)',
    ]),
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
    labels: Object.freeze(['Potions and elixirs', 'Alchemical products', 'Alchemical trade (potions, reagents)']),
  }),
  reagents: Object.freeze({
    label: 'reagents',
    services: Object.freeze([
      'Alchemical components', 'Alchemical reagents', 'Alchemical ingredients', 'Alchemical products',
      'Component sourcing', 'Exotic components', 'Monster components', 'Ingredient sourcing',
    ]),
    labels: Object.freeze(['Alchemical reagents', 'Arcane reagents', 'Alchemical products', 'Alchemical trade (potions, reagents)']),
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
    labels: Object.freeze(['Extraplanar goods', 'Planar travel information', 'Planar trade access']),
  }),
  magical_entertainment: Object.freeze({
    label: 'magical entertainment',
    services: Object.freeze([]),
    labels: Object.freeze(['Magical entertainment']),
  }),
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
