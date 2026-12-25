/**
 * domain/display/incomesToday.js: WHAT EACH INCOME BRINGS IN TODAY (ROUND 2, trade 1; the owner's rule: what has stopped sells nothing).
 *
 *   incomeRowsToday(town)   the income rows as every page prints them: each with its share of today's money, the largest first
 *
 * The stored shares are those of the economy as it is made: the crime, the powers, the prosperity and the prices are reckoned from them, and none of
 * these moves here. The share a page prints is read by the one reading that prints the mark beside it (`economicsCrisisMarks.js`): a row whose mark
 * says that its trade has stopped keeps its place in the table and brings in nothing; one that is short, scarce or curtailed keeps a part; what they
 * lose is shared out among the others by their own shares. A place where no row is marked is handed back as it stands, the same list. So a crisis that
 * is taken away leaves nothing behind, and a settlement saved before is told right when it is opened.
 *
 * THE PART is a figure the record or the rule of weight already has: in a famine what the food record says is left of the harvest; else the half that
 * an institution without its trade works at (`weightWorking.js :: STATE_FACTORS`), once: where the stored share was reckoned at less already, it stands.
 *
 * The criminal row is held at its figure: what it takes is no part of what the others earn. Where no lawful trade works at all it stands alone.
 *
 * Pure: no draw, no write.
 * @enforced-by tests/domain/coherence/round2TradeIncomes.test.js
 */
import { INCOME_LINE_HOUSES } from '../townEdit/weightIncomeLines.js';
import { STATE_FACTORS } from '../townEdit/weightWorking.js';
import { houseStateFactor } from '../institutions/houseState.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { idOfHouse } from '../facts/supplyStory.js';
import { incomeTradeHousesOf, rowVentureMark, stoppingCrisesOf, stopsWhole, supplyOfRow } from './crisisStoppedRow.js';
import { incomeKindShown, incomeMarkShown } from './economicsCrisisMarks.js';
import { isCriminalLine } from './incomeDisplayName.js';

/** @typedef {Record<string, any>} Row */
/** @typedef {'stopped' | 'part' | null} IncomeState `null`: no mark, the row brings in what it does */

const rec = (/** @type {unknown} */ v) => /** @type {Row} */ (v && typeof v === 'object' ? v : {});
const list = (/** @type {unknown} */ v) => /** @type {Row[]} */ (Array.isArray(v) ? v : []);
const shareOf = (/** @type {Row} */ row) => Math.max(0, Number(row?.percentage) || 0);

/** The one income the reckoner cuts by itself in a place cut off, though people go on paying it (`generators/economy/incomeShares.js`, the trade lines). */
const CUT_WITH_THE_ROAD = 'Market Taxes';

/**
 * Whether the mark of an income row says that it has stopped, or that a part of it goes on.
 * @param {unknown} town @param {Row} row @param {string[]} [crises] @returns {IncomeState}
 */
export function incomeStateToday(town, row, crises = stoppingCrisesOf(/** @type {object} */ (town))) {
  if (isCriminalLine(row) || incomeMarkShown(/** @type {object} */ (town), row, crises) === null) return null;
  const kind = incomeKindShown(/** @type {object} */ (town), row, crises);
  if (kind !== null) return stopsWhole(kind) ? 'stopped' : 'part';
  return rowVentureMark(town, 'income', row) || supplyOfRow(town, 'income', row, crises)?.state === 'stopped' ? 'stopped' : 'part';
}

/** The part a row keeps that is marked and not stopped. @param {Row} town @param {Row} row @param {string[]} crises @returns {number} */
function partKept(town, row, crises) {
  const kind = incomeKindShown(town, row, crises);
  if (kind === 'famine') {
    const cut = Number(town.economicState?.foodSecurity?.foodRecord?.famineCutPct);
    if (cut > 0 && cut < 100) return 1 - cut / 100;
  }
  const source = String(row.source);
  if (source === CUT_WITH_THE_ROAD && kind?.startsWith('under_siege')) return 1;
  const ids = Object.hasOwn(INCOME_LINE_HOUSES, source) ? INCOME_LINE_HOUSES[source] : null;
  const houses = ids ? liveInstitutions(/** @type {any} */ (town)).filter((h) => ids.includes(String(idOfHouse(/** @type {any} */ (h))))) : incomeTradeHousesOf(town, row);
  const reckonedLess = houses.length > 0 && houses.every((h) => houseStateFactor(/** @type {any} */ (h), town) < 1);
  return reckonedLess ? 1 : STATE_FACTORS.plague;
}

