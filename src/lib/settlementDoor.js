/**
 * lib/settlementDoor.js: THE DOOR'S HANDLE FOR FIRST PAINT. `domain/openSettlement.js` carries the migrations and the grid of
 * governments, so nothing the entry reaches may import it. A road that can wait asks `loadSettlementDoor()`; a road that cannot (a
 * revert, an undo, a comparison) folds with what is loaded by `foldNow`. Every road that brings a stored settlement in waits, so
 * wherever a town that was kept is on the page the door is loaded.
 */

/** @type {typeof import('../domain/openSettlement.js') | null} */
let door = null;

/** @returns {Promise<typeof import('../domain/openSettlement.js')>} */
export async function loadSettlementDoor() {
  if (!door) door = await import('../domain/openSettlement.js');
  return door;
}

/**
 * The settlement with its government beside its power, or as it is until the door is loaded.
 * @template T @param {T} settlement @param {Parameters<typeof import('../domain/openSettlement.js').foldSeat>[1]} [options] @returns {T}
 */
export function foldNow(settlement, options) {
  return door && settlement ? door.foldSeat(settlement, options) : settlement;
}

/**
 * An imported place's narrated copy and events, opened beside its settlement (`openSave`); as they are until the door is loaded.
 * @param {Record<string, unknown>} settlement as the file held it @param {{ aiData: any, campaignState: any }} lifecycle
 * @returns {{ aiData: any, campaignState: any }}
 */
export function openedLifecycleNow(settlement, { aiData, campaignState }) {
  const open = door ? door.openSave({ settlement, aiData, campaignState }) : { aiData, campaignState };
  return { aiData: open.aiData, campaignState: open.campaignState };
}
