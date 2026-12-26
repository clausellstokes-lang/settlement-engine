/**
 * lastChange/takeBack.js: THE LAST SAVED CHANGE TAKEN BACK, OR BROUGHT BACK (UNDO 1). Loaded with the first press of "Undo"
 * (`pressLastChange.js`), never with the page.
 *
 * EXACT, OR NOTHING. What stood on the other side of the change is laid letter for letter, by the road the change was saved by; no
 * reverse change is ever built and none goes through the town's door. Before anything is written, both this device's row and the
 * saved row, read fresh, must hold the change; where one does not, another device or another road has changed the settlement: nothing
 * is written and the change is forgotten ('moved'). A write that fails moves nothing: the halves already laid are laid back
 * ('failed'). A half the row already holds is not written again, so a press after an answer that was lost ends where it should.
 *
 * WHAT WAS HIDDEN STAYS HIDDEN. No showing is ever written here. A change that gave a conflict another card (it passed with the seat, came
 * back, was given back at a crisis's end, or its power is called otherwise) carries what stands at the one card to the other, as the
 * save of that change carried it (store/quarrelMarks.js). A change that renamed powers gives their cards other addresses; the
 * hides standing at the one side are closed at the other as the powers' page closes them (townPages/carryHides.js), and where that
 * cannot be done the record is laid back. A deleted card's eye that was closed is closed again as the card comes back, or the card does not
 * come back; deleted once more, its closed eye stays on the row, where no page draws it.
 *
 * A NAME is taken back by a rename (the chair's ruling), which in play adds its line to the chronicle as any rename does.
 */
import { saves } from '../../lib/saves.js';
import { writeSavedRecord } from '../../store/townEditSession.js';
import { saveWriteWaiting, waitingSaveUpdate, withdrawSaveUpdate } from '../../store/campaignSliceShared.js';
import { addressAt, holdsSide, rowOfSave, stillHeld, viewerOf } from '../../store/lastChange.js';
import { RENAME_STEP, renameSaveCheck } from '../townPages/renameHides.js';
import { carryHides, hidesAsCards } from '../townPages/carryHides.js';
import { closeCardEyes, moveRowHalf } from '../editKit/editKitState.js';
import { tellBroken } from '../../lib/brokenDossier.js';

/** @typedef {import('../../store/lastChange.js').Half} Half */
/** @typedef {import('../../store/lastChange.js').Side} Side */
/** @typedef {(fn: (draft: any) => void) => void} StoreSet */

const otherOf = (/** @type {Side} */ side) => (side === 'before' ? 'after' : 'before');

/**
 * THE STEPS THAT LEAD FROM ONE SIDE OF A RECORD TO THE OTHER, for the carry of the hides alone: as they were taken, or each the other
 * way round, last first. Null where no step renamed a power.
 * @param {import('../../store/lastChange.js').RecordHalf} half @param {Side} to
 */
export function carrySteps(half, to) {
  if (!half.steps.some((s) => s.change?.kind === RENAME_STEP)) return null;
  if (to === 'after') return { baseTown: half.before, steps: half.steps };
  const townBefore = (/** @type {number} */ i) => (i > 0 ? half.steps[i - 1].town : { settlement: half.before });
  const steps = half.steps.map((s, i) => ({
    change: s.change?.kind === RENAME_STEP ? { kind: RENAME_STEP, renames: s.change.renames.map((/** @type {[string, string]} */ [a, b]) => [b, a]) } : { kind: 'back' },
    town: townBefore(i),
  })).reverse();
  return { baseTown: half.after, steps };
}

