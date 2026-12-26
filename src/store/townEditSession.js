/**
 * townEditSession.js: THE WORKING COPY of a town edit (TOWN PEOPLE, unit P2; rules R7 and R2 of the town editor).
 *
 * One town edit at a time, held in memory under the store key `townEdit` and never in browser storage (the
 * store's persist projection is an allowlist that does not name it). It begins from a saved town of the
 * library, takes one change at a time through THE ONE DOOR (`domain/townEdit/door.js :: applyTownChange`),
 * keeps every step so that one press steps back (down to the saved town), and ends by "Save" (one write of
 * the town through the library's own writer for a saved row) or by "Cancel" (thrown away, nothing written).
 *
 * WRITTEN AGAINST THE DOOR ALONE. Nothing here names a kind of change: a kind another builder adds to the
 * door's table reaches the working copy with no change here. The door can be handed in (`opts.door`), which
 * is how a case proves that with a kind the working copy has never heard of.
 *
 * LAZY BY CONSTRUCTION. `src/store/index.js` does not compose this file and no eager module imports it, so
 * it rides no first-paint byte (`tests/build/townEditSessionLazy.test.js`). The door, which brings the
 * simulator with it, is not even imported here statically: it is asked for when the first change is made.
 * The functions take the store's own `get` and `set` (bind them with `useStore.getState` and
 * `useStore.setState`), as `editSlice.js` does.
 *
 * THE SAVED TOWN MAY MOVE UNDERNEATH (a regeneration, another tab's save, a tick of the Realm). The working
 * copy remembers the saved town it began from by the mark the store already keeps of a save: the row's
 * `timestamp` (the revision the canon commands compare and swap on), and the row's record itself, since
 * two writers move the record without the timestamp (a draft's rename; the public prose stamp). "Save"
 * writes only while both still hold; otherwise it writes nothing, keeps the working copy and refuses with
 * `saved_town_moved`.
 *
 * WHAT "SAVE" WRITES: the record (`settlement`) and the row's `timestamp`, into the library's cached row by
 * its writer `updateSavedSettlement` (whose allow list holds both keys), then the record alone durably by
 * `persistSaveUpdate`, the order every writer of a saved row follows. Neither the share's hides
 * (`gallery_member_overrides`) nor any other column is written. Where the town is the one open in the
 * dossier, the live record follows, so that the dossier shows the saved town and no later write of the
 * live record puts the old town back.
 *
 * CODES (never sentences): `edit_open`, `no_edit`, `no_save`, `no_settlement`, `canon_locked`,
 * `change_in_flight`, `door_unavailable`, `no_step`, `saved_town_moved`, `save_refused`, `save_failed`, the codes of
 * `lib/townChangeRefusal.js` for a change the server did not answer, and every code of the door and of its kinds, handed through as they are.
 *
 * WHERE THE DOOR STANDS (EDIT SERVICE, 2026-12-23). In a build whose forge stands on the server (`engineRemoteOpen`), the kinds of change
 * that work the settlement over (`crimeRule.js :: WORKING_KINDS`) are worked by the same door there, and every other kind here. The kind
 * alone decides it: a door that failed here is never asked of the server, nor the other way round.
 */
import { isCanonSave } from '../domain/campaign/canon.js'; import { changeReason } from '../lib/usageReasons.js'; import { endedAction, tookTime } from '../lib/usage.js';
import { persistSaveUpdate, waitingSaveUpdate, withdrawSaveUpdate } from './campaignSliceShared.js';
import { adoptPublicProseAck } from './settlementSlice.js';
import { saves } from '../lib/saves.js';
import { sameJson } from '../kernel/sameJson.js';
import { asOneChange, ordered, rememberChange, unstamped } from './lastChange.js';
import { engineRemoteOpen, runRemoteTownChange } from '../lib/engineRemote.js';
import { tellBroken } from '../lib/brokenDossier.js';
import { forgeFault } from '../lib/forgeFailure.js';
import { townChangeCode } from '../lib/townChangeRefusal.js';
import { narrationFollowing } from './narrationFollows.js';
import { noteStood } from './stoodBefore.js';

