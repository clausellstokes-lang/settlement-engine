/**
 * data/goodsTable.js: THE WARES of the account of goods and services, its numbers, and what a middle place looks like.
 *
 * A point is what one person uses that is worth one hundredth of a year's keep. Every amount is in points for each head
 * and year. Six numbers in a row stand for the sizes in the order thorp, hamlet, village, town, city, metropolis.
 *
 * Read by src/domain/supply/ alone (goodsTownInputs.js, goodsAccount.js, servicePrices.js, settleTradeLists.js), so it
 * stays off the first page. The numbers are the account's own first settings; prices are only ever told in the seven words
 * of domain/display/priceWords.js.
 *
 * Pure data. It imports nothing.
 * @enforced-by tests/data/goodsTable.test.js
 */

/**
 * A ware of the account.
 *   wait     false: nobody can wait for it (food, fuel, salt, remedies), so its price follows a gap in full
 *   use      what one person uses of it in a year
 *   from     the smallest size where people use it (none given: at every size)
 *   asked    what all institutions that use it ask of it in a middle place
 *   home     true: small places make most of it themselves (GOODS_NUMBERS.home)
 *   fuel     true: it can warm a house
 *   food     true: people eat or drink it, so no other use comes before theirs
 *   crop     true: it is made of the harvest, and sold only where the harvest leaves something over
 *   rare     true: a ground that gives it gives far more than the place needs
 *   of       what one point of it takes: any of these wares, this share of a point
 *   ofCut    what it takes beside once the maker took one of these wares off the imports; else that is taken as there
 *   beneath  true: a ware that is only ever read so: it has no price and stands on no list
 *   also     goods of supplyGoods.js that count as this ware
 *   makers   the institutions that make it in a middle place, by size (none given: one)
 *   askers   the institutions that ask for it in a middle place, by size (none given: one)
 *   bought   the part of the wish a middle place usually buys, by size (none given: nothing)
 * @typedef {{ any: ReadonlyArray<string>, share: number }} WareInput
 * @typedef {{ wait: boolean, use: number, from?: string, asked?: number, home?: boolean, fuel?: boolean, food?: boolean,
 *   crop?: boolean, rare?: boolean, of?: ReadonlyArray<WareInput>, ofCut?: ReadonlyArray<WareInput>, beneath?: boolean, also?: ReadonlyArray<string>,
 *   makers?: ReadonlyArray<number>, askers?: ReadonlyArray<number>, bought?: ReadonlyArray<number> }} Ware
 */

/** @template T @param {T} v @returns {T} */
const frozen = (v) => {
  if (v && typeof v === 'object') { Object.values(v).forEach(frozen); Object.freeze(v); }
  return v;
};

