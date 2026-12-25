/**
 * townPages/rumourTakeBack.js: A REMOVED RUMOUR'S SHOWING TAKEN OUT IN THE SAME SAVE (RUMOURS EDIT 1; the chair's ruling Q2 of 22:09
 * UTC on 2026-12-21: "removing an added rumour takes its showing out in the same save"; RUMOURS EDIT 2: READER 4's F1 and F2).
 *
 * After the Rumours page's record is saved, every rumour that the share lifts and the record no longer holds is taken back: an added
 * one that left the record, and one the town makes that the record lists in `removed` (REMOVING 1).
 * THE ROW IS READ FIRST (F1): what is lifted is read from the row as it stands and from the store's copy, either enough; what is
 * written is the row as it stands less those rumours, so a hide or an eye set on another device is kept. A row that cannot be
 * read is a refusal, never "nothing to take back". THE LIFT'S OWN ORDER after it (`hooks/useRumorLiftPress.js`, L1c): the save
 * FIRST, its stamp composed from the next overrides; the row written only after; then the shared page pressed where the town is
 * shared. The writers are reached by dynamic import.
 *
 * WHAT IS OWED (F2). A refusal leaves something owed: the whole take-back (`take_back_failed`), or the press alone
 * (`press_failed`). Each is kept here by the save's id for as long as the site stays open, past the page's own closing, and tried
 * again at the page's next Save; a showing left behind that the store's copy still lifts is owed with nothing kept. THE TWO DEBTS
 * STAND SIDE BY SIDE: neither writes over the other, and a press owed is cleared by a press that landed (or where the town is no
 * longer shared, so that there is no page to press).
 */
import { overridesAfterLift, liftedRumorIdsOf, RUMOR_ADDRESS_PREFIX } from '../../domain/display/rumorLift.js';
import { rumourEditsOf, OWN_RUMOUR_PREFIX } from '../../domain/rumors/rumourEdits.js';
import { wayOf } from '../gallery/shareWay.js';
import { tellBroken } from '../../lib/brokenDossier.js';

/** @typedef {'take_back_failed' | 'press_failed'} OwedCode what is owed: the take-back from its start, or the press alone */

/** By the save's id: is a take-back owed, is a press owed. @type {{ take: Set<string>, press: Set<string> }} */
const OWED = { take: new Set(), press: new Set() };

/**
 * Whether a record holds a rumour no more: an added one by its absence; one the town makes by the maker's list `removed` alone.
 * @param {unknown} settlement @param {string} id @returns {boolean}
 */
export function noLongerHeld(settlement, id) {
  const { added, removed } = rumourEditsOf(settlement);
  return id.startsWith(OWN_RUMOUR_PREFIX) ? !added.some((a) => a.id === id) : !!removed?.includes(id);
}

/** The rumours a share's overrides lift and the record holds no more. @param {unknown} overrides @param {unknown} settlement @returns {string[]} */
function leftBehind(overrides, settlement) {
  return [...liftedRumorIdsOf(overrides)].filter((id) => noLongerHeld(settlement, id));
}

/**
 * What is owed on a saved row: what a refused take-back left, or a showing left behind in the store's copy; null for nothing.
 * @param {string | number} saveId @param {any} save the store's row @returns {OwedCode | null}
 */
export function owedOf(saveId, save) {
  const key = String(saveId);
  if (OWED.take.has(key) || leftBehind(save?.gallery_member_overrides, save?.settlement).length) return 'take_back_failed';
  return OWED.press.has(key) ? 'press_failed' : null;
}

/** A rumour was removed and the record holds it no more: its take-back is owed, beside a press owed already. @param {string | number} saveId */
export function oweTakeBack(saveId) {
  OWED.take.add(String(saveId));
}

/**
 * Take back every showing left behind, by the row as it stands, and keep what is still owed.
 * @param {{ saveId: string | number, save: any, onRow?: (overrides: unknown) => void }} args `save` the store's row, its record saved
 * @returns {Promise<{ ok: true } | { ok: false, code: OwedCode }>}
 */
export async function takeBackRemoved({ saveId, save, onRow }) {
  const key = String(saveId);
  /** @type {typeof import('../../lib/sharedPage.js')} */ let sharedPage;
  /** @type {boolean} */ let cloud;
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
      OWED.press.add(key); // the row is written: readers are served the old page until a press lands
      onRow?.(patch.gallery_member_overrides);
    }
  } catch (error) {
    tellBroken('share.hides', error, save?.settlement?._seed);
    OWED.take.add(key);
    return { ok: false, code: 'take_back_failed' };
  }
  OWED.take.delete(key);
  if (OWED.press.has(key)) {
    // the town may have been shared on another device too: where the store holds it as not shared, the server is asked
    let shared = wayOf(save) !== 'none';
    if (!shared) {
      const status = await sharedPage.fetchSharedPageStatus(String(saveId));
      if (!status && cloud) return { ok: false, code: 'press_failed' };
      shared = !!status?.shared;
    }
    if (shared) {
      try { await sharedPage.updateSharedPage(String(saveId)); } catch (error) { tellBroken('share.update', error, save?.settlement?._seed); return { ok: false, code: 'press_failed' }; }
    }
    OWED.press.delete(key);
  }
  return { ok: true };
}
