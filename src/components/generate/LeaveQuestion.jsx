/**
 * generate/LeaveQuestion.jsx: THE QUESTION BEFORE A TOWN NOT SAVED IS LEFT (the owner's orders of 2026-12-25; generate/useLeavingCreate.js raises it).
 * One answer, "Discard", in red; saving is the bookmark's. It stands in the page's own flow at the head of the town, on paper of its own, and stays
 * just under the site's bar while the town goes by, so it is seen at once wherever the press was made. The page makes room for it: what is read moves
 * down by its height and nothing is covered; the browser, which would hold the words still and let it cover them, is told not to.
 * While the forging screen plays over the page (`overFilm`) it stands over that, in the same place in the window.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { DOSSIER_MAX } from '../dossier/dossierMax.js';

/** The town's own page, and the bookmark in it, whose lines hold the save and so leave the question standing. */
const TOWN = '.lk-dossier-card';
const BOOKMARK = '.lk-dr, .lk-dr-row__more, .lk-dr-row__menu';
const TAB_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

/** Whether this is the person going on in the town: a page of it opened, a control of it pressed, words typed into it. @param {Event} e */
function goesOn(e) {
  const el = e.target instanceof Element ? e.target : null;
  if (!el?.closest(TOWN) || el.closest(BOOKMARK)) return false;
  if (e instanceof KeyboardEvent) return TAB_KEYS.has(e.key) && !!el.closest('[role="tab"]');
  return e.type === 'input' || !!el.closest('a[href], button, summary, [role="tab"]');
}

/** @param {{ name?: string | null, turn: number, overFilm?: boolean, onDiscard: () => void, onAway: () => void }} props turn: a press made while it stands asks anew */
export default function LeaveQuestion({ name, turn, overFilm = false, onDiscard, onAway }) {
  const box = useRef(/** @type {HTMLDivElement | null} */ (null));
  // whether the town has gone by under it
  useLayoutEffect(() => {
    const read = () => {
      const el = box.current;
      if (el) el.toggleAttribute('data-pinned', overFilm || window.scrollY > 0 && el.getBoundingClientRect().top <= (parseFloat(getComputedStyle(el).top) || 0) + 0.5);
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => { window.removeEventListener('scroll', read); window.removeEventListener('resize', read); };
  }, [overFilm]);
  useLayoutEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    // for the turn the question comes, and the turn it goes, the browser does not hold the page's words where they were
    const makeRoom = () => {
      cancelAnimationFrame(frame);
      root.style.overflowAnchor = 'none';
      frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => { root.style.overflowAnchor = ''; }); });
    };
    makeRoom();
    return makeRoom;
  }, []);
  useEffect(() => {
    const on = (/** @type {Event} */ e) => { if (goesOn(e)) onAway(); };
    for (const kind of ['click', 'input', 'keydown']) document.addEventListener(kind, on, true);
    return () => { for (const kind of ['click', 'input', 'keydown']) document.removeEventListener(kind, on, true); };
  }, [onAway]);
  return (
    <div ref={box} className={`lk-question-on-sheet lk-question-leave${overFilm ? ' lk-question-leave--film' : ''}`} style={{ maxWidth: DOSSIER_MAX }}>
      <InPlaceQuestion key={turn} title="Leave without saving?" body={`${name || 'This settlement'} is lost if you leave now.`}
        cancelLabel={null} confirmLabel="Discard" onConfirm={onDiscard} onCancel={onAway} />
    </div>
  );
}
