import { LookPage, SampleSheet, SampleNote, SectionHead , FeintField} from './LookPrimitives.jsx';
import { TOWNS, hasFlag } from './townWords.js';

/**
 * S6 · NOTES, the owner's page (the LOOK SAMPLES seat, 2026-12-05). The field notebook: the three sub-tabs (DM Notes,
 * AI Notes, Chronicle) one after another on the one page, each a block under its head. DM Notes on feint rules; AI Notes
 * in slate (slate replaces the violet; the distinction stays); the Chronicle as annals, empty on both towns.
 *
 * The words are the fixture's printed runs (`printed.notes.dm|ai|chronicle`). Three kinds of words are the frame's, read
 * from the source at the lane's tip and named in the sample's note: the sub-tab labels used as the blocks' heads where a
 * sub-tab prints no head of its own (the fixture's `frame.labels`), and the two fields' placeholders
 * (src/components/new/tabs/NotesTab.jsx), which are attributes and so not among the runs.
 */

// The two fields' placeholders, verbatim from src/components/new/tabs/NotesTab.jsx (attributes, so not in the runs).
const PLACEHOLDER = {
  dm: 'Private prep, table rulings, secrets, reminders.',
  ai: 'How does this settlement fit your campaign? e.g. an orc warband hold with a militarized culture; the baron here owes the party a debt...',
};

/** The three sub-tabs' runs, read into what each prints. */
export function notesOf(printed) {
  const [dmLabel, dmHint] = printed.dm;
  const [aiLabel, ...aiRest] = printed.ai;
  const aiHint = aiRest.find((r) => hasFlag(r, 'i'));
  const aiText = aiRest.filter((r) => r !== aiHint).map((r) => r[0]);
  return {
    dm: { label: dmLabel[0], hint: dmHint?.[0] },
    ai: { label: aiLabel[0], words: aiText, hint: aiHint?.[0] },
    chronicle: { lines: printed.chronicle.map((r) => r[0]) },
  };
}

function NotesPage({ n, labels, name }) {
  return (
    <LookPage main label={`${name}: Notes`}>
      <section className="lk-block lk-notes-dm" aria-labelledby="lk-notes-dm">
        <SectionHead id="lk-notes-dm">{n.dm.label}</SectionHead>
        <FeintField className="lk-notes-field" labelledBy="lk-notes-dm" placeholder={PLACEHOLDER.dm} />
        {n.dm.hint && <p className="lk-notes-hint">{n.dm.hint}</p>}
      </section>
      <section className="lk-block lk-slate lk-notes-ai" aria-labelledby="lk-notes-ai">
        <SectionHead id="lk-notes-ai">{labels.ai_notes}</SectionHead>
        <p className="lk-notes-label" id="lk-notes-ai-label">{n.ai.label}</p>
        <FeintField className="lk-notes-field" labelledBy="lk-notes-ai-label" placeholder={PLACEHOLDER.ai} />
        <div className="lk-prose lk-detail lk-notes-text">{n.ai.words.map((t, k) => <p key={k}>{t}</p>)}</div>
        {n.ai.hint && <p className="lk-notes-hint">{n.ai.hint}</p>}
      </section>
      <section className="lk-block lk-notes-chronicle" aria-labelledby="lk-notes-chronicle">
        <SectionHead id="lk-notes-chronicle">{labels.chronicle}</SectionHead>
        <div className="lk-notes-annals">
          {/* The annals' ruled column: the margin (where a dated entry's day would sit) is held open by layout alone. */}
          <div className="lk-notes-annal">
            <div className="lk-notes-annal__key" aria-hidden="true" />
            <div className="lk-notes-annal__body">{n.chronicle.lines.map((t, k) => <p key={k} className="lk-i">{t}</p>)}</div>
          </div>
        </div>
      </section>
    </LookPage>
  );
}

export default function LookNotes({ townId, part }) {
  const town = TOWNS[townId];
  const n = notesOf(town.printed.notes);
  const labels = town.frame.labels;
  const name = town.printed.history.owner[0][0];
  // ORDER 1 ("no note on the page", 2026-12-06): the note is the samples' index's entry (registry `note`), not the page's.
  const note = (
    <SampleNote title={`S6 · Notes · ${name} (${townId}), the owner's page, a pipeline-born fixture town`}>
      <p>The three sub-tabs of Notes, shown one after another on one page, each a block under its head; on the live page one shows at a time. Their words are this town's printed Notes runs. Frame words, read from the source and not from the runs: the heads “{labels.ai_notes}” and “{labels.chronicle}” (the sub-tab labels; DM Notes prints its own head, “{n.dm.label}”, the same words as its tab), and the two fields' placeholders (NotesTab.jsx; a placeholder is an attribute, so the runs do not hold it).</p>
      <p>DM Notes: the field on feint rules, the live placeholder in it, and the hint line beneath the field, where the live page prints it. AI Notes: in slate instead of violet; its label, then the field, then the explanatory paragraph, then the hint, in the live order (the field sits between the label and the paragraph there). The Chronicle: empty on both towns, so its head and its one line; the line sits in the annals' body column, the margin beside it held open by layout only (no word is put there).</p>
    </SampleNote>
  );
  if (part === 'note') return note;
  return (
    <SampleSheet title={`S6 ${townId}`}>
      <NotesPage n={n} labels={labels} name={name} />
    </SampleSheet>
  );
}