/** The store key of the working copy. Absent (or null) is "no town edit open". */
export const TOWN_EDIT_KEY = 'townEdit';

/** @typedef {import('../domain/townEdit/delta.js').DeltaLine} DeltaLine */
/** @typedef {import('../domain/townEdit/delta.js').LeftLine} LeftLine */
/** @typedef {(save: unknown, change: unknown) => any} TownDoor the door (it may answer by a promise) */

/**
 * One step of the working copy: the change, the town after it, and what the door said of it.
 * @typedef {{change: Record<string, unknown>, town: Record<string, any>, delta: DeltaLine[], left: LeftLine[]}} TownEditStep
 */

/**
 * The working copy as the store holds it.
 * @typedef {Object} TownEdit
 * @property {string} saveId the saved row's id, as a string
 * @property {Record<string, any>} base the saved row as it stood when the edit began (or after this copy's own write)
 * @property {TownEditStep[]} steps every change taken, oldest first
 * @property {boolean} inFlight a change or a save is being worked
 */

/** @type {Promise<{applyTownChange: TownDoor}>|null} */
let doorPromise = null;
/**
 * The door, asked for at the first change; a failed load is asked for again at the next. The simulator's lazy
 * payloads are armed first (densityCreateBoundary.js :: loadGenerationLawPayloads, as every module that can reach the
 * simulator awaits them): the door is pure and synchronous, and a town born under a law whose payload is lazy (the
 * living-content law) would otherwise fail in the working (TOWN HOUSE 5, the town chair's word of 07:04 UTC on
 * 2026-12-19). Idempotent and memoized by the loader itself.
 *
 * The door handed out sends a kind that works the settlement over to the server where the forge stands there (`doorOnTheServer`).
 */
function loadDoor() {
  if (!doorPromise) {
    doorPromise = (async () => {
      const { loadGenerationLawPayloads } = await import('../domain/density/densityCreateBoundary.js');
      await loadGenerationLawPayloads();
      const { applyTownChange } = await import('../domain/townEdit/door.js');
      const { WORKING_KINDS } = await import('../domain/townEdit/crimeRule.js');
      return { applyTownChange: (/** @type {any} */ town, /** @type {any} */ change) => (engineRemoteOpen() && WORKING_KINDS.has(change?.kind)
        ? doorOnTheServer(town, change) : applyTownChange(town, change)) };
    })().catch((fault) => {
      doorPromise = null;
      throw fault;
    });
  }
  return doorPromise;
}

/**
 * The same door, on the server: what it reads of the row is sent (`domain/townEdit/sentRow.js`), and what it answers is laid on the row as the
 * door here lays it. No answer is a code of `lib/townChangeRefusal.js`, never a throw, and nothing of the settlement moved.
 * @param {unknown} save @param {unknown} change @returns {Promise<any>}
 */
async function doorOnTheServer(save, change) {
  const row = /** @type {Record<string, any>} */ (save);
  const { sentRow } = await import('../domain/townEdit/sentRow.js');
  try {
    const answer = await runRemoteTownChange({ save: sentRow(row), change: /** @type {Record<string, unknown>} */ (change) });
    return answer.ok ? { ok: true, town: { ...row, settlement: answer.settlement }, delta: answer.delta, left: answer.left } : answer;
  } catch (error) {
    // a refusal of the service (a limit, a sign-in, its version) and a lost connection are answers; the rest is a fault of ours
    const fault = forgeFault(error, 'run');
    if (fault) tellBroken('edit.change', error, row.settlement?._seed, [changeKind(change), `forge_${fault}`]);
    return { ok: false, code: townChangeCode(error) };
  }
}