/** The wares, from raw to finished: every input stands above what is made of it. @type {Readonly<Record<string, Ware>>} */
export const GOODS_TABLE = frozen({
  grain: { wait: false, use: 40, food: true },
  livestock: { wait: true, use: 0.3, bought: [1, 1, 1, 1, 1, 0.75] },
  wool: { wait: true, use: 0.1, bought: [1, 1, 1, 1, 1, 0.75] },
  flax: { wait: true, use: 0.1, bought: [1, 1, 1, 1, 1, 0.75] },
  hops: { wait: true, use: 0.05, bought: [1, 1, 1, 1, 1, 0.75] },
  animal_feed: { wait: true, use: 0.8, asked: 0.4, home: true, askers: [0, 1, 1, 2, 5, 7], bought: [0, 0.25, 0.5, 0.75, 0.75, 0.5] },
  raw_hides: { wait: true, use: 0.1, also: ['dressed_hides'], bought: [1, 1, 1, 0, 0, 0] },
  tallow: { wait: true, use: 0.1, bought: [1, 1, 1, 0, 0, 0] },
  beeswax: { wait: true, use: 0.1, bought: [1, 1, 1, 1, 1, 1] },
  honey: { wait: true, use: 0.3, home: true, rare: true, bought: [0, 0, 0.25, 0, 0, 0.5] },
  furs: { wait: true, use: 0.2, rare: true, bought: [1, 1, 1, 1, 1, 0.75] },
  feathers: { wait: true, use: 0.05, rare: true, bought: [1, 1, 1, 1, 1, 0.75] },
  fish: { wait: false, use: 3, home: true, food: true, bought: [0, 0.25, 0.5, 1, 1, 1] },
  herbs: { wait: true, use: 0.1, asked: 0.2, askers: [0, 2, 1, 1, 2, 2], bought: [0, 0, 0.75, 0.5, 0.5, 0.75] },
  grapes: { wait: true, use: 0, beneath: true },
  foreign_luxuries: { wait: true, use: 0, beneath: true },
  dates: { wait: false, use: 0.3, food: true, rare: true, bought: [1, 1, 1, 1, 1, 1] },
  camels: { wait: true, use: 0.2, rare: true, bought: [1, 1, 1, 1, 1, 1] },
  pack_animals: { wait: true, use: 0.1, asked: 0.2, bought: [1, 1, 1, 1, 1, 1] },
  timber: { wait: true, use: 0.5, home: true, also: ['ship_timber'], bought: [0, 0.25, 0.75, 1, 1, 1] },
  firewood: { wait: false, use: 0, asked: 0.3, home: true, fuel: true, askers: [0, 1, 2, 2, 2, 3], bought: [0, 0.25, 0.5, 1, 1, 1] },
  peat: { wait: false, use: 0, home: true, fuel: true, bought: [1, 1, 1, 1, 1, 1] },
  coal: { wait: false, use: 0, home: true, fuel: true, bought: [1, 1, 1, 1, 1, 1] },
  charcoal: { wait: false, use: 0, home: true, fuel: true, of: [{ any: ['timber', 'firewood'], share: 0.4 }], askers: [0, 0, 0, 1, 2, 2], bought: [1, 1, 1, 1, 1, 0] },
  clay: { wait: true, use: 0.05, bought: [1, 1, 1, 1, 1, 1] },
  stone: { wait: true, use: 0.2, asked: 0.1, bought: [1, 1, 1, 1, 1, 1] },
  glass_sand: { wait: true, use: 0.05, also: ['sand'], bought: [1, 1, 1, 1, 1, 1] },
  iron_ore: { wait: true, use: 0.1, bought: [1, 1, 1, 1, 1, 1] },
  precious_ore: { wait: true, use: 0.05, bought: [1, 1, 1, 1, 1, 1] },
  copper: { wait: true, use: 0 },
  gems: { wait: true, use: 0.1, asked: 0.05, bought: [1, 1, 1, 1, 1, 1] },
  salt: { wait: false, use: 1, bought: [1, 1, 1, 1, 1, 1] },
  yew_wood: { wait: true, use: 0.05, also: ['ash_wood'], bought: [1, 1, 1, 1, 1, 1] },
  reeds: { wait: true, use: 0.1, asked: 0.05, askers: [0, 0, 1, 0.25, 0, 0], bought: [1, 1, 1, 1, 1, 1] },
  sacred_wood: { wait: true, use: 0.02, asked: 0.03, rare: true, bought: [0, 0, 1, 0.5, 0.75, 1] },
  ritual_components: { wait: true, use: 0.02, asked: 0.03, rare: true, bought: [0, 0, 1, 0.5, 0.75, 1] },
  recovered_artefacts: { wait: true, use: 0.05, rare: true, bought: [1, 1, 1, 1, 1, 1] },
  rare_texts: { wait: true, use: 0.05, rare: true, askers: [0, 0, 0, 0, 1, 2], bought: [1, 1, 1, 1, 1, 1] },
  healing_waters: { wait: true, use: 0.1, rare: true, bought: [1, 1, 1, 1, 1, 1] },
  mineral_salts: { wait: true, use: 0.05, rare: true, bought: [1, 1, 1, 1, 1, 1] },
  alum: { wait: true, use: 0.05, rare: true, bought: [1, 1, 1, 1, 1, 1] },
  sulfur: { wait: true, use: 0.05, rare: true, bought: [1, 1, 1, 1, 1, 1] },
  hunting_trophies: { wait: true, use: 0.05, rare: true, bought: [1, 1, 1, 1, 1, 0.75] },
  dyes: { wait: true, use: 0.05, bought: [1, 1, 1, 1, 1, 1] },
  paper: { wait: true, use: 0.05, asked: 0.2, askers: [0, 1, 1, 4, 6, 15], bought: [1, 1, 1, 1, 1, 1] },
  incense: { wait: true, use: 0.05, asked: 0.1, askers: [0, 2, 2, 2, 3, 4], bought: [1, 1, 1, 1, 1, 1] },
  precious_metals: { wait: true, use: 0.1, asked: 0.2, of: [{ any: ['precious_ore'], share: 0.5 }], askers: [0, 0, 0, 1, 3, 2], bought: [1, 1, 1, 1, 1, 1] },
  bar_iron: { wait: true, use: 0.2, asked: 0.1, of: [{ any: ['iron_ore'], share: 0.3 }, { any: ['charcoal', 'coal'], share: 0.2 }], makers: [2, 0, 0, 1, 1, 1], askers: [0, 2, 0, 1, 1, 2], bought: [1, 1, 1, 1, 0, 0] },
  leather: { wait: true, use: 0.2, of: [{ any: ['raw_hides'], share: 0.5 }], bought: [1, 1, 1, 0, 0, 0] },
  linen: { wait: true, use: 0.4, asked: 0.3, home: true, of: [{ any: ['flax'], share: 0.4 }], askers: [1, 2, 4, 7, 11, 14], bought: [0.5, 0.5, 0.75, 1, 0.5, 0.5] },
  cloth: { wait: true, use: 3, home: true, of: [{ any: ['wool', 'flax'], share: 0.4 }], also: ['canvas'], askers: [0, 0, 0, 1, 1, 2], bought: [0.25, 0.25, 0.5, 1, 0, 0] },
  sawn_timber: { wait: true, use: 0.5, asked: 0.3, home: true, of: [{ any: ['timber'], share: 0.5 }], bought: [0, 0.25, 0.75, 1, 0, 0] },
  cut_stone: { wait: true, use: 0.2, asked: 0.2, of: [{ any: ['stone'], share: 0.3 }], askers: [0, 1, 1, 2, 3, 5], bought: [1, 1, 1, 1, 1, 1] },
  finished_cloth: { wait: true, use: 1, from: 'town', of: [{ any: ['cloth'], share: 0.6 }, { any: ['dyes'], share: 0.1 }], also: ['fine_cloth'], makers: [0, 0, 1, 1, 2, 2], bought: [0, 0, 0, 1, 0, 0] },
  rope: { wait: true, use: 0.2, asked: 0.1, home: true, of: [{ any: ['flax', 'reeds'], share: 0.4 }], askers: [0, 1, 2, 2, 4, 4], bought: [0, 0.25, 0.5, 1, 0, 0] },
  malt: { wait: true, use: 0.1, food: true, crop: true, of: [{ any: ['grain'], share: 0.75 }], bought: [1, 1, 1, 1, 1, 1] },
  flour: { wait: false, use: 24, home: true, food: true, crop: true, of: [{ any: ['grain'], share: 0.75 }], bought: [0, 0.25, 0, 0, 0, 0] },
  bread: { wait: false, use: 18, from: 'town', food: true, crop: true, of: [{ any: ['flour'], share: 0.7 }, { any: ['charcoal', 'firewood'], share: 0.05 }] },
  ale: { wait: true, use: 8, from: 'hamlet', home: true, food: true, crop: true, of: [{ any: ['malt', 'grain'], share: 0.3 }, { any: ['hops'], share: 0.05 }], also: ['beer'], bought: [0, 0.25, 0.5, 1, 0, 0] },
  meat: { wait: false, use: 8, from: 'village', home: true, food: true, of: [{ any: ['livestock'], share: 0.6 }], also: ['game_meat', 'waterfowl'], bought: [0, 0, 0.5, 0, 0, 0] },
  cheese: { wait: false, use: 3, home: true, food: true, also: ['dairy'], bought: [0, 0.25, 0.5, 1, 1, 0.75] },
  salted_fish: { wait: false, use: 1, from: 'village', food: true, of: [{ any: ['fish'], share: 0.5 }, { any: ['salt'], share: 0.2 }], bought: [0, 0, 1, 1, 1, 1] },
  wine: { wait: true, use: 1, from: 'town', food: true, ofCut: [{ any: ['grapes'], share: 1 }], bought: [0, 0, 0, 1, 1, 0] },
  vinegar: { wait: true, use: 0.1, from: 'village', bought: [0, 0, 1, 1, 1, 0] },
  tools: { wait: true, use: 2, home: true, of: [{ any: ['bar_iron'], share: 0.4 }, { any: ['charcoal', 'coal'], share: 0.1 }], also: ['metal_goods', 'nails'], makers: [0, 1, 1, 1, 1, 2], bought: [0, 0.25, 0, 0, 0, 0] },
  clothing: { wait: true, use: 5, from: 'town', of: [{ any: ['finished_cloth', 'cloth'], share: 0.5 }], also: ['livery'], makers: [0, 0, 1, 1, 3, 3], bought: [0, 0, 0, 1, 0, 0] },
  boots: { wait: true, use: 2, home: true, of: [{ any: ['leather'], share: 0.4 }], bought: [0, 0.25, 0, 0, 0, 0] },
  furniture: { wait: true, use: 1, home: true, of: [{ any: ['sawn_timber', 'timber'], share: 0.3 }], bought: [0, 0.25, 0, 0, 0, 0] },
  pottery: { wait: true, use: 0.6, home: true, of: [{ any: ['clay'], share: 0.1 }, { any: ['firewood', 'peat', 'charcoal'], share: 0.2 }], bought: [0, 0.25, 0.5, 1, 0, 0] },
  bricks: { wait: true, use: 0.5, from: 'village', of: [{ any: ['clay'], share: 0.1 }, { any: ['firewood', 'peat', 'coal', 'charcoal'], share: 0.3 }], also: ['roof_tiles'], bought: [0, 0, 1, 1, 0, 0] },
  barrels: { wait: true, use: 0.5, from: 'village', of: [{ any: ['sawn_timber', 'timber'], share: 0.3 }], bought: [0, 0, 1, 1, 0, 0] },
  candles: { wait: true, use: 1, asked: 0.4, home: true, of: [{ any: ['tallow', 'beeswax'], share: 0.5 }], askers: [1, 1, 5, 5, 10, 13], bought: [0, 0.5, 0.5, 1, 0, 0] },
  soap: { wait: true, use: 0.4, asked: 0.05, home: true, of: [{ any: ['tallow'], share: 0.4 }], bought: [0, 0.25, 0.5, 1, 0, 0] },
  herbal_remedies: { wait: false, use: 0.8, asked: 0.3, home: true, of: [{ any: ['herbs'], share: 0.3 }], also: ['medicines'], askers: [0, 1, 1, 2, 5, 6], bought: [0, 0.25, 0.5, 0, 0, 0] },
  glassware: { wait: true, use: 0.3, from: 'town', of: [{ any: ['glass_sand'], share: 0.1 }, { any: ['charcoal', 'coal', 'firewood'], share: 0.2 }], also: ['window_glass', 'glass', 'mirrors', 'decorative_glass'], makers: [0, 0, 2, 1, 1, 1], bought: [0, 0, 0, 1, 0, 0] },
  books: { wait: true, use: 0.3, from: 'town', of: [{ any: ['paper'], share: 0.3 }], makers: [0, 0, 0, 1, 2, 2], bought: [0, 0, 0, 1, 0, 0] },
  broadsheets: { wait: true, use: 0.05, from: 'town', of: [{ any: ['paper'], share: 0.3 }], bought: [0, 0, 0, 1, 1, 1] },
  jewellery: { wait: true, use: 0.6, from: 'town', of: [{ any: ['precious_metals'], share: 0.5 }, { any: ['gems'], share: 0.2 }], makers: [0, 0, 0, 1, 2, 3], bought: [0, 0, 0, 1, 0, 0] },
  decorative_items: { wait: true, use: 0.3, from: 'village', makers: [0, 0, 1, 1, 2, 3], bought: [0, 0, 1, 1, 0, 0] },
  arms: { wait: true, use: 0.1, asked: 0.5, of: [{ any: ['bar_iron'], share: 0.4 }, { any: ['charcoal', 'coal'], share: 0.1 }], makers: [0, 0, 1, 1, 2, 2], askers: [0, 1, 1, 3, 6, 9], bought: [1, 1, 0, 0.25, 0.5, 0.5] },
  fine_arms: { wait: true, use: 0.2, from: 'town', of: [{ any: ['bar_iron'], share: 0.2 }, { any: ['precious_metals'], share: 0.2 }], makers: [0, 0, 0, 0, 1, 2], bought: [0, 1, 1, 1, 0, 0.25] },
  hunting_equipment: { wait: true, use: 0.1, from: 'village', of: [{ any: ['bar_iron'], share: 0.2 }], bought: [0, 0, 1, 1, 1, 0] },
  bows: { wait: true, use: 0.2, asked: 0.05, of: [{ any: ['yew_wood'], share: 0.3 }, { any: ['feathers'], share: 0.05 }], also: ['arrows', 'crossbow_bolts'], bought: [1, 1, 1, 1, 0.75, 0.5] },
  reagents: { wait: true, use: 0.05, asked: 0.2, of: [{ any: ['herbs'], share: 0.3 }], askers: [0, 1, 1, 2, 2, 4], bought: [1, 1, 1, 1, 0.5, 1] },
  potions: { wait: true, use: 0.3, from: 'town', of: [{ any: ['herbs'], share: 0.3 }], bought: [0, 1, 1, 1, 0, 1] },
  alchemical_products: { wait: true, use: 0.1, from: 'town', of: [{ any: ['herbs'], share: 0.2 }, { any: ['sulfur', 'alum', 'mineral_salts'], share: 0.05 }], bought: [0, 0, 0, 1, 0, 1] },
  trained_horses: { wait: true, use: 0.4, from: 'hamlet', asked: 0.2, of: [{ any: ['livestock'], share: 0.4 }, { any: ['animal_feed'], share: 0.1 }], also: ['draft_horses'], askers: [0, 2, 1, 1, 3, 4], bought: [0, 1, 1, 1, 0, 0] },
  hunting_dogs: { wait: true, use: 0.05, from: 'hamlet', bought: [0, 1, 1, 1, 0, 0] },
  trained_falcons: { wait: true, use: 0.05, from: 'hamlet', bought: [0, 1, 1, 1, 0, 0] },
  river_craft: { wait: true, use: 0.2, from: 'village', of: [{ any: ['sawn_timber', 'timber'], share: 0.4 }, { any: ['rope'], share: 0.05 }], also: ['fishing_boats'], askers: [0, 0, 1, 1, 1, 2], bought: [0, 0, 1, 1, 1, 1] },
  ships: { wait: true, use: 0.3, from: 'town', of: [{ any: ['timber', 'sawn_timber'], share: 0.4 }, { any: ['bar_iron'], share: 0.1 }, { any: ['rope'], share: 0.05 }], also: ['coastal_craft'], bought: [0, 0, 0, 1, 1, 1] },
  maps: { wait: true, use: 0.1, from: 'town', of: [{ any: ['paper'], share: 0.2 }], bought: [0, 0, 0, 1, 0, 0] },
  extraplanar_goods: { wait: true, use: 0.05, from: 'town', makers: [0, 0, 0, 0, 2, 1], bought: [0, 0, 0, 1, 1, 1] },
});

