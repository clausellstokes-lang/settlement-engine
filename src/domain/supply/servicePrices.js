/**
 * domain/supply/servicePrices.js: WHAT A SERVICE COSTS against its usual price.
 *
 * want / hands × (1 + what its goods cost more or less). `want` and `hands` are what the crises of the place do to the entry
 * (data/crisisServices.js); hands also follow how many institutions here offer the kind, against a middle place of the size.
 * Each good counts with its part of the usual price (data/serviceInputs.js); the rest is the wage. Where a crisis takes the
 * customers away, dearer goods don't raise the price. An entry that is itself a good costs what its ware costs.
 * What can't be done without a ware that nobody here has costs three times the usual, whoever is kept away (`partEquipped`); what goes on without it
 * keeps its institution from being called stopped (`goesOnWithout`, read by settlePrices.js).
 *
 * One pass: a service's price never goes back into a good.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/supply/servicePrices.test.js
 */
import { crisesActOn, crisisActOn } from '../../data/crisisServices.js';
import { GOODS_NUMBERS as NUM, GOODS_TABLE, SERVICE_MIDDLES } from '../../data/goodsTable.js';
import { GOOD_SHARE_ELSE, MEAL_OF_ONE, SERVICE_GOODS, SERVICE_NEEDS, SERVICE_NEEDS_STRUCK, SERVICE_SHARES } from '../../data/serviceInputs.js';
import { housePaysFor, nobodyPaysFor, SERVICE_KINDS, serviceKindOf } from '../../data/serviceKinds.js';
import { detPow } from '../../kernel/detPow.js';
import { NO_PRICE } from '../display/priceWords.js';
import { FUELS, serving, WARE_OF_GOOD } from './goodsTownInputs.js';
import { lackedInput, stepOfPrice, whyOfWare } from './goodsAccount.js';
import { pushesOf, reasonOf, toldOf } from './priceReasons.js';
import { waresSold } from './waresSold.js';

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

/** The wares any of which does for a use. @param {string} use @returns {ReadonlyArray<string>} */
const waresOfUse = (use) => (use === TOGETHER.warmth ? FUELS : use === TOGETHER.fire ? FORGE_FUELS : [use === TOGETHER.food ? 'flour' : use]);

/**
 * What an entry can't be done without: lines of wares, any one of which serves. Its own lines (data/serviceInputs.js :: SERVICE_NEEDS), else what its
 * kind needs of the goods it counts.
 * @param {string} name @param {string} kind @param {Record<string, number>} parts @returns {string[][]}
 */
function linesOf(name, kind, parts) {
  if (Object.hasOwn(SERVICE_NEEDS, name)) return SERVICE_NEEDS[name].map((line) => line.flatMap((good) => waresOfUse(wareOfUse(good) ?? '')).filter(Boolean));
  return (SERVICE_SHARES[kind]?.needs || []).map((good) => wareOfUse(good)).filter((use) => use && parts[use] !== undefined && !(use === 'ale' && parts.bread !== undefined)).map((use) => [...waresOfUse(use || '')]);
}

/**
 * What more an entry can't be done without where the maker took a ware off the imports, or what is made of it is lost: its own lines
 * (data/serviceInputs.js :: SERVICE_NEEDS_STRUCK), and for a good its institution makes, what goes into it of what the institution lacks. A potter without
 * clay sells no brick, though the place has bricks from elsewhere. None in a birth.
 * @param {GoodsAccount} account @param {string} name @param {ReadonlyArray<string>} sold the wares the entry is @param {ReadonlyArray<string>} lacks @returns {string[][]}
 */
function linesCut({ goods }, name, sold, lacks) {
  // these lines name wares, not uses: copper is priced as iron in a service, and is missed as copper
  const own = Object.hasOwn(SERVICE_NEEDS_STRUCK, name) ? SERVICE_NEEDS_STRUCK[name].map((line) => line.map((good) => WARE_OF_GOOD.get(good) ?? '').filter(Boolean)) : [];
  const into = sold.flatMap((w) => (GOODS_TABLE[w].of || []).map(({ any }) => [...any])).filter((any) => any.some((w) => lacks.includes(w)));
  return [...own, ...into].filter((line) => line.some((w) => goods[w].cut));
}

