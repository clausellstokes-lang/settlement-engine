/**
 * THE READ AT THE RETURN OFF THE LIBRARY (B3-2, ENGINE-CURE 17; the owner's word, E-48 point 8 (b)).
 *
 * After the eviction's give-back (authSlice.giveBackEvictedSave) on a page that is not the Library
 * (the DM Screen, the generate page), the page makes ONE read of the account's saves, as the
 * Library's own list hook does at the same moment, and where the page still holds that save and
 * that town for that account, the row is listed and active, and no write of it waits in the outbox,
 * and the row's revision is not the one the eviction recorded (another write reached the row while the
 * page was signed out), it puts the stored row on screen through the Library's own open
 * (aiSlice.hydrateAiFromSave, then settlementSlice.hydrateFromSave, as SettlementDetail opens a save)
 * and holds the review's basis at the row's revision, as the Library's list would. The commit's existing review
 * does the rest, in the page's existing words: an entry staged over a row another device changed
 * meanwhile reads as changed (its stamp holds the town's content), so it is refused, said, and kept,
 * and after "Review again" it is applied on the stored town, whose change is kept. Where nothing
 * changed, the page is left as it is and the entries apply once, nothing said.
 *
 * ⛔ A READ ONLY: nothing is written to storage or to the save service by it, and no stored key or
 * shape is added. Memory only: one owed read, for one save and one town, spent when it answers.
 * ⛔ AT THE RETURN AND AT NO OTHER TIME: a commit makes no read unless this return's read is still
 * owed for the town on screen; then it waits for it, making it once more if it failed, and if it
 * still cannot be made it applies nothing and writes nothing (settlementPendingEditActions).
 * ⛔ THE LIBRARY makes its own read and reopen (useOwnerScopedSaves, SettlementsPanel), so on the
 * Library no read is owed here.
 */

import { saves as savesService } from '../lib/saves.js';
import { isSaveActive } from '../lib/saveAccess.js';
import { resolveLocation } from '../lib/routes.js';
import { writeOfSaveWaiting, givenBackReviewBasisFor, holdReviewBasisAt } from './evictedSaveMemory.js';

/** @type {{ userId:string, saveId:string, townId:string, pending:Promise<boolean>|null } | null} */
let owed = null;

function onTheLibrary() {
  if (typeof window === 'undefined' || !window.location) return false;
  const { pathname, search, hash } = window.location;
  return resolveLocation(`${pathname}${search}${hash}`).view === 'settlements';
}

/** The stored row's review revision, read as the Library's list entry is (settlementPendingEditActions.pendingEditRevisionOf). */
function rowRevision(row) {
  const value = row?.timestamp ?? row?.campaignState?.editedAt ?? null;
  return value != null ? String(value) : null;
}

/** Whether the page still holds the owed read's save and town for its account. */
function stillHeld(get, o) {
  const s = get();
  return owed === o
    && String(s.auth?.user?.id ?? '') === o.userId
    && String(s.activeSaveId ?? '') === o.saveId
    && String(s.settlement?.id ?? '') === o.townId;
}

/** @returns {Promise<boolean>} true once the read answered (whatever it found), false when it failed */
function readOnce(get, o) {
  o.pending = Promise.resolve()
    .then(() => savesService.list())
    .then((rows) => {
      if (stillHeld(get, o) && !writeOfSaveWaiting(o.saveId)) {
        const row = (rows || []).find((r) => String(r?.id) === o.saveId) || null;
        const basis = givenBackReviewBasisFor({ saveId: o.saveId, townId: o.townId });
        const stored = rowRevision(row);
        if (row && isSaveActive(row) && basis && stored !== basis.revision) {
          const live = get();
          live.hydrateAiFromSave?.(row);
          live.hydrateFromSave?.(row);
          holdReviewBasisAt({ userId: o.userId, saveId: o.saveId, townId: o.townId, revision: stored });
        }
      }
      if (owed === o) owed = null;
      return true;
    }, () => {
      o.pending = null;
      return false;
    });
  return o.pending;
}

/**
 * Called by the give-back once the save's id is back. Off the Library, the read is owed and made.
 * @param {() => any} get
 * @param {{ userId:string, saveId:string, townId:string }} back
 */
export function readSaveAtReturn(get, back) {
  owed = null;
  if (onTheLibrary()) return;
  owed = { userId: String(back.userId), saveId: String(back.saveId), townId: String(back.townId), pending: null };
  readOnce(get, owed);
}

/**
 * For the commit: wait for this return's read while it is owed for the town on screen, making it
 * once more if it failed. Any other case makes no read and answers true at once.
 * @param {() => any} get
 * @returns {Promise<boolean>} false only when the owed read could not be made
 */
export async function returnReadSettledFor(get) {
  const o = owed;
  if (!o) return true;
  if (!stillHeld(get, o)) {
    owed = null;
    return true;
  }
  return o.pending ?? readOnce(get, o);
}

/** Whether a read is owed (never its contents): for tests. */
export function holdsReturnRead() {
  return owed != null;
}
