/**
 * townPages/rumourTakeBack.js: A REMOVED RUMOUR'S SHOWING TAKEN OUT IN THE SAME SAVE (RUMOURS EDIT 1; the chair's ruling Q2 of 22:09
 * UTC on 2026-12-21: "removing an added rumour takes its showing out in the same save"; RUMOURS EDIT 2: READER 4's F1 and F2).
 *
 * After the Rumours page's record is saved, every added rumour that the share lifts and the record no longer holds is taken back.
 * THE ROW IS READ FIRST (F1): what is lifted is read from the row as it stands and from the store's copy, either enough; what is
 * written is the row as it stands less those rumours, so a hide or an eye set on another device is kept. A row that cannot be
 * read is a refusal, never "nothing to take back". THE LIFT'S OWN ORDER after it (`hooks/useRumorLiftPress.js`, L1c): the save
 * FIRST, its stamp composed from the next overrides; the row written only after; then the shared page pressed where the town is
 * shared. The writers are reached by dynamic import.
 *
 * WHAT IS OWED (F2). A refusal leaves something owed: the whole take-back (`take_back_failed`), or the press alone
 * (`press_failed`). It is kept here by the save's id for as long as the site stays open, past the page's own closing, and tried
 * again at the page's next Save; a showing left behind that the store's copy still lifts is owed with nothing kept.
 */
import { overridesAfterLift, liftedRumorIdsOf, RUMOR_ADDRESS_PREFIX } from '../../domain/display/rumorLift.js';
import { rumourEditsOf, OWN_RUMOUR_PREFIX } from '../../domain/rumors/rumourEdits.js';
import { wayOf } from '../gallery/shareWay.js';

/** @typedef {'take_back_failed' | 'press_failed'} OwedCode what is owed: the take-back from its start, or the press alone */

/** @type {Map<string, OwedCode>} by the save's id: what a refused take-back left owed */
const OWED = new Map();

/** The added rumours a share's overrides lift and the record does not hold. @param {unknown} overrides @param {unknown} settlement @returns {string[]} */
function leftBehind(overrides, settlement) {
  const held = new Set(rumourEditsOf(settlement).added.map((a) => a.id));
  return [...liftedRumorIdsOf(overrides)].filter((id) => id.startsWith(OWN_RUMOUR_PREFIX) && !held.has(id));
}

/**
 * What is owed on a saved row: what a refused take-back left, or a showing left behind in the store's copy; null for nothing.
 * @param {string | number} saveId @param {any} save the store's row @returns {OwedCode | null}
 */
export function owedOf(saveId, save) {
  if (leftBehind(save?.gallery_member_overrides, save?.settlement).length) return 'take_back_failed';
  return OWED.get(String(saveId)) || null;
}

/** Keep what is owed on a save (null: nothing). @param {string | number} saveId @param {OwedCode | null} code */
export function keepOwed(saveId, code) {
  if (code) OWED.set(String(saveId), code); else OWED.delete(String(saveId));
}

/**
 * Take back every showing left behind, by the row as it stands, and keep what is still owed.
 * @param {{ saveId: string | number, save: any, onRow?: (overrides: unknown) => void }} args `save` the store's row, its record saved
 * @returns {Promise<{ ok: true } | { ok: false, code: OwedCode }>}
 */
export async function takeBackRemoved({ saveId, save, onRow }) {
  const pressOwed = OWED.get(String(saveId)) === 'press_failed';
  /** @param {OwedCode} code @returns {{ ok: false, code: OwedCode }} */
  const refused = (code) => { keepOwed(saveId, code); return { ok: false, code }; };
  /** @type {typeof import('../../lib/sharedPage.js')} */ let sharedPage;
  /** @type {boolean} */ let cloud;
  let wrote = false;
  try {
    const [{ updateGalleryMetadata }, { saves: savesService, readRowOverrides }, page] = await Promise.all([
      import('../../lib/gallery.js'), import('../../lib/saves.js'), import('../../lib/sharedPage.js')]);
    sharedPage = page;
    cloud = !!savesService.isConfigured;
    const row = await readRowOverrides(String(saveId));
    if (row === undefined && cloud) throw new Error('The row was not read');
    const settlement = save?.settlement;
    let next = row === undefined ? save?.gallery_member_overrides : row;
    const ids = new Set([...leftBehind(next, settlement), ...leftBehind(save?.gallery_member_overrides, settlement)]);
    if (ids.size) {
      for (const id of leftBehind(next, settlement)) next = overridesAfterLift({ ...save, gallery_member_overrides: next }, `${RUMOR_ADDRESS_PREFIX}${id}`).overrides;
      await savesService.update(saveId, { settlement, memberOverrides: next });
      const patch = await updateGalleryMetadata(saveId, { memberOverrides: next });
      onRow?.(patch.gallery_member_overrides);
      wrote = true;
    }
  } catch {
    return refused('take_back_failed');
  }
  if (wrote || pressOwed) {
    // the town may have been shared on another device too: where the store holds it as not shared, the server is asked
    let shared = wayOf(save) !== 'none';
    if (!shared) {
      const status = await sharedPage.fetchSharedPageStatus(String(saveId));
      if (!status && cloud) return refused('press_failed');
      shared = !!status?.shared;
    }
    if (shared) {
      try { await sharedPage.updateSharedPage(String(saveId)); } catch { return refused('press_failed'); }
    }
  }
  keepOwed(saveId, null);
  return { ok: true };
}
