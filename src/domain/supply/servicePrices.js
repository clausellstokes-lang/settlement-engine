/**
 * domain/supply/servicePrices.js: WHAT A SERVICE COSTS against its usual price.
 *
 * want / hands × (1 + what its goods cost more or less). `want` and `hands` are what the crises of the place do to the entry
 * (data/crisisServices.js); hands also follow how many institutions here offer the kind, against a middle place of the size.
 * Each good counts with its part of the usual price (data/serviceInputs.js); the rest is the wage. Where a crisis takes the
 * customers away, dearer goods don't raise the price. An entry that is itself a good costs what its ware costs.
 *
 * One pass: a service's price never goes back into a good.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/supply/servicePrices.test.js
 */
import { crisesActOn, crisisActOn } from '../../data/crisisServices.js';
import { GOODS_NUMBERS as NUM, SERVICE_MIDDLES } from '../../data/goodsTable.js';
import { GOOD_SHARE_ELSE, MEAL_OF_ONE, PRICED_AS, SERVICE_GOODS, SERVICE_SHARES } from '../../data/serviceInputs.js';
import { housePaysFor, nobodyPaysFor, SERVICE_KINDS, serviceKindOf } from '../../data/serviceKinds.js';
import { detPow } from '../../kernel/detPow.js';
import { NO_PRICE } from '../display/priceWords.js';
import { FUELS, WARE_OF_GOOD } from './goodsTownInputs.js';
import { stepOfPrice, whyOfWare } from './goodsAccount.js';
import { pushesOf, reasonOf, toldOf } from './priceReasons.js';

/** @typedef {import('./goodsAccount.js').GoodsAccount} GoodsAccount */

/** What several wares are called together where a service uses any or all of them. */
const TOGETHER = Object.freeze({ food: 'food', warmth: 'warmth', fire: 'fire' });
const FORGE_FUELS = Object.freeze(['charcoal', 'coal']);

/** @param {string} good a word of serviceKinds.js @returns {string | null} a ware, one of TOGETHER, or null for what has no price of its own */
const wareOfUse = (good) => (good in SERVICE_GOODS ? SERVICE_GOODS[good] : WARE_OF_GOOD.get(good) ?? null);

/** @param {GoodsAccount} account @param {string} use */
function priceOfUse({ goods }, use) {
  if (use === TOGETHER.warmth) return Math.min(...FUELS.map((w) => goods[w].price));
  if (use === TOGETHER.fire) return Math.min(...FORGE_FUELS.map((w) => goods[w].price));
  if (use === TOGETHER.food) return goods.bread.unknown ? goods.flour.price : (goods.bread.price + goods.meat.price) / 2;
  return goods[use].price;
}
/** The ware of a use that sets its price, or moves it most. @param {GoodsAccount} account @param {string} use @param {boolean} dearer */
function wareThatMoves({ goods }, use, dearer) {
  const cheapest = use === TOGETHER.warmth ? FUELS : use === TOGETHER.fire ? FORGE_FUELS : null;
  if (cheapest) return cheapest.reduce((most, w) => (goods[w].price < goods[most].price ? w : most));
  if (use === TOGETHER.food) return goods.bread.unknown ? 'flour' : farthest({ goods }, ['bread', 'meat'], dearer);
  return use;
}
/** The dearest of some wares, or the cheapest. @param {Pick<GoodsAccount, 'goods'>} account @param {ReadonlyArray<string>} wares @param {boolean} dearer */
const farthest = ({ goods }, wares, dearer) => wares.reduce((most, w) => ((dearer ? goods[w].price > goods[most].price : goods[w].price < goods[most].price) ? w : most));
/** The ware that says how much of a use is here. @param {GoodsAccount} account @param {string} use */
function wareHere({ goods }, use) {
  const most = use === TOGETHER.warmth ? FUELS : use === TOGETHER.fire ? FORGE_FUELS : [use === TOGETHER.food ? 'flour' : use];
  return most.reduce((best, w) => (goods[w].there > goods[best].there ? w : best));
}

