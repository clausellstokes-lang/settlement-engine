/**
 * ShareAsk.jsx: THE QUESTION A PRESS THAT ENDS A SHARE ASKS, IN PLACE (EDIT PAGE 2, U2i; moved out of MakerSharing.jsx for the
 * Library card's "Stop sharing" on a locked town, the chair's ruling (4a)). One component, one set of words, one failure line.
 */
import Button from '../primitives/Button.jsx';
import { SHARING as W } from '../../copy/sharing.js';
import './makerSharing.css';
/**
 * A question asked in place of the press that opened it (U2i), after the Account page's take-down: the question, the line
 * under it, a failure's own line, the act's press (the shared Button's danger kind) and "Cancel" (a ghost). No box round it.
 * The group is named by the question and described by its line, so a screen reader says both as the focus enters it.
 * @param {{ kind: 'stop'|'newLink', question: string, note: string, actWords: string, onAct: () => void, onCancel: () => void,
 *   busy: boolean, failed: string | null, cancelRef: import('react').Ref<HTMLButtonElement>, more?: string | null }} props
 *   `more`: one line more under the note (the locked card's alone, the chair's cure (i))
 */
export default function Ask({ kind, question, note, actWords, onAct, onCancel, busy, failed, cancelRef, more = null }) {
  const q = `ms-ask-${kind}`;
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape closes the question, as Cancel does
    <div className="ms-ask" role="group" aria-labelledby={`${q}-q`} aria-describedby={more ? `${q}-n ${q}-m` : `${q}-n`} data-sharing-ask={kind}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onCancel(); } }}>
      <p id={`${q}-q`} className="ms-ask__q" data-sharing-ask-question="">{question}</p>
      <p id={`${q}-n`} className="ms-hint" data-sharing-ask-note="">{note}</p>
      {more && <p id={`${q}-m`} className="ms-hint" data-sharing-ask-more="">{more}</p>}
      {failed && <p className="ms-error" role="alert">{failed}</p>}
      <div className="ms-picks">
        <Button variant="danger" size="sm" busy={busy} onClick={onAct}>{actWords}</Button>
        <Button ref={cancelRef} variant="ghost" size="sm" disabled={busy} onClick={onCancel}>{W.cancel}</Button>
      </div>
    </div>
  );
}