/** The kind of a change as the door names it: a word of its own list, never of the maker's. @param {unknown} change */
const changeKind = (change) => String(/** @type {{ kind?: unknown }} */ (change)?.kind ?? 'none');

/**
 * @param {any} state
 * @returns {TownEdit|null}
 */
function editOf(state) {
  const edit = state ? state[TOWN_EDIT_KEY] : null;
  return edit && typeof edit === 'object' ? edit : null;
}

/** @param {any} state @param {string} saveId @returns {Record<string, any>|null} */
function rowOf(state, saveId) {
  const rows = Array.isArray(state?.savedSettlements) ? state.savedSettlements : [];
  return rows.find((row) => row && String(row.id) === saveId) || null;
}

/** @param {unknown} value @returns {value is Record<string, unknown>} */
const isRecord = (value) => !!value && typeof value === 'object' && !Array.isArray(value);

/**
 * Is a town edit open? For a page that must keep every other editing closed while one is.
 * @param {any} state
 */
export function selectTownEditOpen(state) {
  return editOf(state) !== null;
}

/**
 * The working copy for a page: the saved row's id, the town as it now stands (the last step's, or the saved
 * town's when no change is taken), every step's delta and `left`, the count of steps, and whether a change
 * or a save is being worked. Null when no town edit is open.
 * @param {any} state
 */
export function selectTownEdit(state) {
  const edit = editOf(state);
  if (!edit) return null;
  const last = edit.steps.length ? edit.steps[edit.steps.length - 1] : null;
  return {
    saveId: edit.saveId,
    town: last ? last.town : edit.base,
    steps: edit.steps.map((step) => ({ change: step.change, delta: step.delta, left: step.left })),
    count: edit.steps.length,
    inFlight: edit.inFlight,
  };
}

/**
 * Begin a town edit on a saved town of the library. One at a time.
 * @param {() => any} get
 * @param {(fn: (draft: any) => void) => void} set
 * @param {string|number} saveId
 * @returns {{ok: true} | {ok: false, code: string}}
 */
export function beginTownEdit(get, set, saveId) {
  const state = get();
  if (editOf(state)) return { ok: false, code: 'edit_open' };
  if (saveId == null) return { ok: false, code: 'no_save' };
  const id = String(saveId);
  const row = rowOf(state, id);
  if (!row) return { ok: false, code: 'no_save' };
  // A row the library holds frozen comes with no record (lib/saves.js, an inactive row): nothing to edit.
  if (!isRecord(row.settlement)) return { ok: false, code: 'no_settlement' };
  if (isCanonSave(row)) return { ok: false, code: 'canon_locked' };
  set((draft) => {
    draft[TOWN_EDIT_KEY] = { saveId: id, base: row, steps: [], inFlight: false };
  });
  return { ok: true };
}

/**
 * One change asked of the door: the one handed in, else the real one, loaded at the first change. A refusal comes as a code.
 * @param {() => any} get @param {Record<string, any>} town the row the change is asked of @param {unknown} change @param {{door?: TownDoor}} [opts]
 * @returns {Promise<{ok: true, town: Record<string, any>, delta: DeltaLine[], left: LeftLine[]} | {ok: false, code: string, detail?: unknown}>}
 */
async function askedOf(get, town, change, opts) {
  let door = opts && typeof opts.door === 'function' ? opts.door : null;
  const told = (/** @type {unknown} */ error) => tellBroken('edit.change', error, town?.settlement?._seed, [changeKind(change)]);
  if (!door) {
    try {
      door = (await loadDoor()).applyTownChange;
    } catch (error) {
      told(error);
      return { ok: false, code: 'door_unavailable' };
    }
  }
  let result;
  try {
    result = await door(town, change);
  } catch (error) {
    told(error);
    return { ok: false, code: 'refused' }; // the general line: "This was not changed. Try again."
  }
  // A session another device has claimed is the store's eviction to say, as for a re-roll (settlementRegenAction.js)
  if (result?.code === 'session_superseded') get().evictSession?.();
  if (result && result.ok) return result;
  const code = result && typeof result.code === 'string' ? result.code : 'refused';
  return result && result.detail !== undefined ? { ok: false, code, detail: result.detail } : { ok: false, code };
}