/**
 * The goods of an entry, each with its part of the usual price.
 * @param {string} kind @param {import('../../data/serviceKinds.js').ServiceEntry} entry
 * @returns {Record<string, number>} a ware (or one of TOGETHER) to its part
 */
export function goodsInPrice(kind, entry) {
  const { shares = {}, together, always, besides = {}, every = {} } = SERVICE_SHARES[kind] || {};
  const named = always ? Object.keys(always) : entry.uses ?? SERVICE_KINDS[kind].uses;
  const alone = (/** @type {string} */ good) => kind === 'meals' && (good === 'bread' ? !named.includes('meat') : good === 'ale' && named.every((other) => !(other in shares) || other === 'ale'));
  /** @type {Record<string, number>} */
  const parts = {};
  for (const good of named) {
    const use = wareOfUse(good);
    if (!use) continue;
    const part = alone(good) ? MEAL_OF_ONE : always?.[good] ?? shares[good] ?? (together === undefined ? GOOD_SHARE_ELSE : together / named.length);
    parts[use] = Math.max(parts[use] || 0, part);
  }
  if (named.length) for (const [good, part] of Object.entries(besides)) { const use = wareOfUse(good); if (use) parts[use] ??= part; }
  return { ...parts, ...every };
}

/**
 * Where no road is open: the part of what the service can't do without that is here, of the good that is shortest, and which that is. Where one is
 * open, or where a crisis leaves more hands than work, the same of what nothing brings any more (goodsAccount.js :: cut): what the road brings is at
 * worst dear, and what nobody can work with is dear however few ask for it.
 * @param {GoodsAccount} account @param {string} kind @param {Record<string, number>} parts @param {boolean} idle more hands than work
 */
function partEquipped(account, kind, parts, idle) {
  let part = 1;
  /** @type {string | null} */ let ware = null;
  for (const good of SERVICE_SHARES[kind]?.needs || []) {
    const use = wareOfUse(good);
    if (use && parts[use] !== undefined && !(use === 'ale' && parts.bread !== undefined)) {
      const shortest = wareHere(account, use);
      if ((account.goods[shortest].cut || (account.plan.open <= 0 && !idle)) && account.goods[shortest].there < part) { part = account.goods[shortest].there; ware = shortest; }
    }
  }
  return { part: Math.max(NUM.leastWork, part), ware };
}

/**
 * The use that moves the price of a service most the way its goods move it, and why its ware costs what it does.
 * @param {GoodsAccount} account @param {Record<string, number>} parts @param {number} dearer what all of them add
 */
function whyOfGoods(account, parts, dearer) {
  const up = dearer > 0;
  const way = up ? 1 : -1;
  /** @type {string | null} */ let moves = null;
  let most = 0;
  for (const [use, part] of Object.entries(parts)) {
    const by = way * part * (priceOfUse(account, use) - 1);
    if (by > most) { most = by; moves = use; }
  }
  if (!moves) return null;
  const ware = wareThatMoves(account, moves, up);
  const why = whyOfWare(account.goods[ware]);
  return why && toldOf(why, ware);
}

/**
 * The crisis that moves an entry most, by what it does to those who ask for it or to the hands.
 * @param {import('./goodsTownInputs.js').GoodsPlan} plan @param {string} name @param {string} house @param {'want' | 'hands'} what @param {boolean} more
 */
function crisisThatMoves({ crises, direction }, name, house, what, more) {
  /** @type {string | null} */ let moves = null;
  let most = 1;
  for (const crisis of crises) {
    const by = crisisActOn(crisis, name, house, direction)?.[what] ?? 1;
    if (more ? by > most : by < most) { most = by; moves = crisis; }
  }
  return moves;
}

/** The price of an entry against its usual one. @param {GoodsAccount} account @param {string} name @param {string} house */
export const servicePriceOf = (account, name, house) => pricedService(account, name, house)?.price ?? null;

