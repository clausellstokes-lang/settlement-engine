/**
 * settlements/ledgerColumns.js: THE COLUMNS OF THE LIBRARY'S LINES, stated once. The register of the unassigned
 * settlements and the register of each campaign's folder draw the same line (`SettlementCard`), so their heads
 * (`LedgerHeads`) and the rows that span a line's whole width read this one answer.
 *
 *   from 800 px   Settlement, Size, Health, Actions; with "Status" (where a settlement stands in the canon) between them, from 900
 *   601 to there  Settlement, Actions: the size, the standing and the health stand under the name
 *   to 600 px     Settlement: the presses stand under the words too
 *
 * "Settlement" holds the picture and the words beside it. In "Select" the mark's column stands before it.
 */

/** Below this width (px) the size, the standing and the health stand under the name and their columns are not drawn: the picture, the date and
 *  the columns' longest words need that much beside each other, and "Status" is one column more.
 *  @param {boolean} showStatus */
export const ledgerFold = (showStatus) => (showStatus ? 900 : 800);
/** Below this width (px) the line's gaps close up and its date stands without the hour, so that a long name keeps its room
 *  (`max-width: 1000px` in styles/librarySheet.css). */
export const LEDGER_TIGHT = 1001;
/** Below this width (px) the line takes a phone's form (`max-width: 600px`, as the site's sheets do). */
export const LEDGER_PHONE = 601;

/**
 * @param {{ phone?: boolean, folded?: boolean, showStatus?: boolean, selectMode?: boolean }} face
 * @returns {string[]} the heads, in the order the line's cells stand
 */
export function ledgerColumns({ phone = false, folded = false, showStatus = true, selectMode = false }) {
  const narrow = folded || phone;
  return [
    ...(selectMode ? ['Select'] : []),
    'Settlement',
    ...(narrow ? [] : ['Size', ...(showStatus ? ['Status'] : []), 'Health']),
    ...(phone ? [] : ['Actions']),
  ];
}
