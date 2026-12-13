/**
 * THE EVICTED SAVE'S MEMORY (ENGINE-CURE 9, unit B3-2).
 *
 * When this page is signed out because the account signed in on another device (the
 * eviction, authSlice.evictSession), the sign-out clears the auth and the Library's list, and
 * a SAVED town still on screen used to come loose from its save: signing in again as the same
 * account in the same tab did not give the save back, so an edit staged before was never
 * written and an edit made after was staged as a draft's. This module remembers, for that one
 * window, WHICH save the town on screen was: the account's id, the save's id and the town's own
 * id (the settlement's `id`, not the object: an edit made while signed out replaces the object
 * and the town is still the same town), with the save's review revision as it stood.
 *
 * ⛔ MEMORY ONLY. A module variable, never written to storage (a stored shape is the owner's):
 * a reload loses it, and a reload loses the signed-out page's state with it.
 *
 * ⛔ THE GIVE-BACK IS GUARDED AT THE SIGN-IN ITSELF (`takeEvictedSaveFor`): the memory is spent
 * on the first SIGNED_IN whatever it answers, and the save's id comes back only when the account
 * is the same account AND the town on screen is the same town AND the page holds no save's id.
 * The forgetting on each road that leaves the town (`forgetEvictedSave`, called from the one
 * identity chokepoint, settlementLifecycleHelpers.resetSettlementIdentity) and on a sign-out the
 * person asked for (authSlice.authSignOut) is the second wall, not the only one: a road nobody
 * thought of still cannot bind a different town to the save.
 */

import { OP_KIND_BARRIER, peekOps } from './outbox.js';

/** @type {{ userId:string, saveId:string, townId:string, revision:string|null } | null} */
let memory = null;

/**
 * THE GIVE-BACK'S MARK (ENGINE-CURE 10, unit 1): set by the give-back itself, read once by the
 * Library's own list hook (useOwnerScopedSaves), whose owner-boundary clear at the sign-in would
 * otherwise empty the save id just given back. Memory only; spent at its first read whatever it
 * answers; dropped by every road that drops the memory above.
 * @type {{ userId:string, saveId:string, townId:string } | null}
 */
let givenBack = null;

/**
 * THE GIVEN-BACK SAVE'S REVIEW BASIS (ENGINE-CURE 14, unit 2): set by the give-back to the save's
 * revision as the memory recorded it at the eviction, and read by the commit's existing review
 * (settlementPendingEditActions.pendingEditRevisionOf) for that save on that town in place of the
 * Library's list entry, which the sign-in's owner boundary empties and a later list load answers
 * from a row this page's own waiting write has not reached. The edits staged before and during the
 * signed-out time carry this same revision, so they are current exactly when nothing else changed
 * the town on screen; a stored row truly changed by another device still reads as changed where the
 * Library reopens the save from it (the town's content is part of the review's fingerprint).
 * Memory only; spent at the next eviction's sign-out and at the next sign-in that is not the same
 * account's (ENGINE-CURE 15, unit 2: a later sign-in event of the account it was given back to, which
 * gives nothing back, keeps it); dropped by every road that drops the memory.
 * @type {{ userId:string, saveId:string, townId:string, revision:string|null } | null}
 */
let reviewBasis = null;

/**
 * Remember the save the town on screen belongs to. Called by the auth listener's SIGNED_OUT
 * branch while the eviction flag is up, BEFORE the auth is cleared. Anything missing (no account,
 * no save, a town without its own id) remembers nothing: the give-back fails closed.
 *
 * @param {{ userId?:unknown, saveId?:unknown, townId?:unknown, revision?:string|null }} at
 */
export function rememberEvictedSave({ userId, saveId, townId, revision = null } = {}) {
  memory = null;
  givenBack = null;
  reviewBasis = null;
  if (userId == null || saveId == null || townId == null) return;
  if (String(userId) === '' || String(saveId) === '' || String(townId) === '') return;
  memory = {
    userId: String(userId),
    saveId: String(saveId),
    townId: String(townId),
    revision: revision == null ? null : String(revision),
  };
}

/** Drop the memory (a road that leaves the town; a sign-out the person asked for). */
export function forgetEvictedSave() {
  memory = null;
  givenBack = null;
  reviewBasis = null;
}

/**
 * Spend the memory at a SIGNED_IN. Always drops it; returns it only when the same account signs
 * in, the same town is on screen, and the page holds no save's id. Any other case returns null.
 * With no memory held, the give-back's marks stay for the same account and drop for any other.
 *
 * @param {{ userId?:unknown, townId?:unknown, activeSaveId?:unknown }} now
 * @returns {{ userId:string, saveId:string, townId:string, revision:string|null } | null}
 */
