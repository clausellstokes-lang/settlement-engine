import { useEffect, useRef } from 'react';
import { useStore } from '../../store/index.js';
import { useNotesDraft, identityOf, saveKeyOf, askToLeave, putQuestionAway } from '../../store/notesDraft.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { nextEntry, screenHere, walkingBack } from '../../hooks/useScreenSteps.js';

/**
 * NotesLeaveGuard: THE QUESTION BEFORE A SETTLEMENT IS LEFT WITH NOTES NOT SAVED (NEW WORDS 16, sheet 10 row 1155).
 * Stands with the dossier, whatever tab is open, so another page of the same settlement asks nothing; the site's own
 * navigation and the browser's Back are held, the notes page is opened, and the question stands there in the place of
 * "Save notes" (NotesTab.jsx). The browser's Back walks the settlement's own tabs first and asks nothing there (the owner's
 * order of 2026-12-23); the question comes where Back would leave the settlement. Draws nothing. Stands aside while a part is edited (the editing page has its own guard).
 *
 * @param {{ saveId?: string|number|null, away?: boolean, open: (tab: string, via?: string) => void }} props
 */
export default function NotesLeaveGuard({ saveId = null, away = false, open }) {
  const forged = useStore(s => (saveId != null || s.activeSaveId == null ? null
    : s.savedSettlements?.find(e => String(e.id) === String(s.activeSaveId) && identityOf(e.settlement) === identityOf(s.settlement))?.id ?? null));
  const rowId = saveId ?? forged;
  const key = rowId == null ? null : saveKeyOf(rowId);
  // the words for an enhancement save themselves (enhance/EnhancementPage.jsx): the GM's own notes alone are asked about
  const armed = useNotesDraft(s => Boolean(key && s.drafts[key]?.dmNotes !== undefined)) && !away;
  const openRef = useRef(open);
  useEffect(() => { openRef.current = open; });
  useEffect(() => {
    if (!armed) return undefined;
    const ask = (go) => {
      const words = useNotesDraft.getState().drafts[key];
      if (words?.dmNotes === undefined) return true;
      openRef.current('dm_notes', 'leave_question');
      askToLeave(key, go);
      return false;
    };
    ask.stays = true; // a move inside the settlement is not asked (hooks/useScreenSteps.js, the dossier's `holds`)
    const clear = setLeaveGuard(ask);
    // THE BROWSER'S BACK, as the editing page holds it: one history entry of the same address while words are unsaved, above
    // the first of the settlement's tabs (where tabs stand behind this one, Back goes to them, and the entry is made there)
    const marked = () => !!window.history.state?.notesUnsaved;
    const tabsBehind = () => (screenHere('dossier')?.n || 0) > 0;
    let held = false; // the entry stands above the first tab
    let under; // the tab it was made over
    let leaving = false;
    const mark = () => { held = true; under = screenHere('dossier')?.at; window.history.pushState(nextEntry({ notesUnsaved: true }), ''); };
    const onPop = () => {
      if (walkingBack()) return;
      if (marked()) { held = true; return; }
      if (useNotesDraft.getState().drafts[key]?.dmNotes === undefined || tabsBehind()) return;
      if (!held) { mark(); return; }
      mark();
      ask(() => { leaving = true; window.removeEventListener('popstate', onPop); window.history.go(-2); });
    };
    if (marked()) held = true;
    else if (!tabsBehind()) mark();
    window.addEventListener('popstate', onPop);
    return () => {
      clear();
      putQuestionAway();
      window.removeEventListener('popstate', onPop);
      if (leaving || !marked() || useNotesDraft.getState().drafts[key]?.dmNotes !== undefined) return;
      // nothing unsaved now: the entry goes, or stays as a tab of its own where another tab stands on it
      if (screenHere('dossier')?.at === under) window.history.back();
      else window.history.replaceState(nextEntry(), '');
    };
  }, [armed, key]);
  return null;
}