/** @param {() => any} get @param {StoreSet} set @param {any} row @param {Half} half @param {Side} to @param {any} overrides the row's hides as read fresh */
async function layRecord(get, set, row, half, to, overrides) {
  const record = /** @type {import('../../store/lastChange.js').RecordHalf} */ (half);
  const due = carrySteps(record, to);
  // a writing the cards' new addresses cannot take whole: nothing is written
  if (due && renameSaveCheck(hidesAsCards(overrides), due.baseTown, due.steps).refuse !== null) return false;
  // THE MARKS GO WITH THE CONFLICT, this way too (store/quarrelMarks.js): the steps walked from the one side to the other, as they were
  // taken or last first, and the marks written before the record as the one save writes them; refused there, nothing is written
  const walk = to === 'after' ? { base: record.before, steps: record.steps }
    : { base: record.after, steps: [...record.steps.slice(0, -1).reverse().map((s) => ({ town: s.town })), { town: { settlement: record.before } }] };
  const marks = overrides ? await (await import('../../store/quarrelMarks.js')).marksGoFirst(get, row.id, { settlement: walk.base, gallery_member_overrides: overrides }, walk.steps) : { ok: true, landed: () => {} };
  if (!marks.ok) return false;
  if (!(await writeSavedRecord(get, set, row, record[to])).ok) return false;
  marks.landed();
  const carried = !due || (await carryHides(get, row.id, due)) === true;
  if (carried && (to === 'after' || !record.hides?.length)) return true;
  if (carried) {
    try {
      const now = await saves.read(row.id);
      await closeCardEyes(row.id, /** @type {string[]} */ (record.hides), now?.gallery_member_overrides ?? null,
        { takeBack: false, onAnswer: (answer) => { get().updateSavedSettlement?.(row.id, { gallery_member_overrides: answer }); } });
      return true;
    } catch (error) { tellBroken('edit.undo', error, row.settlement?._seed); /* a card that cannot be hidden again does not come back */ }
  }
  await writeSavedRecord(get, set, rowOfSave(get(), row.id) || row, record[otherOf(to)]);
  return false;
}

/**
 * Through the kit's door, the one caller of the words' writer (G-P11). Words that moved with their power's name are laid at the address this side
 * knows, and leave the other's. @param {() => any} get @param {any} row @param {Half} half @param {Side} to
 */
function layPart(get, row, half, to) {
  const part = /** @type {import('../../store/lastChange.js').PartHalf} */ (half);
  const [here, there] = [addressAt(part, to), addressAt(part, otherOf(to))];
  return moveRowHalf(row.id, { words: [{ part: here, entries: part[to] }, ...(there === here ? [] : [{ part: there, entries: [] }])], hides: [] },
    { back: true, onRow: (partial) => { get().updateSavedSettlement?.(row.id, partial); } });
}

/** The pair alone, on the row's own AI record as it stands: never an older narration with it. @param {() => any} get @param {any} row @param {Half} half @param {Side} to */
async function layNotes(get, row, half, to) {
  const earlier = waitingSaveUpdate(row.id, { aiData: {} });
  try {
    await get().updateDossierNotes(row.id, /** @type {import('../../store/lastChange.js').NotesHalf} */ (half)[to]);
    return true;
  } catch (error) {
    tellBroken('edit.undo', error, row.settlement?._seed);
    withdrawSaveUpdate(row.id, { aiData: {} }, earlier);
    get().updateSavedSettlement?.(row.id, { aiData: row.aiData });
    return false;
  }
}

