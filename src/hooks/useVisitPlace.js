import { useLayoutEffect } from 'react';

/**
 * useVisitPlace: BACK FROM A SAMPLE'S PAGE LEADS TO THE "VISIT" THAT WAS PRESSED (SAMPLE WORDS I, 2026-12-25; the pattern of useLibraryPlace.js and
 * useTownPlace.js). The browser puts the scroll back itself, but the page is still short then: its late parts are not drawn. So the page's own history
 * entry keeps which "Visit" was pressed and how high it stood in the window (`history.state.visitPlace`), and the page come back to brings that one to the
 * same height as soon as it is drawn, and holds it there while the rest comes in, unless the reader moves first. It is spent by that.
 */

/** How long the page is given to grow, in ms, and for how many still frames the place is held. */
const GROW_MS = 6000;
const STILL = 40;
const BY_HAND = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

/** The ways to one address, in the page's order (the home page and About have two to Cnocby). @param {string} href @returns {HTMLElement[]} */
const waysTo = (href) => [...document.querySelectorAll('a[href]')].filter((a) => a.getAttribute('href') === href).map((a) => /** @type {HTMLElement} */ (a));

/** Keeps the place, before the press leads away. @param {HTMLElement} link */
export function keepVisitPlace(link) {
  const href = link.getAttribute('href') ?? '';
  window.history.replaceState({ ...window.history.state, visitPlace: { href, n: waysTo(href).indexOf(link), top: Math.round(link.getBoundingClientRect().top) } }, '');
}

/** @param {string} href the address of the "Visit" that has just been drawn */
export default function useVisitPlace(href) {
  useLayoutEffect(() => {
    const { visitPlace, ...rest } = window.history.state || {};
    if (visitPlace?.href !== href) return undefined;
    let frame = 0; let still = 0; const until = performance.now() + GROW_MS;
    const stop = () => { cancelAnimationFrame(frame); for (const e of BY_HAND) window.removeEventListener(e, stop, true); window.removeEventListener('popstate', stop); };
    const go = () => {
      const link = waysTo(href)[visitPlace.n];
      const off = link ? link.getBoundingClientRect().top - visitPlace.top : 0;
      const before = window.scrollY;
      if (Math.abs(off) >= 1) window.scrollTo({ top: before + off, behavior: 'instant' });
      if (link && Math.abs(window.scrollY - before) < 1) still += 1; else still = 0; // at its height, or as near to it as the page is tall
      if (still >= STILL || performance.now() > until) stop();
      else frame = requestAnimationFrame(go);
    };
    // spent once the page's own drawing is over: each "Visit" of the page asks as it is drawn, and the last to ask holds the place
    const spend = setTimeout(() => { if (window.history.state?.visitPlace) window.history.replaceState(rest, ''); }, GROW_MS);
    for (const e of BY_HAND) window.addEventListener(e, stop, { capture: true, passive: true });
    window.addEventListener('popstate', stop);
    go();
    return () => { clearTimeout(spend); stop(); };
  }, [href]);
}
