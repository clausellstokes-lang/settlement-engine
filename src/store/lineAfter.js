/**
 * store/lineAfter.js: THE CHRONICLE'S DOORWAY FOR EVERY PRESS THAT DOES NOT PASS lastChange.js (CHRONICLE 1 and 2): an entry for a change that is told
 * by what it is, a quick press to be gathered, and what an earlier visit left. Once the change itself has landed; beside it, waited for by nobody, and
 * silent where it fails. The writer is asked for by the first of them, so nothing of it stands in the first page.
 *
 * @typedef {import('../domain/changeLog/changeLog.js').Act} Act
 * @typedef {import('../domain/changeLog/changeLog.js').Line} Line
 * @typedef {import('./stoodBefore.js').State} State
 * @typedef {{ own?: Line[], id?: string, at?: string, before?: State | null, after?: State | null }} Said `before`, `after`: the settlement on both sides,
 *   where the pages may print it otherwise since; the older one is what the door noted (stoodBefore.js) where it is not handed
 */
import { rowOfSave } from './lastChangeReads.js';
import { stateOfRow, takeStood } from './stoodBefore.js';

const writer = () => import('../components/changeLog/changeLogWriter.js');

/**
 * @param {unknown} landed the change's own write: false, or a promise of false, where it did not land
 * @param {() => any} get @param {unknown} saveId @param {Act | Act[]} act @param {Said} [said] @returns {void}
 */
export function lineAfter(landed, get, saveId, act, said = {}) {
  const at = said.at || new Date().toISOString();
  // both sides are read now: another press may write the row before the writer has come
  const before = said.before ?? takeStood(saveId);
  const row = before ? rowOfSave(get(), saveId) : null;
  const after = said.after ?? (row?.settlement ? stateOfRow(row) : null);
  Promise.resolve(landed).then((ok) => (ok === false ? null : writer().then((m) => m.logAct(get, String(saveId), act, { ...said, at, before, after })))).catch(() => {});
}
/** One press of the eyes or of the sharing page, gathered. @param {() => any} get @param {unknown} saveId @param {Record<string, import('../components/changeLog/changeLogWriter.js').Piece>} pieces @returns {void} */
export function gatherAfter(get, saveId, pieces) {
  const at = new Date().toISOString();
  writer().then((m) => m.gather(get, String(saveId), pieces, { at })).catch(() => {});
}
/** What an earlier visit left, or a lost connection, taken up. @param {() => any} get @returns {void} */
export const resumeLines = (get) => { writer().then((m) => m.resumeChronicle(get)).catch(() => {}); };