/** The part of what a service asks of a ware that it gets: of food as much as anybody, of the rest what is left to whoever isn't first. @param {GoodsAccount} account @param {string} w */
const hadOf = ({ goods }, w) => (GOODS_TABLE[w].food ? goods[w].there : goods[w].given ?? goods[w].there);

/** Whether no great road reaches the place, or a siege holds it. @param {import('./goodsTownInputs.js').GoodsPlan} plan */
const cutOff = (plan) => plan.open <= 0 || plan.offRoad === true || plan.crises.includes('under_siege');

/**
 * Where no road is open: the part of what the service can't do without that is here, of the good that is shortest, and which that is. Where one is
 * open, or where a crisis leaves more hands than work, the same of what nothing brings any more (goodsAccount.js :: cut): what the road brings is at
 * worst dear, and what nobody can work with is dear however few ask for it. Where only a poor road leads, or the sea in a siege, also of a good that
 * the price doesn't count, or nothing in it would say what is short. So little that an institution is stopped for want of it is nothing.
 * `why`: the root of what is short, or the ware itself where the mark of the institution names it.
 * @param {GoodsAccount} account @param {ReadonlyArray<ReadonlyArray<string>>} lines @param {boolean} idle more hands than work @param {ReadonlyArray<string>} lacks the wares its institution lacks
 * @param {Record<string, number>} [parts] the goods the price counts
 */
function partEquipped(account, lines, idle, lacks, parts = {}) {
  const { goods, plan } = account;
  let part = 1;
  /** @type {string | null} */ let ware = null;
  for (const line of lines.map((any) => serving(plan, any))) {
    const shortest = line.reduce((best, w) => (hadOf(account, w) > hadOf(account, best) ? w : best));
    const had = hadOf(account, shortest);
    const none = had < NUM.gone && (goods[shortest].cut || cutOff(plan));
    const there = none ? NUM.leastWork : had;
    const told = plan.open > 0 && Object.keys(parts).some((use) => waresOfUse(use).some((w) => line.includes(w)));
    if ((none || goods[shortest].cut || (cutOff(plan) && !idle && !told)) && there < part) { part = there; ware = line.find((w) => lacks.includes(w)) ?? shortest; }
  }
  return { part: Math.max(NUM.leastWork, part), why: ware && `short:${lacks.includes(ware) ? ware : goods[ware].root}` };
}

/**
 * Whether an entry goes on at an institution that has none of some ware: somebody pays for it, no crisis stops it, and what it can't be done without is
 * here. A good that the institution makes itself is part of the work that has stopped.
 * @param {GoodsAccount} account @param {string} name @param {string} house @param {ReadonlySet<string>} made the wares the institution makes @param {ReadonlyArray<string>} [lacks] the wares it lacks
 */
export function goesOnWithout(account, name, house, made, lacks = []) {
  const row = serviceKindOf(name, house);
  if (!row || nobodyPaysFor(name, house) || housePaysFor(name, house) || !(cutOff(account.plan) || account.plan.barred?.size)) return false;
  const { kind, entry } = row;
  if (crisesActOn(account.plan.crises, name, house, account.plan.direction).stops) return false;
  const gone = (/** @type {string} */ w) => hadOf(account, w) < NUM.gone;
  if ([...linesOf(name, kind, goodsInPrice(kind, entry)), ...linesCut(account, name, kind === 'goods' ? waresSold(entry) : [], lacks)].some((line) => serving(account.plan, line).every(gone))) return false;
  return kind !== 'goods' || !waresSold(entry).some((w) => made.has(w) || gone(w));
}

/**
 * The use that moves the price of a service most the way its goods move it, and why its ware costs what it does.
 * Food is no reason for a room, though the price counts what its keepers eat. @param {string} kind
 * @param {GoodsAccount} account @param {Record<string, number>} parts @param {number} dearer what all of them add
 */
