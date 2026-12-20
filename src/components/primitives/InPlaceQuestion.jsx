import { useEffect, useId, useRef } from 'react';
import Button from './Button.jsx';
import '../../styles/inPlaceQuestion.css';

/**
 * primitives/InPlaceQuestion.jsx: A QUESTION BEFORE AN ACT, ASKED IN PLACE (POP-UPS 1, unit (2); the owner's order of 13:01 UTC
 * on 2026-12-20, "the only pop up in the whole site is now just the sign in", and the plan's line (2), AA-16 point 4 (c) of the
 * twenty-fourth chair's file: the line pressed becomes the question in its place, with its two answers).
 *
 * Drawn in the page's own flow where the pressed line stood: no layer, no dim, nothing modal. Its words and its two answers are
 * the ones the shared dialog (primitives/Dialog.jsx :: ConfirmDialog) printed, handed in as the same props, and each answer does
 * what it did. THE KEYBOARD, AS BEFORE: the writing mark goes to the first answer when the question opens; Escape answers as the
 * first answer does; when the question closes the mark goes back to the line (`restoreId`) or to what held it before.
 * Pinned in tests/ui/questionsInPlace.test.jsx.
 *
 * @param {{ title: any, body?: any, cancelLabel?: string, confirmLabel?: string, tone?: string, confirmDisabled?: boolean,
 *   onCancel?: () => void, onConfirm?: () => void, restoreId?: string }} props
 */
export default function InPlaceQuestion({
  title, body = null, cancelLabel = 'Cancel', confirmLabel = 'Confirm', tone = 'danger', confirmDisabled = false,
  onCancel, onConfirm, restoreId,
}) {
  const id = useId();
  const firstRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
  useEffect(() => {
    const before = typeof document !== 'undefined' ? document.activeElement : null;
    firstRef.current?.focus();
    return () => {
      setTimeout(() => {
        const back = (restoreId && document.getElementById(restoreId)) || (before instanceof HTMLElement && before.isConnected ? before : null);
        back?.focus?.();
      }, 0);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape answers as the first answer does, as the dialog's did
    <div role="group" aria-labelledby={`${id}-q`} data-question="" className="lk-question"
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onCancel?.(); } }}>
      <p id={`${id}-q`} className="lk-question__title">{title}</p>
      {body && <p className="lk-question__body">{body}</p>}
      <div className="lk-question__answers">
        <Button ref={firstRef} variant="secondary" onClick={onCancel}>{cancelLabel}</Button>
        <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} disabled={confirmDisabled}>{confirmLabel}</Button>
      </div>
    </div>
  );
}
