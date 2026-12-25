/**
 * domain/display/exportPotentialShown.js: WHAT A SETTLEMENT COULD SELL OF ITS GROUND, WITH THE NOTE ON EACH. The resource analysis notes a material
 * "worked only to semi-finished goods" wherever an institution of its chain is missing; the chain's own card may name boots and saddles made here all
 * the same, for a cobbler finishes what no saddler does. The note goes where a card names a finished good of that material; the row stays.
 *
 * Read by the Resources page and the printed dossier. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/slipsEconomyWords.test.js
 */
import { FINISHED_BY_HOUSE, HALF_WAY_CARDS } from '../facts/halfWayGoods.js';
import { chainsOnPage } from './chainsOnPage.js';
import { chainOutputsShown } from './tradeListDisplay.js';

/** The stored note of a material worked part of the way. */
const HALF_WAY = /semi-finished/;
/** The goods a sawmill turns out are the half-finished ones a timber row names, so they answer no note. */
const NOT_FINISHED = new Set([...FINISHED_BY_HOUSE.Sawmill, ...FINISHED_BY_HOUSE['Charcoal burner']]);
const FINISHED = new Set(Object.values(FINISHED_BY_HOUSE).flat().filter((good) => !NOT_FINISHED.has(good)));

/** @typedef {Record<string, unknown> & { chain?: unknown, reason?: unknown }} ExportRow */

/**
 * @param {unknown} settlement @returns {ExportRow[]} the rows of `resourceAnalysis.exports`, a note that a card denies left out
 */
export function exportPotentialShown(settlement) {
  const rows = /** @type {{ resourceAnalysis?: { exports?: unknown } | null } | null | undefined} */ (settlement)?.resourceAnalysis?.exports;
  if (!Array.isArray(rows)) return [];
  /** @type {ReturnType<typeof chainsOnPage> | null} */
  let chains = null;
  return rows.map((row) => {
    if (!row || typeof row !== 'object' || !HALF_WAY.test(String(row.reason ?? ''))) return row;
    const cards = /** @type {Record<string, ReadonlyArray<string>>} */ (HALF_WAY_CARDS)[String(row.chain ?? '').toLowerCase()] ?? [];
    chains ??= chainsOnPage(settlement);
    const finished = chains.some((c) => cards.includes(String(c.chainId ?? '')) && chainOutputsShown(/** @type {Parameters<typeof chainOutputsShown>[0]} */ (c),
      /** @type {Parameters<typeof chainOutputsShown>[1]} */ (settlement)).some((good) => FINISHED.has(good)));
    return finished ? { ...row, reason: '' } : row;
  });
}
