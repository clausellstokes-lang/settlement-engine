import { useMemo, useState } from 'react'; import { usedTool } from '../../../lib/usage.js';
import { useStore } from '../../../store/index.js';
import { useNotesDraft, identityOf, draftKeyOf, saveKeyOf, keepNote, settleNotes, dropNotes, putQuestionAway } from '../../../store/notesDraft.js';
import InPlaceQuestion from '../../primitives/InPlaceQuestion.jsx';
import { t } from '../../../copy/index.js'; import { purchasesOpen } from '../../../lib/launchGate.js';
import '../../../styles/organicDevices.css';
import '../../../styles/organicNotes.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, FeintField, Verb } from '../../organic/Devices.jsx';
import { useHandRailActions } from '../../organic/DossierRail.jsx';
import { notesPairOf, rememberChange, rowOfSave, writeLine } from '../../../store/lastChange.js'; import { waitingSaveUpdate } from '../../../store/campaignSliceShared.js';

/**
 * NotesTab: owner-private prep notes for a settlement, SET IN THE KIT'S DEVICES (LOOK NOTES C 1, 2026-12-15; the owner's
 * order of 2026-12-14, "new look please"). Rebuilt in place: its props, its default export and its callers are unchanged;
 * it prints the words it printed, in the form of the look's Notes sample (samples/look/LookNotes.jsx), with the five
 * differences T-37 point 1 (d) rules: each section's head is its own words, no label added; the field is the kit's ruled
 * writing field; the save, or the unsaved line, stands at the page's foot; one tab of the Notes group at a time; and the
 * save, which the sample's unsaved town lacks. The heads are spelled as the live page spells them.
 *
 * THE FORMS: each section a block under a section head that carries its address (the frame's list reads it); the DM's
 * notes on feint rules; the campaign context in slate, its disclosure beneath the field; the save the kit's verb; a failed
 * save's line in the page's rubric.
 *
 * @param {{ saveId?: string|null, notes?: object, section?: 'dm'|'ai' }} props
 *   section 'dm'        → DM Notes only (private; never sent to AI)
 *           'ai'        → Campaign Context only (shown for confirmation before AI runs)
 *           undefined   → both sections (legacy single-tab layout)
 *
 * Editing is always allowed — this tab is hidden from the public player view
 * upstream, so whoever sees it owns the settlement. Persistence needs a
 * saved row, so a freshly-generated, not-yet-saved settlement shows the hint; what is typed there is kept in
 * store/notesDraft.js, which the first save writes to the new row. The leave question of an unsaved note is asked in
 * the save's place (dossier/NotesLeaveGuard.jsx raises it).
 */
/** THE NOTES' LIMITS (CURES LOOK 3; the chair's order of 09:33 UTC on 2026-12-16): Campaign Context stops at the most the narration
 *  reads (the hosted narration takes its first 4,000 characters), its counter always shown; DM Notes stop at 100,000, the counter
 *  shown from 90,000 on. The counter is the description editor's form, "used/limit" (GalleryDescriptionEditor.jsx). */
export const AI_GUIDANCE_MAX = 4000;
export const DM_NOTES_MAX = 100000;
export const DM_NOTES_COUNT_FROM = 90000;
function Count({ used, limit }) {
  return <p className="lk-notes-count" aria-live="polite"><span>{`${used.toLocaleString('en-GB')} / ${limit.toLocaleString('en-GB')}`}</span></p>;
}

export default function NotesTab({ saveId, notes, section }) {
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

  // section undefined → render both (legacy); otherwise the one sub-tab.
  const showDm = section !== 'ai';
  const showAi = section !== 'dm';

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

  return (
    <Surface as="article" className="lk-page lk-notes-page">
      {showDm && (
        <section className="lk-block lk-notes-dm" aria-labelledby="notes-dm">
          <SectionHead id="notes-dm" headCase="today">DM notes</SectionHead>
          <FeintField
            className="lk-notes-field"
            labelledBy="notes-dm"
            value={dmNotes}
            onChange={e => setDmNotes(e.target.value)}
            placeholder="Private prep, table rulings, secrets, reminders."
            grow
            maxLength={DM_NOTES_MAX}
          />
          {dmNotes.length >= DM_NOTES_COUNT_FROM && <Count used={dmNotes.length} limit={DM_NOTES_MAX} />}
        </section>
      )}

      {showAi && (
        <section className="lk-block lk-slate lk-notes-ai" aria-labelledby="notes-ai">
          <SectionHead id="notes-ai" headCase="today">Campaign context</SectionHead>
          <FeintField
            className="lk-notes-field"
            labelledBy="notes-ai"
            value={aiGuidance}
            onChange={e => setAiGuidance(e.target.value)}
            placeholder="How does this settlement fit your campaign? For example: an orc warband camps to the north, and the baron owes the party a debt."
            grow
            maxLength={AI_GUIDANCE_MAX}
          />
          <Count used={aiGuidance.length} limit={AI_GUIDANCE_MAX} />
          <div className="lk-prose lk-detail lk-notes-text">
            <p>
              {purchasesOpen() ? 'Narration uses this as campaign flavour; the settlement’s facts win where they conflict. It is sent with every narration while it stands here, and may show in the narration you share. DM notes are never sent.' : 'Narration opens at launch. It uses this as campaign flavour; the settlement’s facts win where they conflict. This is sent with every narration while it stands here, and may show in the narration you share. DM notes are never sent.'}
            </p>
          </div>
        </section>
      )}

      <div className="lk-notes-foot">
        {asking ? (
          <InPlaceQuestion
            key={asking.n}
            title="Leave these notes?"
            body="Your changes are not saved and will be lost."
            cancelLabel="Keep editing"
            confirmLabel="Discard changes"
            onCancel={putQuestionAway}
            onConfirm={() => { dropNotes(key); putQuestionAway(); asking.go(); }}
          />
        ) : rowId ? (
          <>
            <Verb main onAction={save} busy={saving}>
              {saving ? 'Saving…' : saved ? 'Saved' : 'Save notes'}
            </Verb>
            {error && <p role="alert" className="lk-notes-error">{error}</p>}
          </>
        ) : (
          <p className="lk-notes-hint">Notes are kept when the settlement is saved.</p>
        )}
      </div>
    </Surface>
  );
}
