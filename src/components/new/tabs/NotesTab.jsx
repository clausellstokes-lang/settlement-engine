import { useMemo, useState } from 'react';
import { useStore } from '../../../store/index.js';
import { t } from '../../../copy/index.js';
import '../../../styles/organicDevices.css';
import '../../../styles/organicNotes.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, FeintField, Verb } from '../../organic/Devices.jsx';
import { useHandRailActions } from '../../organic/DossierRail.jsx';
import { notesPairOf, rememberChange, rowOfSave } from '../../../store/lastChange.js';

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
 * saveId (notes attach to a saved settlement), so a freshly-generated,
 * not-yet-saved settlement shows a "save first" hint instead of silently
 * dropping the text or freezing the textbox.
 */
/** THE NOTES' LIMITS (CURES LOOK 3; the chair's order of 09:33 UTC on 2026-12-16): Campaign Context stops at the most the narration
 *  reads (the hosted narration takes its first 4,000 characters), its counter always shown; DM Notes stop at 100,000, the counter
 *  shown from 90,000 on. The counter is the description editor's form, "used/limit" (GalleryDescriptionEditor.jsx). */
export const AI_GUIDANCE_MAX = 4000;
export const DM_NOTES_MAX = 100000;
export const DM_NOTES_COUNT_FROM = 90000;
function Count({ used, limit }) {
  return <p className="lk-notes-count" aria-live="polite">{`${used.toLocaleString('en-GB')} / ${limit.toLocaleString('en-GB')}`}</p>;
}

export default function NotesTab({ saveId, notes, section }) {
  const updateDossierNotes = useStore(s => s.updateDossierNotes);
  const notesSourceKey = `${notes?.dmNotes || ''}|${notes?.aiGuidance || ''}`;
  const [draft, setDraft] = useState(() => ({
    sourceKey: notesSourceKey,
    dmNotes: notes?.dmNotes || '',
    aiGuidance: notes?.aiGuidance || '',
  }));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  if (!saving && draft.sourceKey !== notesSourceKey) {
    setDraft({
      sourceKey: notesSourceKey,
      dmNotes: notes?.dmNotes || '',
      aiGuidance: notes?.aiGuidance || '',
    });
  }

  const dmNotes = draft.dmNotes;
  const aiGuidance = draft.aiGuidance;
  const setDmNotes = (dmNotes) => setDraft(current => ({ ...current, dmNotes }));
  const setAiGuidance = (aiGuidance) => setDraft(current => ({ ...current, aiGuidance }));

  // "UNDO" WHILE WORDS HERE ARE NOT SAVED (UNDO 1) takes back those words, never the last saved change under them; then "Redo"
  const [putAside, setPutAside] = useState(/** @type {null | { dmNotes: string, aiGuidance: string }} */ (null));
  const typed = dmNotes !== (notes?.dmNotes || '') || aiGuidance !== (notes?.aiGuidance || '');
  if (typed && putAside) setPutAside(null);
  const undo = useMemo(() => (!saveId || (!typed && !putAside) ? null : {
    undone: !typed,
    working: saving,
    press: () => {
      const stored = { dmNotes: notes?.dmNotes || '', aiGuidance: notes?.aiGuidance || '' };
      setPutAside(typed ? { dmNotes, aiGuidance } : null);
      setDraft(current => ({ ...current, ...(typed ? stored : putAside) }));
    },
  }), [saveId, typed, putAside, saving, notes, dmNotes, aiGuidance]);
  useHandRailActions(null, undo);

  // section undefined → render both (legacy); otherwise the one sub-tab.
  const showDm = section !== 'ai';
  const showAi = section !== 'dm';

  const save = async () => {
    if (!saveId) return;
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const before = notesPairOf(rowOfSave(useStore.getState?.(), saveId)?.aiData?.dossierNotes ?? notes);
      await updateDossierNotes(saveId, { dmNotes, aiGuidance });
      // the pair has landed: remembered for "Undo" (UNDO 1)
      rememberChange(useStore.getState, (fn) => useStore.setState?.(fn), saveId, { road: 'notes', before, after: { dmNotes, aiGuidance } });
      // Reconcile the draft's sourceKey to the values we just saved so the
      // render-phase sync below does NOT overwrite the boxes when setSaving(false)
      // re-renders. Without this, any keystrokes typed DURING the round-trip
      // (draft still carries the old sourceKey) get clobbered back to the props
      // value once saving clears. We reconcile against the text we sent, not the
      // incoming props, so in-flight edits survive.
      setDraft(current => ({ ...current, sourceKey: `${dmNotes}|${aiGuidance}` }));
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    } catch {
      // updateDossierNotes updates local state optimistically and rethrows when
      // the cloud write fails — without this catch the rejection was unhandled and
      // the user saw no error, then the notes vanished on reload (cloud never got
      // them). Surface it so they can retry; the draft text is still in the boxes.
      setError(t('errors.notesSaveFail'));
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
            placeholder="How does this settlement fit your campaign? An orc warband hold with a militarized culture; the baron here owes the party a debt…"
            grow
            maxLength={AI_GUIDANCE_MAX}
          />
          <Count used={aiGuidance.length} limit={AI_GUIDANCE_MAX} />
          <div className="lk-prose lk-detail lk-notes-text">
            <p>
              Woven into AI narration as campaign flavour; settlement facts win where they conflict. It may appear in generated prose, including shared narration if you publish it; otherwise it stays DM-private. You confirm it before each AI run, and DM Notes are never included.
            </p>
          </div>
        </section>
      )}

      <div className="lk-notes-foot">
        {saveId ? (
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
