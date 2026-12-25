/**
 * lib/pagePlace.js: THE READER'S PLACE ON EVERY PAGE, kept while another page of the site stands, and over a reload (the owner's orders on Back,
 * 2026-12-23 and 2026-12-25). The browser puts the scroll back itself, but a page of this site is still short then, so Back to a long page ended
 * near its head. So each entry of the history keeps where the reader stood (`history.state.pagePlace`), and the page come back to goes there as
 * soon as it is tall enough, and stays there while its late parts come in, unless the reader moves first.
 *
 * A settlement's page keeps its own place (hooks/useTownPlace.js, which goes to it by `goToPlace` too). A press that opens a page makes an entry
 * that holds none, so that page begins at its head. A step between two entries of ONE address is the browser's own: the page is tall then.
 * The listeners ride the lazy chunk of components/FloatingAffordances.jsx. @enforced-by tests/lib/pagePlace.test.js, e2e/back-keeps-the-place.spec.js
 */

/** How long a page is given to grow to the place, and for how many still frames it is held there, in ms and frames. */
const GROW_MS = 6000;
const STILL = 40;
/** How long after the last scroll the place is written: a browser refuses a page that writes at every step. */
export const REST_MS = 200;
const BY_HAND = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

/** Ends the way to a place that a page is on. @type {(() => void) | null} */
let end = null;
/** Whether a page is on its way to a place: what it passes on the way is written by nobody. */
export const goingToPlace = () => end !== null;

/**
 * Goes to a place as soon as the page is tall enough, and holds it there while the page's late parts come in, unless the reader moves first.
 * @param {number} place in px from the page's head
 * @returns {() => void} ends it
 */
export function goToPlace(place) {
  end?.();
  let frame = 0; let still = 0; const until = performance.now() + GROW_MS;
  const stop = () => {
    cancelAnimationFrame(frame);
    for (const e of BY_HAND) window.removeEventListener(e, stop, true);
    if (end === stop) end = null;
  };
  const go = () => {
    const tall = document.documentElement.scrollHeight - window.innerHeight >= place;
    if (Math.abs(window.scrollY - place) < 1) still += 1;
    else { still = 0; if (tall) window.scrollTo({ top: place, behavior: 'instant' }); }
    if (still >= STILL || performance.now() > until) stop();
    else frame = requestAnimationFrame(go);
  };
  end = stop;
  for (const e of BY_HAND) window.addEventListener(e, stop, { capture: true, passive: true });
  go();
  return stop;
}

/** Whether a settlement's page stands on this entry, which keeps its own place. */
const townKeeps = () => !!window.history.state?.screens?.dossier;

/** Keeps the place on every page from now on. @returns {() => void} stops keeping it */
export function keepPagePlaces() {
  let rest = 0; let path = window.location.pathname;
  const write = () => {
    clearTimeout(rest);
    const here = window.history.state; const at = Math.round(window.scrollY);
    if (goingToPlace() || townKeeps() || (here?.pagePlace || 0) === at) return;
    try { window.history.replaceState({ ...here, pagePlace: at }, ''); } catch { /* a browser that refuses many writes keeps the last */ }
  };
  const later = () => { clearTimeout(rest); rest = window.setTimeout(write, REST_MS); };
  const goBack = () => { const place = window.history.state?.pagePlace; if (place > 0 && !townKeeps()) goToPlace(place); };
  /** Another entry stands now: what was still to be written was the last one's. Answers whether its address is another one. */
  const elsewhere = () => { clearTimeout(rest); const from = path; path = window.location.pathname; return from !== path; };
  const onStep = () => { if (elsewhere()) goBack(); };
  const onPress = () => { if (elsewhere()) end?.(); };
  window.addEventListener('scroll', later, { passive: true });
  document.addEventListener('click', write, true); // before the press is answered: the answer may already lead away
  window.addEventListener('pagehide', write);
  window.addEventListener('popstate', onStep);
  window.addEventListener('sf:navigate', onPress); // hooks/useRoute.js
  goBack(); // a page loaded again
  return () => {
    clearTimeout(rest); end?.();
    window.removeEventListener('scroll', later);
    document.removeEventListener('click', write, true);
    window.removeEventListener('pagehide', write);
    window.removeEventListener('popstate', onStep);
    window.removeEventListener('sf:navigate', onPress);
  };
}
