/**
 * pendingEditRevision.js: THE REVISION A STAGED EDIT IS STAMPED WITH. A leaf, read by the pending-edit coordinator
 * (settlementPendingEdits.js, lazy) and by the sign-out (authSlice.js), so that the coordinator does not import the
 * facade that loads it (settlementPendingEditActions.js).
 */
import { givenBackReviewBasisFor } from './evictedSaveMemory.js';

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
