/**
 * domain/supply/supplyAccount.js: THE ONE ACCOUNT OF SUPPLY (SUPPLY ACCOUNT 1, unit A1; the chair's rulings E-90, E-91
 * and its ruling on A0).
 *
 * For a town given as plain values, it says who makes each good here, who takes it here, what must be brought in and
 * what is sold, and what state that leaves each house in. The engine will write its trade lists and states from it, the
 * page will draw it, and the laws test the record against it. It returns keys and closed states, never a sentence.
 *
 * A NEED FINDS ITS SOURCE IN THIS ORDER. At home: a sound ground that gives a member (a ground spent and lifted by magic
 * counts, marked; a deposit ground only where a house that wins it is at work, unit D); a house here at work and not short that makes it; a house here that does the work of a maker of it
 * that is not at work here (marked); a fact of the place, for a condition; `trade_access` is had exactly where the road
 * is open. Every member made at home is taken. Where none is made at home: the road, if open, brings in the FIRST
 * member of the list that can be carried, or gives the first service whose `reach` is `road`; a condition never comes
 * by the road. Else the need is unmet and the house is SHORT, and every cause is kept. A house that wins a ground needs
 * the ground (`wins`, any one serves), never the road.
 *
 * THE ONE RULE OF REACH: a house that is short, stopped or without a recipe hands nothing on. Worked to the greatest
 * fixed point from "every house with a recipe at work is sound", so two houses that feed each other and lack nothing
 * else stay sound.
 *
 * WHAT IS SOLD, MUST AND MAY (unit X, E-105 point 4 (c); the chair's line of 16:11 UTC). With the road open: MUST, a carried
 * good made here that NO ONE here takes, is sold (`noTaker`), and so is the crop of a town whose food is over (`foodOver`);
 * MAY, one that SOMEONE here takes (a house's need, use or want, or the townsfolk's, H1 among them), is used at home and
 * sold ONLY where the record's export list names it (`input.listed`; `soldBecause: 'listed'`), else held as `taken`. THE
 * BARS ON MAY: a good the townsfolk eat (the eat and alsoEat rows and the held foods) while the town is short or only fed
 * (`barFood`), and a good a taker here is short of (`barShort`), are in no pool and never sold. The output names each
 * town's pools (`must`, `may`, sorted; each good's `pool`): the engine step draws among MAY. With the road closed nothing
 * is sold and both pools are empty: used where taken, kept where not. A good a house makes TO ORDER (unit K2) is a home
 * source for every taker here and has no end of its own: never sold, and not made where none takes it; so are a good for
 * a house's own use and one won from land the record does not name (K3, K2 (c)): in no pool.
 *
 * A CLASS (a good marked `class: true`) is refused wherever a recipe or a ground names it, and listed. A house of the
 * town with no recipe is counted apart (`noRecipe`), never a source and never a taker.
 *
 * LIST P (the chair's rulings of 18:01 and 18:28 UTC): A LABEL THE ENGINE'S DEMAND PASS CHOSE (`input.factionWants`, read from the
 * record's own field) IS A WANT OF THE TOWNSFOLK for the goods the table names for it (`factionWants`), ordered as a need: met at
 * home where made, else brought in where the road is open (a thorp included), else done without; never a shortage. Its goods
 * are taken here. A label the table gives no goods, or does not hold, wants nothing.
 *
 * Pure: no randomness, no clock, no input changed; the same inputs give the same output to the byte (every list is
 * sorted). Imports the two data modules of supply and nothing else.
 */
import { SUPPLY_GOODS, CARRIED_KINDS, SUPPLY_FACTION_WANTS } from '../../data/supplyGoods.js';
import * as RECIPES_MODULE from '../../data/supplyRecipes.js';

/**
 * @typedef {'thorp' | 'hamlet' | 'village' | 'town' | 'city' | 'metropolis'} Tier
 * @typedef {'sound' | 'spent' | 'lifted' | 'liftedInPart'} GroundState
 * @typedef {{
 *   tier: Tier,
 *   houses: ReadonlyArray<{ id: string, at: 'work' | 'stopped' }>,
 *   grounds: ReadonlyArray<{ key: string, state: GroundState }>,
 *   place: ReadonlyArray<string>,
 *   road: 'open' | 'closed',
 *   food?: 'over' | 'short' | 'fed',
 *   listed?: ReadonlyArray<string>,
 *   factionWants?: ReadonlyArray<string>,
 * }} SupplyTownInput
 * @typedef {{
 *   needs: ReadonlyArray<ReadonlyArray<string>>, makes: ReadonlyArray<string>, doesWorkOf: ReadonlyArray<string>,
 *   uses?: ReadonlyArray<ReadonlyArray<string>>, wants?: ReadonlyArray<ReadonlyArray<string>>, wins?: ReadonlyArray<string>, tradeHouse?: boolean, deposit?: boolean, ownUse?: boolean, toOrder?: ReadonlyArray<string>,
 * }} RecipeLike
 * @typedef {{ kind: string, class?: boolean, reach?: 'here' | 'road' }} GoodLike
 * @typedef {{ gives: ReadonlyArray<string>, standsInFor: ReadonlyArray<string> }} GroundLike
 * @typedef {{ key: string, goods: ReadonlyArray<string>, buys: boolean, tiers: ReadonlyArray<Tier>, want?: boolean, gather?: boolean }} HouseholdNeed
 * @typedef {{
 *   recipes: Readonly<Record<string, RecipeLike>>, goods: Readonly<Record<string, GoodLike>>,
 *   grounds: Readonly<Record<string, GroundLike>>, placeGives: Readonly<Record<string, ReadonlyArray<string>>>,
 *   households: ReadonlyArray<HouseholdNeed>,
 *   factionWants?: Readonly<Record<string, ReadonlyArray<string>>>,
 * }} SupplyTables
 * @typedef {{ kind: 'ground' | 'house' | 'place' | 'road', key: string, ground?: 'unnamed' }} Source
 */