/**
 * What the door says of a change that is not taken: no step, nothing written. For a page that tells what a choice changes before Save takes it; the
 * answer is then handed to `applyTownEditChange` as its door, so nothing is worked twice.
 * @param {() => any} get @param {unknown} change @param {Record<string, any>} town the row the change is asked of: the working copy's, or an earlier answer's
 * @param {{door?: TownDoor}} [opts] the door, for a case
 * @returns {ReturnType<typeof askedOf>}
 */
export async function askTownEditChange(get, change, town, opts) {
  return editOf(get()) ? askedOf(get, town, change, opts) : { ok: false, code: 'no_edit' };
}

/**
 * Take one change through the door, on the town as the working copy now stands.
 * @param {() => any} get
 * @param {(fn: (draft: any) => void) => void} set
 * @param {unknown} change `{ kind, ...the kind's own fields }`
 * @param {{door?: TownDoor}} [opts] the door, for a case; the real one is loaded at the first change
 * @returns {Promise<{ok: true, delta: DeltaLine[], left: LeftLine[], count: number} | {ok: false, code: string, detail?: unknown}>}
 */
export async function applyTownEditChange(get, set, change, opts) {
  const edit = editOf(get());
  if (!edit) return { ok: false, code: 'no_edit' };
  if (edit.inFlight) return { ok: false, code: 'change_in_flight' };
  const last = edit.steps.length ? edit.steps[edit.steps.length - 1] : null;
  const town = last ? last.town : edit.base;
  const count = edit.steps.length;
  // The copy that asked, by its own steps: one thrown away and begun again on the same settlement meanwhile is another
  const stands = () => editOf(get())?.steps === edit.steps;
  set((draft) => { draft[TOWN_EDIT_KEY].inFlight = true; });
  /** @type {any} */
  let result;
  try {
    result = await askedOf(get, town, change, opts);
  } finally {
    // The copy may have been thrown away while the door was loading or at work: write only into the edit that asked.
    if (stands()) set((draft) => { draft[TOWN_EDIT_KEY].inFlight = false; });
  }
  if (!result.ok) return result;
  if (!stands()) return { ok: false, code: 'no_edit' };
  const step = {
    change: /** @type {Record<string, unknown>} */ (change),
    town: result.town,
    delta: Array.isArray(result.delta) ? result.delta : [],
    left: Array.isArray(result.left) ? result.left : [],
  };
  set((draft) => { draft[TOWN_EDIT_KEY].steps.push(step); });
  return { ok: true, delta: step.delta, left: step.left, count: count + 1 };
}

/**
 * One step back. With no step taken there is nothing to step back from (`no_step`): the working copy is the
 * saved town.
 * @param {() => any} get
 * @param {(fn: (draft: any) => void) => void} set
 * @returns {{ok: true, count: number} | {ok: false, code: string}}
 */
export function stepBackTownEdit(get, set) {
  const edit = editOf(get());
  if (!edit) return { ok: false, code: 'no_edit' };
  if (edit.inFlight) return { ok: false, code: 'change_in_flight' };
  if (!edit.steps.length) return { ok: false, code: 'no_step' };
  set((draft) => { draft[TOWN_EDIT_KEY].steps.pop(); });
  return { ok: true, count: edit.steps.length - 1 };
}

/**
 * The steps as they stood before a press, laid back whole: for a press that stepped back and could not be worked to its end.
 * @param {() => any} get
 * @param {(fn: (draft: any) => void) => void} set
 * @param {TownEdit} before the working copy as it stood (the store's own, unchanged)
 * @returns {{ok: true} | {ok: false, code: string}}
 */
