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
 *   ruleSaidOf(record, rowName)  that name as a sentence says it, and "her" or "his" where it names the one who rules
 *   seatPowerStandsApart(record)         whether the power in the seat is a power beside its office: true of every place decided by the
 *                             ranking; of a saved place only where the power had a row of its own beside the old council
 *   powersCounted(record)     how many powers stand, as the cuts of a size count them
 *   withPowerMoved(ps, row, points)      a power's own weight moved, its office left with the points it had
 *
 * Pure: no roll, no clock, no write.
 * @enforced-by tests/domain/seat/seatRead.test.js
 */
import { governmentNameOf, seatPowerOf, weighedRows, withOwnMoved } from './governmentRecord.js';
import { storedFormOf } from '../facts/powerKind.js';
import { capitalGovernmentName } from '../../data/governmentNameAliases.js';
import { governmentNamesAPerson, governmentPersonOf } from '../../data/people/governmentPerson.js';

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

/** The sex of the one in the seat, as this record's own card says it, 'unsaid' where the card is there without it; null where nobody sits there or the reader may not see who does. @param {any} record @returns {unknown} */
function sexOfTheSeated(record) {
  if (record?.powerStructure?.seat?.vacant === true) return null;
  const power = seatPowerOf(record);
  const first = (Array.isArray(record?.npcs) ? record.npcs : []).find((/** @type {any} */ card) => !card?.ousted && Array.isArray(card?.memberships)
    && card.memberships.some((/** @type {any} */ m) => m?.power === power && m?.rank === 1));
  return first ? first.gender || 'unsaid' : null;
}

/**
 * A GOVERNMENT NAMED FOR THE ONE WHO RULES, in a sentence: "the Town Mayor" with "her" or "his" from the one in the seat ("their" where the sex is not known). Where nobody is seen
 * there the sentence speaks of the office ("the office of Town Mayor", "its") and says nothing of a person. Every other government, and a
 * record that names no seat, is said by its name and is an "it".
 * @param {unknown} record @param {() => string} rowName
 * @returns {{ name: string, person: import('../../data/people/governmentPerson.js').PersonWords | null, ofPerson: boolean }}
 */
export function ruleSaidOf(record, rowName) {
  const name = printedRuleNameOf(record, rowName);
  if (!seatOfRecord(record) || !governmentNamesAPerson(name)) return { name, person: null, ofPerson: false };
  const person = governmentPersonOf(name, sexOfTheSeated(record));
  return { name: person ? name : `office of ${name}`, person, ofPerson: true };
}

/** @param {unknown} record @returns {boolean} */
export function seatPowerStandsApart(record) {
  const seat = seatOfRecord(record);
  return !!seat && (seat.from !== 'folded' || !!(seat.born ? seat.born.own : seat.holder)); // a weighed record names it in `holder`
}

/**
 * How many powers stand, as the cuts of a size count them: they were set when the office stood as a power beside the one that held it.
 * A saved place is counted as it was born; where one row holds both, the office is counted with it.
 * @param {unknown} record @returns {number}
 */
export function powersCounted(record) {
  return weighedRows(/** @type {SeatedSettlement} */ (record)).length + (seatOfRecord(record)?.from === 'born' ? 1 : 0);
}

/**
 * A power's own weight moved by `points`: on the row in the seat the office keeps the points it had (`governmentRecord.js ::
 * withOwnMoved`); on every other row, and on an unfolded record, the row's figure moves.
 * @template {object} P @param {P} ps the power structure @param {object} row @param {number} points @returns {P}
 */
export function withPowerMoved(ps, row, points) {
  const held = /** @type {import('./governmentRecord.js').SeatedPowerStructure} */ (ps);
  const f = /** @type {import('./governmentRecord.js').PowerRow} */ (row);
  if (held.seat && f.isGoverning === true) return /** @type {P} */ (withOwnMoved(held, points));
  return /** @type {P} */ ({ ...held, factions: (held.factions || []).map((each) => (each === f ? { ...each, power: Math.round((Number(each.power) || 0) + points) } : each)) });
}
