/**
 * lib/look.js: LIGHT, DARK, OR AUTOMATIC (the owner, 2026-12-25: the dark look, with "Light", "Dark" and "Automatic" under Account). Automatic is dark from
 * eight in the evening to seven in the morning, by the clock of the device, which tells the hour of the place it is in.
 *
 * The choice is about the device, so it is kept on it and nowhere else. It has a key of its own and does not live in the store's bag: public/look.js reads
 * it before anything of the site is loaded, so that a page never opens in one look and turns into the other. That file alone sets the look; here the
 * choice is read, kept and told to it.
 */
const KEY = 'sf_look';

/** The three choices, in the order the page names them. */
export const LOOKS = Object.freeze(['light', 'dark', 'auto']);

/** @returns {'light' | 'dark' | 'auto'} */
export function lookChosen() {
  try {
    const kept = window.localStorage.getItem(KEY);
    return kept === 'light' || kept === 'dark' ? kept : 'auto';
  } catch { return 'auto'; }
}

/** @param {'light' | 'dark' | 'auto'} look */
export function chooseLook(look) {
  try {
    if (look === 'auto') window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, look);
  } catch { /* a browser that keeps nothing holds the choice until the page is left */ }
  window.dispatchEvent(new CustomEvent('sf-look', { detail: look }));
}

/** Another page is opened whose address stays the same (a settlement's pages, hooks/useScreenSteps.js): on Automatic the clock is asked again. */
export const pageTurned = () => { window.dispatchEvent(new Event('sf-page')); };

/** Whether the page stands in the dark look now: for what is drawn by somebody else and asks (the human check). */
export const nightStands = () => typeof document !== 'undefined' && document.documentElement.hasAttribute('data-night');
