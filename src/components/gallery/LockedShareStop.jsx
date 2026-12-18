/**
 * LockedShareStop.jsx: THE DOOR THAT ENDS A SHARE OF A TOWN THE PLAN HAS LOCKED (EDIT PAGE 2; the chair's ruling (4a) of 21:36
 * UTC on 2026-12-18: "a share can always be ended" must have a door on the page). A locked town's own page does not open
 * (SettlementsPanel.jsx opens only an active save), so the Library's card of a town that is locked AND shared carries one press,
 * "Stop sharing", which asks its own question in place, by the very component, words and failure line of the Sharing form
 * (ShareAsk.jsx, U2i), and calls the server's own ending of a share (`stop_sharing_settlement`). Nothing else of the form stands
 * here: no way to begin a share or change its way. A town locked and not shared, or not locked, shows nothing.
 */
import { useEffect, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import Ask from './ShareAsk.jsx';
import { SHARING as W } from '../../copy/sharing.js';
import { SHARE_SETTINGS, shareErrorWords } from '../../copy/shareSettings.js';
import { isSaveActive } from '../../lib/saveAccess.js';
import { useStore } from '../../store/index.js';
import { stopSharingSettlement } from '../../lib/galleryUnlisted.js';
import { wayOf } from './shareWay.js';

/** Whether the door stands: a save the plan has locked that is shared either way. @param {any} save */
export function lockedAndShared(save) {
  return !!save && !isSaveActive(save) && wayOf(save) !== 'none';
}

/** @param {{ save: any }} props */
export default function LockedShareStop({ save }) {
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

  if (ended || !lockedAndShared(save)) return null;

  const cancel = () => { if (busy) return; back.current = true; setAsking(false); setFailed(null); };
  const stop = async () => {
    setBusy(true); setFailed(null);
    try {
      await stopSharingSettlement(save.id);
      setAsking(false); setEnded(true);
      try { updateSavedSettlement?.(save.id, { is_public: false, visibility: 'public', unlisted_slug: null }); } catch { /* non-fatal */ }
    } catch (e) {
      setFailed(shareErrorWords(e, SHARE_SETTINGS.stopFailed));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-locked-share-stop="" style={{ display: 'flex', flexWrap: 'wrap', alignSelf: 'stretch' }}>
      {asking
        ? <Ask kind="stop" question={W.stopQuestion} note={W.stopNote} actWords={W.stop} onAct={stop} onCancel={cancel}
          busy={busy} failed={failed} cancelRef={cancelRef} />
        : <Button ref={pressRef} variant="ghost" size="sm" onClick={() => { setAsking(true); setFailed(null); }}>{W.stop}</Button>}
    </div>
  );
}
