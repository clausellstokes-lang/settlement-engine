/**
 * settlementPendingEditActions.js — the store-facing pending-edit facade.
 *
 * The public actions stay stable here while payload schemas, transaction
 * coordination, and the application command runtime remain lazy. This keeps the
 * settlement slice focused on settlement state instead of repeating a second
 * pending-edit coordinator.
 */

import { revertEdit } from '../domain/pendingEdits.js';
import { evictedSaveHeldFor, givenBackReviewBasisFor } from './evictedSaveMemory.js';
import { returnReadSettledFor } from './evictedSaveReturnRead.js';

/** @typedef {() => any} StoreGet */
/** @typedef {(recipe:(state:any) => void) => void} StoreSet */

/** @type {any} */
let pendingEditModule = null;
/** @type {Promise<any>|null} */
let pendingEditPromise = null;

function loadPendingEditModule() {
  if (pendingEditModule) return Promise.resolve(pendingEditModule);
  if (!pendingEditPromise) {
    pendingEditPromise = import('./settlementPendingEdits.js').then((module) => {
      pendingEditModule = module;
      return module;
    });
  }
  return pendingEditPromise;
}

/**
 * The review revision a staged edit is stamped with: the save envelope's when the page holds a
 * save and the Library lists it, else the live town's own stamps. THE ONE SOURCE for
 * settlementPendingEdits.pendingEditContext and for the eviction's memory (authSlice, B3-2),
 * which must remember the save's revision as it stood before the sign-out cleared the list.
 * @param {any} state
 * @returns {string|null}
 */
export function pendingEditRevisionOf(state) {
  const saveId = state?.activeSaveId != null ? String(state.activeSaveId) : null;
  // B3-2 unit 2 (ENGINE-CURE 14): for the save the eviction's give-back has just put back, on the
  // same town, the basis is the save's revision as it stood at the eviction (evictedSaveMemory),
  // not the Library's list entry, which the sign-in empties and a later load can answer from a row
  // this page's own waiting write has not reached.
  const givenBack = saveId ? givenBackReviewBasisFor({ saveId, townId: state?.settlement?.id }) : null;
  if (givenBack) return givenBack.revision;
  const save = saveId
    ? (state.savedSettlements || []).find((entry) => String(entry?.id) === saveId)
    : null;
  const revisionValue = save?.timestamp
    ?? save?.campaignState?.editedAt
    ?? state?.editedAt
    ?? state?.generatedAt
    ?? null;
  return revisionValue != null ? String(revisionValue) : null;
}

/**
 * B3-2 (ENGINE-CURE 9): at the eviction's give-back, move the edits staged on this town while
 * the page was signed out (owned by the town's DRAFT key) to the save's key, so they reach the
 * save at the next commit instead of staying in memory where no commit can select them. The
 * work is settlementPendingEdits.reownDraftEditsToSave. Synchronous: the queue fills only
 * through that lazily loaded module (queuePendingEditAction loads it before staging), so a page
 * holding any staged edit has it loaded; with it not loaded there is nothing to move.
 * @param {StoreSet} set @param {StoreGet} get
 * @param {{ draftKey:string, saveId:string, revision:string|null }} args
 * @returns {number} how many staged edits were moved
 */
export function reownEvictedDraftEdits(set, get, args) {
  if (!pendingEditModule) return 0;
  return pendingEditModule.reownDraftEditsToSave(get, set, args);
}

/** The current save/draft namespace; this is not account ownership. */
function currentOwnerKey(state) {
  if (!state?.settlement) return null;
  if (state.activeSaveId != null) return `save:${String(state.activeSaveId)}`;
  const settlementRef = state.settlement.id
    ?? state.generationId
    ?? 'current-draft';
  return `draft:${String(settlementRef)}`;
}

function ownerChangedResult(fields) {
  return {
    ok: false,
    status: 'owner-changed',
    ...fields,
  };
}

/** @param {StoreSet} set @param {StoreGet} get */
export async function queuePendingEditAction(set, get, kind, payload) {
  const invokedOwner = currentOwnerKey(get());
  const { queuePendingEdit } = await loadPendingEditModule();
  if (currentOwnerKey(get()) !== invokedOwner) return null;
  return queuePendingEdit(get, set, kind, payload);
}

