/**
 * domain/display/saleNamed.js: A PERSON'S LINE NAMES NO SALE THAT NOBODY HERE MAKES. A card's line says that a house "sends sacred wood out of the place"; it was
 * dealt from the list of exports as it stood, and in an older save, or after the only bathhouse is gone, nobody here wins that good (`facts/gatheredHere.js`). At the
 * page's last step (townPrinted.js) the line names the first good that the settlement does sell. Where it sells
 * nothing else, the line is said without a good. Nothing is written.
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

/** The same lines where nothing else is sold: each is said without a good. `{good}` stands for the one it named. */
const WITHOUT = Object.freeze(/** @type {ReadonlyArray<readonly [string, string]>} */ ([
  ['Holds the seat in a place that sends out {good} and is paid for it.', 'Holds the seat in a place that has little to sell.'],
  ['Runs a smaller house behind the leading one, in a place that sends out {good}.', 'Runs a smaller house behind the leading one.'],
  ['Heads the leading house in a trade that sends {good} out of the place.', 'Heads the leading house in the trade.'],
  ['Holds the seat while money is short, in a place that lives on what it gets for its {good}.', 'Holds the seat while money is short.'],
  ['The best of the {good} trade is already spoken for.', 'The best of the trade is already spoken for.'],
  ['Lives on the trade in {good}, and would be the first to feel it if that trade fell.', 'Lives on trade, and would be the first to feel it if trade fell.'],
]));

/** @typedef {ReadonlyArray<{ from: RegExp, to: string }>} Sales */

/** @param {unknown} record the settlement @returns {Sales | null} null where every good named is won here */
export function salesUnwonOf(record) {
  const sold = /** @type {{ economicState?: { primaryExports?: unknown } | null } | null | undefined} */ (record)?.economicState?.primaryExports;
  if (!Array.isArray(sold)) return null;
  const unwon = Object.keys(GROUND_GATHERERS).filter((good) => !gatheredHere(record, good));
  if (unwon.length === 0) return null;
  const plain = (/** @type {string} */ label) => label.replace(/\s*\([^)]*\)/g, '').trim();
  const goods = `(?:${unwon.map((good) => plain(good).toLowerCase()).join('|')})`;
  const first = exportsAsPrinted(/** @type {Parameters<typeof exportsAsPrinted>[0]} */ (record), { audience: 'owner' }).find((label) => !/\(transit\)/.test(label) && waresOfLabel(label).length > 0);
  if (first) return [{ from: new RegExp(`\\b${BEFORE} ${goods}\\b`, 'g'), to: `$1 ${plain(first).toLowerCase()}` }];
  return WITHOUT.map(([line, to]) => ({ from: new RegExp(line.replace(/\./g, '\\.').replace('{good}', goods), 'g'), to }));
}

/** @param {string} text @param {Sales | null} sales @returns {string} */
export const saleNamed = (text, sales) => (sales ?? []).reduce((line, { from, to }) => line.replace(from, to), text);
