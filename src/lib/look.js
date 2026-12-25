/**
 * lib/look.js: LIGHT, DARK, OR AS THE DEVICE IS SET (the owner, 2026-12-25: the dark look, with "Light", "Dark" and "Same as my device" under Account).
 *
 * The choice is about the device, so it is kept on it and nowhere else. It has a key of its own and does not live in the store's bag: public/look.js reads
 * it before anything of the site is loaded, so that a page never opens in one look and turns into the other. That file alone sets the look; here the
 * choice is read, kept and told to it.
 */
const KEY = 'sf_look';

/** The three choices, in the order the page names them. */
export const LOOKS = Object.freeze(['light', 'dark', 'device']);

/** @returns {'light' | 'dark' | 'device'} */
export function lookChosen() {
  try {
    const kept = window.localStorage.getItem(KEY);
    return kept === 'light' || kept === 'dark' ? kept : 'device';
  } catch { return 'device'; }
}

/** @param {'light' | 'dark' | 'device'} look */
export function chooseLook(look) {
  try {
    if (look === 'device') window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, look);
  } catch { /* a browser that keeps nothing holds the choice until the page is left */ }
  window.dispatchEvent(new CustomEvent('sf-look', { detail: look }));
}

/** Whether the page stands in the dark look now: for what is drawn by somebody else and asks (the human check). */
export const nightStands = () => typeof document !== 'undefined' && document.documentElement.hasAttribute('data-night');
