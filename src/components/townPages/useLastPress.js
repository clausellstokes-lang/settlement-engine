import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { TOWN_EDIT_KEY, layTownEditSteps } from '../../store/townEditSession.js';

/**
 * townPages/useLastPress.js: THE LAST PRESS ON AN OPEN PAGE, NOT YET SAVED (UNDO 1; the owner's words of 2026-12-22, "an undo action
 * which undos any last edit, change, addition or removal. Followed by a redo that brings it back to current"). ONE STEP: the page as it
 * stood before the press, laid whole; then the page as it stood after it, laid whole. The working copy's steps are laid back as the
 * very steps they were, never made again, so the town is the same town letter for letter.
 *
 * A page says what it holds (`now`), lays such a state (`lay`), and marks each press BEFORE it changes anything (`mark`). The letters
 * written into one field, one after another, are one press (`mark(key)` with the same key) until the field is left (`settle`). A press
 * the door refuses changes nothing: `mark` answers a function that lets the mark go.
 *
 * @template T
 * @param {{ get: () => any, set: (fn: (draft: any) => void) => void, now: T, lay: (state: T) => void, working: boolean }} page
 * @returns {{ mark: (key?: string) => () => void, settle: () => void, undo: { undone: boolean, working: boolean, press: () => void } | null }}
 */
export function useLastPress({ get, set, now, lay, working }) {
  const [last, setLast] = useState(/** @type {null | { key: string | null, before: State, after: State | null }} */ (null));
  const page = useRef({ now, lay, last });
  useLayoutEffect(() => { page.current = { now, lay, last }; });
  const stepsNow = useCallback(() => get()[TOWN_EDIT_KEY]?.steps ?? null, [get]);

  const mark = useCallback((/** @type {string} */ key) => {
    const was = page.current.last;
    if (key && was && !was.after && was.key === key) return () => {};
    const next = { key: key ?? null, before: { page: page.current.now, steps: stepsNow() }, after: null };
    page.current.last = next;
    setLast(next);
    return () => { if (page.current.last === next) { page.current.last = was; setLast(was); } };
  }, [stepsNow]);
  const settle = useCallback(() => {
    const was = page.current.last;
    if (!was || !was.key) return;
    page.current.last = { ...was, key: null };
    setLast(page.current.last);
  }, []);
  const press = useCallback(() => {
    const was = page.current.last;
    if (!was) return;
    const to = was.after ?? was.before;
    const from = { page: page.current.now, steps: stepsNow() };
    if (to.steps && to.steps !== from.steps && !layTownEditSteps(get, set, to.steps).ok) return;
    page.current.lay(/** @type {any} */ (to.page));
    const next = was.after ? { key: null, before: was.before, after: null } : { key: null, before: was.before, after: from };
    page.current.last = next;
    setLast(next);
  }, [get, set, stepsNow]);

  // a page that stands as it stood before the press has nothing to take back
  const stands = !!last && (!!last.after || last.before.steps !== stepsNow() || differs(last.before.page, now));
  const undone = !!last?.after;
  const undo = useMemo(() => (stands ? { undone, working, press } : null), [stands, undone, working, press]);
  return { mark, settle, undo };
}

/** @typedef {{ page: any, steps: any[] | null }} State */
/** Two states of a page's own fields, letter for letter. @param {Record<string, any>} a @param {Record<string, any>} b */
const differs = (a, b) => Object.keys(b).some((k) => a[k] !== b[k] && JSON.stringify(plain(a[k])) !== JSON.stringify(plain(b[k])));
/** @param {any} v */
const plain = (v) => (v instanceof Set ? [...v].sort() : v ?? null);
