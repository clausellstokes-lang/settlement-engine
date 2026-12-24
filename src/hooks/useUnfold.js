import { useCallback, useEffect, useId, useRef, useState } from 'react';

/**
 * useUnfold: a row that a press unfolds beneath itself, in the page's flow (no layer, no frame): the Library's "Add to
 * campaign" and "Books and export". The press says whether its row stands (`aria-expanded`) and names it (`aria-controls`).
 * Escape folds it only when pressed on the press or inside the row, and the focus goes back to the press.
 *
 * @returns {{ open: boolean, fold: (keepFocus?: boolean) => void, press: Record<string, any>, row: Record<string, any> }}
 *   press: the props of the button that unfolds it; row: the props of what it unfolds; fold(true): the focus stays where it is
 */
export default function useUnfold() {
  const id = useId();
  const pressRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
  const rowRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const [open, setOpen] = useState(false);
  const fold = useCallback((keepFocus = false) => {
    setOpen(false);
    if (!keepFocus) pressRef.current?.focus();
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    /** @param {KeyboardEvent} e */
    const onKey = (e) => {
      if (e.key !== 'Escape' || !(e.target instanceof Node)) return;
      if (rowRef.current?.contains(e.target) || pressRef.current?.contains(e.target)) fold();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, fold]);
  return {
    open,
    fold,
    press: { ref: pressRef, 'aria-expanded': open, 'aria-controls': open ? id : undefined, onClick: () => setOpen(o => !o) },
    row: { ref: rowRef, id },
  };
}