/** The numbers of the account. */
export const GOODS_NUMBERS = frozen({
  /** What people use for warmth: one need that any fuel meets. */
  warmth: 5,
  /** The part of people's use that small places make at home, for the wares marked so. */
  home: [0.9, 0.8, 0.6, 0, 0, 0],
  /** How strongly a gap raises the price of a ware that can wait. For the rest it is 1. */
  waits: 0.83,
  /** An institution written for a smaller size counts this much, once for each size below. */
  outgrown: 0.25,
  /** An institution written for a bigger size counts this much. */
  oversized: 2,
  /** What the makers of a middle place make together, as a multiple of what is used. */
  makersMake: 1.1,
  /** Fields, pasture, woods and water: for each institution that works them, and where none does. */
  worked: 1.3, unworked: 0.75,
  /** A ground with a rare good. */
  rareGround: 3,
  /** A mine or a pit, for each institution that works it, in points by size. */
  dug: [12, 12, 10, 5, 2, 1],
  /** A ground's yield by its state. */
  yields: { sound: 1, rich: 1.5, half: 0.5, spent: 0.25 },
  /** The part of the need for grain that the country around carts in. */
  carts: [0, 0, 0.05, 0.2, 0.38, 0.52],
  /** The part of the grain that goes into malt and ale in a good year. */
  brewed: 0.15,
  /** The most that mills and bakers work beyond the need where the harvest leaves something over. */
  harvestPush: 1.5,
  /** What one institution that smuggles brings of what is missing where no road is open, and the most all bring. */
  smuggled: 0.08, smuggledMost: .15,
  /** The part of a year's use still in store when a siege begins, for the wares that can wait. */
  siegeStore: 0.5,
  /** What an institution asks of a ware that has no `asked` of its own. */
  askedElse: .05,
  /** The road: the part of a gap it fills, and what a ware costs that came by it, as a multiple of the local price. */
  roads: {
    open: { fills: 1, carriage: 1.5 },
    mountain_pass: { fills: 0.8, carriage: 1.75 },
    minor: { fills: 0.6, carriage: 2 },
    magic: { fills: 0.7, carriage: 2 },
    siege_sea: { fills: 0.3, carriage: 2.4 },
    siege_magic: { fills: 0.6, carriage: 2.4 },
    none: { fills: 0, carriage: 3 },
  },
  /** What a ware that is usually bought costs more than one made here, for the whole of it. */
  usuallyBought: .5,
  /** How much a surplus lowers a price where a road carries it away. Without a road it is 1. */
  surplusOnRoad: 0.37,
  /** The bounds of a price, as a multiple of the usual one. */
  cheapest: .5, dearest: 3,
  /** Where each of the seven words begins, cheapest first, and where the last one ends. */
  words: [0.5, 0.6, 0.88, 1.12, 1.35, 1.72, 2.45, 3],
  /** Less than this is nothing. */
  nothing: 1e-9,
  /** How strongly the number of institutions that offer a service moves its price, and the bounds of that number. */
  handsWeight: 0.4, fewestHands: .25, mostHands: 2,
  /** In the balance of a place: what a ware made of the harvest counts, and from which part of places a service is missed. */
  cropWeight: .25, commonFrom: .5,
  /** The trade lists: what is over of a ware for it to stay among what is sold, as a part of its demand, and that demand at the least; what is lacking of it
   *  for it to stay among what is bought. What fills them up: the least a place sells and buys of it, and the least surplus of grain; how long they get by size. */
  listSold: .08, listSoldOf: .05, listBought: .04, fillSold: .15, fillBought: .1, fillGrain: .05, listLengthSold: [3, 4, 7, 9, 12, 13], listLengthBought: [2, 3, 5, 9, 12, 13],
  /** From this size on a place with coin to spare buys luxuries. */
  luxuriesFrom: 3,
  /** Of 100 of what it eats: from here on a place feeds itself, and grain is no part of what it buys on the road. */
  feedsItself: 90,
  /** By size: the balance of goods and services of a middle place in calm times (from a hamlet up), and half the width in which eight of ten lie. */
  balanceTerm: .5, balanceMiddle: [2, -2.5, -15, -36.7, -21.9, -19.1], balanceHalfWidth: [6.4, 13.5, 9.7, 14.7, 20.4, 12.4],
  /** By size: what is added to that worth, in steps of prosperity. Where a handful of people live, little of what they sell turns into wealth. */
  balanceShift: [-.45, -.75, 0, 0, 0, 0],
  /** A crisis that makes a service wanted this many times over leaves nobody hands to spare. */
  askedByAll: 3,
  /** The least of a service that is left where what it can't do without is missing. */
  leastWork: .01,
  /** What an institution asks for: with less than this part of it there it is stopped, with less than the next it is short; and where at
   * least this part of what is there came from outside, it depends on trade. A mark names so many wares at most. */
  gone: .1, scant: .75, fromOutside: .75, waresNamed: 3,
  /** An input is why a ware is short where, with it whole, at least this part of the lack would be gone. */
  rootFrom: .5,
});

