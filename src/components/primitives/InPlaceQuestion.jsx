import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import Button from './Button.jsx';
import '../../styles/inPlaceQuestion.css';

/**
 * primitives/InPlaceQuestion.jsx: A QUESTION BEFORE AN ACT, ASKED IN PLACE (POP-UPS 1, unit (2); the owner's order of 13:01 UTC
 * on 2026-12-20, "the only pop up in the whole site is now just the sign in", and the plan's line (2), AA-16 point 4 (c) of the
 * twenty-fourth chair's file: the line pressed becomes the question in its place, with its two answers).
 *
 * Drawn in the page's own flow where the pressed line stood: no layer, no dim, nothing modal. Its words and its two answers are
 * the ones the shared dialog (primitives/Dialog.jsx :: ConfirmDialog) printed, handed in as the same props, and each answer does
 * what it did. THE KEYBOARD (the chair's ruling R1 of 21:17 UTC on 2026-12-20): the question is reached and answered by keyboard.
 * Each time it appears (a part folded or not) the writing mark goes to its first answer, once the part that holds it is open.
 * Escape inside it answers the safe choice, the first answer. After the first answer the mark goes back to where the person was
 * (what held it when the question appeared), if that still stands, else to the line that raised it (`restoreId`); after the
 * other answer, to the line, else to what held it. Put away unanswered (another question in its place), it moves no mark. It is
 * not a layer: no Tab is held inside it and Escape outside it does nothing to it.
 * WITH ONE ANSWER (`cancelLabel` null; the owner's order of 2026-12-25, a town left without saving and nothing else): the other
 * answer alone is drawn and takes the mark. Nothing says "no": the question goes when its reason is gone, or by Escape inside it.
 * A key held from the press that raised it does nothing to it until it is let go. Its sentence is told with the group and the answer.
 * Going, it hands the mark back to what held it, unless the person has set it elsewhere since; the page is never scrolled for it.
 * Pinned in tests/ui/questionsInPlace.test.jsx.
 *
 * @param {{ title: any, body?: any, cancelLabel?: string, confirmLabel?: string, tone?: string, confirmDisabled?: boolean,
 *   onCancel?: () => void, onConfirm?: () => void, restoreId?: string }} props `tone`: `danger`, red, for what is
 *   lost for good; `plain`, brown, for an act that can be taken back; any other, gold.
 */
// A QUESTION PUT AWAY UNANSWERED HANDS ON WHAT HELD THE MARK (POP-UPS 3, unit (a)): when another question takes its place (a
// second Back while the first stands), the answer it took the mark from has left the page, so the new question would remember
// nothing and "Keep editing" would land on the line. The one put away leaves the place it remembered to the one that follows it in
// the same turn, for the same line.
/** @type {null | { restoreId?: string, el: HTMLElement }} */
let handedOn = null;

/** The other answer's ink, by the question's tone. @type {Record<string, 'danger' | 'secondary'>} */
const ACT_OF = Object.freeze({ danger: 'danger', plain: 'secondary' });

export default function InPlaceQuestion({
  title, body = null, cancelLabel = 'Cancel', confirmLabel = 'Confirm', tone = 'danger', confirmDisabled = false,
  onCancel, onConfirm, restoreId,
}) {
  const id = useId();
  const firstRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
  // which answer ended it: 'keep' (the first answer, or Escape), 'go' (the other), or null (put away unanswered)
  const answered = useRef(/** @type {null | 'keep' | 'go'} */ (null));
  const one = cancelLabel === null;
  // with one answer: whether the mark stood in the question as it went (read before it leaves the page)
  const rootRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const heldMark = useRef(false);
  useLayoutEffect(() => {
    const root = rootRef.current;
    return () => { heldMark.current = !!root?.contains(document.activeElement); };
  }, []);
  useEffect(() => {
    const now = typeof document !== 'undefined' ? document.activeElement : null;
    const passed = handedOn && handedOn.restoreId === restoreId && handedOn.el.isConnected ? handedOn.el : null;
    handedOn = null;
    const before = (!now || now === document.body) && passed ? passed : now;
    // the mark goes to the first answer once the part that holds the question is open (a folded part opens in the same turn)
    let frame = 0;
    const take = (tries) => {
      const el = firstRef.current;
      if (!el || !el.isConnected) return;
      el.focus({ preventScroll: one });
      if (document.activeElement !== el && tries > 0) frame = requestAnimationFrame(() => take(tries - 1));
    };
    take(4);
    return () => {
      cancelAnimationFrame(frame);
      const how = answered.current;
      if (one && how !== 'go') {
        const back = before instanceof HTMLElement && before !== document.body ? before : null;
         
        if (heldMark.current && back) {
          // drawn again in another place of the page in this same turn: the new one remembers what this one did
          const mine = { restoreId, el: back };
          handedOn = mine;
          queueMicrotask(() => { if (handedOn === mine) handedOn = null; });
        }
        if (heldMark.current && back) setTimeout(() => { if (back.isConnected && (!document.activeElement || document.activeElement === document.body)) back.focus({ preventScroll: true }); }, 0);
        return;
      }
      if (!how) {
        // put away unanswered (another question in its place, the page gone): the mark is not moved; what held it is handed on
        if (before instanceof HTMLElement && before.isConnected && before !== document.body) {
          const mine = { restoreId, el: before };
          handedOn = mine;
          queueMicrotask(() => { if (handedOn === mine) handedOn = null; });
        }
        return;
      }
      setTimeout(() => {
        const line = restoreId ? document.getElementById(restoreId) : null;
        const held = before instanceof HTMLElement && before.isConnected && before !== document.body ? before : null;
        const back = how === 'keep' ? (held || line) : (line || held);
        back?.focus?.();
      }, 0);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const keep = () => { answered.current = 'keep'; onCancel?.(); };
  const go = () => { answered.current = 'go'; onConfirm?.(); };
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape answers as the first answer does, as the dialog's did
    <div ref={rootRef} role="group" aria-labelledby={`${id}-q`} data-question="" className="lk-question"
      aria-describedby={one && body ? `${id}-b` : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Escape') { e.stopPropagation(); keep(); }
        if (one && e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
      }}>
      <h2 id={`${id}-q`} className="lk-question__title">{title}</h2>
      {body && <p id={one ? `${id}-b` : undefined} className="lk-question__body">{body}</p>}
      <div className="lk-question__answers">
        {!one && <Button ref={firstRef} variant="secondary" onClick={keep}>{cancelLabel}</Button>}
        <Button ref={one ? firstRef : undefined} variant={ACT_OF[tone] ?? 'primary'} onClick={go} disabled={confirmDisabled} aria-describedby={one && body ? `${id}-b` : undefined}>{confirmLabel}</Button>
      </div>
    </div>
  );
}
