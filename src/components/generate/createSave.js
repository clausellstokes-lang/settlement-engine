/**
 * generate/createSave.js: WHICH SAVED SETTLEMENT STANDS ON CREATE (SAVED ON CREATE, 2026-12-25). Its id alone, in this visit's memory: the
 * settlement itself is read from the Library's list in the store, so there is one truth and no copy. It is needed because the Library empties the
 * store's `activeSaveId` as it opens: without it, one who left Create and came back would find the old draft there, offering its save again.
 *
 * Forgotten when a new settlement takes the editor's place (a forge, a sample visited, "Restore", the way back to the form) and when the account
 * changes. An edit of the same settlement forgets nothing. A reload forgets it, as it forgets an unsaved draft.
 */
import { create } from 'zustand';
import { whenStoreHeld } from '../../store/heldStore.js';

/** @type {import('zustand').UseBoundStore<import('zustand').StoreApi<{ id: string | null }>>} */
export const useCreateSave = create(() => ({ id: /** @type {string | null} */ (null) }));

export const keepCreateSave = (/** @type {string} */ id) => { if (useCreateSave.getState().id !== id) useCreateSave.setState({ id }); };
export const forgetCreateSave = () => { if (useCreateSave.getState().id !== null) useCreateSave.setState({ id: null }); };

/** Whether this write put another settlement, or none, in the editor's place: every door that does so leaves no save id behind it. */
function anotherStands(/** @type {any} */ now, /** @type {any} */ before) {
  if (now.settlement === before.settlement || now.activeSaveId != null) return false;
  return before.activeSaveId != null || now.settlement?.id !== before.settlement?.id || now.generatedAt !== before.generatedAt;
}

whenStoreHeld((store) => store.subscribe((now, before) => {
  if (useCreateSave.getState().id === null) return;
  if ((now.auth?.user?.id ?? null) !== (before.auth?.user?.id ?? null) || anotherStands(now, before)) forgetCreateSave();
}));
