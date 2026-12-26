/**
 * data/serviceInputs.js: WHAT INSTITUTIONS OF SERVICE USE, and what part of a service's price each good is.
 *
 * supplyRecipes.js says what an institution needs and makes, and the marks "short of" read it. The rows here are read by the
 * account of goods alone (src/domain/supply/goodsTownInputs.js, servicePrices.js, goodsAccount.js), so they put no mark on
 * any page. Goods stand under their keys of supplyGoods.js.
 *
 * Pure data. It imports nothing.
 * @enforced-by tests/data/goodsTable.test.js
 */

/** @template T @param {T} v @returns {T} */
const frozen = (v) => {
  if (v && typeof v === 'object') { Object.values(v).forEach(frozen); Object.freeze(v); }
  return v;
};

/** The same lines for each of these entries. @param {ReadonlyArray<ReadonlyArray<string>>} needs @param {ReadonlyArray<string>} names @returns {Record<string, ReadonlyArray<ReadonlyArray<string>>>} */
const lines = (needs, names) => Object.fromEntries(names.map((name) => [name, needs]));

/** It uses no good of its own. */
const NOTHING = Object.freeze({});

/**
 * The institutions whose row in supplyRecipes.js names no good, and what they use: lines of goods, any one of which serves.
 * @typedef {{ needs?: ReadonlyArray<ReadonlyArray<string>>, wants?: ReadonlyArray<ReadonlyArray<string>> }} ServiceInput
 * @type {Readonly<Record<string, ServiceInput>>}
 */
