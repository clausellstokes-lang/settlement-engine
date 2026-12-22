import { sameRecord } from '../../store/lastChange.js';

/**
 * editKit/writtenOnce.js: A SETTLEMENT OF AN OLDER SHAPE IS WRITTEN ONCE BEFORE ITS FIRST EYE CLOSES (UNDO 1; the chair's order of 09:55 UTC
 * on 2026-12-22). The page draws such a settlement in today's shape while the saved row may still hold the older one, until its next
 * save; its first closed eye in a session is that save: the settlement as the page holds it, by the save's own road. It is no change of
 * the maker's, so "Undo" is not told of it.
 *
 * NEVER OVER ANOTHER SAVE: the row is read first, and one that opens to other words has been saved since on another device, so nothing
 * is written. A write that fails leaves nothing to land later, and is tried again at the next press.
 */

/** One write a settlement a session; two presses at once wait on the same one. @type {Map<string, Promise<boolean>>} */
const written = new Map();

/** @param {string} saveId @param {any} record @returns {Promise<boolean>} */
async function write(saveId, record) {
  const [{ saves }, road] = await Promise.all([import('../../lib/saves.js'), import('../../store/campaignSliceShared.js')]);
  const row = await saves.read(saveId);
  if (!row?.settlement) return false;
  if (!sameRecord(row.settlement, record)) return true;
  const partial = { settlement: record };
  const earlier = road.waitingSaveUpdate(saveId, partial);
  if (await road.persistSaveUpdate(saveId, partial)) return true;
  road.withdrawSaveUpdate(saveId, partial, earlier);
  return false;
}

/**
 * Before an eye closes: null for a settlement of today's shape (the eye is asked at once). It rejects where the settlement had to be
 * written and could not be: the eye is then not asked for.
 * @param {string} saveId @param {any} record the settlement as the page holds it @returns {Promise<void> | null}
 */
export function writtenOnce(saveId, record) {
  return record?.powerStructure?.seat?.from === 'folded' ? once(saveId, record) : null;
}

/** @param {string} saveId @param {any} record @returns {Promise<void>} */
async function once(saveId, record) {
  const key = String(saveId);
  if (!written.has(key)) written.set(key, write(key, record).catch(() => false));
  if (await written.get(key)) return;
  written.delete(key);
  throw new Error('not written');
}
