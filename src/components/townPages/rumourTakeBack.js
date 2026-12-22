/**
 * townPages/rumourTakeBack.js: A REMOVED RUMOUR'S SHOWING TAKEN OUT IN THE SAME SAVE (RUMOURS EDIT 1; the chair's ruling Q2 of 22:09
 * UTC on 2026-12-21: "removing an added rumour takes its showing out in the same save").
 *
 * After the Rumours page's record is saved, every removed rumour the share lifts is taken back by THE LIFT'S ONE ORDER
 * (`hooks/useRumorLiftPress.js`, L1c and L1e): the row's overrides read as they stand and the hides this page did not open kept;
 * the save FIRST, its stamp composed from the next overrides; the row written only after; then the shared page pressed where the
 * town is shared. A refused save or row write refuses (nothing after it runs); a refused press says so. The writers are reached
 * by dynamic import.
 */
import { overridesAfterLift, keepRowHides, liftedRumorIdsOf, RUMOR_ADDRESS_PREFIX } from '../../domain/display/rumorLift.js';
import { wayOf } from '../gallery/shareWay.js';

/**
 * @param {{ saveId: string | number, save: any, settlement: any, ids: string[], onRow?: (overrides: unknown) => void }} args
 * @returns {Promise<{ ok: true, taken: string[] } | { ok: false, code: 'save_failed' | 'press_failed', taken: string[] }>}
 */
export async function takeBackRemoved({ saveId, save, settlement, ids, onRow }) {
  const lifted = liftedRumorIdsOf(save?.gallery_member_overrides);
  const taken = ids.filter((id) => lifted.has(id));
  if (!taken.length || !save) return { ok: true, taken: [] };
  /** @type {any} */ let acc = save;
  for (const id of taken) acc = { ...acc, gallery_member_overrides: overridesAfterLift(acc, `${RUMOR_ADDRESS_PREFIX}${id}`).overrides };
  try {
    const [{ updateGalleryMetadata }, { saves: savesService, readRowOverrides }, { updateSharedPage }] = await Promise.all([
      import('../../lib/gallery.js'), import('../../lib/saves.js'), import('../../lib/sharedPage.js')]);
    const row = await readRowOverrides(String(saveId));
    const next = row === undefined ? acc.gallery_member_overrides : keepRowHides(row, save.gallery_member_overrides, acc.gallery_member_overrides);
    await savesService.update(saveId, { settlement, memberOverrides: next });
    const patch = await updateGalleryMetadata(saveId, { memberOverrides: next });
    onRow?.(patch.gallery_member_overrides);
    if (wayOf(save) !== 'none') {
      try { await updateSharedPage(saveId); } catch { return { ok: false, code: 'press_failed', taken }; }
    }
    return { ok: true, taken };
  } catch {
    return { ok: false, code: 'save_failed', taken };
  }
}
