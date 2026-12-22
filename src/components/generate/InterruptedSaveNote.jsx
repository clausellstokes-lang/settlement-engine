/**
 * InterruptedSaveNote.jsx: THE NOTE OF AN INTERRUPTED SAVE ON CREATE'S FIRST SCREEN, IN THE SITE GRAMMAR
 * (SITE-PAGE CREATE FIRST, unit E). Every word is the one GenerateWizard printed through ClerkNote, to the
 * character; what each button does is the caller's (GenerateWizard's handleRestoreDraft and handleDismissDraft).
 *
 * ON PAPER THAT IS OPAQUE (the seventeenth chair's ruling 5): the note carries the house CARD surface inline; on the
 * first screen's paper (`onPaper`, the owner's ruling of 2026-12-09) it has no surface of its own.
 * ONE GOLD ACTION (the sixteenth chair's ruling 1 on Create, the seventeenth chair's answer (ii)): "Restore" takes
 * the PLAIN face, told from "Discard" by ink and weight, at 44 px; the screen's one gold action is "Forge a town".
 * @enforced-by tests/components/createFirstScreen.guards.test.jsx
 */
import '../../styles/siteGrammar.css';
import '../../styles/interruptedSaveNote.css';
import { CARD } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { SIZE_LABEL } from '../../config/tierFacts.js';

/** The name given to a town saved without one, and the spelling drafts kept before 2026-12-22 carry. */
const UNNAMED = new Set(['Untitled settlement', 'Untitled Settlement']);

export default function InterruptedSaveNote({ draft, onRestore, onDiscard, onPaper = false }) {
  if (!draft) return null;
  const note = (
    <div role="note" className={onPaper ? 'sg-save-paper' : 'sg-save-note'} style={onPaper ? undefined : { background: CARD }}>
      <p className="sg-save-rubric">A save was interrupted</p>
      <p className="sg-save-body">
        Your unsaved {SIZE_LABEL[draft.tier] ? SIZE_LABEL[draft.tier].toLowerCase() : 'settlement'}
        {draft.name && !UNNAMED.has(draft.name) ? ` “${draft.name}”` : ''} is still here.
      </p>
      <div className="sg-actions">
        <Button variant="secondary" size="sm" onClick={onRestore}
          style={{ minHeight: 44, color: 'var(--oc-ink-deepest)', fontWeight: 800 }}>Restore</Button>
        <Button variant="ghost" size="sm" onClick={onDiscard} style={{ minHeight: 44, fontWeight: 600 }}>Discard</Button>
      </div>
    </div>
  );
  // ON THE PAPER (`onPaper`, Create's first screen on the wash; the owner's ruling of 2026-12-09, SITE-PAGE CREATE
  // FIRST 4): the note stands inside the page's one root, with no surface and no frame of its own; its rubric head
  // and its two buttons are as they were. Any other mount keeps its own root and the house surface.
  return onPaper ? note : <div className="sg sg-save-room">{note}</div>;
}
