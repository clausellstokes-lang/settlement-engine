import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

/** The rows standing now, each by its own fold. @type {Set<() => void>} */
const standing = new Set();
/** Folds whatever row's lines are unfolded, the reader brought back to the words as after a press (generate/switchInPlace.js). */
export const foldRows = () => { for (const fold of standing) fold(); };

/**
 * organic/useRowActions.js: WHAT THE ROW UNFOLDS. Where the bookmark is the row "Jump to", "Actions" (a phone, a tablet, a narrow
 * window), each of the two unfolds its lines beneath the row in the page's flow, as it does in the desk's box: the page gives them their
 * room, they lie over no word, and they scroll away with the page while the row stays docked under the site's header.
 *
 * THE PLACE OF THE READER. The lines have one place, under the row's own place at the head of the tab, and the row may be docked far
 * below it. Unfolded there, the page goes to the lines (the row keeps its place on the screen) and comes back to the words that were
 * being read when they fold, unless the reader has moved on: then those words stay where they are though the lines above them go.
 * Escape on the press or among the lines folds them, and the keyboard's focus goes back to the press if it was among them.
 *
 * @returns {{ id: string, open: boolean, pressRef: import('react').RefObject<HTMLDetailsElement | null>,
 *   listRef: import('react').RefObject<HTMLDivElement | null>, show: (from?: number | null) => void, fold: () => void, drop: () => number | null,
 *   holds: (el: Element | null) => boolean }}
 *   pressRef: the row's press; listRef: what it unfolds; holds: whether an element stands in either; drop: shuts it where it stands, the page
 *   not moved, and answers the reader's place, which the other press's `show` is handed when it opens in its stead
 */
export default function useRowActions() {
  const id = useId();
  const pressRef = useRef(/** @type {HTMLDetailsElement | null} */ (null));
  const listRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const [open, setOpen] = useState(false);
  // where the reader was when the lines unfolded, and where the unfolding took the page
  const was = useRef(0);
  const at = useRef(0);

  const holds = useCallback((/** @type {Element | null} */ el) => !!el && !!(pressRef.current?.contains(el) || listRef.current?.contains(el)), []);
  const bring = useCallback(() => {
    listRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
    at.current = window.scrollY;
  }, []);
  const show = useCallback((/** @type {number | null} */ from = null) => {
    const stood = listRef.current?.hidden === false;
    if (!stood || Math.abs(window.scrollY - at.current) >= 1) was.current = from ?? window.scrollY;
    if (stood) bring(); else setOpen(true);
  }, [bring]);
  useLayoutEffect(() => { if (open) bring(); }, [open, bring]);

  /** Where the page stands once the lines are gone: at the words that were being read, or, for a reader who has moved on, at the words in view. */
  const placeOf = useCallback((/** @type {HTMLElement} */ list) => {
    const y = window.scrollY;
    if (Math.abs(y - at.current) < 1) return was.current;
    const box = list.getBoundingClientRect();
    // how much of the lines lies above the words in view: behind the docked row's foot, or past it
    const foot = pressRef.current?.closest('.lk-sl-jump')?.getBoundingClientRect().bottom ?? 0;
    return y - Math.min(box.height, Math.max(0, foot - box.top));
  }, []);
  const fold = useCallback(() => {
    const list = listRef.current;
    if (!list || list.hidden) return;
    const to = placeOf(list);
    const held = list.contains(document.activeElement);
    flushSync(() => setOpen(false));
    if (held) pressRef.current?.querySelector('summary')?.focus({ preventScroll: true });
    if (Math.abs(window.scrollY - to) >= 1) window.scrollTo({ top: to, behavior: 'instant' });
  }, [placeOf]);

  const drop = useCallback(() => {
    const list = listRef.current;
    if (!list || list.hidden) return null;
    const to = placeOf(list);
    setOpen(false);
    return to;
  }, [placeOf]);
  useEffect(() => { standing.add(fold); return () => { standing.delete(fold); }; }, [fold]);

  useEffect(() => {
    if (!open) return undefined;
    /** @param {KeyboardEvent} e */
    const onKey = (e) => { if (e.key === 'Escape' && !e.defaultPrevented && e.target instanceof Element && holds(e.target)) fold(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, fold, holds]);

  return { id, open, pressRef, listRef, show, fold, drop, holds };
}