export function layBackTownEdit(get, set, before) {
  const edit = editOf(get());
  if (!edit || edit.base !== before.base) return { ok: false, code: 'no_edit' };
  if (edit.inFlight) return { ok: false, code: 'change_in_flight' };
  set((draft) => { draft[TOWN_EDIT_KEY].steps = before.steps; });
  return { ok: true };
}

/**
 * "Cancel": the working copy is thrown away and nothing is written.
 * @param {() => any} get
 * @param {(fn: (draft: any) => void) => void} set
 * @returns {{ok: true} | {ok: false, code: string}}
 */
export function cancelTownEdit(get, set) {
  if (!editOf(get())) return { ok: false, code: 'no_edit' };
  set((draft) => { draft[TOWN_EDIT_KEY] = null; });
  return { ok: true };
}

/**
 * The lines of `left` of every step that stands, each once, found by its address (the thing, the cause, the
 * where), never by its place. Among them are those on the maker's hides and words (for the people's kinds:
 * `hide_on_removed`, `makers_words_on_removed`, `makers_words_name_removed`).
 * @param {TownEditStep[]} steps
 * @returns {LeftLine[]}
 */
function leftOfSteps(steps) {
  const seen = new Set();
  /** @type {LeftLine[]} */
  const lines = [];
  for (const step of steps) {
    for (const line of step.left) {
      const address = JSON.stringify([line.thing, line.cause, line.where ?? null]);
      if (seen.has(address)) continue;
      seen.add(address);
      lines.push(line);
    }
  }
  return lines;
}

/**
 * Is the saved row still the one the working copy began from (by its timestamp and its record)?
 * @param {Record<string, any>|null} row @param {Record<string, any>} base
 */
function stillTheSavedTown(row, base) {
  if (!row) return false;
  if (String(row.timestamp ?? '') !== String(base.timestamp ?? '')) return false;
  return sameJson(row.settlement, base.settlement);
}

/**
 * The saved row's record as the server holds it, where it is the record this Save wrote (the stamp aside); null where the
 * row cannot be read or holds another record.
 * @param {string|number} id @param {Record<string, any>} written @returns {Promise<Record<string, any>|null>}
 */
async function savedRecordOf(id, written) {
  try {
    const row = typeof saves?.read === 'function' ? await saves.read(id) : null;
    const held = row && isRecord(row.settlement) ? row.settlement : null;
    if (!held) return null;
    return JSON.stringify(ordered(unstamped(held))) === JSON.stringify(ordered(unstamped(written))) ? held : null;
  } catch {
    return null;
  }
}

/**
 * A RENAMED POWER KEEPS ITS MAKER'S WORDS (QUILLS 1, (g)): the server moves them with the record, to the address the new name gives, so
 * where a power's name moved and the row holds words, the row's own list is read back. A read that fails changes nothing: the words
 * stand on the row, and the next opening reads them.
 * @param {() => any} get @param {any} row the row as it stood @param {any} settlement the record written
 */
async function wordsFollowTheirPowers(get, row, settlement) {
  const names = (/** @type {any} */ s) => JSON.stringify((s?.powerStructure?.factions || []).map((/** @type {any} */ f) => f?.faction ?? f?.name));
  if (!Array.isArray(row.dossier_edits) || !row.dossier_edits.length || names(row.settlement) === names(settlement)) return;
  try {
    const now = await saves.read(row.id);
    if (Array.isArray(now?.dossier_edits)) get().updateSavedSettlement?.(row.id, { dossier_edits: now.dossier_edits });
  } catch { /* the words stand on the row */ }
}

/**
 * THE NARRATION TAKES AN NPC'S OR A POWER'S NEW NAME (R119), by its own writer, as it takes the settlement's; "Undo" writes the record by the same
 * road, so the old name comes back there too. Two that exchange their names cannot be told apart in a finished text: it keeps theirs as they were.
 * @param {() => any} get @param {any} row the row as it stood @param {any} settlement the record written
 */
