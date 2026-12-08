/**
 * InterruptedSaveNote.jsx: THE NOTE OF AN INTERRUPTED SAVE ON CREATE'S FIRST SCREEN, IN THE SITE GRAMMAR
 * (SITE-PAGE CREATE FIRST, unit E). Every word is the one GenerateWizard printed through ClerkNote, to the
 * character; what each button does is the caller's (GenerateWizard's handleRestoreDraft and handleDismissDraft).
 *
 * ON PAPER THAT IS OPAQUE (the seventeenth chair's ruling 5): the note carries the house CARD surface inline.
 * ONE GOLD ACTION (the sixteenth chair's ruling 1 on Create, the seventeenth chair's answer (ii)): "Restore" takes
 * the PLAIN face, told from "Discard" by ink and weight, at 44 px; the screen's one gold action is "Forge a town".
 * @enforced-by tests/components/createFirstScreen.guards.test.jsx
 */
import '../../styles/siteGrammar.css';
import '../../styles/interruptedSaveNote.css';
import { CARD } from '../theme.js';
import Button from '../primitives/Button.jsx';

export default function InterruptedSaveNote({ draft, onRestore, onDiscard }) {
  if (!draft) return null;
  return (
    <div className="sg sg-save-room">
      <div role="note" className="sg-save-note" style={{ background: CARD }}>
        <p className="sg-save-rubric">A save was interrupted</p>
        <p className="sg-save-body">
          Your unsaved {draft.tier && draft.tier !== 'unknown' ? `${draft.tier} ` : ''}
          {draft.name && draft.name !== 'Untitled Settlement' ? `"${draft.name}"` : 'settlement'} is still here.
        </p>
        <div className="sg-actions">
          <Button variant="secondary" size="sm" onClick={onRestore}
            style={{ minHeight: 44, color: 'var(--oc-ink-deepest)', fontWeight: 800 }}>Restore</Button>
          <Button variant="ghost" size="sm" onClick={onDiscard} style={{ minHeight: 44, fontWeight: 600 }}>Discard</Button>
        </div>
      </div>
    </div>
  );
}