function whyOfGoods(kind, account, parts, dearer) {
  const up = dearer > 0;
  const way = up ? 1 : -1;
  /** @type {string | null} */ let moves = null;
  let most = 0;
  for (const [use, part] of Object.entries(parts)) {
    if (kind === 'rooms' && waresOfUse(use).some((w) => GOODS_TABLE[w].food)) continue;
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

/**
 * The reason of a good that is short, by the ware the mark of its institution names, where the maker took a ware off the imports; else as it is.
 * @param {GoodsAccount} account @param {string | null} why @param {string} ware @param {ReadonlyArray<string>} lacks
 */
function asMarked({ goods, plan }, why, ware, lacks) {
  if (!plan.barred?.size || !lacks.length || !why) return why;
  const goesInto = (/** @type {string} */ w) => (GOODS_TABLE[w].of || []).flatMap(({ any }) => any);
  if (why === 'makers') { const lost = goesInto(ware).find((w) => lacks.includes(w) && goods[w].cut); return lost ? `short:${lost}` : why; }
  if (why !== 'short' && !why.startsWith('short:')) return why;
  const near = [ware, ...goesInto(ware)];
  const named = [...near, ...near.flatMap(goesInto)].find((w) => lacks.includes(w));
  return named ? (named === ware ? 'short' : `short:${named}`) : why;
}

/** The price of an entry against its usual one. @param {GoodsAccount} account @param {string} name @param {string} house */
export const servicePriceOf = (account, name, house) => pricedService(account, name, house)?.price ?? null;

/**
 * The price of an entry against its usual one, and its reason.
 * @param {GoodsAccount} account @param {string} name @param {string} house the institution that offers it @param {ReadonlyArray<string>} [lacks] the wares it lacks
 * @returns {{ price: number, why: string | null, ware?: string } | null} `ware`: the entry's own; null: it can't be had, nobody pays for it, or the institution pays
 */
export function pricedService(account, name, house, lacks = []) {
  const row = serviceKindOf(name, house);
  if (!row) return { price: 1, why: null }; // a maker's own
  const { kind, entry } = row;
  if (nobodyPaysFor(name, house) || housePaysFor(name, house)) return null;
  const { plan, goods } = account;
  if (kind === 'goods') {
    const wares = waresSold(entry);
    const { part, why } = partEquipped(account, [...linesOf(name, kind, {}), ...linesCut(account, name, wares, lacks)], false, lacks);
    if (why && 1 / part > wares.reduce((most, w) => Math.max(most, goods[w].price), 1)) return { price: Math.min(NUM.dearest, 1 / part), why };
    if (!wares.length) return { price: 1, why: null };
    const price = wares.reduce((sum, w) => sum + goods[w].price, 0) / wares.length;
    const moves = farthest(account, wares, price > 1);
    const said = whyOfWare(goods[moves]);
    // an institution stands here that sells it: it is never told that nobody makes it
    return { price, why: asMarked(account, said === 'makers' && house && !house.startsWith('(') ? lackedInput(goods, moves) : said, moves, lacks), ware: moves };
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
  const equipped = partEquipped(account, [...linesOf(name, kind, parts), ...linesCut(account, name, [], lacks)], act.want < act.hands, lacks, parts);
  const price = Math.min(NUM.dearest, Math.max(NUM.cheapest, act.want / (act.hands * (hands * equipped.part)) * (1 + dearer)));
  const moved = (/** @type {'want' | 'hands'} */ what) => crisisThatMoves(plan, name, house, what, act[what] > 1);
  const pushes = pushesOf([
    [equipped.why, 1 / equipped.part],
    [whyOfGoods(kind, account, parts, dearer), 1 + dearer],
    [[hands < 1 ? 'few' : 'many', kind].join(':'), 1 / hands],
    [[act.want > 1 ? 'want' : 'idle', moved('want')].join(':'), act.want],
    [[act.hands < 1 ? 'fewer' : 'more', moved('hands')].join(':'), 1 / act.hands],
  ]);
  return { price, why: reasonOf(price, pushes) };
}

/**
 * What a row stores of its price and of its reason (display/priceWords.js).
 * @param {GoodsAccount} account @param {string} name @param {string} house
 * @param {ReadonlyArray<string>} [lacks] the wares its institution is short of: "more of it than needed" then names what it means
 * @returns {{ price: import('../display/priceWords.js').PriceStep | 'none', why?: string } | null} null: nothing is stored, the price is the usual one or there is none to tell
 */
export function storedPriceOf(account, name, house, lacks = []) {
  if (nobodyPaysFor(name, house) || housePaysFor(name, house)) return { price: NO_PRICE };
  const priced = pricedService(account, name, house, lacks);
  const step = priced ? stepOfPrice(priced.price) : 'usual';
  if (!priced || step === 'usual') return null;
  const why = lacks.length && priced.why === 'much' && priced.ware ? toldOf(priced.why, priced.ware) : priced.why;
  return { price: step, ...(why ? { why } : {}) };
}
