import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usedTool } from '../../../lib/usage.js';
import { useStore } from '../../../store/index.js';
import { useNotesDraft, identityOf, draftKeyOf, saveKeyOf, keepNote, settleNotes, dropNotes } from '../../../store/notesDraft.js';
import { t } from '../../../copy/index.js';
import { useHandRailActions } from '../../organic/DossierRail.jsx';
import { notesPairOf, rememberChange, rowOfSave, writeLine } from '../../../store/lastChange.js';
import { waitingSaveUpdate } from '../../../store/campaignSliceShared.js';

/**
 * new/tabs/useSettlementNotes.js: THE TWO TEXTS OF A SETTLEMENT'S GM'S TAB AND THEIR SAVE, moved whole out of NotesTab.jsx when the page
 * "Enhancement" took a file of its own (2026-12-26): what is typed and not saved is kept in store/notesDraft.js, by its settlement; one save
 * writes the pair; "Undo" takes back what is not saved.
 *
 * WHAT IS TYPED FOR AN ENHANCEMENT SAVES ITSELF (the owner's order of the same day): `keepGuidance` writes that one text and leaves the GM's own notes as
 * they are saved; the Chronicle hears of it once, when the field is left (`tellGuidance`), with what stood there when the writing began.
 * @param {string | number | null | undefined} saveId @param {{ dmNotes?: string, aiGuidance?: string } | null | undefined} notes
 */
