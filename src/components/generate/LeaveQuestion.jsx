/**
 * generate/LeaveQuestion.jsx: THE QUESTION BEFORE A TOWN NOT SAVED IS LEFT (the owner's orders of 2026-12-25; generate/useLeavingCreate.js raises it).
 * One answer, "Discard", in red; saving is the bookmark's. It stands in the page's own flow at the head of the town, on paper of its own, and stays
 * just under the site's bar while the town goes by, so it is seen at once wherever the press was made. The page makes room for it: what is read moves
 * down by its height and nothing is covered; the browser, which would hold the words still and let it cover them, is told not to.
 * While the forging screen plays over the page (`overFilm`) it stands over that, in the same place in the window.
 */
import { useLayoutEffect, useRef } from 'react';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { DOSSIER_MAX } from '../dossier/dossierMax.js';
import { useGoingOnInTown } from './goingOnInTown.js';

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
  useGoingOnInTown(true, onAway);
  return (
    <div ref={box} className={`lk-question-on-sheet lk-question-leave${overFilm ? ' lk-question-leave--film' : ''}`} style={{ maxWidth: DOSSIER_MAX }}>
      <InPlaceQuestion key={turn} title="Leave without saving?" body={`${name || 'This settlement'} is lost if you leave now.`}
        cancelLabel={null} confirmLabel="Discard" onConfirm={onDiscard} onCancel={onAway} />
    </div>
  );
}