/** The institutions of trade by magic, by catalogue id. */
export const MAGIC_TRADE = frozen({ airship_docking_high_magic: true, planar_traders: true, planar_embassy: true, teleportation_circle: true });

/** The institutions that bring goods in past a closed road, by catalogue id. */
export const SMUGGLERS = frozen({ smuggling_network: true, smuggling_operation: true, smuggling_waypoint: true, underground_network: true, underground_city: true });

/** The institutions that stand for many crafts together: no single ware stops them. By catalogue id. */
export const MANY_CRAFTS = frozen({ craft_guilds_30_80: true, craft_guilds_100_150: true, luxury_goods_quarter: true, dungeon_delving_supply_district: true });

/** The grounds that give only what is dug out of them. */
export const DUG_GROUNDS = frozen({ iron_deposits: true, coal_deposits: true, stone_quarry: true, gemstone_deposits: true, precious_metals: true, salt_flats: true, desert_salt: true, glass_sand: true });

/**
 * What a crisis does to the wares.
 *   land, makes     what the land gives, what is made of a ware
 *   household       what people use of everything; people: of one ware
 *   army            what an army uses, of a year's use of the whole place
 *   arrivesAll      what still comes by road; arrives: of one ware
 *   wordUp          one word dearer than its shortage alone makes it, and always dearer than in quiet times
 *   aboveQuiet      always dearer than in quiet times
 *   failsHarvest    what is made of the harvest is dear because the harvest failed, not because people ask for more
 * @typedef {{ land?: number, makes?: Readonly<Record<string, number>>, household?: number, people?: Readonly<Record<string, number>>,
 *   army?: Readonly<Record<string, number>>, arrivesAll?: number, arrives?: Readonly<Record<string, number>>,
 *   wordUp?: ReadonlyArray<string>, aboveQuiet?: ReadonlyArray<string>, failsHarvest?: boolean }} CrisisGoods
 * @type {Readonly<Record<string, CrisisGoods>>}
 */
