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
import { crisesActOn } from '../../data/crisisServices.js';
import { GOODS_NUMBERS as NUM, SERVICE_MIDDLES } from '../../data/goodsTable.js';
import { GOOD_SHARE_ELSE, MEAL_OF_ONE, PRICED_AS, SERVICE_GOODS, SERVICE_SHARES } from '../../data/serviceInputs.js';
import { housePaysFor, nobodyPaysFor, SERVICE_KINDS, serviceKindOf } from '../../data/serviceKinds.js';
import { detPow } from '../../kernel/detPow.js';
import { NO_PRICE } from '../display/priceWords.js';
import { FUELS, WARE_OF_GOOD } from './goodsTownInputs.js';
import { stepOfPrice } from './goodsAccount.js';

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
/** @param {GoodsAccount} account @param {string} use the part of it that is here */
function partHere({ goods }, use) {
  if (use === TOGETHER.warmth) return Math.max(...FUELS.map((w) => goods[w].there));
  if (use === TOGETHER.fire) return Math.max(...FORGE_FUELS.map((w) => goods[w].there));
  return goods[use === TOGETHER.food ? 'flour' : use].there;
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
 * Where no road is open: the part of what the service can't do without that is here, of the good that is shortest.
 * @param {GoodsAccount} account @param {string} kind @param {Record<string, number>} parts
 */
function partEquipped(account, kind, parts) {
  let part = 1;
  for (const good of SERVICE_SHARES[kind]?.needs || []) {
    const use = wareOfUse(good);
    if (use && parts[use] !== undefined && !(use === 'ale' && parts.bread !== undefined)) part = Math.min(part, partHere(account, use));
  }
  return Math.max(NUM.leastWork, part);
}

/** Does an entry a crisis stops still have a price? In a siege nobody new comes, but rooms and stables are on offer. @param {unknown} kind */
export const pricedThoughMarked = (kind) => kind === 'rooms' || kind === 'stabling';

/**
 * The price of an entry against its usual one.
 * @param {GoodsAccount} account @param {string} name @param {string} house the institution that offers it
 * @param {{ stopped?: boolean }} [marked] stopped: the page marks the entry as stopped
 * @returns {number | null} null: it can't be had, nobody pays for it, or the institution pays
 */
export function servicePriceOf(account, name, house, { stopped = false } = {}) {
  const row = serviceKindOf(name, house);
  if (!row) return stopped ? null : 1; // a maker's own
  const { kind, entry } = row;
  if (nobodyPaysFor(name, house) || housePaysFor(name, house) || (stopped && !pricedThoughMarked(kind))) return null;
  const { plan, goods } = account;
  if (kind === 'goods') {
    const own = entry.ware ? WARE_OF_GOOD.get(entry.ware) : undefined;
    const wares = (entry.ware && PRICED_AS[entry.ware]) || (own ? [own] : []);
    return wares.length ? wares.reduce((sum, w) => sum + goods[w].price, 0) / wares.length : 1;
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
  else if (plan.open <= 0) hands *= partEquipped(account, kind, parts);
  return Math.min(NUM.dearest, Math.max(NUM.cheapest, act.want / (act.hands * hands) * (1 + dearer)));
}

/**
 * What a row stores of its price (display/priceWords.js).
 * @param {GoodsAccount} account @param {string} name @param {string} house @param {{ stopped?: boolean }} [marked]
 * @returns {import('../display/priceWords.js').PriceStep | 'none' | null} null: nothing is stored, the price is the usual one or there is none to tell
 */
export function storedPriceOf(account, name, house, marked) {
  if (nobodyPaysFor(name, house) || housePaysFor(name, house)) return NO_PRICE;
  const price = servicePriceOf(account, name, house, marked);
  const step = price === null ? 'usual' : stepOfPrice(price);
  return step === 'usual' ? null : step;
}