/** What a rename moves on this device beside the row and the campaigns. */
const LIVE_KEYS = ['settlement', 'eventLog', 'editedAt'];
/** One rename, told whether its write landed. @param {() => any} get @param {any} id @param {string} name @returns {Promise<boolean>} */
async function rename(get, id, name) {
  /** @type {Promise<boolean>} */
  let landing = Promise.resolve(false);
  get().renameSettlement(id, name, (/** @type {Promise<boolean>} */ p) => { landing = p; });
  return landing.catch(() => false);
}
/** @param {() => any} get @param {StoreSet} set @param {any} row @param {Half} half @param {Side} to */
async function layName(get, set, row, half, to) {
  const name = /** @type {import('../../store/lastChange.js').NameHalf} */ (half);
  const stood = get();
  if (await rename(get, row.id, name[to])) return true;
  // the campaigns' and the narration's words follow the name back by the same road; the row is then laid back letter for letter
  if (await rename(get, row.id, name[otherOf(to)])) return false;
  withdrawSaveUpdate(row.id, { name: '', settlement: {} });
  withdrawSaveUpdate(row.id, { name: '', settlement: {}, campaignState: {} });
  set((draft) => {
    const at = draft.savedSettlements.findIndex((/** @type {any} */ r) => String(r?.id) === String(row.id));
    if (at >= 0) draft.savedSettlements[at] = { ...draft.savedSettlements[at], name: row.name, settlement: row.settlement, campaignState: row.campaignState, timestamp: row.timestamp };
    if (draft.activeSaveId != null && String(draft.activeSaveId) === String(row.id)) for (const k of LIVE_KEYS) draft[k] = stood[k];
  });
  return false;
}

/**
 * A restored version: the other side laid whole, by the road that restored it. The list of hides that side had comes back with it where the list of this side
 * still stands (`over`) and nothing was hidden by hand meanwhile; the server sees to both.
 * @param {() => any} get @param {StoreSet} set @param {any} row @param {Half} half @param {Side} to */
async function layVersionSide(get, set, row, half, to) {
  const [{ layWholeState }, { layState }] = await Promise.all([import('../../store/wholeStateWrite.js'), import('../../domain/versions/layVersion.js')]);
  const version = /** @type {import('../../store/lastChange.js').VersionHalf} */ (half);
  const { told } = await layWholeState(get, set, row.id, (fresh) => layState({ ...version[to], over: version[otherOf(to)].eyes }, fresh));
  return told === 'done' || told === 'same';
}

/** @param {() => any} get @param {StoreSet} set @param {unknown} saveId @param {Half} half @param {Side} to @param {any} overrides */
async function lay(get, set, saveId, half, to, overrides) {
  const row = rowOfSave(get(), saveId);
  if (!row) return false;
  try {
    switch (half.road) {
      case 'record': return await layRecord(get, set, row, half, to, overrides);
      case 'part': return await layPart(get, row, half, to);
      case 'version': return await layVersionSide(get, set, row, half, to);
      case 'name': return await layName(get, set, row, half, to);
      default: return await layNotes(get, row, half, to);
    }
  } catch (error) {
    tellBroken('edit.undo', error, row?.settlement?._seed);
    return false;
  }
}

/**
 * Lay the other side of the held change.
 * @param {() => any} get @param {StoreSet} set @param {import('../../store/lastChange.js').LastChange} change
 * @returns {Promise<'done' | 'failed' | 'moved'>}
 */
export async function layOtherSide(get, set, change) {
  const to = change.undone ? 'after' : 'before';
  const row = rowOfSave(get(), change.saveId);
  if (change.ownerId !== viewerOf(get()) || !stillHeld(change, row)) return 'moved';
  /** @type {any} */
  let fresh;
  try { fresh = await saves.read(row.id); } catch { return 'failed'; }
  if (!fresh || typeof fresh !== 'object') return 'moved';
  // a row that differs while a write of this device has not landed is not a change made somewhere else: could not be written
  if (!stillHeld(change, fresh)) return saveWriteWaiting(row.id) ? 'failed' : 'moved';
  // the record first, both ways: an eye closes, and words are laid, only on a card the record holds
  const wanting = change.halves.filter((h) => !(holdsSide(h, to, rowOfSave(get(), change.saveId)) && holdsSide(h, to, fresh)));
  /** @type {Half[]} */
  const laid = [];
  for (const half of wanting) {
    if (await lay(get, set, change.saveId, half, to, fresh.gallery_member_overrides ?? null)) { laid.push(half); continue; }
    for (const done of laid.reverse()) await lay(get, set, change.saveId, done, otherOf(to), fresh.gallery_member_overrides ?? null);
    return 'failed';
  }
  return 'done';
}