export const CRISIS_GOODS = frozen({
  under_siege: { land: 0.3, wordUp: ['grain', 'flour', 'bread', 'meat', 'fish', 'salt', 'firewood', 'peat', 'coal', 'charcoal'] },
  famine: { makes: { animal_feed: 0.4, hops: 0.4 }, people: { finished_cloth: 0.6, jewellery: 0.6, decorative_items: 0.6, wine: 0.6, cloth: 0.8, clothing: 0.8 }, arrives: { animal_feed: 0.5 }, wordUp: ['grain', 'flour', 'bread', 'meat', 'fish', 'cheese', 'animal_feed'], failsHarvest: true },
  wartime: { makes: { bar_iron: 1.5 }, army: { arms: 0.5, bows: 1, trained_horses: 0.5, linen: 0.5, herbal_remedies: 0.3 }, arrives: { bar_iron: 0.5, iron_ore: 0.5, arms: 0.5, tools: 0.7 }, wordUp: ['herbs', 'linen'], aboveQuiet: ['iron_ore', 'bar_iron', 'arms', 'tools'] },
  plague_onset: { people: { herbal_remedies: 2 }, arrivesAll: 0.7, wordUp: ['herbal_remedies', 'herbs', 'linen'] },
  occupied: { arrivesAll: 0.8, wordUp: ['grain', 'flour', 'bread', 'ale', 'meat'] },
  monster_pressure: { army: { arms: 0.25 }, arrivesAll: 0.75, wordUp: ['arms'] },
  slave_revolt: { land: 0.8 },
  mass_migration: { household: 1.15, wordUp: ['grain', 'flour', 'bread', 'meat', 'fish', 'cheese', 'firewood'] },
  politically_fractured: { arrivesAll: 0.85 },
  religious_conversion: { arrivesAll: 0.9 },
});

