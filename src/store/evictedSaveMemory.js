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

/** @type {{ userId:string, saveId:string, townId:string, revision:string|null } | null} */
let memory = null;

/**
 * Remember the save the town on screen belongs to. Called by the auth listener's SIGNED_OUT
 * branch while the eviction flag is up, BEFORE the auth is cleared. Anything missing (no account,
 * no save, a town without its own id) remembers nothing: the give-back fails closed.
 *
 * @param {{ userId?:unknown, saveId?:unknown, townId?:unknown, revision?:string|null }} at
 */
export function rememberEvictedSave({ userId, saveId, townId, revision = null } = {}) {
  memory = null;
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
}

/**
 * Spend the memory at a SIGNED_IN. Always drops it; returns it only when the same account signs
 * in, the same town is on screen, and the page holds no save's id. Any other case returns null.
 *
 * @param {{ userId?:unknown, townId?:unknown, activeSaveId?:unknown }} now
 * @returns {{ userId:string, saveId:string, townId:string, revision:string|null } | null}
 */
export function takeEvictedSaveFor({ userId, townId, activeSaveId } = {}) {
  const m = memory;
  memory = null;
  if (!m) return null;
  if (userId == null || String(userId) !== m.userId) return null;
  if (townId == null || String(townId) !== m.townId) return null;
  if (activeSaveId != null) return null;
  return m;
}

/** For tests and measures only: whether a memory is held (never its contents). */
export function holdsEvictedSave() {
  return memory != null;
}
