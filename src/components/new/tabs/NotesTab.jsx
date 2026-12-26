import { dropNotes, putQuestionAway } from '../../../store/notesDraft.js';
import InPlaceQuestion from '../../primitives/InPlaceQuestion.jsx';
import '../../../styles/organicDevices.css';
import '../../../styles/organicNotes.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, FeintField, Verb } from '../../organic/Devices.jsx';
import EnhancementPage from '../../enhance/EnhancementPage.jsx';
import useSettlementNotes from './useSettlementNotes.js';

/**
 * NotesTab: the maker's two pages of the "GM’s Tab" that are written in, SET IN THE KIT'S DEVICES (LOOK NOTES C 1, 2026-12-15; the owner's
 * order of 2026-12-14, "new look please"): each section's head is its own words, no label added; the field is the kit's ruled writing field; the
 * save, or the unsaved line, stands at the page's foot; one page at a time.
 *
 * THE FORMS: GM notes on feint rules, a block under a section head that carries its address (the frame's list reads it), the save the kit's
 * verb, a failed save's line in the page's rubric. The page "Enhancement" stands in a file of its own (enhance/EnhancementPage.jsx) and is
 * handed the words of its field and this page's foot.
 *
 * @param {{ saveId?: string|null, notes?: object, section?: 'dm'|'ai' }} props
 *   section 'dm'        → GM notes only (private; never sent to AI)
 *           'ai'        → Enhancement only
 *           undefined   → both (legacy single-tab layout)
 *
 * Editing is always allowed — this tab is hidden from the public player view
 * upstream, so whoever sees it owns the settlement. Persistence needs a
 * saved row, so a freshly-generated, not-yet-saved settlement shows the hint; what is typed there is kept in
 * store/notesDraft.js, which the first save writes to the new row. The leave question of an unsaved note is asked in
 * the save's place (dossier/NotesLeaveGuard.jsx raises it).
 */
/** THE NOTES' LIMITS (CURES LOOK 3; the chair's order of 09:33 UTC on 2026-12-16): the enhancement's field stops at the most the hosted model
 *  reads (its first 4,000 characters), its counter always shown; GM notes stop at 100,000, the counter shown from 90,000 on. The
 *  counter is the description editor's form, "used/limit" (GalleryDescriptionEditor.jsx). */
export const AI_GUIDANCE_MAX = 4000;
export const DM_NOTES_MAX = 100000;
export const DM_NOTES_COUNT_FROM = 90000;

export default function NotesTab({ saveId, notes, section }) {
  const note = useSettlementNotes(saveId, notes);
  const { rowId, key, dmNotes, setDmNotes, asking, saving, saved, error, save } = note;

  const foot = (/** @type {{ main: boolean, words: string }} */ { main, words }) => (asking ? (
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
      <Verb main={main} onAction={save} busy={saving}>
        {saving ? 'Saving…' : saved ? 'Saved' : words}
      </Verb>
      {error && <p role="alert" className="lk-notes-error">{error}</p>}
    </>
  ) : (
    <p className="lk-notes-hint">Notes are kept when the settlement is saved.</p>
  ));

  const enhancement = <EnhancementPage note={note} max={AI_GUIDANCE_MAX} foot={foot({ main: false, words: 'Save' })} />;
  if (section === 'ai') return enhancement;
  return (
    <>
      <Surface as="article" className="lk-page lk-notes-page">
        <section className="lk-block lk-notes-dm" aria-labelledby="notes-dm">
          <SectionHead id="notes-dm" headCase="today">GM notes</SectionHead>
          <FeintField
            className="lk-notes-field"
            labelledBy="notes-dm"
            value={dmNotes}
            onChange={e => setDmNotes(e.target.value)}
            placeholder="Private prep, table rulings, secrets, reminders."
            grow
            maxLength={DM_NOTES_MAX}
          />
          {dmNotes.length >= DM_NOTES_COUNT_FROM && (
            <p className="lk-notes-count" aria-live="polite"><span>{`${dmNotes.length.toLocaleString('en-GB')} / ${DM_NOTES_MAX.toLocaleString('en-GB')}`}</span></p>
          )}
        </section>
        <div className="lk-notes-foot">{foot({ main: true, words: 'Save notes' })}</div>
      </Surface>
      {section !== 'dm' && enhancement}
    </>
  );
}
