/**
 * store/wholeStateWrite.js: THE ONE ROAD BY WHICH A WHOLE STATE IS LAID OVER A SAVED SETTLEMENT (VERSIONS, 2026-12-24): "Restore", and the "Undo" and
 * "Redo" that take it back and bring it again. Loaded with the press, never with the page.
 *
 * ALL OR NOTHING. The server writes the state in one act and only on the row that was read a moment before; where the row has moved since, it is read
 * once more and tried once more, and then told. Nothing is ever queued: a write that did not land lands no later. Where the answer is lost the row is
 * read once, and a row that holds the state has taken it.
 *
 * NOT WHILE ANOTHER CHANGE IS ON ITS WAY: a write of this settlement that waits on this device, of any column, would land over the state laid here.
 *
 * THE HIDES GO FIRST: where the row holds eyes, every hide the state calls for is written to the row and awaited before the state is sent
 * (shareVeilFirst.js, domain/display/veilRestore.js); refused, nothing is laid. Whatever fails after that leaves more closed, never less.
 *
 * WHAT STANDS AFTERWARDS IS THE SERVER'S ANSWER, never what was sent: the library's row takes it, and the open settlement with it. A settlement that
 * is not open leaves the open one alone.
 *
 * @typedef {import('../domain/versions/wholeState.js').Whole} Whole
 * @typedef {'done' | 'same' | 'waiting' | 'moved' | 'refused'} Told
 */
import { saves } from '../lib/saves.js';
import { stateOfRow } from '../lib/saveRestoreState.js';
import { carryVeilAcrossRestore } from '../domain/display/veilRestore.js';
import { deriveSystemState } from '../domain/state/deriveSystemState.js';
import { rowInState } from '../domain/versions/wholeState.js';
import { returningClosed, wholeOf } from '../domain/versions/layVersion.js';
import { anySaveWriteWaiting } from './campaignSliceShared.js';
import { viewerOf } from './lastChangeReads.js';
import { activateFaithIfEntitled } from './settlementLifecycleHelpers.js';
import { closeShareFirst } from './shareVeilFirst.js';
import { campaignsFollowTownName } from './settlementRenameHelpers.js';

/** The settlements a state is being laid over. @type {Set<string>} */
const laying = new Set();

/** Is a change of this settlement still on its way? @param {any} state @param {unknown} saveId @returns {boolean} */
export function changeOnItsWay(state, saveId) {
  const id = String(saveId);
  const open = state?.activeSaveId != null && String(state.activeSaveId) === id;
  return laying.has(id) || anySaveWriteWaiting(id) || (open && !!(state.aiLoading || state.aiRegenerating));
}

/** The campaign state as it stands, with the time of this change; what is reckoned from the record is reckoned again. @param {any} state */
function campaignStateNow(state) {
  if (!state || typeof state !== 'object') return undefined;
  const { systemState: _reckoned, ...rest } = state;
  return { ...rest, editedAt: new Date().toISOString() };
}

/** Does a row hold an eye of any card? @param {any} overrides */
const holdsEyes = (overrides) => !!overrides && typeof overrides === 'object' && Object.keys(overrides).length > 0;

/**
 * The hides the state calls for, on the row before it. @param {(fn: (draft: any) => void) => void} set @param {string} id @param {any} row
 * @param {Whole} state @returns {Promise<'stood' | 'closed' | 'refused'>} `closed`: the row was written, so it is read again
 */
async function hidesFirst(set, id, row, state) {
  const overrides = row.gallery_member_overrides;
  if (!holdsEyes(overrides)) return 'stood';
  const first = await closeShareFirst(id, overrides, (o) => carryVeilAcrossRestore(o, row.settlement, state.settlement));
  if (!first.ok) return 'refused';
  if (!first.closed) return 'stood';
  set((draft) => {
    const mine = (draft.savedSettlements || []).find((/** @type {any} */ r) => String(r?.id) === id);
    if (mine) mine.gallery_member_overrides = first.closed;
  });
  return 'closed';
}