/**
 * The price of an entry against its usual one, and its reason.
 * @param {GoodsAccount} account @param {string} name @param {string} house the institution that offers it
 * @returns {{ price: number, why: string | null, ware?: string } | null} `ware`: the entry's own; null: it can't be had, nobody pays for it, or the institution pays
 */
export function pricedService(account, name, house) {
  const row = serviceKindOf(name, house);
  if (!row) return { price: 1, why: null }; // a maker's own
  const { kind, entry } = row;
  if (nobodyPaysFor(name, house) || housePaysFor(name, house)) return null;
  const { plan, goods } = account;
  if (kind === 'goods') {
    const own = entry.ware ? WARE_OF_GOOD.get(entry.ware) : undefined;
    const wares = (entry.ware && PRICED_AS[entry.ware]) || (own ? [own] : []);
    if (!wares.length) return { price: 1, why: null };
    const price = wares.reduce((sum, w) => sum + goods[w].price, 0) / wares.length;
    const moves = farthest(account, wares, price > 1);
    return { price, why: whyOfWare(goods[moves]), ware: moves };
  }
  const act = crisesActOn(plan.crises, name, house, plan.direction);
  if (act.stops) return null;
  const here = plan.kinds[kind] || 0;
  const middle = SERVICE_MIDDLES[kind]?.houses[plan.size] || 1;
  let hands = here > 0 && !SERVICE_SHARES[kind]?.alike ? detPow(Math.min(NUM.mostHands, Math.max(NUM.fewestHands, here / middle)), NUM.handsWeight) : 1;
  // One house of the kind is no fewer hands than none known, where an entry names no house of its own.
  if (!house || house.startsWith('(')) hands = Math.max(1, hands);
  // What a crisis makes everybody ask for costs as much however many offer it.
  if (act.want >= NUM.askedByAll) hands = Math.min(1, hands);
  const parts = goodsInPrice(kind, entry);
  let dearer = Object.entries(parts).reduce((sum, [use, part]) => sum + part * (priceOfUse(account, use) - 1), 0);
  if (act.want < act.hands) dearer = Math.min(0, dearer);
  const equipped = partEquipped(account, kind, parts, act.want < act.hands);
  const price = Math.min(NUM.dearest, Math.max(NUM.cheapest, act.want / (act.hands * (hands * equipped.part)) * (1 + dearer)));
  const moved = (/** @type {'want' | 'hands'} */ what) => crisisThatMoves(plan, name, house, what, act[what] > 1);
  const pushes = pushesOf([
    [equipped.ware && `short:${goods[equipped.ware].root}`, 1 / equipped.part],
    [whyOfGoods(account, parts, dearer), 1 + dearer],
    [[hands < 1 ? 'few' : 'many', kind].join(':'), 1 / hands],
    [[act.want > 1 ? 'want' : 'idle', moved('want')].join(':'), act.want],
    [[act.hands < 1 ? 'fewer' : 'more', moved('hands')].join(':'), 1 / act.hands],
  ]);
  return { price, why: reasonOf(price, pushes) };
}

/**
 * What a row stores of its price and of its reason (display/priceWords.js).
 * @param {GoodsAccount} account @param {string} name @param {string} house
 * @param {boolean} [lacks] whether its institution is short of something: "more of it than needed" then names what it means
 * @returns {{ price: import('../display/priceWords.js').PriceStep | 'none', why?: string } | null} null: nothing is stored, the price is the usual one or there is none to tell
 */
export function storedPriceOf(account, name, house, lacks = false) {
  if (nobodyPaysFor(name, house) || housePaysFor(name, house)) return { price: NO_PRICE };
  const priced = pricedService(account, name, house);
  const step = priced ? stepOfPrice(priced.price) : 'usual';
  if (!priced || step === 'usual') return null;
  const why = lacks && priced.why === 'much' && priced.ware ? toldOf(priced.why, priced.ware) : priced.why;
  return { price: step, ...(why ? { why } : {}) };
}
