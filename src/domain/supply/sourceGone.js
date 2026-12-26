/**
 * domain/supply/sourceGone.js: WHAT IS SOLD COMES OUT OF A SOURCE THAT STILL GIVES IT (ROUND 2, trade 2).
 *
 *   sourceGoneOf(town, label, arriving)   whether the good a trade list names comes of a ground here that is worked out or that a famine failed
 *
 * The account of goods leaves a worked-out ground a little for those who live beside it, and an export list is settled before a ground is worked out or
 * a harvest fails. A page asks here before it prints that a good is sold or made:
 *   - a good of the land is gone where every ground here that gives it is worked out, and no magic makes up for it;
 *   - a ground that a famine failed gives the rest of what it gives: only the food that failed is gone, not the herds of a floodplain whose grain failed;
 *   - a good that is made of others is gone where all that could serve for one of its materials is gone, and none of it is brought in;
 *   - what has two sources is gone only where both are: meat comes of the herds and of the hunt. "Game meat" names the one of them, and goes with its ground;
 *   - what is kept for later (`KEPT_FOOD`) is not sold where a famine failed any of the foods it is kept from: it is eaten here.
 * A good of no ground here is not judged: it is bought, or an institution makes it of what it buys.
 *
 * Pure: no draw, no write.
 * @enforced-by tests/domain/coherence/round2TradeGoods.test.js
 */
import { GOODS_TABLE } from '../../data/goodsTable.js';
import { SUPPLY_GROUNDS } from '../../data/supplyRecipes.js';
import { groundHeldByMagic } from '../magicReliance.js';
import { goodsOfListName } from './listNameGoods.js';
import { idOfHouse } from '../facts/supplyStory.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { makesOf, WARE_OF_GOOD, waresBroughtBy, waresOfLabel } from './goodsTownInputs.js';

/** What a good is made of that is no ware of the account, by the good's name. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const MADE_OF = Object.freeze({ 'fish oil': Object.freeze(['fish']), 'smoked seafood': Object.freeze(['fish']), 'pig iron': Object.freeze(['iron_ore']), 'guild-smelted iron': Object.freeze(['iron_ore']), 'foraged goods': Object.freeze(['herbs', 'honey']) });
/** What falls away beside other work and no ground gives, and what it comes of. @type {Readonly<Record<string, string>>} */
const COMES_WITH = Object.freeze({ tallow: 'livestock' });
/** Food kept for later, and what it is kept from. */
const KEPT_FOOD = Object.freeze({ name: 'preserved foods', of: Object.freeze(['fish', 'livestock', 'cheese']) });

const strings = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.map(String) : []);
const fold = (/** @type {string} */ label) => label.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase();

/** @typedef {{ config?: { nearbyResources?: unknown, nearbyResourcesDepleted?: unknown } | null, economicState?: { activeChains?: unknown } | null } | null | undefined} Town */

/**
 * @param {unknown} town the settlement @param {string} label the good as the list names it
 * @param {{ failed: ReadonlyArray<string>, failedFood?: ReadonlyArray<string>, arriving: ReadonlyArray<string>, sold: boolean }} at `failed`: the grounds a famine failed; `failedFood`: the goods of the food that failed there (display/commoditiesShown.js :: failedFoodGoodsOf), spaced; `arriving`: what trade brings in today;
 *   `sold`: whether the list says that it leaves the place, or only that it is made here
 * @returns {boolean}
 */
export function sourceGoneOf(town, label, { failed, failedFood = [], arriving, sold }) {
  const s = /** @type {Town} */ (town);
  const lines = s?.economicState?.activeChains;
  const spent = strings(s?.config?.nearbyResourcesDepleted).filter((key) => !groundHeldByMagic(lines, key));
  if (!spent.length && !failed.length) return false;
  const grounds = [...new Set([...strings(s?.config?.nearbyResources), ...spent])].filter((key) => Object.hasOwn(SUPPLY_GROUNDS, key));
  /** @type {Set<string> | null} */ let brought = null;
  const comesIn = (/** @type {string} */ w) => (brought ??= new Set(arriving.flatMap((x) => waresBroughtBy(x)))).has(w);
  const failedHere = (/** @type {string} */ key, /** @type {string} */ good) => failed.includes(key) && failedFood.includes(good.replace(/_/g, ' '));
  /** Each ground here that gives one of these goods, with the good, and whether it still does. @param {(good: string) => boolean} which */
  const givers = (which) => grounds.flatMap((key) => SUPPLY_GROUNDS[key].gives.filter(which).map((good) => ({ gives: !spent.includes(key) && !failedHere(key, good), fails: failedHere(key, good) })));
  const giving = (/** @type {string} */ w) => givers((good) => WARE_OF_GOOD.get(good) === w);
  /** Whether an institution here makes it beside its work, of what is brought in: a butcher's hides. @param {string} w */
  const madeOfBought = (w) => liveInstitutions(/** @type {any} */ (s)).some((h) => { const { beside, needs } = makesOf(idOfHouse(/** @type {any} */ (h))); return beside.includes(w) && needs.some((any) => any.some(comesIn)); });
  /** @type {(w: string) => boolean} */
  const gone = (w) => {
    const from = giving(COMES_WITH[w] ?? w), of = GOODS_TABLE[w]?.of || [];
    if (from.some(({ gives }) => gives)) return false;
    if (of.some(({ any }) => any.every((i) => gone(i) && !comesIn(i) && !madeOfBought(i)))) return true;
    return from.length > 0 && !(of.length > 0 && of.every(({ any }) => any.some((i) => giving(i).some(({ gives }) => gives) || comesIn(i))));
  };
  const name = fold(label);
  if (name === KEPT_FOOD.name) {
    const from = KEPT_FOOD.of.filter((w) => giving(w).length > 0);
    return from.some((w) => giving(w).some(({ fails }) => fails)) || (from.length > 0 && from.every((w) => gone(w) && !comesIn(w)));
  }
  // a name that means what one ground gives beside the ware's other source ("Game meat") is that ground's
  const [only, ...more] = Object.hasOwn(MADE_OF, name) ? [] : goodsOfListName(label) ?? [];
  if (only && !more.length && WARE_OF_GOOD.get(only) !== only && (GOODS_TABLE[WARE_OF_GOOD.get(only) ?? '']?.of || []).length) {
    const from = givers((good) => good === only);
    if (from.length) return from.every(({ gives }) => !gives);
  }
  const wares = Object.hasOwn(MADE_OF, name) ? MADE_OF[name] : waresOfLabel(label);
  return wares.length > 0 && wares.every((w) => gone(w) && (sold || !madeOfBought(w)));
}