/** The server's row laid into the library, and into the open settlement where it is this one. @param {(fn: (draft: any) => void) => void} set @param {string} id @param {any} laidRow */
function layInStore(set, id, laidRow) {
  set((draft) => {
    const at = (draft.savedSettlements || []).findIndex((/** @type {any} */ r) => String(r?.id) === id);
    if (at >= 0) draft.savedSettlements[at] = { ...draft.savedSettlements[at], ...laidRow, settlement: laidRow.settlement };
    if (draft.activeSaveId == null || String(draft.activeSaveId) !== id) return;
    const settlement = activateFaithIfEntitled(laidRow.settlement);
    draft.settlement = settlement;
    draft.editedAt = laidRow.campaignState?.editedAt ?? null;
    draft.aiSettlement = laidRow.aiData?.aiSettlement || null;
    draft.aiDailyLife = laidRow.aiData?.aiDailyLife || null;
    draft.aiDataVersion = laidRow.aiData?.narrativeGeneratedAt ? new Date(laidRow.aiData.narrativeGeneratedAt).getTime() : null;
    draft.aiSourceFingerprint = laidRow.aiData?.narrativeSourceFingerprint || null;
    draft.showNarrative = laidRow.aiData?.narrativeMode === 'narrated' && !!laidRow.aiData?.aiSettlement;
    try { draft.systemState = deriveSystemState(settlement); } catch { draft.systemState = null; }
  });
}

/**
 * @param {() => any} get @param {(fn: (draft: any) => void) => void} set @param {string | number} saveId
 * @param {(row: any) => Whole | null} make the state to lay, made from the row as it stands (domain/versions/layVersion.js)
 * @param {{ landed?: () => void }} [also] `landed`: told once the server has it, before the page changes
 * @returns {Promise<{ told: Told, before?: Whole, after?: Whole, error?: any }>}
 */
export async function layWholeState(get, set, saveId, make, { landed } = {}) {
  const id = String(saveId);
  const owner = viewerOf(get());
  if (!saves.restoreState || !owner) return { told: 'refused' };
  if (changeOnItsWay(get(), id)) return { told: 'waiting' };
  laying.add(id);
  try {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      let fresh = await saves.read(id);
      if (!fresh?.settlement || viewerOf(get()) !== owner) return { told: 'refused' };
      let state = make(fresh);
      if (!state) return { told: 'refused' };
      const before = wholeOf(fresh);
      if (rowInState(fresh, state)) return { told: 'same', before, after: before };
      if (anySaveWriteWaiting(id)) return { told: 'waiting' };
      const hides = await hidesFirst(set, id, fresh, state);
      if (hides === 'refused' || viewerOf(get()) !== owner) return { told: 'refused' };
      if (hides === 'closed') {
        const seen = JSON.stringify(before.settlement);
        fresh = await saves.read(id);
        if (!fresh?.settlement) return { told: 'refused' };
        if (JSON.stringify(wholeOf(fresh).settlement) !== seen) continue;
        state = make(fresh);
        if (!state) return { told: 'refused' };
      }
      if (anySaveWriteWaiting(id)) return { told: 'waiting' };
      /** @type {any} */ let answer;
      try {
        answer = await saves.restoreState(id, fresh.timestamp, state, {
          campaignState: campaignStateNow(fresh.campaignState),
          closing: returningClosed(state, fresh),
          overrides: fresh.gallery_member_overrides ?? null,
          expectedOwnerId: owner,
        });
      } catch (error) {
        const now = await saves.read(id).catch(() => null);
        if (!now || now.timestamp === fresh.timestamp || !rowInState(now, state)) return { told: 'refused', error };
        answer = { row: stateOfRow(now) };
      }
      if (answer.moved) continue;
      if (viewerOf(get()) !== owner) return { told: 'refused' };
      landed?.();
      layInStore(set, id, answer.row);
      const after = wholeOf(answer.row);
      if (after.name !== before.name) campaignsFollowTownName(get, set, id, before.name, after.name);
      return { told: 'done', before, after };
    }
    return { told: 'moved' };
  } catch (error) {
    return { told: 'refused', error };
  } finally {
    laying.delete(id);
  }
}
