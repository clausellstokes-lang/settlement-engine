/**
 * domain/seat/seatRead.js: HOW THE DOMAIN READS A GOVERNMENT AND A SEAT (GOVERNMENT ONE 5), beside the leaf that lays them
 * (`seat/governmentRecord.js`). One power stands as the marked row and the government beside it on `powerStructure.seat`; a record
 * that was never folded has no `seat`, and its government still stands as the marked row. Every reader here answers for both.
 *
 *   seatOfRecord(record)      the seat's facts, or null for a record never folded
 *   rulingVerdictsOf(record)  the four stored words of the government that rules today (a crisis's while it rules), or null: no
 *                             reader guesses them from the government's name where they stand
 *   seatFormOf(record, row)   the seat's stored form (order, war, faith and the rest): the seat's own, else on an unfolded record its
 *                             marked row's, where a rename wrote it (`facts/powerKind.js :: storedFormOf`); null where neither holds one
 *   ruleNameOf(record)        the name of how the place is ruled, never the power's: what a word test reads for an old name
 *   printedRuleNameOf(record, rowName)  the same name as a sentence prints it, in its capitals (R-15)
 *   seatPowerStandsApart(record)         whether the power in the seat is a power beside its office: true of every place decided by the
 *                             ranking; of a saved place only where the power had a row of its own beside the old council
 *   weighedRecordOf(record)   the record a FIGURE is reckoned from: a saved place as it was born, the office parted from the power
 *                             again (`governmentRecord.js :: weighedRows`); every other record itself, by reference
 *
 * Pure: no roll, no clock, no write.
 * @enforced-by tests/domain/seat/seatRead.test.js
 */
import { governmentNameOf, weighedRows } from './governmentRecord.js';
import { storedFormOf } from '../facts/powerKind.js';
import { capitalGovernmentName } from '../../data/governmentNameAliases.js';

/** @typedef {import('./governmentRecord.js').SeatRecord} SeatRecord */
/** @typedef {import('./governmentRecord.js').SeatedSettlement} SeatedSettlement */
/** @typedef {NonNullable<import('./governmentRecord.js').Government['verdicts']>} Verdicts */

/** @param {unknown} record @returns {SeatRecord | null} */
export function seatOfRecord(record) {
  const seat = /** @type {SeatedSettlement | null | undefined} */ (record)?.powerStructure?.seat;
  return seat && typeof seat === 'object' && !Array.isArray(seat) ? seat : null;
}

/** @param {unknown} record @returns {Verdicts | null} */
export function rulingVerdictsOf(record) {
  const seat = seatOfRecord(record);
  const said = seat?.crisis ? seat.crisis.government?.verdicts : seat?.verdicts;
  return said && typeof said === 'object' ? said : null;
}

/** @param {unknown} record @param {unknown} row the marked row @returns {import('../facts/powerKind.js').SeatForm | null} */
export function seatFormOf(record, row) {
  const form = rulingVerdictsOf(record)?.form;
  return form && typeof form === 'object' ? /** @type {import('../facts/powerKind.js').SeatForm} */ (form) : storedFormOf(row);
}

/**
 * The government's name where the record has a seat; else the marked row's, which is the government itself on an unfolded record.
 * @param {unknown} record @param {() => string} rowName the marked row's name, asked only for an unfolded record @returns {string}
 */
export function ruleNameOf(record, rowName) {
  return seatOfRecord(record) ? governmentNameOf(/** @type {SeatedSettlement} */ (record)) : rowName();
}

/** @param {unknown} record @param {() => string} rowName @returns {string} */
export function printedRuleNameOf(record, rowName) {
  return seatOfRecord(record) ? String(capitalGovernmentName(ruleNameOf(record, rowName))) : rowName();
}

/** @param {unknown} record @returns {boolean} */
export function seatPowerStandsApart(record) {
  const seat = seatOfRecord(record);
  return !!seat && (seat.from !== 'folded' || !!seat.born?.own);
}

/** A folded record's view, by the power structure it was made from: a figure asked twice is reckoned once. @type {WeakMap<object, { of: object, view: object }>} */
const VIEWS = new WeakMap();

/**
 * @template {object | null | undefined} T
 * @param {T} record @returns {T} the same reference for every record but a folded one
 */
export function weighedRecordOf(record) {
  const seat = seatOfRecord(record);
  const s = /** @type {SeatedSettlement | null | undefined} */ (record);
  const ps = s?.powerStructure;
  if (!s || !ps || !seat || seat.from !== 'folded' || !seat.born) return record;
  const hit = VIEWS.get(s);
  if (hit && hit.of === ps) return /** @type {T} */ (hit.view);
  const { born: _born, ...rest } = seat; // its rows stand parted already, so the view is never parted twice
  const view = { ...s, powerStructure: { ...ps, factions: weighedRows(s), governingName: governmentNameOf(s), seat: rest } };
  VIEWS.set(s, { of: ps, view });
  return /** @type {T} */ (/** @type {unknown} */ (view));
}
