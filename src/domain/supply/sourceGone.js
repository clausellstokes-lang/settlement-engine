/**
 * domain/supply/sourceGone.js: WHAT IS SOLD COMES OUT OF A SOURCE THAT STILL GIVES IT (ROUND 2, trade 2).
 *
 *   sourceGoneOf(town, label, arriving)   whether the good a trade list names comes of a ground here that is worked out or that a famine failed
 *
 * The account of goods leaves a worked-out ground a little for those who live beside it, and an export list is settled before a ground is worked out or
 * a harvest fails. A page asks here before it prints that a good is sold or made:
 *   - a good of the land is gone where every ground here that gives it is worked out, or failed this year, and no magic makes up for it;
 *   - a good that is made of others is gone where all that could serve for one of its materials is gone, and none of it is brought in;
 *   - what is kept for later (`KEPT_FOOD`) is not sold where a famine failed any of the foods it is kept from: it is eaten here.
 * A good of no ground here is not judged: it is bought, or an institution makes it of what it buys.
 *
 * Pure: no draw, no write.
 * @enforced-by tests/domain/coherence/round2TradeGoods.test.js
 */
import { GOODS_TABLE } from '../../data/goodsTable.js';
import { SUPPLY_GROUNDS } from '../../data/supplyRecipes.js';
import { groundHeldByMagic } from '../magicReliance.js';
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
 * @param {{ failed: ReadonlyArray<string>, arriving: ReadonlyArray<string>, sold: boolean }} at `failed`: the grounds a famine failed; `arriving`: what trade brings in today;
 *   `sold`: whether the list says that it leaves the place, or only that it is made here
 * @returns {boolean}
 */
export function sourceGoneOf(town, label, { failed, arriving, sold }) {
  const s = /** @type {Town} */ (town);
  const lines = s?.economicState?.activeChains;
  const spent = strings(s?.config?.nearbyResourcesDepleted).filter((key) => !groundHeldByMagic(lines, key));
  if (!spent.length && !failed.length) return false;
  const dead = new Set([...spent, ...failed]);
  const grounds = [...new Set([...strings(s?.config?.nearbyResources), ...spent])].filter((key) => Object.hasOwn(SUPPLY_GROUNDS, key));
  /** @type {Set<string> | null} */ let brought = null;
  const comesIn = (/** @type {string} */ w) => (brought ??= new Set(arriving.flatMap((x) => waresBroughtBy(x)))).has(w);
  const giving = (/** @type {string} */ w) => grounds.filter((key) => SUPPLY_GROUNDS[key].gives.some((good) => WARE_OF_GOOD.get(good) === w));
  const ofTheLand = (/** @type {string} */ w) => { const from = giving(w); return from.length > 0 && from.every((key) => dead.has(key)); };
  /** Whether an institution here makes it beside its work, of what is brought in: a butcher's hides. @param {string} w */
  const madeOfBought = (w) => liveInstitutions(/** @type {any} */ (s)).some((h) => { const { beside, needs } = makesOf(idOfHouse(/** @type {any} */ (h))); return beside.includes(w) && needs.some((any) => any.some(comesIn)); });
  /** @type {(w: string) => boolean} */
  const gone = (w) => ofTheLand(COMES_WITH[w] ?? w) || (GOODS_TABLE[w]?.of || []).some(({ any }) => any.every((from) => gone(from) && !comesIn(from) && !madeOfBought(from)));
  const name = fold(label);
  if (name === KEPT_FOOD.name) {
    const from = KEPT_FOOD.of.filter((w) => giving(w).length > 0);
    return from.some((w) => giving(w).some((key) => failed.includes(key))) || (from.length > 0 && from.every((w) => gone(w) && !comesIn(w)));
  }
  const wares = Object.hasOwn(MADE_OF, name) ? MADE_OF[name] : waresOfLabel(label);
  return wares.length > 0 && wares.every((w) => gone(w) && (sold || !madeOfBought(w)));
}
