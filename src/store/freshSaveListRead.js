/**
 * freshSaveListRead.js: THE LIBRARY'S OWN READ, RIGHT AFTER A FRESH SAVE'S STAMP (CURES AFTER 17, item (31), as the
 * twenty-third chair ruled it). Loaded lazily by the three places that stamp a fresh save
 * (generate/SaveToLibraryButton.jsx, SettlementsPanel.jsx, BuyThisDossier.jsx), right after `setActiveSaveId`.
 *
 * Where the store's owner of the saved list is not the reader, it first does what the Library does at its boundary while
 * keeping the fresh id (`clearSavedSettlements(owner, { keepActiveSaveId })`); then, as `useEnsureSavedSettlementsLoaded`
 * does, the hydration capture, the Library's own read (`savesService.list`) and `setSavedSettlements`. No new read and no
 * new shape: the rows are the server's rows exactly as a Library read gives them. A failed read changes nothing.
 */
import { saves as savesService } from '../lib/saves.js';
import { heldStore } from './heldStore.js';
import {
  captureSavedSettlementsHydration,
  normalizeSavedSettlementsOwnerId,
} from './savedSettlementsHydration.js';

/** The reads under way, by the id and the list's own session: the save's line and Create's page (generate/useSavedOnCreate.js) ask in the same moment. */
const underWay = new Map();

/**
 * @param {string|number} freshId the id the save just returned and the store just stamped
 * @returns {Promise<boolean>} whether the store took the rows
 */
export function readListAfterFreshSave(freshId) {
  const store = heldStore();
  if (!store) return Promise.resolve(false);
  const state = store.getState();
  const reader = normalizeSavedSettlementsOwnerId(state.auth?.user?.id);
  if (normalizeSavedSettlementsOwnerId(state.savedSettlementsOwnerId) !== reader) {
    state.clearSavedSettlements(reader, { keepActiveSaveId: freshId });
  }
  const hydration = captureSavedSettlementsHydration(store.getState(), reader);
  if (!hydration) return Promise.resolve(false);
  const key = `${freshId}|${hydration.ownerId}|${hydration.generation}`;
  const standing = underWay.get(key);
  if (standing) return standing;
  const read = savesService.list()
    .then(rows => store.getState().setSavedSettlements(rows, hydration) !== false)
    .catch(() => false)
    .finally(() => underWay.delete(key));
  underWay.set(key, read);
  return read;
}
