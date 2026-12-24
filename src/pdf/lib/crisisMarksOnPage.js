/**
 * pdf/lib/crisisMarksOnPage.js: THE MARKS OF THE PAGES, IN THE BOOK AND THE JOURNAL (TAIL-EXPORTS-PDF-2, LEFT-PDF L1, PDF-2). The PDF and
 * the Foundry journal print the mark, the word and the chain's state that the settlement's pages print, by asking what the pages ask:
 * `domain/display/supplyShown.js` for a service, an institution and a supply chain, `economicsCrisisMarks.js` for an income share. A row
 * takes one mark: a crisis's first and alone, else what it lacks.
 *
 * Pure: reads the record, writes nothing.
 */
import { stoppingCrisesOf, rowStoppedBy, crisisMarkText, markedDescription, ordinaryTimesLine, STOPPED_WORD } from '../../domain/display/crisisStoppedRow.js';
import { incomeKindShown, incomeMarkShown } from '../../domain/display/economicsCrisisMarks.js';
import { chainLineShown, rowMarkText, rowWordOf, supplyOfRow } from '../../domain/display/supplyShown.js';

/** @typedef {'service' | 'house' | 'chain' | 'income'} RowKind */
/** @typedef {Record<string, unknown> | null | undefined} Row */
/** @typedef {object | null | undefined} Town */

/** The active stopping crises of a record, read once a record. @type {WeakMap<object, string[]>} */
const CRISES = new WeakMap();
/** @param {Town} settlement @returns {string[]} */
function crisesOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return [];
  let crises = CRISES.get(settlement);
  if (!crises) { crises = stoppingCrisesOf(settlement); CRISES.set(settlement, crises); }
  return crises;
}

/** The kind of the crisis's mark on this row, or null. @param {Town} settlement @param {RowKind} kind @param {Row} row @returns {string | null} */
export function stoppedOnPage(settlement, kind, row) {
  const crises = crisesOf(settlement);
  if (crises.length === 0) return null;
  const crisis = kind === 'income' ? incomeKindShown(settlement, row, crises) : rowStoppedBy(settlement, kind, row, crises);
  return crisis && crisisMarkText(settlement, crisis) ? crisis : null;
}

/** The row's one mark, as its page prints it, or null. @param {Town} settlement @param {RowKind} kind @param {Row} row @returns {string | null} */
export function markOnPage(settlement, kind, row) {
  if (!settlement || !row) return null;
  if (kind === 'income') return incomeMarkShown(settlement, row, crisesOf(settlement));
  if (kind === 'chain') return chainLineShown(settlement, row).mark;
  return rowMarkText(settlement, kind, row, crisesOf(settlement));
}

/**
 * The description as the page prints it: the mark, then the description of ordinary times (`descOrdinary`, which the printed record
 * carries for a house whose own line tells of the siege: `printRecord.js`).
 * @param {Town} settlement @param {RowKind} kind @param {Row} row @param {unknown} desc @returns {string}
 */
export const markedOnPage = (settlement, kind, row, desc) => {
  const mark = markOnPage(settlement, kind, row);
  return markedDescription(mark, mark && kind === 'house' ? row?.descOrdinary ?? desc : desc);
};

/**
 * The one word after a name that prints no description ("stopped", "curtailed", "short"), as the Institutions page's service names
 * carry it; null where there is none.
 * @param {Town} settlement @param {'service' | 'house' | 'income'} kind @param {Row} row @returns {string | null}
 */
export function stoppedWordOnPage(settlement, kind, row) {
  const crisis = stoppedOnPage(settlement, kind, row);
  return crisis ? STOPPED_WORD[crisis] ?? null : rowWordOf(settlement, kind, row, crisesOf(settlement));
}

/**
 * The one head line for a chapter whose rows these are, where at least one is marked; else null.
 * @param {Town} settlement @param {ReadonlyArray<readonly [RowKind, Row]>} rows @returns {string | null}
 */
export function ordinaryTimesOnPage(settlement, rows) {
  const stopped = rows.map(([kind, row]) => stoppedOnPage(settlement, kind, row));
  const lacking = rows.some(([kind, row], i) => stopped[i] === null && kind !== 'chain' && !!supplyOfRow(settlement, kind, row, crisesOf(settlement))?.mark);
  return ordinaryTimesLine(/** @type {string[]} */ (stopped.filter(Boolean)), lacking);
}
