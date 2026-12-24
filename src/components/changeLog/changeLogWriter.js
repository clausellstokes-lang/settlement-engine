/**
 * changeLog/changeLogWriter.js: ONE LINE OF THE MAKER'S CHANGE LOG FOR EACH PRESS (CHRONICLE 1). store/lastChange.js asks for it once a change has
 * landed, "Undo" and "Redo" and a restored snapshot by their own press. Loaded with the first change, never with the page.
 *
 * IT NEVER TOUCHES THE CHANGE. The change has been written before this is asked for; what fails here fails alone and says nothing: the entry is
 * held in memory, by its settlement and its maker, and goes with the next one that is written. One press at a time, in the order they came.
 *
 * ONE TRUTH: the row in `savedSettlements`. It takes the log only once the write has landed, so what this device holds is what the row holds.
 *
 * @typedef {import('../../store/lastChange.js').Half} Half
 * @typedef {import('../../domain/changeLog/changeLog.js').Entry} Entry
 * @typedef {import('../../domain/changeLog/changeLog.js').Act} Act
 */
import { joinLogs, kindsOf, readChangeLog, withEntry } from '../../domain/changeLog/changeLog.js';
import { rowOfSave, viewerOf } from '../../store/lastChangeReads.js';
import { writeChangeLog } from '../../lib/changeLogRow.js';
import { cardMaker } from './cardMaker.js';

/** The entries whose write has not landed, by settlement and maker. @type {Map<string, Entry[]>} */
const waiting = new Map();
/** The writes in the order they were asked for. @type {Promise<void>} */
let queue = Promise.resolve();

const newId = () => (globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).replace(/-/g, '').slice(0, 12);

/** @param {() => any} get @param {string} saveId @param {string | null} ownerId @param {Entry} entry */
async function lay(get, saveId, ownerId, entry) {
  const key = `${ownerId ?? ''}|${saveId}`;
  const held = [...(waiting.get(key) || []), entry];
  waiting.set(key, held);
  const row = rowOfSave(get(), saveId);
  // another maker's session now, or no such row: nothing of the one before is written
  if (!row || viewerOf(get()) !== ownerId) return;
  /** @param {unknown[]} stored */
  const fold = (stored) => held.reduce(withEntry, stored.map(readChangeLog).reduce(joinLogs));
  const log = await writeChangeLog({ saveId: String(row.id), ownerId, known: row.campaignState, fold });
  waiting.delete(key);
  const now = log && viewerOf(get()) === ownerId ? rowOfSave(get(), saveId) : null;
  if (now) get().updateSavedSettlement?.(now.id, { campaignState: { ...now.campaignState, changeLog: log } });
}

/** In its turn; what fails is held and said to nobody. @param {() => Promise<void>} work @returns {Promise<void>} */
function inTurn(work) {
  queue = queue.then(work).catch(() => {});
  return queue;
}

/** @param {string} at @param {Act[]} acts @param {Partial<Entry>} [rest] @returns {Entry} */
const entryOf = (at, acts, rest = {}) => ({ id: newId(), at, kinds: kindsOf(acts), acts, ...rest });

/**
 * One press of Save, or of "Undo" or "Redo": one entry, however many halves it has.
 * @param {() => any} get @param {string} saveId @param {ReadonlyArray<Half>} halves @param {{ at: string, by?: 'undo' | 'redo' }} press when it landed
 * @returns {Promise<void>}
 */
export function logChange(get, saveId, halves, { at, by }) {
  const ownerId = viewerOf(get());
  const row = rowOfSave(get(), saveId);
  return inTurn(async () => {
    if (!row) return;
    const { actsOf, alongOf, cardsLeaving, editsAt } = await import('./changeFacts.js');
    // the settlement stands on the older side after "Undo", and a thing's words are read where the thing stood
    const [to, from] = by === 'undo' ? /** @type {const} */ (['before', 'after']) : /** @type {const} */ (['after', 'before']);
    const standing = by === 'undo' ? { ...row, dossier_edits: editsAt(row.dossier_edits, halves, 'after') } : row;
    const acts = actsOf(halves, standing);
    if (!acts.length) return;
    const along = by ? null : alongOf(halves, acts);
    const leaving = cardsLeaving(halves, to);
    const record = halves.find((h) => h.road === 'record');
    /** @type {import('../../domain/changeLog/changeLog.js').KeptCard[]} */
    let cards = [];
    const load = leaving.length && record ? cardMaker() : null;
    if (load && record) {
      cards = await load().then((m) => m.keptCardsOf(record[from], editsAt(row.dossier_edits, halves, from), leaving)).catch(() => []);
    }
    await lay(get, saveId, ownerId, entryOf(at, acts, { ...(by ? { by } : {}), ...(along ? { along } : {}), ...(cards.length ? { cards } : {}) }));
  });
}

/** A change that is told by one fact: a snapshot restored, the settlement destroyed, a link that went with a deleted neighbour.
 * @param {() => any} get @param {string} saveId @param {Act} act @param {string} at @returns {Promise<void>} */
export function logAct(get, saveId, act, at) {
  const ownerId = viewerOf(get());
  return inTurn(() => lay(get, saveId, ownerId, entryOf(at, [act])));
}

/** Everything asked for so far, written or held: for a case. @returns {Promise<void>} */
export const logSettled = () => queue;
/** What waits is forgotten: for a case. */
export const forgetWaiting = () => waiting.clear();