/** Whole shares of a total, by the largest remainder; a row that works at all shows one at least. @param {number[]} weights @param {number} total */
function wholeShares(weights, total) {
  const all = weights.reduce((sum, w) => sum + w, 0);
  const exact = weights.map((w) => (all > 0 ? (w / all) * total : 0));
  const out = exact.map((v) => (v > 0 ? Math.max(1, Math.floor(v)) : 0));
  const order = exact.map((v, i) => i).filter((i) => exact[i] > 0).sort((a, b) => (exact[b] - out[b]) - (exact[a] - out[a]) || a - b);
  let left = total - out.reduce((sum, v) => sum + v, 0);
  for (let at = 0; left > 0 && order.length; at = (at + 1) % order.length) { out[order[at]] += 1; left -= 1; }
  while (left < 0) {
    const most = out.reduce((best, v, i) => (v > out[best] ? i : best), 0);
    if (out[most] <= 1) break;
    out[most] -= 1; left += 1;
  }
  return out;
}

/** The lists already told, so that none is told twice. @type {WeakSet<object>} */
const TOLD = new WeakSet();
/** Each settlement's rows, told once for the parts of the record they are read from. @type {WeakMap<object, { from: unknown[], rows: Row[] }>} */
const KNOWN = new WeakMap();
const readFrom = (/** @type {Row} */ s) => [s.economicState, s.economicState?.incomeSources, s.institutions, s.config, s.stress, s.stressors, s.activeConditions];

/**
 * The income rows of a settlement as its pages print them today.
 * @param {unknown} town the settlement as the page holds it @returns {Row[]} the stored list itself where no row is marked
 */
export function incomeRowsToday(town) {
  const s = rec(town);
  const rows = list(s.economicState?.incomeSources);
  if (!rows.length || TOLD.has(rows)) return rows;
  const from = readFrom(s), known = KNOWN.get(s);
  if (known && known.from.every((part, i) => part === from[i])) return known.rows;
  const told = toldToday(s, rows);
  KNOWN.set(s, { from, rows: told });
  return told;
}

/** @param {Row} s @param {Row[]} rows @returns {Row[]} */
function toldToday(s, rows) {
  const crises = stoppingCrisesOf(s);
  const states = rows.map((row) => incomeStateToday(s, row, crises));
  if (states.every((state) => state === null)) return rows;
  const parts = rows.map((row, i) => (states[i] === 'stopped' ? 0 : states[i] === 'part' ? partKept(s, row, crises) : 1));
  if (parts.every((part) => part === 1)) return rows;
  const lawful = rows.map((row) => !isCriminalLine(row));
  const weights = rows.map((row, i) => (lawful[i] ? shareOf(row) * parts[i] : 0));
  const works = weights.some((w) => w > 0);
  // what the lawful trades hold together stays theirs; where none of them works, the criminal row is all there is
  const whole = rows.reduce((sum, row, i) => sum + (lawful[i] === works ? shareOf(row) : 0), 0);
  const shares = works ? wholeShares(weights, whole) : rows.map((row, i) => (lawful[i] || !(whole > 0) ? 0 : 100));
  const told = rows.map((row, i) => (lawful[i] || !works ? { ...row, percentage: shares[i] } : row))
    .map((row, i) => ({ row, i })).sort((a, b) => shareOf(b.row) - shareOf(a.row) || a.i - b.i).map(({ row }) => row);
  TOLD.add(told);
  return told;
}

/**
 * An economy with today's incomes in the record's place, for a page that is handed the two apart.
 * @template T @param {unknown} town @param {T} economy the settlement's own, or the one in hand @returns {T}
 */
export function economyToday(town, economy) {
  const eco = rec(economy), rows = incomeRowsToday({ ...rec(town), economicState: economy });
  return rows.length && rows !== eco.incomeSources ? /** @type {T} */ (/** @type {unknown} */ ({ ...eco, incomeSources: rows })) : economy;
}

/** How many of the incomes a page prints are its first. */
const FIRST_INCOMES = 3;
/**
 * Whether the row of crime stands among the first three of the incomes as printed, and above another that earns: a trade that large is not called small.
 * @param {ReadonlyArray<Row>} rows as `incomeRowsToday` answers them @returns {boolean}
 */
export function shadowAmongTheFirst(rows) {
  const crime = rows.reduce((sum, row) => (isCriminalLine(row) ? Math.max(sum, shareOf(row)) : sum), 0);
  if (!(crime > 0)) return false;
  const lawful = rows.filter((row) => !isCriminalLine(row)).map(shareOf);
  return lawful.filter((share) => share > crime).length < FIRST_INCOMES && lawful.some((share) => share > 0 && share < crime);
}
