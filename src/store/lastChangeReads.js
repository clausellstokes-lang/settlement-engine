/**
 * store/lastChangeReads.js: THREE READS OF THE LAST CHANGE, moved out of lastChange.js letter for letter (CHRONICLE 1): the change log's writer reads
 * them too, and lastChange.js asks for that writer, so the reads stand in a leaf of their own that imports nothing.
 */

/** A part's address on one side of its change. @param {{ address: string, addressBefore?: string }} half @param {'before' | 'after'} side */
export const addressAt = (half, side) => (side === 'before' ? half.addressBefore ?? half.address : half.address);
/** @param {any} state @param {unknown} saveId */
export const rowOfSave = (state, saveId) => (Array.isArray(state?.savedSettlements) ? state.savedSettlements : [])
  .find((/** @type {any} */ r) => r && String(r.id) === String(saveId)) || null;
/** @param {any} state @returns {string | null} */
export const viewerOf = (state) => (state?.auth?.user?.id != null ? String(state.auth.user.id) : null);