async function narrationFollows(get, row, settlement) {
  if (!row.aiData?.aiSettlement && !row.aiData?.aiDailyLife) return;
  const moved = (await import('../domain/editKit/wordsFollowNames.js')).renamedBetween(row.settlement, settlement);
  const borne = new Set(moved.map((one) => one.oldName));
  for (const one of moved) {
    if (!borne.has(one.newName)) await get().applyCosmeticRename?.({ saveId: row.id, ...one, ...(one.kind === 'power' ? { power: { storeKind: true } } : {}) });
  }
}

/**
 * THE ONE WRITE OF A SAVED SETTLEMENT'S RECORD, for "Save" and for "Undo" and "Redo" (UNDO 1): the record and a new time stamp into the
 * library's row by its writer, then the record alone durably. A write that fails, or that throws, answers `save_failed` and
 * LEAVES NOTHING OF THE WRITE BEHIND: the library's cached row and the open town are laid back as they stood, the mark of the saved town
 * is laid back, and the waiting write is withdrawn from the store's outbox, so nothing lands later without a press. A write of the
 * record made earlier on this device that still waited to land is put back in the outbox and lands as it would have. A write whose answer
 * failed is first asked of the saved row, read once: where the row holds the record written (the public prose stamp aside), the write
 * has landed and is told as saved.
 * @param {() => any} get
 * @param {(fn: (draft: any) => void) => void} set
 * @param {Record<string, any>} row the library's row as it stands @param {any} settlement the record to write
 * @param {{ laid?: (draft: any, written: Record<string, any> | null) => void, back?: (draft: any) => void }} [also] what the caller
 *   changes with the row, in the same act: once the row is laid, and where it is laid back
 * @returns {Promise<{ok: true} | {ok: false, code: 'save_refused' | 'save_failed'}>}
 */
export async function writeSavedRecord(get, set, row, settlement, also = {}) {
  const state = get();
  const saveId = String(row.id);
  const write = state.updateSavedSettlement;
  if (typeof write !== 'function') return { ok: false, code: 'save_refused' };
  const refused = write(row.id, { settlement, timestamp: new Date().toISOString() });
  if (refused && typeof refused === 'object' && refused.ok === false) return { ok: false, code: 'save_refused' };
  const written = rowOf(get(), saveId);
  set((draft) => {
    if (draft.activeSaveId != null && String(draft.activeSaveId) === saveId) draft.settlement = settlement;
    also.laid?.(draft, written);
  });
  // A write of the record made earlier on this device that waits to land is kept, to be put back if this one is taken back
  const earlier = waitingSaveUpdate(row.id, { settlement });
  // a writer that throws has not written: laid back as a write that failed
  const ok = await Promise.resolve().then(() => persistSaveUpdate(row.id, { settlement })).catch(() => false);
  // THE ROW READ ONCE AFTER A FAILED WRITE: a record the server holds (its public prose stamp aside) has landed, whatever the
  // write's answer said, and is told as saved; a row that cannot be read, or that holds another record, is not
  const landed = ok ? null : await savedRecordOf(row.id, settlement);
  if (landed) {
    withdrawSaveUpdate(row.id, { settlement });
    adoptPublicProseAck(set, get, { id: saveId, settlement, aiSettlement: undefined,
      publicProse: { data: isRecord(landed.publicProse) ? landed.publicProse : null, ai: null } });
  }
  if ((ok || landed) && settlement?.tier && settlement.tier !== row.settlement?.tier) sizeFollows(get, row.id, settlement.tier);
  if (ok || landed) { await wordsFollowTheirPowers(get, row, settlement); narrationFollowing(row.id, narrationFollows(get, row, settlement)).catch(() => {}); return { ok: true }; }
  withdrawSaveUpdate(row.id, { settlement }, earlier);
  // LAID BACK ONLY WHERE THIS WRITE'S RECORD STILL STANDS: a change another writer made meanwhile is left as it is
  const stands = (/** @type {unknown} */ held) => sameJson(held, settlement);
  if (stands(rowOf(get(), saveId)?.settlement)) write(row.id, { settlement: row.settlement, timestamp: row.timestamp });
  set((draft) => {
    if (draft.activeSaveId != null && String(draft.activeSaveId) === saveId && stands(draft.settlement)) draft.settlement = state.settlement;
    also.back?.(draft);
  });
  return { ok: false, code: 'save_failed' };
}