export const SERVICE_INPUTS = frozen({
  assay_office: { wants: [['charcoal', 'coal'], ['paper']] },
  auction_house: { wants: [['paper']] },
  black_market: NOTHING,
  brothel_red_light_district: { wants: [['ale', 'beer', 'wine'], ['linen', 'cloth'], ['candles']] },
  burial_grounds_and_charnel_house: { wants: [['sawn_timber', 'timber'], ['linen', 'cloth'], ['candles']] },
  city_hall: { needs: [['paper']], wants: [['candles']] },
  daily_markets: NOTHING,
  district_markets_5_10: NOTHING,
  front_businesses: NOTHING,
  guild_consortium: { wants: [['paper']] },
  hired_blades: { needs: [['arms', 'bows']], wants: [['grain', 'bread', 'meat'], ['herbal_remedies', 'herbs'], ['linen', 'cloth']] },
  market_square: NOTHING,
  multiple_courthouses: { needs: [['paper']], wants: [['candles']] },
  multiple_criminal_factions: { wants: [['arms', 'bows']] },
  multiple_market_squares: NOTHING,
  periodic_market: NOTHING,
  rookery: { needs: [['animal_feed', 'grain']], wants: [['paper']] },
  town_crier: NOTHING,
  weekly_market: NOTHING,
  airship_docking_high_magic: { wants: [['sawn_timber', 'timber'], ['rope'], ['canvas', 'cloth']] },
  assassins_guild: { wants: [['arms', 'bows'], ['reagents']] },
  bandit_affiliate: NOTHING,
  black_market_bazaar: { wants: [['paper']] },
  brothel: { wants: [['ale', 'beer', 'wine'], ['linen', 'cloth'], ['candles']] },
  burial_ground: { wants: [['linen', 'cloth']] },
  cemetery_network: { wants: [['sawn_timber', 'timber'], ['linen', 'cloth'], ['cut_stone', 'stone'], ['paper']] },
  charlatan_fortune_tellers: NOTHING,
  city_administration: { needs: [['paper']] },
  city_state_government: { wants: [['paper']] },
  colosseum_arena: { needs: [['arms', 'bows']], wants: [['meat', 'livestock'], ['herbal_remedies', 'herbs'], ['linen', 'cloth']] },
  contract_killer: { wants: [['arms', 'bows'], ['reagents']] },
  courthouse: { needs: [['paper']] },
  craft_guilds_5_15: { wants: [['paper']] },
  democratic_assembly: { wants: [['paper']] },
  dream_parlors_high_magic: { needs: [['reagents']], wants: [['candles']] },
  druid_circle: { wants: [['herbs'], ['ritual_components'], ['sacred_wood']] },
  elder_grove_council: { wants: [['herbs'], ['ritual_components'], ['sacred_wood']] },
  fence_word_of_mouth: NOTHING,
  fighting_pits: { needs: [['arms', 'bows']], wants: [['herbal_remedies', 'herbs'], ['linen', 'cloth'], ['ale', 'beer', 'wine']] },
  gambling_den: { wants: [['ale', 'beer', 'wine'], ['candles']] },
  gambling_district: { wants: [['ale', 'beer', 'wine'], ['candles']] },
  gambling_halls: { wants: [['ale', 'beer', 'wine'], ['candles']] },
  gates_if_walled: { wants: [['arms', 'bows'], ['candles']] },
  gladiatorial_school: { needs: [['arms', 'bows'], ['grain', 'bread', 'meat']], wants: [['herbal_remedies', 'herbs'], ['linen', 'cloth']] },
  golem_workforce: { wants: [['reagents']] },
  graveyard: { wants: [['sawn_timber', 'timber'], ['linen', 'cloth'], ['candles']] },
  guild_governance: { wants: [['paper']] },
  head_of_household_consensus: NOTHING,
  hireling_hall: NOTHING,
  household_elder: NOTHING,
  household_levy: { wants: [['bows', 'arms'], ['tools']] },
  human_trafficking_network: { needs: [['grain', 'bread', 'meat']], wants: [['paper']] },
  informal_elder_consensus: NOTHING,
  kidnapping_ring: { needs: [['grain', 'bread', 'meat']], wants: [['paper']] },
  large_prison: { needs: [['grain', 'bread']], wants: [['bar_iron']] },
  local_fence: NOTHING,
  lord_s_appointee: NOTHING,
  lord_s_reeve: NOTHING,
  lord_s_steward: { wants: [['paper']] },
  massive_prison: { needs: [['grain', 'bread']], wants: [['bar_iron'], ['paper']] },
  mayor_and_council: { wants: [['paper']] },
  merchant_oligarchy: { wants: [['paper']] },
  message_network_high_magic: { wants: [['reagents']] },
  multiple_court_buildings: { needs: [['paper']], wants: [['candles']] },
  noble_governor: { wants: [['paper']] },
  outlaw_shelter: NOTHING,
  palace_government_complex: { needs: [['paper']], wants: [['candles']] },
  parish_burial_grounds: { wants: [['sawn_timber', 'timber'], ['linen', 'cloth'], ['paper']] },
  pawnbroker: NOTHING,
  planar_embassy: { wants: [['paper']] },
  red_light_district: { wants: [['ale', 'beer', 'wine'], ['linen', 'cloth'], ['candles']] },
  royal_seat: { needs: [['paper']], wants: [['candles']] },
  small_prison_stocks: { needs: [['grain', 'bread']], wants: [['bar_iron']] },
  street_gang: { wants: [['arms', 'bows']] },
  teleportation_circle: { needs: [['reagents']] },
  thatcher: { needs: [['reeds']], wants: [['rope'], ['timber']] },
  thieves_guild_chapter: { wants: [['arms', 'bows'], ['tools']] },
  thieves_guild_powerful: { wants: [['arms', 'bows'], ['tools']] },
  town_council: { wants: [['paper']] },
  town_hall: { needs: [['paper']] },
  traveling_performers: { wants: [['clothing'], ['animal_feed', 'grain']] },
  undead_labor: NOTHING,
  underground_city: { wants: [['grain', 'bread', 'meat'], ['candles']] },
  underground_network: { wants: [['sawn_timber', 'timber'], ['candles']] },
  village_elder: NOTHING,
  village_headman: NOTHING,
  village_musician: NOTHING,
  village_reeve: NOTHING,
  village_watch: { wants: [['candles']] },
  wayside_shrine: { wants: [['candles']] },
  whisper_market: { wants: [['paper']] },
});

