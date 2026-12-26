/**
 * domain/display/exportPotentialShown.js: WHAT A SETTLEMENT COULD SELL OF ITS GROUND, WITH THE NOTE ON EACH. The resource analysis lists a material by the
 * institutions of its chain alone. The page's other lines know more, and a row says nothing against them:
 *   - food is left out where the settlement grows less than it eats, and a row of nothing else goes with it;
 *   - a material that nobody here digs or works has no row (`validationOnPage.js :: dugByNobody`);
 *   - "worked only to semi-finished goods" is left out where a card names a finished good of it, or where an institution here finishes the work;
 *   - no note stands where an institution of the chain is marked: a trade that is short or stopped has no "every step" to show.
 *
 * Read by the Resources page and the printed dossier. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/slipsEconomyWords.test.js, tests/domain/coherence/round1EconomyGoods.test.js
 */
import { FINISHED_BY_HOUSE, HALF_WAY_CARDS } from '../facts/halfWayGoods.js';
import { crisisOf } from '../facts/crisisKind.js';
import { offersFoodSurplus } from '../foodSurplus.js';
import { chainsOnPage } from './chainsOnPage.js';
import { rowMarkText } from './crisisStoppedRow.js';
import { chainOutputsShown } from './tradeListDisplay.js';
import { dugByNobody, workersOfMaterial } from './validationOnPage.js';

/** The stored note of a material worked part of the way. */
const HALF_WAY = /semi-finished/;
/** The goods a sawmill turns out are the half-finished ones a timber row names, so they answer no note. */
const NOT_FINISHED = new Set([...FINISHED_BY_HOUSE.Sawmill, ...FINISHED_BY_HOUSE['Charcoal burner']]);
const FINISHED = new Set(Object.values(FINISHED_BY_HOUSE).flat().filter((good) => !NOT_FINISHED.has(good)));
/** The materials that are food, whatever is made of them; and the food among what others give. */
const FOOD_MATERIALS = new Set(['grain', 'fish']);
const FOOD = /^(?:bread|beer|flour|stored grain|cheese|dairy|meat|preserved (?:meat|fish)|fresh produce|dates|dried dates|date wine)$/i;

/** @typedef {Record<string, unknown> & { chain?: unknown, reason?: unknown, product?: unknown }} ExportRow */

/** @param {unknown} settlement @returns {boolean} it grows more than it eats, and no famine is in force */
function foodToSpare(settlement) {
  const s = /** @type {{ economicState?: { foodSecurity?: { foodRecord?: Parameters<typeof offersFoodSurplus>[0] } | null } | null } | null | undefined} */ (settlement);
  return offersFoodSurplus(s?.economicState?.foodSecurity?.foodRecord) && !crisisOf(/** @type {object} */ (settlement ?? {})).has('famine');
}

/** A row less its food, or null where nothing else is on it. @param {ExportRow} row @returns {ExportRow | null} */
function lessItsFood(row) {
  if (FOOD_MATERIALS.has(String(row.chain ?? '').toLowerCase())) return null;
  const goods = String(row.product ?? '').split(', '), kept = goods.filter((good) => !FOOD.test(good.trim()));
  return kept.length === goods.length ? row : kept.length > 0 ? { ...row, product: kept.join(', ') } : null;
}

/**
 * @param {unknown} settlement @returns {ExportRow[]} the rows of `resourceAnalysis.exports`, less what another line of the page denies
 */
export function exportPotentialShown(settlement) {
  const rows = /** @type {{ resourceAnalysis?: { exports?: unknown } | null } | null | undefined} */ (settlement)?.resourceAnalysis?.exports;
  if (!Array.isArray(rows)) return [];
  const s = /** @type {Parameters<typeof dugByNobody>[0]} */ (settlement), spare = foodToSpare(settlement);
  /** @type {ReturnType<typeof chainsOnPage> | null} */
  let chains = null;
  /** @param {ExportRow} row @returns {boolean} a card names a finished good of it */
  const finishedOnCard = (row) => {
    const cards = /** @type {Record<string, ReadonlyArray<string>>} */ (HALF_WAY_CARDS)[String(row.chain ?? '').toLowerCase()] ?? [];
    chains ??= chainsOnPage(settlement);
    return chains.some((c) => cards.includes(String(c.chainId ?? '')) && chainOutputsShown(/** @type {Parameters<typeof chainOutputsShown>[0]} */ (c),
      /** @type {Parameters<typeof chainOutputsShown>[1]} */ (settlement)).some((good) => FINISHED.has(good)));
  };
  return rows.flatMap((/** @type {ExportRow} */ stored) => {
    if (!stored || typeof stored !== 'object') return [stored];
    if (dugByNobody(s, stored.chain)) return [];
    const row = spare ? stored : lessItsFood(stored);
    if (!row) return [];
    if (!row.reason) return [row];
    const { houses, finished } = workersOfMaterial(s, row.chain);
    const marked = houses.some((house) => rowMarkText(settlement, 'house', house) !== null);
    return [marked || (HALF_WAY.test(String(row.reason)) && (finished || finishedOnCard(row))) ? { ...row, reason: '' } : row];
  });
}
