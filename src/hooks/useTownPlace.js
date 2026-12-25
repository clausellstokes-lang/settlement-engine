import { useEffect, useLayoutEffect, useRef } from 'react';
import { screenHere } from './useScreenSteps.js';

/**
 * useTownPlace: THE READER'S PLACE ON A SETTLEMENT'S PAGE, kept while another page of the site stands, and over a reload (the pattern of
 * useLibraryPlace.js). The browser puts the scroll back itself, but the page is still short then: Back ended at its foot, a reload at its head.
 * So the page's own history entry keeps where the reader stood (`history.state.townPlace`), and the page come back to goes there as soon as it
 * is tall enough, and stays there while its late parts come in, unless the reader moves first.
 *
 * Only an entry of the same settlement's page is read, and only where the browser led here (Back, Forward, a load). A press that opens a town
 * makes an entry that holds no place, so a fresh forge and "Visit" open at the very top.
 */

/** How long the page is given to grow to the place, and for how many still frames it is held there, in ms and frames. */
const GROW_MS = 6000;
const STILL = 40;
/** How long after the last scroll the place is written: a browser refuses a page that writes at every step. */
const REST_MS = 200;
const BY_HAND = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

/** Whether the browser itself led to what stands now: true at a load and after a step in the history, until a town has stood. */
let ledHere = true;
if (typeof window !== 'undefined') window.addEventListener('popstate', () => { ledHere = true; });

const write = () => {
  const here = window.history.state;
  if (!here?.screens?.dossier || here.townPlace === Math.round(window.scrollY)) return;
  try { window.history.replaceState({ ...here, townPlace: Math.round(window.scrollY) }, ''); } catch { /* a browser that refuses many writes keeps the last */ }
};

/**
 * @param {string} of whose page it is, as its screens are kept (dossier/useDossierScreens.js)
 * @param {boolean} live a settlement stands on the page
 */
export default function useTownPlace(of, live) {
  const going = useRef(false);
  const came = useRef({ of: /** @type {string | null} */ (null), led: false });
  useLayoutEffect(() => {
    if (!live) return undefined;
    if (came.current.of !== of) came.current = { of, led: ledHere };
    ledHere = false;
    const place = came.current.led && screenHere('dossier', of) ? window.history.state?.townPlace : null;
    const settle = () => { setTimeout(() => { ledHere = false; }, 0); }; // a step between this page's own screens leads to no new page
    window.addEventListener('popstate', settle);
    const done = () => window.removeEventListener('popstate', settle);
    if (typeof place !== 'number' || place <= 0) return done;
    let frame = 0; let still = 0; const until = performance.now() + GROW_MS;
    const stop = () => { cancelAnimationFrame(frame); going.current = false; for (const e of BY_HAND) window.removeEventListener(e, stop, true); };
    const go = () => {
      const tall = document.documentElement.scrollHeight - window.innerHeight >= place;
      if (Math.abs(window.scrollY - place) < 1) still += 1;
      else { still = 0; if (tall) window.scrollTo({ top: place, behavior: 'instant' }); }
      if (still >= STILL || performance.now() > until) stop();
      else frame = requestAnimationFrame(go);
    };
    going.current = true;
    for (const e of BY_HAND) window.addEventListener(e, stop, { capture: true, passive: true });
    window.addEventListener('popstate', stop);
    go();
    return () => { stop(); window.removeEventListener('popstate', stop); done(); };
  }, [of, live]);

  useEffect(() => {
    if (!live) return undefined;
    let rest = 0;
    const now = () => { clearTimeout(rest); if (!going.current) write(); };
    const later = () => { clearTimeout(rest); rest = window.setTimeout(now, REST_MS); };
    const drop = () => clearTimeout(rest); // the entry is another one now: its own place is not this one's
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('popstate', drop);
    document.addEventListener('click', now, true); // before the press is answered: the answer may already lead away
    window.addEventListener('pagehide', now);
    return () => {
      drop();
      window.removeEventListener('scroll', later);
      window.removeEventListener('popstate', drop);
      document.removeEventListener('click', now, true);
      window.removeEventListener('pagehide', now);
    };
  }, [live]);
}