/** What other institutions use besides what supplyRecipes.js says. @type {Readonly<Record<string, ReadonlyArray<ReadonlyArray<string>>>>} */
export const SERVICE_INPUTS_BESIDES = frozen({
  garrison: [['herbal_remedies', 'herbs'], ['linen', 'cloth'], ['animal_feed', 'grain'], ['trained_horses', 'draft_horses']],
  barracks: [['herbal_remedies', 'herbs'], ['linen', 'cloth'], ['animal_feed', 'grain'], ['trained_horses', 'draft_horses']],
  multiple_garrisons: [['herbal_remedies', 'herbs'], ['linen', 'cloth'], ['animal_feed', 'grain'], ['trained_horses', 'draft_horses']],
  citadel: [['herbal_remedies', 'herbs'], ['linen', 'cloth']],
  professional_city_watch: [['herbal_remedies', 'herbs'], ['linen', 'cloth']],
  town_watch: [['herbal_remedies', 'herbs'], ['linen', 'cloth']],
  citizen_militia: [['herbal_remedies', 'herbs'], ['linen', 'cloth']],
  warden_s_lodge: [['herbal_remedies', 'herbs'], ['linen', 'cloth']],
  free_company_hall: [['herbal_remedies', 'herbs'], ['linen', 'cloth'], ['animal_feed', 'grain'], ['trained_horses', 'draft_horses']],
  mercenary_quarter: [['herbal_remedies', 'herbs'], ['linen', 'cloth'], ['animal_feed', 'grain'], ['trained_horses', 'draft_horses']],
  multiple_adventurers_guilds: [['herbal_remedies', 'herbs'], ['linen', 'cloth'], ['grain', 'bread', 'meat'], ['animal_feed', 'grain']],
  adventurers_charter_hall: [['herbal_remedies', 'herbs'], ['linen', 'cloth'], ['grain', 'bread', 'meat'], ['animal_feed', 'grain']],
  veteran_s_lodge: [['arms', 'bows'], ['grain', 'bread', 'meat']],
  small_hospital: [['linen', 'cloth']],
  healer_divine_1st_level: [['linen', 'cloth']],
  midwife: [['linen', 'cloth']],
  apothecary_district: [['linen', 'cloth']],
  apothecary: [['linen', 'cloth']],
  apothecary_established: [['linen', 'cloth']],
  multiple_monasteries: [['herbal_remedies', 'herbs'], ['linen', 'cloth']],
  major_monasteries_5_10: [['herbal_remedies', 'herbs'], ['linen', 'cloth']],
  monastery_or_friary: [['herbal_remedies', 'herbs'], ['linen', 'cloth']],
  coaching_inn: [['firewood', 'peat', 'coal', 'charcoal'], ['candles'], ['linen', 'cloth']],
  inns_and_taverns_district: [['firewood', 'peat', 'coal', 'charcoal'], ['candles'], ['linen', 'cloth']],
  inn_multiple: [['firewood', 'peat', 'coal', 'charcoal'], ['candles'], ['linen', 'cloth']],
  taverns_5_20: [['firewood', 'peat', 'coal', 'charcoal'], ['candles'], ['linen', 'cloth']],
  travelers_inn: [['firewood', 'peat', 'coal', 'charcoal'], ['candles'], ['linen', 'cloth']],
  wayside_inn: [['firewood', 'peat', 'coal', 'charcoal'], ['candles'], ['linen', 'cloth']],
  caravanserai: [['firewood', 'peat', 'coal', 'charcoal'], ['candles'], ['linen', 'cloth']],
  waystation: [['firewood', 'peat', 'coal', 'charcoal'], ['candles'], ['linen', 'cloth']],
  ale_house: [['firewood', 'peat', 'coal', 'charcoal'], ['candles'], ['linen', 'cloth']],
  alehouse: [['firewood', 'peat', 'coal', 'charcoal'], ['candles'], ['linen', 'cloth']],
  public_bathhouse: [['firewood', 'peat', 'coal', 'charcoal'], ['soap']],
  caravan_masters_exchange: [['rope'], ['animal_feed', 'grain'], ['trained_horses', 'draft_horses']],
  caravaneer_s_post: [['rope'], ['animal_feed', 'grain'], ['trained_horses', 'draft_horses']],
  stable_district: [['rope']],
  pack_animal_trader: [['rope']],
  carriers_guild: [['rope']],
  carriers_hiring_hall: [['rope']],
  post_relay_station: [['rope']],
  carpenters_5_15: [['nails'], ['rope'], ['cut_stone', 'stone']],
  carpenter: [['nails'], ['rope'], ['cut_stone', 'stone']],
  carpenter_part_time: [['nails'], ['rope'], ['cut_stone', 'stone']],
  hedge_wizard: [['paper']],
  traveling_hedge_wizard: [['paper']],
  enchanter_s_shop: [['paper']],
  smuggling_network: [['animal_feed', 'grain']],
  smuggling_operation: [['animal_feed', 'grain']],
  smuggling_waypoint: [['animal_feed', 'grain']],
  banking_houses: [['paper']],
  banking_district: [['paper']],
  money_changers: [['paper']],
  international_trade_center: [['paper']],
  chroniclers_exchange: [['paper']],
});

