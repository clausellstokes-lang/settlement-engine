/**
 * domain/facts/plainlyHad.js: A WARE THAT THE PLACE PLAINLY HAS, THOUGH THE ACCOUNT OF GOODS COUNTS NOBODY WHO GIVES IT (docs/chair/2026-12-25/round-1/STATE-economy.md, R2-5).
 * The account gives the ore to a mine alone and the meat to a butcher alone. Where sound ore lies under a settlement whose smelter or smith takes ore, the page says that
 * the ground feeds them; where sound pasture keeps herds that nobody lacks, and no butcher stands, every inn has meat. A page marks nobody short of either there.
 * A ground that a famine failed gives nothing this year and counts for neither.
 * The stored marks and every figure stay as they are: the two readers of the marks leave the ware out (`facts/accountMarks.js`, `display/supplyLack.js`), and a price
 * names the ware that its own house asks for (`display/priceReasons.js`).
 *
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round1EconomyGoods.test.js
 */
import { FOOD_SOURCE_GROUND } from '../../data/foodSourceGrounds.js';
import { SUPPLY_GROUNDS, SUPPLY_RECIPES } from '../../data/supplyRecipes.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { availableNativeResourceKeys } from '../resourceSemantics.js';
import { crisisOf } from './crisisKind.js';
import { idOfHouse } from './supplyStory.js';

/** @typedef {{ config?: Record<string, unknown> | null, economicState?: { supplyMarks?: unknown, foodSecurity?: { foodRecord?: { failedSource?: unknown } | null } | null } | null }} Rec */
/** @typedef {{ state?: unknown, wares?: unknown } | null} Mark */

/** Whether an institution takes ore. @param {string} id */
const takesOre = (id) => !!SUPPLY_RECIPES[id]?.needs.some((line) => line.includes('iron_ore'));
/** Whether an institution slaughters. @param {string} id */
const slaughters = (id) => !!SUPPLY_RECIPES[id]?.makes.includes('meat');

/** The grounds that a famine in force failed (`display/chainStateShown.js :: failedGroundsOf`, which reads more than this leaf may). @param {Rec} s @returns {ReadonlyArray<string>} */
const failedOf = (s) => (crisisOf(/** @type {object} */ (s)).has('famine') ? /** @type {Readonly<Record<string, ReadonlyArray<string>>>} */ (FOOD_SOURCE_GROUND)[String(s.economicState?.foodSecurity?.foodRecord?.failedSource ?? '')] ?? [] : []);

/** @type {ReadonlySet<string>} */
const NONE = new Set();
/** Read once for each account: every change lays its marks anew. @type {WeakMap<object, ReadonlySet<string>>} */
const KNOWN = new WeakMap();

/** @param {unknown} record the settlement @returns {ReadonlySet<string>} the wares, by the account's names; none without an account */
export function plainlyHad(record) {
  const s = /** @type {Rec} */ (record && typeof record === 'object' ? record : {});
  const marks = s.economicState?.supplyMarks;
  if (!Array.isArray(marks)) return NONE;
  const known = KNOWN.get(marks);
  if (known) return known;
  /** @type {Set<string>} */ const had = new Set();
  const failed = failedOf(s), sound = availableNativeResourceKeys(s.config || {}).filter((key) => !failed.includes(key));
  const ids = liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (s)).map((house) => idOfHouse(house));
  if (sound.includes('iron_deposits') && ids.some(takesOre)) had.add('iron_ore');
  if (!ids.some(slaughters) && sound.some((key) => SUPPLY_GROUNDS[key]?.gives.includes('livestock')) && !(/** @type {Mark[]} */ (marks)).some((m) => m?.state !== 'bought' && Array.isArray(m?.wares) && m.wares.includes('livestock'))) had.add('meat');
  KNOWN.set(marks, had);
  return had;
}