/**
 * "Save": one write of the town through the library's writer for a saved row, while the saved town is still
 * the one the working copy began from. After a save the edit is closed and `left` lists what the steps left
 * (the lines on the maker's hides and words among them), and the change is remembered for "Undo" (`lastChange.js`). With no step
 * taken nothing is written and the edit is closed (`written: false`). A save whose durable write fails keeps the working copy
 * (`save_failed`) and leaves nothing of the write behind (`writeSavedRecord`); "Save" pressed again writes afresh.
 * @param {() => any} get
 * @param {(fn: (draft: any) => void) => void} set
 * @param {{ hides?: string[], rename?: () => Promise<{ before: string, after: string } | null> }} [also] `hides`: the hidden cards a deletion takes off with their
 *   eyes, so that "Undo" closes them again; `rename`: the settlement's own new name by its standing road, once the record has landed: one change with it
 * @returns {Promise<{ok: true, written: boolean, left: LeftLine[]} | {ok: false, code: string}>}
 */
async function writeTownEdit(get, set, also = {}) {
  const state = get();
  const edit = editOf(state);
  if (!edit) return { ok: false, code: 'no_edit' };
  if (edit.inFlight) return { ok: false, code: 'change_in_flight' };
  if (!edit.steps.length) {
    set((draft) => { draft[TOWN_EDIT_KEY] = null; });
    return { ok: true, written: false, left: [] };
  }
  const row = rowOf(state, edit.saveId);
  if (!row || !stillTheSavedTown(row, edit.base)) return { ok: false, code: 'saved_town_moved' };
  if (isCanonSave(row)) return { ok: false, code: 'canon_locked' };
  const settlement = edit.steps[edit.steps.length - 1].town.settlement;
  /** The working copy that asked, while it still stands. @param {any} draft */
  const mine = (draft) => { const held = editOf(draft); return held && held.saveId === edit.saveId ? held : null; };
  // THE MARKS GO WITH THE CONFLICT (quarrelMarks.js): where a step moved a conflict's card, what its maker marked on it is carried to the
  // card it has now, and written before the record; refused there, the save is refused and nothing is written. Asked of a row that holds
  // marks alone, and lazily, so a save of a row with none reads nothing more.
  let marksLanded = () => {};
  if (row.gallery_member_overrides) {
    set((draft) => { const held = mine(draft); if (held) held.inFlight = true; });
    /** @type {{ ok: boolean, landed: () => void }} */
    let marks = { ok: false, landed: marksLanded };
    try { marks = await (await import('./quarrelMarks.js')).marksGoFirst(get, edit.saveId, row, edit.steps); } catch (error) { tellBroken('share.hides', error, settlement?._seed); }
    set((draft) => { const held = mine(draft); if (held) held.inFlight = false; });
    if (!marks.ok) return { ok: false, code: 'save_failed' };
    marksLanded = marks.landed;
    // THE WAIT WAS ON THE NETWORK: whether the saved town is still the one this working copy began from, and this working copy still
    // the one that asked, is asked once more before the record is written
    const rowNow = rowOf(get(), edit.saveId);
    if (!mine(get())) return { ok: false, code: 'no_edit' };
    if (!rowNow || !sameJson(rowNow.settlement, edit.base.settlement) || String(rowNow.timestamp ?? '') !== String(edit.base.timestamp ?? '')) return { ok: false, code: 'saved_town_moved' };
    if (isCanonSave(rowNow)) return { ok: false, code: 'canon_locked' };
  }
  noteStood(get, edit.saveId);
  const result = await writeSavedRecord(get, set, row, settlement, {
    laid: (draft, written) => {
      const held = mine(draft);
      if (!held) return;
      held.inFlight = true;
      // This copy's own write moves the mark: the saved town is now the one it wrote.
      if (written) held.base = written;
    },
    back: (draft) => { const held = mine(draft); if (held) { held.inFlight = false; held.base = edit.base; } },
  });
  if (result.ok === false) return { ok: false, code: result.code };
  marksLanded();
  // THE RECORD HAS LANDED: whatever is remembered of the change beside it, a throw there does not make it unsaved
  let nameKept = true;
  await asOneChange(async () => {
    // the name's half is laid first, both ways, so that the record's own letters stand last
    // a renaming that throws leaves the name as it was, and the record's change is remembered all the same
    const named = also.rename ? await also.rename().catch((error) => { nameKept = false; tellBroken('edit.save', error, settlement?._seed, ['rename']); return null; }) : null;
    if (named) rememberChange(get, set, edit.saveId, { road: 'name', ...named });
    rememberChange(get, set, edit.saveId, { road: 'record', before: row.settlement, after: (named && rowOf(get(), edit.saveId)?.settlement) || settlement, steps: edit.steps.map((s) => ({ change: s.change, town: s.town, delta: s.delta, left: s.left })), ...(also.hides?.length ? { hides: also.hides } : {}) });
    // R119: the maker's words beside the record take the names this Save moved, as halves of the same change
    if (Array.isArray(row.dossier_edits) && row.dossier_edits.length) {
      await (await import('../components/editKit/namesFollow.js')).wordsFollowTheSave(get, set, row, edit.steps.map((s) => s.town.settlement));
    }
  }).catch((error) => { tellBroken('edit.save', error, settlement?._seed, ['after']); });
  set((draft) => { if (mine(draft)) draft[TOWN_EDIT_KEY] = null; });
  // the record stands and the name does not: said by the line of a failed save, and Save pressed again writes the name alone (placeSave.js)
  if (!nameKept) return { ok: false, code: 'save_failed' };
  return { ok: true, written: true, left: leftOfSteps(edit.steps) };
}

