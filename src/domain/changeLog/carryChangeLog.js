/**
 * domain/changeLog/carryChangeLog.js: THE MAKER'S CHANGE LOG GOES ON WITH THE ROW (CHRONICLE 1, 2026-12-23). A saved row's campaign state is
 * built afresh by several writers of the store; each one lays this beside what it builds, so no writer drops the log. A leaf: it comes with the
 * first load, so it imports nothing and reads nothing of what the log holds (changeLog.js does that, and is loaded with the page).
 * @param {{ changeLog?: unknown } | null | undefined} state the row's campaign state as it stands @returns {{ changeLog?: unknown[] }}
 */
export const carryChangeLog = (state) => (Array.isArray(state?.changeLog) ? { changeLog: state.changeLog } : {});

/** A saved row as it goes into a file that is made to be handed on: without the maker's change log, everything else as it stands.
 * @template T @param {T} row @returns {T} */
export function rowWithoutLog(row) {
  const { campaignState } = /** @type {{ campaignState?: { changeLog?: unknown } | null }} */ (row || {});
  if (!campaignState || !Object.hasOwn(campaignState, 'changeLog')) return row;
  const { changeLog: _log, ...state } = campaignState;
  return { ...row, campaignState: state };
}