/**
 * The words of data/serviceKinds.js's `uses` that aren't wares of goodsTable.js under their own name. `food`, `warmth` and
 * `fire` stand for several wares (servicePrices.js); null has no price of its own.
 * @type {Readonly<Record<string, string | null>>}
 */
export const SERVICE_GOODS = frozen({ bedding: 'linen', provisions: 'food', firewood: 'warmth', charcoal: 'fire', nails: 'tools', rare_materials: 'reagents', luxury_materials: 'finished_cloth', copper: 'bar_iron', sails: 'cloth', bow_staves: 'yew_wood', linen_thread: 'linen', fine_cloth: 'finished_cloth', glass: 'glassware', cut_gems: 'gems', roof_tiles: 'bricks', food: 'food', horses: 'trained_horses', warmth: 'warmth', contraband: null, forged_documents: null });

/**
 * The part of a service's usual price that each good is; the rest is the wage. Only goods the entry names count.
 *   shares    each good's part (one the row doesn't name: GOOD_SHARE_ELSE)
 *   together  what all goods the entry names are together
 *   always    the parts for every entry of the kind, whatever it names
 *   besides   goods that count for every entry that names any
 *   every     the parts of goods that count for every entry of the kind, beside those it names
 *   alike     true: the number of institutions that offer it doesn't move its price (the wares they work already have theirs)
 *   needs     what every service of the kind can't do without, of the goods its price counts (one entry by itself: SERVICE_NEEDS)
 * @typedef {{ shares?: Readonly<Record<string, number>>, together?: number, always?: Readonly<Record<string, number>>,
 *   besides?: Readonly<Record<string, number>>, every?: Readonly<Record<string, number>>, alike?: boolean, needs?: ReadonlyArray<string> }} ServiceShares
 * @type {Readonly<Record<string, ServiceShares>>}
 */
export const SERVICE_SHARES = frozen({
  guards: { shares: { arms: 0.1 }, besides: { food: 0.05, herbal_remedies: 0.025, linen: 0.025 }, needs: ['arms'] },
  fighters: { shares: { arms: 0.15, provisions: 0.1 }, besides: { animal_feed: 0.025, horses: 0.025, herbal_remedies: 0.025, linen: 0.025 }, needs: ['arms'] },
  monsters: { shares: { arms: 0.15, provisions: 0.1 }, besides: { animal_feed: 0.025, horses: 0.025, herbal_remedies: 0.025, linen: 0.025 }, needs: ['arms'] },
  escorts: { shares: { arms: 0.1, animal_feed: 0.1 }, besides: { animal_feed: 0.1, horses: 0.1, food: 0.05, herbal_remedies: 0.025, linen: 0.025 }, needs: ['arms'] },
  training: { shares: { arms: 0.1 }, needs: ['arms'] },
  meals: { shares: { bread: 0.35, meat: 0.3, ale: 0.15 }, besides: { firewood: 0.05 }, needs: ['bread', 'ale'] },
  rooms: { shares: { bedding: 0.05, firewood: 0.1, candles: 0.05 }, every: { bread: 0.15, meat: 0.1 } },
  stabling: { shares: { animal_feed: 0.6 } },
  horses: { shares: { animal_feed: 0.4 }, needs: ['animal_feed'] },
  messages: { shares: { animal_feed: 0.3 }, needs: ['animal_feed'] },
  freight: { shares: { animal_feed: 0.3, provisions: 0.1 }, besides: { rope: 0.05 }, needs: ['animal_feed'] },
  passage: { shares: { provisions: 0.1 } },
  healing: { shares: { herbal_remedies: 0.3, linen: 0.1, rare_materials: 0.3 }, besides: { linen: 0.1 }, needs: ['herbal_remedies'] },
  birth: { shares: { herbal_remedies: 0.1, linen: 0.05 } },
  burial: { shares: { sawn_timber: 0.15, linen: 0.1, cut_stone: 0.25, cloth: 0.05, candles: 0.05 } },
  building: { shares: { sawn_timber: 0.25, cut_stone: 0.15, nails: 0.05, roof_tiles: 0.15, reeds: 0.4 }, needs: ['sawn_timber'] },
  smith_repairs: { shares: { bar_iron: 0.25, charcoal: 0.1, bow_staves: 0.2, linen_thread: 0.05 }, needs: ['bar_iron'] },
  made_to_order: { together: 0.35, needs: ['sawn_timber', 'clay', 'leather', 'cloth', 'timber', 'glassware', 'bar_iron', 'reagents'] },
  mending: { together: 0.2 },
  printing: { shares: { paper: 0.3 }, needs: ['paper'] },
  scribes: { shares: { paper: 0.15 } },
  law: { shares: { paper: 0.05 } },
  news: { shares: { paper: 0.15 } },
  guides: { shares: { paper: 0.15, provisions: 0.1 } },
  forged_papers: { shares: { paper: 0.05 } },
  exchange: { shares: { precious_metals: 0.3 } },
  baths: { shares: { firewood: 0.4, soap: 0.05 }, needs: ['warmth'] },
  wards: { shares: { reagents: 0.35 }, needs: ['reagents'] },
  magic_items: { always: { reagents: 0.35 }, needs: ['reagents'] },
  spells: { always: { reagents: 0.1 } },
  processing: { shares: { dyes: 0.3, salt: 0.3, firewood: 0.3 }, alike: true },
  killers: { shares: { reagents: 0.3 } },
  shows: { shares: { candles: 0.1, ale: 0.2, clothing: 0.3 }, besides: { cloth: 0.05 } },
  childcare: { shares: { bread: 0.3, clothing: 0.05 } },
  animals: { shares: { animal_feed: 0.4, herbal_remedies: 0.1 } },
  shipwork: { shares: { sawn_timber: 0.25, rope: 0.05, sails: 0.05 } },
});

