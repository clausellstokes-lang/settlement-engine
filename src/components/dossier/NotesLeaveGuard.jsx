import { useEffect, useRef } from 'react';
import { useStore } from '../../store/index.js';
import { useNotesDraft, identityOf, saveKeyOf, askToLeave, putQuestionAway } from '../../store/notesDraft.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';

/**
 * NotesLeaveGuard: THE QUESTION BEFORE A SETTLEMENT IS LEFT WITH NOTES NOT SAVED (NEW WORDS 16, sheet 10 row 1155).
 * Stands with the dossier, whatever tab is open, so another page of the same settlement asks nothing; the site's own
 * navigation and the browser's Back are held, the notes page is opened, and the question stands there in the place of
 * "Save notes" (NotesTab.jsx). Draws nothing. Stands aside while a part is edited (the editing page has its own guard).
 *
 * @param {{ saveId?: string|number|null, away?: boolean, open: (tab: string, via?: string) => void }} props
 */
export default function NotesLeaveGuard({ saveId = null, away = false, open }) {
  const forged = useStore(s => (saveId != null || s.activeSaveId == null ? null
    : s.savedSettlements?.find(e => String(e.id) === String(s.activeSaveId) && identityOf(e.settlement) === identityOf(s.settlement))?.id ?? null));
  const rowId = saveId ?? forged;
  const key = rowId == null ? null : saveKeyOf(rowId);
  const armed = useNotesDraft(s => Boolean(key && s.drafts[key])) && !away;
  const openRef = useRef(open);
  useEffect(() => { openRef.current = open; });
  useEffect(() => {
    if (!armed) return undefined;
    const ask = (go) => {
      const words = useNotesDraft.getState().drafts[key];
      if (!words) return true;
      openRef.current(words.dmNotes !== undefined ? 'dm_notes' : 'ai_notes', 'leave_question');
      askToLeave(key, go);
      return false;
    };
    const clear = setLeaveGuard(ask);
    // THE BROWSER'S BACK, as the editing page holds it: one history entry of the same address while words are unsaved
    const mark = () => window.history.pushState({ notesUnsaved: true }, '');
    const onPop = () => {
      if (window.history.state?.notesUnsaved || !useNotesDraft.getState().drafts[key]) return;
      mark();
      ask(() => { window.removeEventListener('popstate', onPop); window.history.go(-2); });
    };
    mark();
    window.addEventListener('popstate', onPop);
    return () => {
      clear();
      putQuestionAway();
      window.removeEventListener('popstate', onPop);
      if (window.history.state?.notesUnsaved) window.history.back();
    };
  }, [armed, key]);
  return null;
}
