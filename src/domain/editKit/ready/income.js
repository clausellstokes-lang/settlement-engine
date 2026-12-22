/**
 * domain/editKit/ready/income.js: AN INCOME SOURCE'S WORDS (QUILLS 2, pool 5). The forge has one line for a source in one state, and
 * for some a plainer line that claims less of the same trade; where the fuller line is true the plainer is true too, and is offered.
 * After it stand the house's own ready lines of that source (data/readyLines/income.js), true in every state the source can have.
 */
import { INCOME_READY_LINES, INCOME_READY_LINES_OF_OTHERS } from '../../../data/readyLines/income.js';
import * as line from '../../../generators/economy/incomeLineSiblings.js';
import { itemAt } from './past.js';
import { asWords, linesHere } from './handful.js';

/** What claims less of the same trade. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const PLAINER = Object.freeze({
  [line.ALCHEMY_TRADE_LINE]: [line.ALCHEMIST_SUPPLEMENTS_LINE, line.REMEDIES_LINE],
  [line.ALCHEMIST_SUPPLEMENTS_LINE]: [line.REMEDIES_LINE],
  [line.WOOL_LOCAL_LINE]: [line.WOOL_LOCAL_WORKED_LINE, line.CLOTH_WORKED_LINE],
  [line.WOOL_LOCAL_WORKED_LINE]: [line.CLOTH_WORKED_LINE],
  [line.WOOL_BOUGHT_LINE]: [line.CLOTH_WORKED_LINE],
  [line.LOCAL_ORE_LINE]: [line.METAL_WORKED_LINE],
  [line.LOCAL_COAL_LINE]: [line.METAL_WORKED_LINE],
  [line.IRON_IMPORTED_LINE]: [line.METAL_WORKED_LINE],
  [line.FISH_EXPORT_LINE]: [line.FISH_LANDED_LINE, line.FISH_SOLD_LINE],
  [line.FISH_LANDED_LINE]: [line.FISH_SOLD_LINE],
  [line.TIMBER_LINE]: [line.TIMBER_MANAGED_LINE, line.TIMBER_SAWN_LINE, line.TIMBER_PLAIN_LINE],
  [line.TIMBER_MANAGED_LINE]: [line.TIMBER_PLAIN_LINE],
  [line.TIMBER_SAWN_LINE]: [line.TIMBER_PLAIN_LINE],
  [line.ENTREPOT_LINE]: [line.ENTREPOT_PLAIN_LINE],
  [line.TITHES_RENTS_LINE]: [line.TITHES_RENTS_PLAIN_LINE],
});

/**
 * The ready lines of a row: its source's; a house's that earns a line of its own; a good's that the maker asked for by name
 * (economicState.js calls the row by the good and "Trade").
 * @param {any} row
 */
function linesOf(row) {
  const source = String(row?.source ?? '');
  if (row?.institution) return INCOME_READY_LINES_OF_OTHERS['a house of its own'];
  if (Object.hasOwn(INCOME_READY_LINES, source)) return INCOME_READY_LINES[/** @type {keyof typeof INCOME_READY_LINES} */ (source)];
  return source.endsWith(' Trade') ? INCOME_READY_LINES_OF_OTHERS['a good asked for'] : undefined;
}

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, id, field }) {
  const row = itemAt(settlement.economicState?.incomeSources, id, (/** @type {any} */ r) => r?.source);
  if (!row) return [];
  const plainer = typeof row.desc === 'string' && Object.hasOwn(PLAINER, row.desc) ? PLAINER[row.desc] : [];
  return asWords(field, [...plainer, ...linesHere(settlement, linesOf(row), `income:${row.source}`)]);
}
