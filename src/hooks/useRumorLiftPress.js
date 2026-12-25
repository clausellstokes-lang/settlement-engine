/**
 * useRumorLiftPress: THE LIFT'S ONE PRESS (N-145; LIFT 1's pickLift with L1b and L1c's order, moved whole from the Sharing page
 * by S, the owner's words of 2026-12-21: "So remove the rumors and news section from share").
 *
 * An eye's press writes the share's overrides as the curate screen's Done does. A lifted rumour taken back SAVES FIRST, its
 * stamp composed from the next overrides handed to the save; the row is written only after; then the shared page is pressed
 * where the town is shared. A refused save writes nothing; a refused press leaves the eye hidden and says the shared page does
 * not show the latest changes, with the press's own failure line. The writers are reached by dynamic import, so a reader's
 * page that draws the tab carries none of them.
 */
import { useEffect, useRef, useState } from 'react'; import { usedTool } from '../lib/usage.js';
import { useStore } from '../store/index.js';
import { overridesAfterLift, keepRowHides } from '../domain/display/rumorLift.js';
import { gatherAfter } from '../store/lineAfter.js';
import { wayOf } from '../components/gallery/shareWay.js';
import { SHARING as W } from '../copy/sharing.js';
import { shareErrorWords, SHARE_SETTINGS } from '../copy/shareSettings.js';
import { tellBroken } from '../lib/brokenDossier.js';

/**
 * @param {{ saveId: string | null, save: any, settlement: any }} args
 * @returns {{ pick: (address: string) => Promise<void>, lifting: boolean, error: string | null, stale: boolean }}
 */
export default function useRumorLiftPress({ saveId, save, settlement }) {
  const updateSavedSettlement = useStore((s) => s.updateSavedSettlement);
  const [lifting, setLifting] = useState(false);
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const [stale, setStale] = useState(false);
  const live = useRef(true);
  useEffect(() => () => { live.current = false; }, []);
  const way = wayOf(save);
  const pick = async (/** @type {string} */ address) => {
    if (lifting || !saveId || !save) return;
    const { overrides: pageNext, closing } = overridesAfterLift(save, address);
    setLifting(true); setError(null); setStale(false);
    try {
      const [{ updateGalleryMetadata }, { saves: savesService, readRowOverrides }, { updateSharedPage }] = await Promise.all([
        import('../lib/gallery.js'), import('../lib/saves.js'), import('../lib/sharedPage.js')]);
      // L1e: the row read as it stands; the hides this page did not open are kept, in the save's stamp and the row alike
      const row = await readRowOverrides(saveId);
      const nextOverrides = row === undefined ? pageNext : keepRowHides(row, save.gallery_member_overrides, pageNext);
      // L1c: a take-back SAVES FIRST, its stamp composed from the next overrides; the row is written only after; then the press
      if (closing && settlement) await savesService.update(saveId, { settlement, memberOverrides: nextOverrides });
      const patch = await updateGalleryMetadata(saveId, { memberOverrides: nextOverrides });
      try { updateSavedSettlement?.(saveId, { gallery_member_overrides: patch.gallery_member_overrides }); } catch { /* non-fatal */ }
      const hideAll = typeof save.gallery_share_dm === 'boolean' ? !save.gallery_share_dm : null;
      gatherAfter(useStore.getState, saveId, (m) => m.eyePressed(settlement, address, closing, { overrides: save.gallery_member_overrides, hideAll }, { overrides: patch.gallery_member_overrides, hideAll }, way));
      if (closing && settlement && way !== 'none') {
        try { await updateSharedPage(saveId); } catch (e) {
          tellBroken('share.update', e, settlement?._seed);
          if (live.current) { setStale(true); setError(W.updateFailed); }
        }
      }
      usedTool('eyes', closing ? 'hide' : 'show', { part: 'rumour' });
    } catch (e) {
      usedTool('eyes', 'failed', { part: 'rumour' });
      if (live.current) setError(shareErrorWords(e, SHARE_SETTINGS.saveFailed, settlement?._seed));
    } finally {
      if (live.current) setLifting(false);
    }
  };
  return { pick, lifting, error, stale };
}
