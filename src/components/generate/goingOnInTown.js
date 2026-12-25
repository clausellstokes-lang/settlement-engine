/**
 * generate/goingOnInTown.js: THE PERSON GOES ON IN THE TOWN after a press that would have left it (the owner's order of 2026-12-25): the question of
 * leaving, or a press that waits for a save, is then let go (generate/LeaveQuestion.jsx, generate/useLeavingCreate.js).
 */
import { useEffect } from 'react';

/** The town's own page, and the bookmark in it, whose lines hold the save and so change nothing. */
const TOWN = '.lk-dossier-card';
const BOOKMARK = '.lk-dr, .lk-dr-row__more, .lk-dr-row__menu';
const TAB_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

/** A page of it opened, a control of it pressed, words typed into it. @param {Event} e */
function goesOn(e) {
  const el = e.target instanceof Element ? e.target : null;
  if (!el?.closest(TOWN) || el.closest(BOOKMARK)) return false;
  if (e instanceof KeyboardEvent) return TAB_KEYS.has(e.key) && !!el.closest('[role="tab"]');
  return e.type === 'input' || !!el.closest('a[href], button, summary, [role="tab"]');
}

/** Tells `then` of it, before the act itself is answered, while `on`. @param {boolean} on @param {() => void} then */
export function useGoingOnInTown(on, then) {
  useEffect(() => {
    if (!on) return undefined;
    const hear = (/** @type {Event} */ e) => { if (goesOn(e)) then(); };
    const kinds = ['click', 'input', 'keydown'];
    for (const kind of kinds) document.addEventListener(kind, hear, true);
    return () => { for (const kind of kinds) document.removeEventListener(kind, hear, true); };
  }, [on, then]);
}