/**
 * WHAT A SERVICE CAN'T BE DONE WITHOUT, by its name, where its kind holds both sorts: lines of goods, any one of which serves. An entry named here is
 * read by its own lines and not by its kind's `needs`. The question asked of each was whether a person in
 * that trade could still do it by hand with what is left. So whoever works on what the customer brings goes on (his horse is stabled, his beast healed,
 * his cloth fulled, his coin weighed or kept, his cargo stored), and so do advice, an introduction and a word of the authorities. An entry in neither place
 * goes on too. A share in the price is another matter: these lines move no price while their goods are there.
 * @type {Readonly<Record<string, ReadonlyArray<ReadonlyArray<string>>>>}
 */
export const SERVICE_NEEDS = frozen({
  // coin and bullion
  ...lines([['precious_metals']], ['Money changing', 'Coin exchange', 'Currency exchange', 'Coin production', 'Bullion exchange', 'Loans', 'Large loans', 'Commercial loans', 'Small loans', 'Loans (secured)', 'Investment pooling', 'Investment']),
  ...lines([['precious_metals'], ['paper']], ['Letters of credit', 'Credit letters']),
  ...lines([['grain']], ['Grain loans']),
  // what is written: papers, deeds, letters, contracts, permits, maps
  ...lines([['paper']], [
    'Notary services', 'Legal documents', 'Contract recording', 'Contract witnessing', 'Insurance', 'Freight insurance', 'Caravan insurance',
    'Copying services', 'Copyist services', 'Document writing', 'Letter drafting', 'Copying', 'Letter writing', 'Advanced scribing', 'Written answer', 'Standing subscription',
    'Commissioned maps', 'Survey expeditions', 'Sea charts', 'Map making', 'Copying and reproduction', 'Dungeon maps',
    'Licensing and charters', 'Certification', 'Privateer licensing', 'Way-bill registration', 'Way-bill services', 'Import permits', 'Trade licensing', 'Permit applications', 'Civic licensing', 'Visitor permits', 'Building permits',
    'Document forgery', 'Forged travel papers', 'Legitimate cover documents', 'Magical forgery',
  ]),
  ...lines([['paper'], ['reagents']], ['Arcane scribing', 'Spell scrolls']),
  // beasts for hire, and riders
  ...lines([['trained_horses'], ['animal_feed']], ['Horse change', 'Horse hire', 'Carriage hire', 'Message relay', 'Parcel forwarding', 'Emergency dispatch']),
  ...lines([['pack_animals', 'draft_horses', 'camels'], ['animal_feed']], ['Pack animal hire']),
  ...lines([['animal_feed']], ['Stabling', 'Overnight stabling', 'Livery and boarding', 'Horse boarding', 'Basic horse care', 'Overnight boarding']),
  ...lines([['livestock']], ['Exotic creatures for sale', 'Exotic animal sales', 'Beast acquisition']),
  // work in wood, stone, reeds, iron, cloth, leather and clay
  ...lines([['sawn_timber', 'timber']], ['Shipyard access', 'Repair and refit', 'Dry dock', 'Boat repair', 'Basic repairs', 'Cask repair', 'Building construction', 'Simple construction', 'Building repairs', 'Construction work', 'Custom containers', 'Custom carving', 'Carved goods', 'Religious carvings']),
  ...lines([['sawn_timber', 'timber'], ['bar_iron']], ['Wagon and cart work']),
  ...lines([['cut_stone', 'stone']], ['Memorial inscription']),
  ...lines([['reeds']], ['Thatching']),
  ...lines([['bar_iron'], ['charcoal']], ['Tool repair', 'Horseshoeing', 'Armour repair', 'Repairs', 'Basic smithing', 'Specialty repairs', 'Commission work', 'Precision metalwork', 'Metalworking training']),
  ...lines([['yew_wood']], ['Custom orders']),
  ...lines([['finished_cloth', 'cloth']], ['Custom garments', 'Tailoring (bespoke)']),
  ...lines([['wool', 'flax']], ['Custom weaving']),
  ...lines([['leather']], ['Boot repair', 'Shoe repair', 'Custom boots', 'Custom footwear']),
  ...lines([['clay'], ['firewood']], ['Custom pottery']),
  ...lines([['glass_sand']], ['Custom glasswork']),
  ...lines([['precious_metals']], ['Custom commission']),
  ...lines([['dyes']], ['Custom dyeing', 'Dyeing']),
  ...lines([['salt'], ['meat', 'fish']], ['Salting and preservation']),
  ...lines([['firewood']], ['Batch baking']),
  ...lines([['reagents']], ['Teleportation', 'Long-distance teleportation', 'Planar transit', 'Emergency extraction']),
});