const ALL_TIERS = /** @type {ReadonlyArray<Tier>} */ (Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']));
const CITY_UP = /** @type {ReadonlyArray<Tier>} */ (Object.freeze(['city', 'metropolis']));
const TOWN_UP = /** @type {ReadonlyArray<Tier>} */ (Object.freeze(['town', 'city', 'metropolis']));
const BELOW_TOWN = /** @type {ReadonlyArray<Tier>} */ (Object.freeze(['thorp', 'hamlet', 'village']));
/** @param {Tier} t @returns {ReadonlyArray<Tier>} */
const only = (t) => Object.freeze([t]);

/**
 * THE HOUSEHOLDS OF THE TOWN (the chair's ruling (e) on A0), a taker named `households`. `buys: true`: a NEED, brought
 * in where not made here and the road is open, short where it is closed. `buys: false`: a USE (the chair's ruling of
 * 06:50 UTC, point 4), taken where made here, never brought in, never a shortage, never a cause. The order of a list is what is bought first.
 * UNIT H (E-104 point 4 (h) and (i)): `want: true`, A WANT OF THE TOWNSFOLK (K5's shape: taken at home where made, brought
 * in where the road is open and none is made here, a thorp included, done without where it is closed; never a shortage):
 * wear and metal goods at every tier, each tier's goods READ from the engine's own `economy/tradeGoods.js ::
 * UPGRADE_GOODS_BY_TIER` through the goods' table (thorp "Metal tools", "Cloth"; hamlet "Metal goods", "Quality cloth";
 * village "Metal goods", "Specialized tools", "Quality cloth and clothing"), but "Quality" NOT taken into fine cloth below
 * a town (JUDGED; the chair's correction of 15:49 UTC: a hamlet's and a village's wear is plain cloth, and clothing in a
 * village; fine cloth stays the great houses' want; the goods' table is unchanged); from the town up that table names
 * none, and the rows are the account's own before H (JUDGED). `gather: true`, FUEL BELOW A TOWN: gathered from the land around unless
 * made here (`met: 'gathered'`, marked; no good on a list, never short); from the town up burn is a need that buys,
 * firewood first.
 * @type {ReadonlyArray<HouseholdNeed>}
 */
export const HOUSEHOLD_NEEDS = Object.freeze([
  Object.freeze({ key: 'eat', goods: Object.freeze(['grain', 'flour', 'bread', 'fish', 'meat', 'game_meat']), buys: true, tiers: ALL_TIERS }),
  Object.freeze({ key: 'salt', goods: Object.freeze(['salt']), buys: true, tiers: ALL_TIERS }),
  Object.freeze({ key: 'metalGoods', goods: Object.freeze(['tools']), buys: false, want: true, tiers: only('thorp') }),
  Object.freeze({ key: 'metalGoods', goods: Object.freeze(['metal_goods']), buys: false, want: true, tiers: only('hamlet') }),
  Object.freeze({ key: 'metalGoods', goods: Object.freeze(['metal_goods', 'tools']), buys: false, want: true, tiers: only('village') }),
  Object.freeze({ key: 'metalGoods', goods: Object.freeze(['metal_goods', 'tools']), buys: false, want: true, tiers: TOWN_UP }),
  Object.freeze({ key: 'buildingWood', goods: Object.freeze(['timber', 'sawn_timber']), buys: true, tiers: CITY_UP }),
  Object.freeze({ key: 'wear', goods: Object.freeze(['cloth']), buys: false, want: true, tiers: only('thorp') }),
  Object.freeze({ key: 'wear', goods: Object.freeze(['cloth']), buys: false, want: true, tiers: only('hamlet') }),
  Object.freeze({ key: 'wear', goods: Object.freeze(['cloth', 'clothing']), buys: false, want: true, tiers: only('village') }),
  Object.freeze({ key: 'wear', goods: Object.freeze(['clothing', 'cloth']), buys: false, want: true, tiers: TOWN_UP }),
  Object.freeze({ key: 'burn', goods: Object.freeze(['firewood', 'peat', 'charcoal', 'coal']), buys: false, gather: true, tiers: BELOW_TOWN }),
  Object.freeze({ key: 'burn', goods: Object.freeze(['firewood', 'peat', 'charcoal', 'coal']), buys: true, tiers: TOWN_UP }),
  // LIST W (the chair, 16:48 UTC): dried fruit, eggs, fruit, preserved meat and mead struck: made nowhere, a use that never fired.
  Object.freeze({ key: 'alsoEat', goods: Object.freeze(['dates', 'dairy', 'cheese', 'salted_fish', 'honey', 'waterfowl']), buys: false, tiers: ALL_TIERS }),
  Object.freeze({ key: 'drink', goods: Object.freeze(['ale', 'beer', 'wine']), buys: false, tiers: ALL_TIERS }),
]);

/**
 * THE FOOD GOODS HELD unless the town grows more than it eats (`food: 'over'`): used here, never sold (the chair's ruling
 * of 07:12 UTC on the held set: a surplus of the crop, and a food made of the crop or the herd, sold only where over; the
 * catch, the wild and milled flour keep their own rule, so flour, fish, game meat, salted fish, honey, fruit, eggs, wine
 * and meat are sold by the end of a made good). The goods `domain/foodSurplus.js` holds by name, its classes aside, and
 * preserved meat (named by that file's header); its condition by line is dropped. A join test holds the two together.
 */
export const FOOD_HELD = Object.freeze(['ale', 'beer', 'bread', 'cheese', 'dairy', 'dates', 'dried_fruit', 'grain', 'malt', 'mead', 'preserved_meat']);

/**
 * THE CROP OF A TOWN THAT GROWS MORE THAN IT EATS (the chair's ruling of 07:22 UTC, point 2): where `food` is `over` and
 * the road is open, these, made here, are SOLD though a house works them (`soldBecause: 'foodOver'`). The goods
 * `domain/foodSurplus.js` names as a surplus of the crop (`isFoodSurplusGood`), its classes aside; a join test holds them.
 */
export const FOOD_CROP = Object.freeze(['dates', 'grain']);

/** The three food inputs; any other, or none, is refused (the chair's ruling of 07:22 UTC, point 3). */
export const FOOD_INPUTS = Object.freeze(['over', 'short', 'fed']);

/** The taker id of the households. */
export const HOUSEHOLDS = 'households';

/** The tables as the data modules hold them today. @type {SupplyTables} */
export const SUPPLY_TABLES = Object.freeze({
  recipes: /** @type {any} */ (RECIPES_MODULE).SUPPLY_RECIPES,
  goods: /** @type {any} */ (SUPPLY_GOODS),
  grounds: /** @type {any} */ (RECIPES_MODULE).SUPPLY_GROUNDS,
  placeGives: /** @type {any} */ (RECIPES_MODULE).SUPPLY_PLACE_GIVES ?? {},
  households: HOUSEHOLD_NEEDS,
  factionWants: SUPPLY_FACTION_WANTS,
});

/** The code-point order of two strings (no locale: the same on every device). @param {string} x @param {string} y */
const byCode = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
/** @param {ReadonlyArray<string>} list @returns {string[]} */
const sorted = (list) => [...new Set(list)].sort();
/** @param {Record<string, unknown>} o @param {string} k */
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/**
 * THE ACCOUNT.
 * @param {SupplyTownInput} input
 * @param {SupplyTables} [tables]
 */
export function supplyAccount(input, tables = SUPPLY_TABLES) {
  if (!input || !FOOD_INPUTS.includes(/** @type {any} */ (input.food))) throw new Error(`supplyAccount: the input's food must be one of ${FOOD_INPUTS.join(', ')}`);
  const { recipes, goods, grounds: groundTable, placeGives, households } = tables;
  const roadOpen = input.road === 'open';
  const place = new Set(input.place);
  /** @param {string} g */
  const kindOf = (g) => (own(goods, g) ? goods[g].kind : null);
  /** @param {string} g */
  const isClass = (g) => own(goods, g) && goods[g].class === true;
  /** @param {string} g */
  const carried = (g) => CARRIED_KINDS.includes(/** @type {any} */ (kindOf(g)));
  /** @param {string} g */
  const overRoadService = (g) => kindOf(g) === 'service' && own(goods, g) && goods[g].reach === 'road';
  /**
   * K1 (the chair's ruling of 09:03 UTC): a need NOT CARRIED, none of whose members can come by the road (each a condition,
   * or a service whose reach is `here`), and none `trade_access` (a need of the road itself). Unmet, it STRAINS a house and
   * does not stop it. @param {{ goods: string[], wins?: boolean, use?: boolean }} n
   */
  const notCarried = (n) => !n.wins && !n.use && !n.goods.includes('trade_access')
    && n.goods.every((g) => kindOf(g) === 'condition' || (kindOf(g) === 'service' && !overRoadService(g)));

  /** @type {{ house: string, field: string, good: string }[]} */
  const refused = [];

  // The grounds here, and what each gives (a class refused).
  /** @type {Map<string, GroundState>} */
  const groundState = new Map();
  for (const g of input.grounds) groundState.set(g.key, g.state);
  const groundKeys = sorted([...groundState.keys()]);
  /** @param {string} key */
  const groundUsable = (key) => { const s = groundState.get(key); return s === 'sound' || s === 'lifted' || s === 'liftedInPart'; };
  /** @param {string} key @returns {string[]} */
  const givesOf = (key) => {
    const row = own(groundTable, key) ? groundTable[key] : null;
    return row ? row.gives.filter((g) => !isClass(g)) : [];
  };
  for (const key of groundKeys) {
    const row = own(groundTable, key) ? groundTable[key] : null;
    for (const g of row ? row.gives : []) if (isClass(g)) refused.push({ house: `ground:${key}`, field: 'gives', good: g });
  }

  // The houses: their recipes, a class refused in a need or an output.
  const houseIds = sorted(input.houses.map((h) => h.id));
  /** @type {Map<string, 'work' | 'stopped'>} */
  const at = new Map();
  for (const h of input.houses) at.set(h.id, at.get(h.id) === 'stopped' ? 'stopped' : h.at);
  /** @type {Map<string, { needs: string[][], uses: string[][], wants: string[][], makes: string[], toOrder: string[], doesWorkOf: string[], wins: string[], tradeHouse: boolean, deposit: boolean, ownUse: boolean }>} */
  const recipeOf = new Map();
  for (const id of houseIds) {
    if (!own(recipes, id)) continue;
    const r = recipes[id];
    const needs = [];
    for (const need of r.needs) {
      for (const g of need) if (isClass(g)) refused.push({ house: id, field: 'needs', good: g });
      const kept = need.filter((g) => !isClass(g));
      if (kept.length > 0) needs.push(kept);
    }
    const uses = [];
    for (const use of r.uses || []) {
      for (const g of use) if (isClass(g)) refused.push({ house: id, field: 'uses', good: g });
      const kept = use.filter((g) => !isClass(g));
      if (kept.length > 0) uses.push(kept);
    }
    const wants = [];
    for (const want of r.wants || []) {
      for (const g of want) if (isClass(g)) refused.push({ house: id, field: 'wants', good: g });
      const kept = want.filter((g) => !isClass(g));
      if (kept.length > 0) wants.push(kept);
    }
    for (const g of r.makes) if (isClass(g)) refused.push({ house: id, field: 'makes', good: g });
    for (const g of r.toOrder || []) if (isClass(g)) refused.push({ house: id, field: 'toOrder', good: g });
    recipeOf.set(id, {
      needs, uses, wants, makes: r.makes.filter((g) => !isClass(g)), toOrder: (r.toOrder || []).filter((g) => !isClass(g)), doesWorkOf: [...r.doesWorkOf], wins: [...(r.wins || [])], tradeHouse: r.tradeHouse === true, deposit: r.deposit === true, ownUse: r.ownUse === true,
    });
  }
  const noRecipe = houseIds.filter((id) => !recipeOf.has(id));
  // LIST P: the labels the record holds that the table gives goods, each a want of the townsfolk (a class refused).
  const wantTable = tables.factionWants || {};
  const factionRows = sorted(input.factionWants || []).filter((l) => own(wantTable, l))
    .map((l) => ({ label: l, goods: wantTable[l].filter((g) => !isClass(g)) })).filter((w) => w.goods.length > 0);
  /** The goods a house standing at work here, or the households, list in a need, a use or a want (K2). */
  const takenHere = new Set([
    ...houseIds.filter((id) => recipeOf.has(id) && at.get(id) === 'work').flatMap((id) => {
      const r = /** @type {NonNullable<ReturnType<typeof recipeOf.get>>} */ (recipeOf.get(id));
      return [...r.needs.flat(), ...r.uses.flat(), ...r.wants.flat()];
    }),
    ...households.filter((h) => h.tiers.includes(input.tier)).flatMap((h) => h.goods),
    ...factionRows.flatMap((w) => w.goods),
  ]);
  /**
   * What a house makes HERE: its `makes`, and every carried good that a ground it wins gives here, sound or lifted (the
   * chair's ruling of 06:59 UTC, point 1). @param {string} id @returns {string[]}
   */
  const makesHere = (id) => {
    const r = /** @type {NonNullable<ReturnType<typeof recipeOf.get>>} */ (recipeOf.get(id));
    if (onUnnamedLand(id)) return sorted([...r.makes, ...unnamedGoodsOf(id)]);
    if (!r.wins.some(groundUsable)) {
      // Unit S: on a named ground that stands in for one of its own, the goods the two grounds share.
      const ownGives = new Set(r.wins.flatMap((k) => (own(groundTable, k) ? groundTable[k].gives : [])));
      return sorted([...r.makes, ...standInsOf(id).flatMap((k) => givesOf(k).filter((g) => carried(g) && ownGives.has(g)))]);
    }
    return sorted([...r.makes, ...r.wins.filter(groundUsable).flatMap((k) => givesOf(k).filter(carried))]);
  };
  /**
   * UNIT S (the chair's ruling of 10:54 UTC): the named grounds here, usable, that stand in for one of a winner's own
   * grounds (`standsInFor`), its own aside. @param {string} id @returns {string[]}
   */
  const standInsOf = (id) => {
    const r = /** @type {NonNullable<ReturnType<typeof recipeOf.get>>} */ (recipeOf.get(id));
    return groundKeys.filter((k) => !r.wins.includes(k) && groundUsable(k) && own(groundTable, k) && groundTable[k].standsInFor.some((w) => r.wins.includes(w)));
  };
  /**
   * K2 (the chair's ruling of 09:03 UTC): A HOUSE THAT WORKS THE LIVING LAND (`wins`, and no `deposit: true`) WORKS IT WHERE
   * THE RECORD NAMES NONE OF ITS GROUNDS, in any state, nor a ground that stands in for one: its home ground is the first of
   * its `wins`, from which it wins exactly the goods a house or the households here take (a need, a use or a want of a
   * house standing at work, or a row of the households). Those goods are never sold. Settled inside the fixed point:
   * what the town takes is read from the lists of the houses standing, which the fixed point does not change.
   * @param {string} id
   */
  const onUnnamedLand = (id) => {
    const r = recipeOf.get(id);
    if (!r || r.wins.length === 0 || r.deposit) return false;
    if (r.wins.some((k) => groundState.has(k))) return false;
    return !groundKeys.some((g) => own(groundTable, g) && groundTable[g].standsInFor.some((k) => r.wins.includes(k)));
  };
  /** @param {string} id @returns {string[]} */
  const unnamedGoodsOf = (id) => {
    const home = /** @type {NonNullable<ReturnType<typeof recipeOf.get>>} */ (recipeOf.get(id)).wins[0];
    const row = own(groundTable, home) ? groundTable[home] : null;
    return row ? row.gives.filter((g) => !isClass(g) && takenHere.has(g)) : [];
  };
  /** The maker ids of a good in the whole recipe table (for a stand-in). @param {string} g */
  const tableMakersOf = (g) => Object.keys(recipes).filter((id) => recipes[id].makes.includes(g));
  /**
   * UNIT D (E-105 point 2 (a)): A DEPOSIT GROUND (one that a recipe of the table marked `deposit` wins) GIVES ONLY WHERE A
   * HOUSE THAT WINS IT STANDS AT WORK here (sound in the fixed point); else it lies unworked, law 5's lawful class, and
   * nothing of it is on any list. The living land gives with no house, to the townsfolk's own hands. Monotone: the gift
   * falls only as the sound houses fall, and a winner's own need of its ground reads the ground's state, never the gift.
   */
  const depositGrounds = new Set(Object.values(recipes).filter((r) => r.deposit === true).flatMap((r) => [...(r.wins || [])]));
  /** @param {string} key @param {Set<string>} sound */
  const groundGives = (key, sound) => groundUsable(key)
    && (!depositGrounds.has(key) || houseIds.some((id) => sound.has(id) && /** @type {any} */ (recipeOf.get(id)).wins.includes(key)));

  /**
   * The home sources of one member, given the houses now sound.
   * @param {string} g @param {string} self @param {Set<string>} sound
   * @returns {{ from: Source, mark: string | null }[]}
   */
  const homeSources = (g, self, sound) => {
    /** @type {{ from: Source, mark: string | null }[]} */
    const out = [];
    for (const key of groundKeys) {
      if (!groundGives(key, sound) || !givesOf(key).includes(g)) continue;
      const s = groundState.get(key);
      const row = own(groundTable, key) ? groundTable[key] : null;
      const standsIn = !!row && row.standsInFor.some((other) => !groundUsable(other) && givesOf(other).includes(g)
        || (!groundState.has(other) && own(groundTable, other) && groundTable[other].gives.includes(g)));
      out.push({ from: { kind: 'ground', key }, mark: s === 'lifted' ? 'lifted' : s === 'liftedInPart' ? 'liftedInPart' : standsIn ? 'groundStandIn' : null });
    }
    for (const id of houseIds) {
      if (id === self || !sound.has(id)) continue;
      const r = /** @type {NonNullable<ReturnType<typeof recipeOf.get>>} */ (recipeOf.get(id));
      // UNIT K2 (E-111 point 2 (b)): a good it makes TO ORDER is a home source for every taker here, as one it makes.
      if (makesHere(id).includes(g) || r.toOrder.includes(g)) out.push({ from: { kind: 'house', key: id }, mark: null });
      else if (r.doesWorkOf.some((y) => !sound.has(y) && tableMakersOf(g).includes(y))) out.push({ from: { kind: 'house', key: id }, mark: 'houseStandIn' });
    }
    if (g === 'trade_access') { if (roadOpen) out.push({ from: { kind: 'place', key: 'road' }, mark: null }); }
    // A condition the place gives; and unit F (the chair, 11:01 UTC): a carried good the place's table names (fish).
    else for (const fact of (own(placeGives, g) ? placeGives[g] : [])) if (place.has(fact)) out.push({ from: { kind: 'place', key: fact }, mark: null });
    return out;
  };

  /**
   * One need resolved. `wins`: the need of a ground. `buys`: false for a household's row that never buys.
   * @param {string[]} need @param {string} self @param {Set<string>} sound @param {{ wins?: boolean, buys?: boolean, want?: boolean }} [opt]
   */
  const resolve = (need, self, sound, opt = {}) => {
    /** @type {{ good: string, from: Source }[]} */
    const taken = [];
    /** @type {string[]} */
    const marks = [];
    if (opt.wins) {
      if (onUnnamedLand(self)) return { met: 'home', taken: [{ good: need[0], from: /** @type {Source} */ ({ kind: 'ground', key: need[0], ground: 'unnamed' }) }], marks: ['unnamedGround'] };
      for (const key of need) if (groundUsable(key)) {
        taken.push({ good: key, from: { kind: 'ground', key } });
        const s = groundState.get(key);
        if (s === 'lifted' || s === 'liftedInPart') marks.push(s);
      }
      // Unit S: none of its own usable, a named ground that stands in for one of them is taken, marked groundStandIn.
      if (taken.length === 0) for (const key of standInsOf(self)) { taken.push({ good: key, from: { kind: 'ground', key } }); marks.push('groundStandIn'); }
      return { met: taken.length > 0 ? 'home' : 'unmet', taken, marks };
    }
    for (const g of need) for (const src of homeSources(g, self, sound)) {
      taken.push({ good: g, from: src.from });
      if (src.mark) marks.push(src.mark);
    }
    if (taken.length > 0) return { met: 'home', taken, marks };
    if (opt.buys === false) return { met: 'without', taken, marks };
    // K5 (the chair's ruling of 09:03 UTC): A WANT, not made here, is brought in where the road is open (the first member
    // that can be carried); where it is closed the house does without: no shortage, no cause, no change of state.
    // UNIT T (E-101 point 8 (g)): A WANT IS NOT BROUGHT IN TO A THORP: there it is met at home or done without (the
    // engine brings no finished good of its demand table in below a hamlet, each category's `minTier`).
    if (opt.want) {
      // UNIT H: the townsfolk's own wants ARE brought in to a thorp; a house's are not (unit T kept for a house).
      const first = roadOpen && (input.tier !== 'thorp' || self === HOUSEHOLDS) ? need.find(carried) : undefined;
      if (first) return { met: 'broughtIn', taken: [{ good: first, from: /** @type {Source} */ ({ kind: 'road', key: 'road' }) }], marks: ['broughtIn'] };
      return { met: 'wantUnmet', taken, marks };
    }
    if (roadOpen) {
      const first = need.find(carried);
      if (first) return { met: 'broughtIn', taken: [{ good: first, from: /** @type {Source} */ ({ kind: 'road', key: 'road' }) }], marks: ['broughtIn'] };
      const service = need.find(overRoadService);
      if (service) return { met: 'overRoad', taken: [{ good: service, from: /** @type {Source} */ ({ kind: 'road', key: 'road' }) }], marks: ['overRoad'] };
    }
    return { met: 'unmet', taken, marks };
  };

  /** The needs of a house as resolved, `wins` first. @param {string} id @param {Set<string>} sound */
  const needsOf = (id, sound) => {
    const r = /** @type {NonNullable<ReturnType<typeof recipeOf.get>>} */ (recipeOf.get(id));
    const out = [];
    if (r.wins.length > 0) out.push({ goods: [...r.wins], wins: true, use: false, ...resolve(r.wins, id, sound, { wins: true }) });
    for (const need of r.needs) out.push({ goods: [...need], wins: false, use: false, ...resolve(need, id, sound) });
    for (const use of r.uses) out.push({ goods: [...use], wins: false, use: true, ...resolve(use, id, sound, { buys: false }) });
    for (const want of r.wants) out.push({ goods: [...want], wins: false, use: false, want: true, ...resolve(want, id, sound, { want: true }) });
    return out;
  };

  // THE FIXED POINT.
  const sound = new Set(houseIds.filter((id) => recipeOf.has(id) && at.get(id) === 'work'));
  for (let changed = true; changed;) {
    changed = false;
    for (const id of houseIds) {
      if (!sound.has(id)) continue;
      if (needsOf(id, sound).some((n) => n.met === 'unmet' && !notCarried(n))) { sound.delete(id); changed = true; }
    }
  }

  /** The candidates here that could have met a member but are short or stopped. @param {string[]} need @param {string} self */
  const troubledCandidates = (need, self) => houseIds.filter((id) => id !== self && recipeOf.has(id) && !sound.has(id)
    && need.some((g) => { const r = /** @type {NonNullable<ReturnType<typeof recipeOf.get>>} */ (recipeOf.get(id)); return r.makes.includes(g) || r.toOrder.includes(g) || r.doesWorkOf.some((y) => tableMakersOf(g).includes(y)); }));

  // THE HOUSES, final.
  /** @type {Record<string, any>} */
  const houses = {};
  /** @type {{ house: string, need: number, kind: string, good: string, from: string | null, chain: string[] }[]} */
  const causes = [];
  /** @type {Map<string, 'own' | 'inherited' | 'both' | null>} */
  const causeOf = new Map();
  /** @type {Map<string, ReturnType<typeof needsOf>>} */
  const finalNeeds = new Map();
  for (const id of houseIds) if (recipeOf.has(id) && at.get(id) === 'work') finalNeeds.set(id, needsOf(id, sound));

  /** The chain from a house back to its first cause (the first troubled source at each step, in id order). @param {string} id @param {Set<string>} seen @returns {string[]} */
  const chainFrom = (id, seen) => {
    if (seen.has(id)) return [id];
    seen.add(id);
    if (at.get(id) === 'stopped') return [id];
    const needs = finalNeeds.get(id) || [];
    for (const n of needs) {
      if (n.met !== 'unmet' || n.wins) continue;
      const cands = troubledCandidates(n.goods, id);
      if (cands.length > 0) return [id, ...chainFrom(cands[0], seen)];
    }
    return [id];
  };

  /** @param {string} id @param {ReturnType<typeof needsOf>} needs */
  const causesFor = (id, needs) => {
    let ownCause = false, inherited = false;
    needs.forEach((n, i) => {
      if (n.met !== 'unmet') return;
      const before = causes.length;
      if (n.wins) {
        const here = n.goods.filter((k) => groundState.has(k));
        // UNIT S2 (E-111 point 2 (c)): none of its own named, a named stand-in that is spent reads as its own spent ground.
        const spentStandIns = here.length > 0 ? [] : groundKeys.filter((k) => !n.goods.includes(k) && !groundUsable(k)
          && own(groundTable, k) && groundTable[k].standsInFor.some((w) => n.goods.includes(w)));
        if (here.length > 0) for (const k of here) causes.push({ house: id, need: i, kind: 'groundSpent', good: k, from: k, chain: [id] });
        else if (spentStandIns.length > 0) for (const k of spentStandIns) causes.push({ house: id, need: i, kind: 'groundSpent', good: k, from: k, chain: [id] });
        else causes.push({ house: id, need: i, kind: 'noGround', good: n.goods[0], from: null, chain: [id] });
        ownCause = true;
        // UNIT C (E-113 point 2 (d)): the need on its own ground carries its causes, as every other need does.
        /** @type {any} */ (n).causes = causes.slice(before).map((_, k) => before + k);
        return;
      }
      const firstCarried = n.goods.find(carried);
      if (/** @type {any} */ (n).foodShort) causes.push({ house: id, need: i, kind: 'foodShort', good: 'grain', from: null, chain: [id] });
      if (!roadOpen && n.goods.includes('trade_access')) causes.push({ house: id, need: i, kind: 'noRoad', good: 'trade_access', from: null, chain: [id] });
      else if (firstCarried && !roadOpen) causes.push({ house: id, need: i, kind: 'noRoad', good: firstCarried, from: null, chain: [id] });
      else if (!firstCarried) causes.push({ house: id, need: i, kind: 'notCarried', good: n.goods[0], from: null, chain: [id] });
      for (const key of groundKeys) {
        if (groundUsable(key)) continue;
        const g = n.goods.find((m) => own(groundTable, key) && groundTable[key].gives.includes(m));
        if (g) causes.push({ house: id, need: i, kind: 'groundSpent', good: g, from: key, chain: [id] });
      }
      const cands = troubledCandidates(n.goods, id);
      for (const c of cands) {
        const g = /** @type {string} */ (n.goods.find((m) => { const r = /** @type {NonNullable<ReturnType<typeof recipeOf.get>>} */ (recipeOf.get(c)); return r.makes.includes(m) || r.toOrder.includes(m) || r.doesWorkOf.some((y) => tableMakersOf(m).includes(y)); }));
        causes.push({ house: id, need: i, kind: at.get(c) === 'stopped' ? 'stopped' : 'inherited', good: g, from: c, chain: [id, ...chainFrom(c, new Set([id]))] });
      }
      const madeAnywhere = n.goods.some((g) => groundKeys.some((k) => own(groundTable, k) && groundTable[k].gives.includes(g))
        || houseIds.some((h) => recipeOf.has(h) && (/** @type {any} */ (recipeOf.get(h)).makes.includes(g) || /** @type {any} */ (recipeOf.get(h)).toOrder.includes(g))));
      if (!madeAnywhere) causes.push({ house: id, need: i, kind: 'noMaker', good: n.goods[0], from: null, chain: [id] });
      if (cands.length > 0) inherited = true; else ownCause = true;
      /** @type {any} */ (n).causes = causes.slice(before).map((_, k) => before + k);
    });
    return ownCause && inherited ? 'both' : ownCause ? 'own' : inherited ? 'inherited' : null;
  };

  for (const id of houseIds) {
    if (!recipeOf.has(id)) { houses[id] = { state: 'noRecipe', marks: [], cause: null, needs: [], makes: [] }; continue; }
    if (at.get(id) === 'stopped') { houses[id] = { state: 'stopped', marks: [], cause: null, needs: [], makes: [] }; continue; }
    const needs = /** @type {ReturnType<typeof needsOf>} */ (finalNeeds.get(id));
    const isSound = sound.has(id);
    const strained = isSound && needs.some((n) => n.met === 'unmet');
    const cause = isSound && !strained ? null : causesFor(id, needs);
    causeOf.set(id, cause);
    houses[id] = {
      state: strained ? 'strained' : isSound ? 'sound' : 'short',
      marks: sorted(needs.flatMap((n) => n.marks)),
      cause,
      needs: needs.map((n) => ({ goods: n.goods, wins: n.wins, use: n.use, want: /** @type {any} */ (n).want === true, met: n.met, taken: sortTaken(n.taken), causes: /** @type {any} */ (n).causes || [] })),
      makes: isSound ? makesHere(id) : [],
    };
  }

  // THE HOUSEHOLDS.
  const foodShort = input.food === 'short';
  const hhNeeds = households.filter((h) => h.tiers.includes(input.tier)).map((h) => {
    const n = { key: h.key, label: /** @type {string | undefined} */ (undefined), buys: h.buys, goods: [...h.goods], wins: false, use: !h.buys && !h.want, want: h.want === true, foodShort: false, ...resolve([...h.goods], HOUSEHOLDS, sound, h.want ? { want: true } : { buys: h.buys }) };
    // UNIT H (ii): fuel below a town, not made here, is gathered from the land around: a line with its cause, no good.
    if (h.gather && n.met === 'without') { n.met = 'gathered'; n.marks = [...n.marks, 'gathered']; }
    // A TOWN SHORT OF FOOD (A0b, ruled): grain brought in for the households beside what is made here; with no road, short.
    if (foodShort && h.key === 'eat') {
      n.foodShort = true;
      if (roadOpen) {
        if (!n.taken.some((t) => t.good === 'grain' && t.from.kind === 'road')) n.taken = [...n.taken, { good: 'grain', from: /** @type {Source} */ ({ kind: 'road', key: 'road' }) }];
        if (!n.marks.includes('broughtIn')) n.marks = [...n.marks, 'broughtIn'];
        if (n.met !== 'home') n.met = 'broughtIn';
        else n.met = 'home';
      } else n.met = 'unmet';
    }
    return n;
  });
  // LIST P: a want of the townsfolk a label the record holds, as K5's wants are met.
  for (const w of factionRows) {
    hhNeeds.push({ key: 'faction', label: w.label, buys: false, goods: [...w.goods], wins: false, use: false, want: true, foodShort: false, ...resolve([...w.goods], HOUSEHOLDS, sound, { want: true }) });
  }
  // H1 (the chair's ruling of 07:58 UTC, point 4): THE TOWNSFOLK ARE THE FIRST MARKET OF EVERY FINISHED GOOD MADE HERE, a use
  // like their others (never bought, never a shortage, never a cause), by the goods' kind alone. UNIT X (a): a taker, so such
  // a good is MAY, sold where the record's list names it.
  const finishedHere = sorted([
    ...groundKeys.filter((k) => groundGives(k, sound)).flatMap((k) => givesOf(k)),
    ...houseIds.filter((id) => sound.has(id)).flatMap((id) => makesHere(id)),
  ].filter((g) => kindOf(g) === 'finished'));
  if (finishedHere.length > 0) {
    hhNeeds.push({ key: 'finished', label: undefined, buys: false, goods: finishedHere, wins: false, use: true, want: false, foodShort: false, ...resolve(finishedHere, HOUSEHOLDS, sound, { buys: false }) });
  }
  const hhCause = hhNeeds.some((n) => n.met === 'unmet') ? causesFor(HOUSEHOLDS, /** @type {any} */ (hhNeeds)) : null;
  houses[HOUSEHOLDS] = {
    state: hhNeeds.some((n) => n.met === 'unmet') ? 'short' : 'sound',
    marks: sorted(hhNeeds.flatMap((n) => n.marks)),
    cause: hhCause,
    needs: hhNeeds.map((n) => ({ key: n.key, ...(n.label ? { label: n.label } : {}), buys: n.buys, use: n.use, want: n.want, goods: n.goods, met: n.met, taken: sortTaken(n.taken), causes: /** @type {any} */ (n).causes || [] })),
    makes: [],
  };

  // THE GOODS.
  /** @type {Map<string, { makers: Source[], takers: Set<string>, needTakers: Set<string>, broughtIn: Set<string>, overRoad: Set<string>, unmet: Set<string> }>} */
  const acc = new Map();
  /** @param {string} g */
  const goodAcc = (g) => {
    if (!acc.has(g)) acc.set(g, { makers: [], takers: new Set(), needTakers: new Set(), broughtIn: new Set(), overRoad: new Set(), unmet: new Set() });
    return /** @type {NonNullable<ReturnType<typeof acc.get>>} */ (acc.get(g));
  };
  for (const key of groundKeys) if (groundGives(key, sound)) for (const g of givesOf(key)) goodAcc(g).makers.push({ kind: 'ground', key });
  for (const id of houseIds) if (sound.has(id)) for (const g of makesHere(id)) goodAcc(g).makers.push({ kind: 'house', key: id });
  // Unit F: the place gives a carried good its table names as a ground gives (a condition stays no maker, as before).
  for (const [g, facts] of Object.entries(placeGives)) if (carried(g)) for (const fact of facts) if (place.has(fact)) goodAcc(g).makers.push({ kind: 'place', key: fact });
  for (const id of [...houseIds, HOUSEHOLDS]) {
    const h = houses[id];
    if (!h || h.state === 'stopped' || h.state === 'noRecipe') continue;
    for (const n of h.needs) {
      if (n.wins) continue;
      for (const t of n.taken) {
        const a = goodAcc(t.good);
        a.takers.add(id);
        if (!n.use && !n.want) a.needTakers.add(id);
        if (t.from.kind === 'road') (kindOf(t.good) === 'service' ? a.overRoad : a.broughtIn).add(id);
        if (t.from.kind === 'house' && !a.makers.some((m) => m.kind === 'house' && m.key === t.from.key)) a.makers.push(t.from);
      }
      if (n.met === 'unmet') goodAcc(n.goods.find(carried) || n.goods[0]).unmet.add(id);
    }
  }
  /** @type {Record<string, any>} */
  const goodsOut = {};
  /** @type {{ good: string, takers: string[] }[]} */
  const imports = [];
  /** @type {{ good: string, makers: string[], because: 'noTaker' | 'foodOver' | 'listed' }[]} */
  const exports = [];
  /** @type {string[]} */
  const must = [];
  /** @type {string[]} */
  const may = [];
  /** UNIT X: the carried goods the record's export list names (the draw's choice of the place's own trades). */
  const listed = new Set(input.listed || []);
  /** UNIT X (iv), THE BAR OF FOOD (the chair, (b)): what the townsfolk eat: the eat and alsoEat rows and the held foods. */
  const eaten = new Set([...FOOD_HELD, ...households.filter((h) => h.key === 'eat' || h.key === 'alsoEat').flatMap((h) => h.goods)]);
  for (const g of sorted([...acc.keys()])) {
    const a = /** @type {NonNullable<ReturnType<typeof acc.get>>} */ (acc.get(g));
    const kind = kindOf(g);
    const makers = [...a.makers].sort((x, y) => byCode(x.kind + x.key, y.kind + y.key));
    const takers = sorted([...a.takers]);
    const workers = sorted([...a.needTakers]).filter((id) => id !== HOUSEHOLDS && sound.has(id) && makesHere(id).some(carried));
    /** @type {string[]} */
    const ends = [];
    /** @type {'noTaker' | 'foodOver' | 'listed' | null} */
    let soldBecause = null;
    /** @type {'taken' | 'barFood' | 'barShort' | 'unnamedLand' | 'ownUse' | 'toOrder' | null} */
    let heldBecause = null;
    /** @type {'must' | 'may' | null} */
    let pool = null;
    const madeHere = makers.length > 0;
    // K2 (c): a good won from land the record does not name, made by no other source here, is never sold.
    const unnamedOnly = madeHere && makers.every((m) => m.kind === 'house' && onUnnamedLand(m.key) && unnamedGoodsOf(m.key).includes(g)
      && !/** @type {any} */ (recipeOf.get(m.key)).makes.includes(g));
    // K3 (the chair's ruling of 09:03 UTC): what a house marked `ownUse` makes is never sold, unless a house without the
    // mark, or a ground, makes it here too.
    const ownUseOnly = madeHere && makers.every((m) => m.kind === 'house' && /** @type {any} */ (recipeOf.get(m.key))?.ownUse === true);
    // UNIT K2: a good made here only TO ORDER (no maker here makes it as its trade) is used by its takers and never sold.
    // E-113 (the chair, 13:09 UTC): the sold list names as a good's makers only those whose trade it is (not to order).
    const tradeMakers = sorted(makers.filter((m) => !(m.kind === 'house' && /** @type {any} */ (recipeOf.get(m.key))?.toOrder.includes(g) && !makesHere(m.key).includes(g))).map((m) => m.key));
    const toOrderOnly = madeHere && makers.every((m) => m.kind === 'house' && /** @type {any} */ (recipeOf.get(m.key))?.toOrder.includes(g) && !makesHere(m.key).includes(g));
    if (kind === 'condition') ends.push(madeHere || takers.length > 0 ? 'had' : 'notHad');
    else if (kind === 'service') {
      if (madeHere) ends.push('given');
      if (a.overRoad.size > 0) ends.push('overRoad');
    } else {
      if (a.broughtIn.size > 0) { ends.push('broughtIn'); imports.push({ good: g, takers: sorted([...a.broughtIn]) }); }
      if (madeHere) {
        if (takers.length > 0) ends.push('used');
        if (unnamedOnly) heldBecause = 'unnamedLand';
        else if (ownUseOnly) heldBecause = 'ownUse';
        else if (toOrderOnly) heldBecause = 'toOrder';
        else if (roadOpen && input.food === 'over' && FOOD_CROP.includes(g)) {
          pool = 'must';
          ends.push('sold');
          soldBecause = 'foodOver';
          exports.push({ good: g, makers: tradeMakers, because: soldBecause });
        } else if (roadOpen && carried(g) && takers.length === 0) {
          // UNIT X (ii), MUST: no one here takes it; it has no other end.
          pool = 'must';
          ends.push('sold');
          soldBecause = 'noTaker';
          exports.push({ good: g, makers: tradeMakers, because: soldBecause });
        } else if (roadOpen && carried(g) && eaten.has(g) && input.food !== 'over') heldBecause = 'barFood';
        else if (roadOpen && carried(g) && a.unmet.size > 0) heldBecause = 'barShort';
        else if (roadOpen && carried(g)) {
          // UNIT X (iii), MAY: someone here takes it; used, and sold only where the record's list names it.
          pool = 'may';
          if (listed.has(g)) {
            ends.push('sold');
            soldBecause = 'listed';
            exports.push({ good: g, makers: tradeMakers, because: soldBecause });
          } else heldBecause = 'taken';
        } else if (!roadOpen && takers.length === 0) ends.push('kept');
        else if (takers.length === 0) ends.push('kept');
        if (ends.length === 0) ends.push('kept');
      }
    }
    if (a.unmet.size > 0) ends.push('unmet');
    if (pool === 'must') must.push(g);
    if (pool === 'may') may.push(g);
    goodsOut[g] = { kind, makers, takers, workers, ends: sorted(ends), soldBecause, heldBecause, pool };
  }

  // UNIT K2: a house is said to make a good TO ORDER only in a town where one here takes it of that house.
  for (const id of houseIds) {
    if (!sound.has(id)) continue;
    const ordered = /** @type {any} */ (recipeOf.get(id)).toOrder.filter((/** @type {string} */ g) => goodsOut[g]?.makers.some((/** @type {Source} */ m) => m.kind === 'house' && m.key === id));
    if (ordered.length > 0) houses[id].makes = sorted([...houses[id].makes, ...ordered]);
  }

  // THE GROUNDS' USE (law 5).
  /** @type {Record<string, { state: GroundState, use: 'worked' | 'soldRaw' | 'unworked' | 'spent' }>} */
  const groundsOut = {};
  for (const key of groundKeys) {
    const state = /** @type {GroundState} */ (groundState.get(key));
    let use = /** @type {'worked' | 'soldRaw' | 'unworked' | 'spent'} */ ('unworked');
    if (!groundUsable(key)) use = 'spent';
    else if (!groundGives(key, sound)) use = 'unworked';
    else if (houseIds.some((id) => recipeOf.has(id) && at.get(id) === 'work' && /** @type {any} */ (recipeOf.get(id)).wins.includes(key))
      || givesOf(key).some((g) => goodsOut[g] && goodsOut[g].takers.length > 0)) use = 'worked';
    else if (givesOf(key).some((g) => goodsOut[g] && goodsOut[g].ends.includes('sold'))) use = 'soldRaw';
    groundsOut[key] = { state, use };
  }

  const tradeThrough = roadOpen ? houseIds.filter((id) => sound.has(id) && /** @type {any} */ (recipeOf.get(id)).tradeHouse) : [];

  return {
    road: input.road, food: input.food,
    houses, goods: goodsOut, imports, exports, must, may, grounds: groundsOut, causes, tradeThrough, noRecipe,
    refused: refused.sort((x, y) => byCode(`${x.house}|${x.field}|${x.good}`, `${y.house}|${y.field}|${y.good}`)),
  };
}

/** @param {ReadonlyArray<{ good: string, from: Source }>} taken */
function sortTaken(taken) {
  return [...taken].sort((x, y) => byCode(`${x.good}|${x.from.kind}|${x.from.key}`, `${y.good}|${y.from.kind}|${y.from.key}`));
}