/** @param {StoreSet} set @param {StoreGet} get */
export function revertSinglePendingEditAction(set, get, editId) {
  const state = get();
  const ownerKey = currentOwnerKey(state);
  const ownsIntent = (state.pendingEditsQueue || []).some((intent) => (
    String(intent?.id) === String(editId)
    && intent?.ownerRef?.id === ownerKey
  ));
  if (!ownsIntent) return false;
  set((draft) => {
    draft.pendingEditsQueue = revertEdit(
      draft.pendingEditsQueue || [],
      editId,
    );
  });
  import('../lib/analytics.js').then(({ track, EVENTS }) => {
    track(EVENTS.EDIT_REVERTED, { count: 1, scope: 'single' });
  }).catch(() => {});
  return true;
}

/** @param {StoreSet} set @param {StoreGet} get */
export async function discardPendingEditsAction(set, get, selection) {
  const invokedOwner = currentOwnerKey(get());
  const { discardPendingEditScope } = await loadPendingEditModule();
  if (currentOwnerKey(get()) !== invokedOwner) {
    return ownerChangedResult({ discarded: [] });
  }
  return discardPendingEditScope(get, set, selection);
}

/** @param {StoreSet} set @param {StoreGet} get */
export async function commitPendingEditsAction(set, get, selection) {
  const invokedOwner = currentOwnerKey(get());
  const {
    commitPendingEditScope,
    pendingEditCommandScope,
  } = await loadPendingEditModule();
  if (currentOwnerKey(get()) !== invokedOwner) {
    return ownerChangedResult({ applied: [], failed: [], receipts: [] });
  }
  // B3-2 (ENGINE-CURE 17): while the return's read of the save is owed for the town on screen, the
  // commit waits for it (making it once more if it failed), so the review below compares against
  // the stored row it put on screen. Still unread: nothing applied, nothing written; the edits stay
  // staged and each caller says its own existing sentence for `failed`. No owed read: no read here.
  if (!(await returnReadSettledFor(get))) {
    const unread = pendingEditCommandScope(get(), selection);
    const ids = unread?.intentIds || [];
    return {
      ok: false,
      status: ids.length ? 'failed' : 'empty',
      reason: 'save_unread',
      applied: [],
      failed: ids.map((intentId) => ({ intentId, reason: 'save_unread' })),
      receipts: [],
    };
  }
  const scope = pendingEditCommandScope(get(), selection);
  // An empty submit has no command identity and remains a transaction no-op.
  if (!scope?.intentIds?.length) {
    return commitPendingEditScope(get, set, selection);
  }
  // B3-2 unit 2b (ENGINE-CURE 13): while the eviction's memory is held for the town on screen, a
  // commit applies nothing and writes nothing. The edits stay staged exactly as they are, so that
  // after the same account signs in again (the give-back re-owns them to the save) they go through
  // this same path with its review check; another account's sign-in spends the memory and gets none
  // of them. Each caller says its own existing sentence for `failed`.
  if (evictedSaveHeldFor(get().settlement?.id)) {
    return {
      ok: false,
      status: 'failed',
      reason: 'signed_out',
      applied: [],
      failed: scope.intentIds.map((intentId) => ({ intentId, reason: 'signed_out' })),
      receipts: [],
    };
  }
  const { runPendingEditCommitCommand } = await import(
    '../application/commands/pendingEditCommitRuntime.js'
  );
  return runPendingEditCommitCommand(scope, {
    journalScope: get,
    readContext: () => ({
      ownerKey: currentOwnerKey(get()),
      saveId: get().activeSaveId,
      revision: scope.revision,
      sourceFingerprint: scope.sourceFingerprint,
    }),
    commit: (exactSelection) => (
      commitPendingEditScope(get, set, exactSelection)
    ),
  });
}

/** @param {StoreSet} set @param {StoreGet} get */
export async function refreshPendingEditsAction(set, get, selection) {
  const invokedOwner = currentOwnerKey(get());
  const { refreshPendingEditScope } = await loadPendingEditModule();
  if (currentOwnerKey(get()) !== invokedOwner) {
    return ownerChangedResult({ refreshed: [], failed: [] });
  }
  return refreshPendingEditScope(get, set, selection);
}