/**
 * "Save", counted by its end: a save with no step taken is no save.
 * @param {() => any} get
 * @param {(fn: (draft: any) => void) => void} set
 * @param {Parameters<typeof writeTownEdit>[2]} [also]
 * @returns {ReturnType<typeof writeTownEdit>}
 */
export async function saveTownEdit(get, set, also = {}) {
  const began = Date.now();
  /** @type {Awaited<ReturnType<typeof writeTownEdit>>} */
  let result;
  try {
    result = await writeTownEdit(get, set, also);
  } catch (error) {
    tellBroken('edit.save', error, editOf(get())?.base?.settlement?._seed);
    set((draft) => { if (editOf(draft)) draft[TOWN_EDIT_KEY].inFlight = false; });
    result = { ok: false, code: 'save_failed' };
  }
  const ms = Date.now() - began;
  if (result.ok === false) endedAction('save_changes', result.code === 'save_failed' ? 'failed' : 'refused', { reason: changeReason(result.code), ms });
  else if (result.written) { endedAction('save_changes', 'done', { ms }); tookTime('save_changes', ms); }
  return result;
}

/** THE SHELF'S OWN COLUMN OF THE SIZE follows a settlement that has another, once its record has landed. @param {() => any} get @param {string} id @param {string} tier */
function sizeFollows(get, id, tier) {
  get().updateSavedSettlement?.(id, { tier });
  void persistSaveUpdate(id, { tier });
}