/**
 * What more a service can't be done without where the maker took one of these very wares off the imports: lines read beside SERVICE_NEEDS. In a birth, a
 * siege among them, it is done with what lies about the yard. @type {Readonly<Record<string, ReadonlyArray<ReadonlyArray<string>>>>}
 */
export const SERVICE_NEEDS_STRUCK = frozen({
  ...lines([['bar_iron'], ['rope']], ['Repair and refit', 'Dry dock']),
  ...lines([['raw_hides']], ['Hide processing']),
  ...lines([['foreign_luxuries']], ['High-end retail', 'Exotic imports', 'Exotic goods']),
  ...lines([['copper']], ['Alloy production', 'Precision metalwork']),
});

/** The same for an institution: what it works with that its recipe does not name, missed only once the maker took it off the imports. @type {Readonly<Record<string, ReadonlyArray<ReadonlyArray<string>>>>} */
export const HOUSE_NEEDS_STRUCK = frozen({ specialized_metalworkers: [['copper']] });

/** The part of a good that no row names, and of the one thing served where a meal is drink or bread alone. */
export const GOOD_SHARE_ELSE = .1;
export const MEAL_OF_ONE = .6;

/**
 * What an entry that is itself a good is priced as, where its ware is no ware of goodsTable.js or not all of it (offal is tallow, and it is eaten). An empty list: at the usual price.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const PRICED_AS = frozen({ mead: ['honey'], preserved_meat: ['meat'], fish_oil: ['fish'], tallow: ['tallow', 'meat'], provisions: ['bread', 'meat'], produce: ['grain'], monster_components: [], religious_supplies: [], manufactured_goods: ['tools', 'clothing'], trade_goods: [], luxury_goods: ['incense', 'finished_cloth'], coin_blanks: ['precious_metals'], cut_gems: ['gems'], drainage_pipes: ['bricks'], optical_glass: ['glassware'], saddles: ['leather'], belts: ['leather'], rare_materials: ['reagents'] });

/** What a kind of service brings a middle place in a year, in points for each head; SERVICE_WORTH_ELSE where none is given. @type {Readonly<Record<string, number>>} */
export const SERVICE_WORTH = frozen({ rooms: 2, meals: 2, stabling: 1, trading: 2, exchange: 1.5, freight: 1.5, passage: 1, shows: 1, games: 0.7, pilgrimage: 1, healing: 1, teaching: 1, horses: 1, auctions: 1.5, loans: 1, storage: 1, fighters: 1, escorts: 1, magic_items: 1.5, spells: 1, shipwork: 1.5, made_to_order: 1, baths: 0.5, smuggling: 0.5, law: 0.3, scribes: 0.3 });
export const SERVICE_WORTH_ELSE = .5;