/**
 * The services of a middle place: how many institutions offer a kind (where any does), and the part of places that have one.
 * @type {Readonly<Record<string, { houses: ReadonlyArray<number>, common: ReadonlyArray<number> }>>}
 */
export const SERVICE_MIDDLES = frozen({
  animals: { houses: [1, 1, 1, 1, 1, 1], common: [0.25, 0.21, 0.06, 0.13, 0.63, 0.8] },
  auctions: { houses: [0, 0, 0, 1, 2, 2], common: [0, 0, 0, 1, 0.89, 1] },
  baths: { houses: [0, 0, 0, 1, 1, 1], common: [0, 0, 0, 0.18, 0.73, 0.95] },
  birth: { houses: [0, 0, 1, 1, 1, 1], common: [0, 0, 0.59, 0.61, 0.52, 0.84] },
  building: { houses: [0, 1, 1, 1, 1, 1], common: [0, 0.26, 0.85, 0.98, 0.8, 1] },
  burial: { houses: [1, 1, 1, 1, 1, 1], common: [1, 1, 1, 1, 1, 1] },
  childcare: { houses: [0, 0, 0, 1, 1, 1], common: [0, 0, 0, 0.03, 0.21, 0.01] },
  company: { houses: [0, 0, 0, 1, 1, 1], common: [0, 0, 0, 0.18, 0.85, 0.98] },
  credit_letters: { houses: [0, 0, 0, 1, 2, 1], common: [0, 0, 0, 0.58, 0.91, 0.89] },
  day_labor: { houses: [0, 1, 1, 1, 2, 2], common: [0, 0.54, 0.05, 0.39, 0.85, 0.99] },
  escorts: { houses: [0, 1, 1, 1, 2, 2], common: [0, 0.17, 0.15, 0.57, 1, 1] },
  exchange: { houses: [0, 0, 0, 1, 2, 3], common: [0, 0, 0, 0.15, 0.8, 0.99] },
  fighters: { houses: [0, 0, 0, 1, 2, 1], common: [0, 0, 0, 0.25, 1, 0.92] },
  forged_papers: { houses: [1, 0.25, 0, 1, 1, 1], common: [0.08, 0.01, 0, 0.11, 0.65, 0.91] },
  freight: { houses: [0, 1, 1, 2, 2, 2], common: [0, 0.05, 0.44, 0.58, 0.92, 0.56] },
  games: { houses: [0, 1, 1, 1, 1, 1], common: [0, 0.46, 0.84, 0.12, 0.6, 0.96] },
  guards: { houses: [0, 0, 1, 1, 1, 1], common: [0, 0, 0.03, 0.32, 0.58, 0.85] },
  guides: { houses: [0, 1, 1, 1, 3, 4], common: [0, 0.3, 0.69, 0.51, 0.95, 1] },
  healing: { houses: [0, 2, 2, 2, 2, 4], common: [0, 0.01, 1, 0.99, 0.94, 1] },
  horses: { houses: [0, 1, 1, 1, 2, 2], common: [0, 0.11, 0.3, 0.24, 0.74, 0.96] },
  insurance: { houses: [0, 1, 1, 1, 1, 1], common: [0, 0.05, 0.05, 0.08, 0.6, 0.41] },
  interpreters: { houses: [0, 0, 0, 0, 1, 1], common: [0, 0, 0, 0, 0.53, 0.93] },
  keeping: { houses: [0, 0, 0, 1, 1, 1], common: [0, 0, 0, 0.08, 0.7, 0.88] },
  killers: { houses: [0, 0, 0, 0, 1, 1], common: [0, 0, 0, 0, 0.15, 0.58] },
  law: { houses: [0, 2, 1, 1, 3, 2], common: [0, 0.01, 0.02, 0.61, 1, 1] },
  loans: { houses: [0, 0, 0, 1, 2, 1], common: [0, 0, 0, 0.14, 1, 0.88] },
  made_to_order: { houses: [0, 0, 1, 4, 9, 10], common: [0, 0, 0.72, 1, 1, 1] },
  magic_items: { houses: [0, 0, 0, 0, 1, 2], common: [0, 0, 0, 0, 0.57, 0.9] },
  magic_travel: { houses: [0, 0, 0, 1, 1, 2], common: [0, 0, 0, 0.02, 0.08, 0.09] },
  meals: { houses: [0, 1, 2, 2, 1, 0], common: [0, 0.46, 0.91, 1, 1, 0] },
  mediation: { houses: [0, 0, 0, 2, 1, 1], common: [0, 0, 0, 1, 0.91, 0.72] },
  mending: { houses: [0, 1, 1, 1, 2, 3], common: [0, 0.26, 0.66, 0.85, 0.93, 1] },
  messages: { houses: [0, 1, 0, 1, 2, 2], common: [0, 0.47, 0, 1, 0.63, 0.92] },
  minds: { houses: [0, 0, 0, 0, 0, 1], common: [0, 0, 0, 0, 0, 0.09] },
  monsters: { houses: [0, 1, 1, 1, 2, 2], common: [0, 0.17, 0.12, 0.32, 0.85, 0.98] },
  news: { houses: [0, 0, 0, 2, 1, 2], common: [0, 0, 0, 1, 0.76, 0.97] },
  passage: { houses: [0, 0, 2, 2, 2, 3], common: [0, 0, 0.4, 0.29, 0.4, 0.47] },
  pawn: { houses: [0, 1, 1, 1, 1, 1], common: [0, 0.1, 0.02, 0.1, 0.41, 0.57] },
  permits: { houses: [0, 2, 1, 3, 4, 5], common: [0, 0.01, 0.06, 1, 1, 1] },
  pilgrimage: { houses: [0, 0, 0, 0, 1, 2], common: [0, 0, 0, 0, 0.16, 0.91] },
  politics: { houses: [0, 0, 0, 1, 1, 1], common: [0, 0, 0, 0.06, 1, 0.23] },
  printing: { houses: [0, 0, 0, 1, 1, 1], common: [0, 0, 0, 0.02, 0.36, 0.11] },
  processing: { houses: [1, 1, 1, 4, 6, 6], common: [0.51, 0.49, 0.78, 1, 1, 1] },
  public_works: { houses: [0, 0, 0, 0, 1, 1], common: [0, 0, 0, 0, 0.53, 0.11] },
  rackets: { houses: [0, 1, 0, 1, 1, 1], common: [0, 0.06, 0, 0.62, 0.67, 0.97] },
  rooms: { houses: [0, 1, 1, 3, 3, 3], common: [0, 0.46, 0.58, 1, 1, 1] },
  safe_houses: { houses: [1, 1, 1, 1, 1, 1], common: [0.08, 0.08, 0.06, 0.11, 0.32, 0.62] },
  scribes: { houses: [0, 0, 1, 1, 1, 3], common: [0, 0, 0.02, 0.55, 0.44, 0.98] },
  secret_messages: { houses: [0, 0, 0, 0, 0, 1], common: [0, 0, 0, 0, 0, 0.11] },
  secrets: { houses: [0, 1, 1, 1, 2, 4], common: [0, 0.1, 0.19, 0.74, 0.91, 0.99] },
  seers: { houses: [0, 1, 1, 1, 1, 1], common: [0, 0.08, 0.23, 0.26, 0.49, 0.76] },
  shipwork: { houses: [0, 0, 1, 3, 3, 3], common: [0, 0, 0.28, 0.3, 0.38, 0.47] },
  shows: { houses: [0, 0, 1, 1, 4, 6], common: [0, 0, 0.06, 0.5, 1, 1] },
  skilled_hire: { houses: [0, 0, 0, 1, 1, 1], common: [0, 0, 0, 0.11, 0.89, 0.97] },
  slave_trade: { houses: [0, 0, 0, 0, 0, 1], common: [0, 0, 0, 0, 0, 0.02] },
  smith_repairs: { houses: [0, 1, 1, 1, 2, 2], common: [0, 0.24, 0.91, 0.92, 0.99, 1] },
  smuggling: { houses: [1, 1, 1, 1, 3, 4], common: [0.08, 0.08, 0.22, 0.23, 0.86, 0.98] },
  spells: { houses: [0, 1, 1, 1, 2, 3], common: [0, 0.08, 0.23, 0.35, 0.83, 0.95] },
  stabling: { houses: [0, 1, 1, 1, 1, 1], common: [0, 1, 1, 1, 0.56, 0.9] },
  storage: { houses: [0, 0, 0, 1, 1, 1], common: [0, 0, 0, 0.61, 1, 1] },
  teaching: { houses: [0, 2, 1, 2, 6, 8], common: [0, 0.01, 0.9, 1, 1, 1] },
  thieves: { houses: [1, 1, 1, 1, 1, 2], common: [0.04, 0.1, 0.19, 0.7, 0.67, 0.96] },
  trading: { houses: [0, 1, 1, 1, 3, 3], common: [0, 0.16, 0.05, 0.6, 1, 1] },
  training: { houses: [0, 0, 1, 1, 3, 3], common: [0, 0, 0.03, 0.23, 1, 1] },
  wards: { houses: [0, 0, 0, 0, 1, 2], common: [0, 0, 0, 0, 0.4, 0.9] },
});
