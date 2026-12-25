/**
 * domain/facts/foodGap.js: WHEN A GAP OF FOOD IS A GAP. The one threshold of the site: a place that is short of no more than the food ladder's own
 * first cut (`data/bandLadders.js :: FOOD_SECURITY_CUTS.pressured`, five parts in a hundred of the day's need) feeds itself, and one that has no
 * more than that over has nothing over. Under it the difference is the rounding of a year's harvests, carts and stores into pounds a day.
 *
 * Every page that says "short", "goes short", "a surplus" or "grows less than it eats" asks here, by pounds or by the record's own share, so the
 * food account, its label, the stores, the viability line, the hooks of the crises and the prices cannot part.
 *
 * Pure: no randomness, no clock.
 * @enforced-by tests/domain/coherence/slipsEconomyWords.test.js
 */
import { FOOD_SECURITY_CUTS } from '../../data/bandLadders.js';

/** Whether a share of the day's need, in parts of a hundred, is more than rounding. @param {unknown} pct @returns {boolean} */
export const foodShareCounts = (pct) => Number(pct) > FOOD_SECURITY_CUTS.pressured;

/**
 * Whether pounds a day too few, or too many, are more than rounding. Where no need is known, any pound is.
 * @param {unknown} pounds @param {unknown} need the day's need @returns {boolean}
 */
export function foodGapCounts(pounds, need) {
  const gap = Number(pounds) || 0, of = Number(need) || 0;
  return gap > 0 && (of <= 0 || foodShareCounts((gap / of) * 100));
}

/** The bands of the ladder that say a place falls short. A place of few kinds of food stands on one of them with a small gap, and its pages say so. */
const SHORT_BANDS = Object.freeze(['pressured', 'importDependent', 'deficit', 'famine']);

/**
 * Whether a settlement is short by some pounds a day: they are more than rounding, or its own band on the ladder says that it falls short.
 * @param {unknown} record the settlement @param {unknown} pounds @param {unknown} need @returns {boolean}
 */
export function foodGapHolds(record, pounds, need) {
  const band = /** @type {{ economicState?: { foodSecurity?: { foodRecord?: { band?: unknown } | null } | null } | null } | null | undefined} */ (record)?.economicState?.foodSecurity?.foodRecord?.band;
  return foodGapCounts(pounds, need) || (Number(pounds) > 0 && SHORT_BANDS.includes(String(band)));
}

/**
 * Whether a settlement's own food record leaves it short: the food account's pounds, or the viability view's where they differ.
 * @param {unknown} record the settlement @returns {boolean | undefined} undefined where it holds neither
 */
export function foodGapStands(record) {
  const s = /** @type {{ economicState?: { foodSecurity?: Record<string, unknown> | null } | null, economicViability?: { metrics?: { foodBalance?: Record<string, unknown> | null } | null } | null } | null | undefined} */ (record);
  const held = [s?.economicState?.foodSecurity, s?.economicViability?.metrics?.foodBalance].filter((row) => Number(row?.dailyNeed) > 0);
  return held.length === 0 ? undefined : held.some((row) => foodGapHolds(record, row?.deficit, row?.dailyNeed));
}