export default function useSettlementNotes(saveId, notes) {
  const updateDossierNotes = useStore(s => s.updateDossierNotes);
  const settlement = useStore(s => s.settlement);
  // A NEW SETTLEMENT ONCE SAVED (row 1154): the Forge hands no save id, so the row the draft became is read here, and only
  // when it is this very settlement's.
  const forged = useStore(s => (saveId || s.activeSaveId == null ? null
    : s.savedSettlements?.find(e => String(e.id) === String(s.activeSaveId) && identityOf(e.settlement) === identityOf(s.settlement)) ?? null));
  const rowId = saveId ?? forged?.id ?? null;
  const stored = (saveId ? notes : forged?.aiData?.dossierNotes) || null;
  const key = rowId != null ? saveKeyOf(rowId) : draftKeyOf(settlement);
  // THE WORDS NOT SAVED are kept in the store, by their settlement: another tab and back loses nothing.
  const unsaved = useNotesDraft(s => s.drafts[key]);
  const asking = useNotesDraft(s => (s.asking?.key === key ? s.asking : null));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  const dmNotes = unsaved?.dmNotes ?? stored?.dmNotes ?? '';
  const aiGuidance = unsaved?.aiGuidance ?? stored?.aiGuidance ?? '';
  const setDmNotes = (value) => keepNote(key, 'dmNotes', value, stored?.dmNotes || '');
  const setAiGuidance = (value) => keepNote(key, 'aiGuidance', value, stored?.aiGuidance || '');

  // "UNDO" WHILE WORDS HERE ARE NOT SAVED (UNDO 1) takes back those words, never the last saved change under them; then "Redo"
  const [putAside, setPutAside] = useState(/** @type {null | { dmNotes: string, aiGuidance: string }} */ (null));
  const storedDm = stored?.dmNotes || '';
  const storedAi = stored?.aiGuidance || '';
  const typed = dmNotes !== storedDm || aiGuidance !== storedAi;
  if (typed && putAside) setPutAside(null);
  const undo = useMemo(() => (!rowId || (!typed && !putAside) ? null : {
    undone: !typed,
    working: saving,
    press: () => {
      setPutAside(typed ? { dmNotes, aiGuidance } : null);
      if (typed) { dropNotes(key); return; }
      keepNote(key, 'dmNotes', putAside.dmNotes, storedDm);
      keepNote(key, 'aiGuidance', putAside.aiGuidance, storedAi);
    },
  }), [rowId, key, typed, putAside, saving, storedDm, storedAi, dmNotes, aiGuidance]);
  useHandRailActions(null, undo);

  const save = async () => {
    if (!rowId) return;
    setSaving(true);
    setSaved(false);
    setError(null);
    const before = notesPairOf(rowOfSave(useStore.getState?.(), rowId)?.aiData?.dossierNotes ?? stored);
    try {
      await updateDossierNotes(rowId, { dmNotes, aiGuidance });
      // the pair has landed: remembered for "Undo" (UNDO 1)
      rememberChange(useStore.getState, (fn) => useStore.setState?.(fn), rowId, { road: 'notes', before, after: { dmNotes, aiGuidance } });
      // Only what stands as it was sent is settled, so keystrokes typed during the write stay, unsaved.
      settleNotes(key, { dmNotes, aiGuidance });
      setSaved(true); usedTool('notes', 'saved');
      setTimeout(() => setSaved(false), 1800);
    } catch {
      // updateDossierNotes updates local state optimistically and rethrows when
      // the cloud write fails — without this catch the rejection was unhandled and
      // the user saw no error, then the notes vanished on reload (cloud never got
      // them). Surface it so they can retry; the draft text is still in the boxes.
      // held on this device and sent when the connection is back: its entry is told now, and only once
      if (waitingSaveUpdate(rowId, { aiData: {} }) && (before.dmNotes !== dmNotes || before.aiGuidance !== aiGuidance)) writeLine(useStore.getState, String(rowId), [{ road: 'notes', before, after: { dmNotes, aiGuidance } }]);
      setError(t('errors.notesSaveFail')); usedTool('notes', 'failed');
    } finally {
      setSaving(false);
    }
  };

  const [kept, setKept] = useState(/** @type {'saving' | 'saved' | 'failed' | null} */ (null));
  const now = useRef({ rowId, key, aiGuidance, storedAi, stored });
  useEffect(() => { now.current = { rowId, key, aiGuidance, storedAi, stored }; });
  /** what stood before the writing of this visit to the field, and what was written last */
  const told = useRef(/** @type {null | { before: { dmNotes: string, aiGuidance: string }, after: { dmNotes: string, aiGuidance: string }, rowId: any }} */ (null));
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  /** Saves what is typed for the enhancement; resolves false where it could not be saved, and the words stay as typed. */
  const keepGuidance = useCallback(async () => {
    const at = now.current;
    if (!at.rowId || at.aiGuidance === at.storedAi) return true;
    const before = notesPairOf(rowOfSave(useStore.getState?.(), at.rowId)?.aiData?.dossierNotes ?? at.stored);
    const after = { dmNotes: before.dmNotes, aiGuidance: at.aiGuidance };
    if (live.current) setKept('saving');
    try {
      await updateDossierNotes(at.rowId, after);
      told.current = { before: told.current?.before ?? before, after, rowId: at.rowId };
      settleNotes(at.key, { aiGuidance: at.aiGuidance });
      if (live.current) setKept('saved');
      return true;
    } catch {
      if (live.current) setKept('failed');
      usedTool('notes', 'failed');
      return false;
    }
  }, [updateDossierNotes]);
  /** The field is left: one line of the Chronicle, and one change for "Undo". */
  const tellGuidance = useCallback(() => {
    const one = told.current;
    told.current = null;
    if (!one || one.before.aiGuidance === one.after.aiGuidance) return;
    rememberChange(useStore.getState, (fn) => useStore.setState?.(fn), one.rowId, { road: 'notes', before: one.before, after: one.after });
    usedTool('notes', 'saved');
  }, []);

  return { rowId, key, dmNotes, aiGuidance, setDmNotes, setAiGuidance, asking, typed, saving, saved, error, save, kept, keepGuidance, tellGuidance,
    guidanceTyped: aiGuidance !== storedAi, failedWords: t('errors.notesSaveFail') };
}
