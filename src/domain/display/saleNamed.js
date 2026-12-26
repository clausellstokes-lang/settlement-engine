/**
 * domain/display/saleNamed.js: A PERSON'S LINE NAMES NO SALE THAT NOBODY HERE MAKES. A card's line says that a house "sends sacred wood out of the place"; it was
 * dealt from the list of exports as it stood, and in an older save, or after the only bathhouse is gone, nobody here wins that good (`facts/gatheredHere.js`). At the
 * page's last step (townPrinted.js) the line names the first good that the settlement does sell. Where it sells none, the stored line stands. Nothing is written.
 *
 * Pure: no draw, no clock.
 * @enforced-by tests/domain/coherence/round1EconomyGoods.test.js
 */
import { GROUND_GATHERERS } from '../../data/groundGatherers.js';
import { gatheredHere } from '../facts/gatheredHere.js';
import { waresOfLabel } from '../supply/goodsTownInputs.js';
import { exportsAsPrinted } from './tradeListDisplay.js';

/** The words a line of `data/npcStructureVariants.js` puts before its good. */
const BEFORE = '(sends out|sends|gets for its|best of the|the trade in)';

/** @param {unknown} record the settlement @returns {{ from: RegExp, to: string } | null} null where every good named is won here, or nothing else is sold */
export function salesUnwonOf(record) {
  const sold = /** @type {{ economicState?: { primaryExports?: unknown } | null } | null | undefined} */ (record)?.economicState?.primaryExports;
  if (!Array.isArray(sold)) return null;
  const unwon = Object.keys(GROUND_GATHERERS).filter((good) => !gatheredHere(record, good));
  if (unwon.length === 0) return null;
  const plain = (/** @type {string} */ label) => label.replace(/\s*\([^)]*\)/g, '').trim();
  const first = exportsAsPrinted(/** @type {Parameters<typeof exportsAsPrinted>[0]} */ (record), { audience: 'owner' }).find((label) => !/\(transit\)/.test(label) && waresOfLabel(label).length > 0);
  return first ? { from: new RegExp(`\\b${BEFORE} (?:${unwon.map((good) => plain(good).toLowerCase()).join('|')})\\b`, 'g'), to: `$1 ${plain(first).toLowerCase()}` } : null;
}

/** @param {string} text @param {ReturnType<typeof salesUnwonOf>} sales @returns {string} */
export const saleNamed = (text, sales) => (sales ? text.replace(sales.from, sales.to) : text);
