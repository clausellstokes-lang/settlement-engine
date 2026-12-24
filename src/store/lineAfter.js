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
/**
 * The first entry of a settlement just saved: where it came from, and what was chosen for it. @param {() => any} get @param {unknown} saveId
 * @param {import('../components/changeLog/createdLines.js').Source} from @param {any} [settlement] as it was saved @param {string} [name] the sample's, or the maker's @returns {void}
 */
export function createdAfter(get, saveId, from, settlement, name) {
  const at = new Date().toISOString();
  Promise.all([writer(), import('../components/changeLog/createdLines.js')])
    .then(([m, { createdLines }]) => m.logAct(get, String(saveId), { act: 'add', of: 'settlement' }, { id: 'created', at, own: createdLines(from, settlement, name) })).catch(() => {});
}
/** The presses of the eyes and of the sharing page, one after another. */
let quick = Promise.resolve();
/**
 * One press of the eyes or of the sharing page, gathered. @param {() => any} get @param {unknown} saveId
 * @param {(m: typeof import('../components/changeLog/readerActs.js')) => Record<string, import('../components/changeLog/changeLogWriter.js').Piece>} pieces @returns {void}
 */
export function gatherAfter(get, saveId, pieces) {
  const at = new Date().toISOString();
  quick = quick.then(async () => {
    const [m, acts] = await Promise.all([writer(), import('../components/changeLog/readerActs.js')]);
    const told = pieces(acts);
    if (Object.keys(told).length) m.gather(get, String(saveId), told, { at });
  }).catch(() => {});
}
/** A press of the sharing page that speaks for itself, after what was gathered before it. @param {() => any} get @param {unknown} saveId @param {Act} act @param {Line[]} [own] @returns {void} */
export function shareAfter(get, saveId, act, own = []) {
  const at = new Date().toISOString();
  quick = quick.then(async () => {
    const m = await writer();
    m.gatheredNow(get, saveId);
    await m.logAct(get, String(saveId), act, { at, own });
  }).catch(() => {});
}
/** What a Save carried along once it had landed: a removed rumour taken back from the shared page. @param {() => any} get @param {unknown} saveId @param {Act} act @returns {void} */
export function carriedAfter(get, saveId, act) {
  const at = new Date().toISOString();
  writer().then((m) => m.followOn(get, String(saveId), act, (acts) => acts.some((a) => a.of === 'rumour'), at)).catch(() => {});
}
/** What an earlier visit left, or a lost connection, taken up. @param {() => any} get @returns {void} */
export const resumeLines = (get) => { writer().then((m) => m.resumeChronicle(get)).catch(() => {}); };