export function takeEvictedSaveFor({ userId, townId, activeSaveId } = {}) {
  const m = memory;
  memory = null;
  // ENGINE-CURE 15, unit 2: with no memory held this sign-in gives nothing back. When it is a later
  // sign-in event of the SAME account the save was given back to (the library's own sign-in at a tab's
  // return, a sign-in in another tab of this browser), it changes nothing of what was given back: the
  // give-back's mark and review basis stay. Any other account, or none, drops them as before.
  if (!m) {
    const owner = reviewBasis?.userId ?? givenBack?.userId ?? null;
    if (owner == null || userId == null || String(userId) !== owner) {
      givenBack = null;
      reviewBasis = null;
    }
    return null;
  }
  givenBack = null;
  reviewBasis = null;
  if (userId == null || String(userId) !== m.userId) return null;
  if (townId == null || String(townId) !== m.townId) return null;
  if (activeSaveId != null) return null;
  return m;
}

/**
 * Mark the save just given back (called by the give-back once it has put the id back), for the
 * Library's list hook to read at its next owner boundary, and hold its review basis (unit 2).
 * @param {{ userId:string, saveId:string, townId:string, revision?:string|null }} back
 */
export function markGivenBack({ userId, saveId, townId, revision = null }) {
  givenBack = { userId: String(userId), saveId: String(saveId), townId: String(townId) };
  reviewBasis = { userId: String(userId), saveId: String(saveId), townId: String(townId), revision: revision == null ? null : String(revision) };
}

/**
 * Hold the given-back save's review basis again, at the stored row's revision (ENGINE-CURE 17): called
 * by the read at the return off the Library right after it has put the stored row on screen through the
 * Library's own open, whose identity reset drops the basis. The Library's list then answers the same
 * revision for that row; off the Library no list is loaded, so the basis stands in for it. The give-back's
 * mark (for the Library's list hook) is not touched.
 * @param {{ userId:string, saveId:string, townId:string, revision?:string|null }} at
 */
export function holdReviewBasisAt({ userId, saveId, townId, revision = null }) {
  reviewBasis = { userId: String(userId), saveId: String(saveId), townId: String(townId), revision: revision == null ? null : String(revision) };
}

/**
 * The given-back save's review basis (unit 2), only for that save with that town on screen.
 * @param {{ saveId?:unknown, townId?:unknown }} now
 * @returns {{ revision:string|null } | null}
 */
export function givenBackReviewBasisFor({ saveId, townId } = {}) {
  const b = reviewBasis;
  if (!b || saveId == null || townId == null) return null;
  if (String(saveId) !== b.saveId || String(townId) !== b.townId) return null;
  return { revision: b.revision };
}

/**
 * Spend the give-back's mark at the Library's owner boundary. Always drops it; returns the save's
 * id only when the boundary is for the account that was given the save back, the page holds that
 * very save's id, and the town on screen is the same town. Any other case returns null, and the
 * boundary clears as it always has.
 *
 * @param {{ ownerId?:unknown, activeSaveId?:unknown, townId?:unknown }} now
 * @returns {string|null}
 */
export function takeGivenBackFor({ ownerId, activeSaveId, townId } = {}) {
  const g = givenBack;
  givenBack = null;
  if (!g) return null;
  if (ownerId == null || String(ownerId) !== g.userId) return null;
  if (activeSaveId == null || String(activeSaveId) !== g.saveId) return null;
  if (townId == null || String(townId) !== g.townId) return null;
  return g.saveId;
}

/**
 * Whether a write of this save, made by this page, still waits in the outbox (ENGINE-CURE 14, unit
 * 1): read by the Library's list hook at the give-back's owner boundary. While one waits, the stored
 * row is older than the town on screen (it lacks a commit this page made), so the Library does not
 * reopen the save from it: the town on screen is kept, and the waiting write and the next commit
 * carry it to the row. The outbox's own order and retry are untouched; its queue holds only the
 * active account's writes. A boolean only.
 * @param {unknown} saveId
 * @returns {boolean}
 */
export function writeOfSaveWaiting(saveId) {
  if (saveId == null) return false;
  return peekOps().some((op) => op.kind !== OP_KIND_BARRIER && String(op.saveId) === String(saveId));
}

/**
 * Whether the memory is held for THIS town (ENGINE-CURE 13, unit 2b): read by the commit
 * (settlementPendingEditActions.commitPendingEditsAction), which applies nothing and writes nothing
 * while it is, so the edits stay staged for the give-back. A boolean only, never the contents.
 * @param {unknown} townId the id of the town on screen
 * @returns {boolean}
 */
export function evictedSaveHeldFor(townId) {
  return memory != null && townId != null && String(townId) === memory.townId;
}

/** Whether a memory is held (never its contents): read by the auth listener's token refresh (unit 3), and by tests. */
export function holdsEvictedSave() {
  return memory != null;
}
