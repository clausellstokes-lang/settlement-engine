/**
 * LockedShareStop.jsx: THE DOOR THAT ENDS A SHARE OF A TOWN THE PLAN HAS LOCKED (EDIT PAGE 2; the chair's ruling (4a) of 21:36
 * UTC on 2026-12-18: "a share can always be ended" must have a door on the page). A locked town's own page does not open
 * (SettlementsPanel.jsx opens only an active save), so the Library's card of a town that is locked AND shared carries one press,
 * "Stop sharing", which asks its own question in place, by the very component, words and failure line of the Sharing form
 * (ShareAsk.jsx, U2i), and calls the server's own ending of a share (`stop_sharing_settlement`). Nothing else of the form stands
 * here: no way to begin a share or change its way. A town locked and not shared, or not locked, shows nothing.
 */
import { useCallback, useEffect, useRef, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import Button from '../primitives/Button.jsx';
import Ask from './ShareAsk.jsx';
import { SHARING as W } from '../../copy/sharing.js';
import { SHARE_SETTINGS, shareErrorWords } from '../../copy/shareSettings.js';
import { isSaveActive } from '../../lib/saveAccess.js';
import { useStore } from '../../store/index.js';
import { shareAfter } from '../../store/lineAfter.js';
import { stopSharingSettlement } from '../../lib/galleryUnlisted.js';
import { COVER_LEFT } from '../../copy/sharing.js';
import { wayOf } from './shareWay.js';

/** Whether the door stands: a save the plan has locked that is shared either way. @param {any} save */
export function lockedAndShared(save) {
  return !!save && !isSaveActive(save) && wayOf(save) !== 'none';
}

/**
 * The door's state, held by the card so that its press stands in the row's cell and its question in a row of the card's full
 * width under it (the chair's cure (ii); the delete confirmation's own place).
 * @param {any} save
 */
export function useLockedShareStop(save) {
  const updateSavedSettlement = useStore((st) => st.updateSavedSettlement);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(/** @type {string | null} */ (null));
  const cancelRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
  const pressRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
  const back = useRef(false);
  useEffect(() => {
    if (asking) { cancelRef.current?.focus(); return; }
    if (back.current) { back.current = false; pressRef.current?.focus(); }
  }, [asking]);
  const stands = !ended && lockedAndShared(save);
  const open = () => { setAsking(true); setFailed(null); };
  const cancel = () => { if (busy) return; back.current = true; setAsking(false); setFailed(null); };
  const stop = async () => {
    setBusy(true); setFailed(null);
    try {
      const coverLeft = await stopSharingSettlement(save.id);
      setAsking(false); setEnded(true); usedTool('sharing', 'stopped');
      // an uploaded cover leaves with the share (MEND 1 (I)), so the line shows the painting of its size at once
      try { updateSavedSettlement?.(save.id, { is_public: false, visibility: 'public', unlisted_slug: null, ...(coverLeft === true ? { gallery_image_url: null } : null) }); } catch { /* non-fatal */ }
      shareAfter(useStore.getState, save.id, { act: 'remove', of: 'share' }, coverLeft === true ? COVER_LEFT : []);
    } catch (e) {
      setFailed(shareErrorWords(e, SHARE_SETTINGS.stopFailed, save.settlement?._seed ?? save.seed)); usedTool('shared_page', 'failed');
    } finally {
      setBusy(false);
    }
  };
  // callback refs, so the parts read no ref while they draw
  const cancelAt = useCallback((/** @type {HTMLButtonElement | null} */ el) => { cancelRef.current = el; }, []);
  const pressAt = useCallback((/** @type {HTMLButtonElement | null} */ el) => { pressRef.current = el; }, []);
  return { stands, link: wayOf(save) === 'private', asking: stands && asking, busy, failed, open, cancel, stop, cancelAt, pressAt };
}

/** The at-rest press, in the row's cell; drawn while the door stands and no question is open. @param {{ door: any }} props */
export function LockedSharePress({ door }) {
  if (!door.stands || door.asking) return null;
  return (
    <div data-locked-share-stop="">
      <Button ref={door.pressAt} variant="ghost" size="sm" onClick={door.open}>{W.stop}</Button>
    </div>
  );
}

/** The question, in a row of the card's full width; the Sharing form's own component, words and failure line, and one line
 *  more on what this stop costs a locked town (DRAFTED, HELD FOR THE OWNER). @param {{ door: any }} props */
export function LockedShareQuestion({ door }) {
  if (!door.asking) return null;
  return (
    <div data-locked-share-question="" style={{ display: 'flex', padding: '0.5rem 0 0.75rem' }}>
      <Ask kind="stop" question={W.stopQuestion} note={door.link ? SHARE_SETTINGS.frozenStopLinkNote : SHARE_SETTINGS.frozenStopNote} actWords={W.stop}
        onAct={door.stop} onCancel={door.cancel} busy={door.busy} failed={door.failed} cancelRef={door.cancelAt} />
    </div>
  );
}
