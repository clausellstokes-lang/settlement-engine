/**
 * src/lib/edgeSeeds.js: AN EDGE THAT CARRIES A SEED, TURNED (EDGES 1; the turn itself is src/lib/edgeTurn.js). A dark band's edge, the home
 * page's four sheets and its fog and the paper of the forging screen are each one image, an SVG in its page's own sheet of style, whose noise has seeds.
 * The same image with other seeds is another edge of the same recipe. So nothing is carried twice: the image's own text is read from the
 * style, its seeds are moved by the turn's number, and the result is laid on the element, in one step and before the browser paints it
 * (a layout effect or a ref: the element is drawn for the first time with the edge it keeps; e2e/edges-turn.spec.js reads the frames).
 * The numbers are chosen and measured (src/design/edgeSalts.js, written by scripts/generate-edge-turns.mjs).
 */
import { useLayoutEffect } from 'react';
import { DARK_ENDS, DARK_OUT, DARK_PHONE_SALTS, DARK_SALTS, DARK_WAVES } from '../design/edgeSalts.js';

const SEED = /(seed%3D%22)(\d+)/g;
/** The image's text with its seeds moved by one number. @param {string} text @param {number} salt */
export const turnSeeds = (text, salt) => text.replace(SEED, (_, k, seed) => k + (+seed + salt));

/** A dark band's image, turned: the last of its seeds, its foot's and ends', moved by the second number, the ones before it, its head's, by the
 *  first. And three things of the first band that were one and the same at every number are parted from it. Its head has two waves along the tile
 *  (on a phone one), too few for twelve that differ and none straight: a turned one has three (on a phone two). The ramps that turn the foot
 *  inward at the band's two ends lay inside the tile that repeats, a bare notch at every joint: the tile is taken narrower by them (DARK_ENDS px a
 *  side; its slices with it, scripts/generate-wash-outlines.mjs) and the noise stitched to it. And they stand DARK_OUT px further out, half over
 *  the card's edge, so the band's end is no flat step. @param {string} text @param {readonly number[]} salt */
export function turnBand(text, salt) {
  const last = text.lastIndexOf('seed%3D%22'); let end = 0;
  return text.replace(SEED, (_, k, seed, at) => k + (+seed + salt[at === last ? 1 : 0]))
    .replace(/(baseFrequency%3D%22)(0\.00\d+)/g, (_, k, f) => k + (f * DARK_WAVES).toFixed(5))
    .replace(/(stitch%22%20x%3D%22)(\d+)(%22%20y%3D%22\d+%22%20width%3D%22)(\d+)/g, (_, k, x, y, w) => k + (+x + DARK_ENDS) + y + (w - 2 * DARK_ENDS))
    .replace(/translate\(0\)/g, () => `translate(${end++ ? DARK_OUT : -DARK_OUT})`);
}

/** Lays images on `el`, each as a property of its own, turned: all taken off, all read in one pass, then all written, so the styles are worked
 *  out once whatever their number; and again where a phone's own images take over (600 px), by their own numbers, one listener for them all.
 *  `wash`: the page whose sheet of style names the images; they are read on an element that wears its mark, stood up for the reading, for a dark
 *  band is mounted at times before its page has changed the wrapper's mark. Without it `el` wears the mark itself.
 *  @typedef {number | readonly number[]} Salt
 *  @param {HTMLElement} el @param {{ from: string, to: string, salt: Salt, onPhone: Salt }[]} images @param {string} [wash] @returns {() => void} the way back */
function layTurned(el, images, wash) {
  const phone = typeof window.matchMedia === 'function' ? window.matchMedia('(max-width: 600px)') : null;
  const off = () => images.forEach(({ to }) => el.style.removeProperty(to));
  const lay = () => {
    off();
    const at = wash ? document.body.appendChild(Object.assign(document.createElement('i'), { className: 'page-wash', hidden: true })) : el;
    if (wash) at.dataset.wash = wash;
    const styles = getComputedStyle(at), texts = images.map(({ from }) => styles.getPropertyValue(from).trim());
    if (wash) at.remove();
    images.forEach(({ to, salt, onPhone }, i) => {
      const by = phone?.matches ? onPhone : salt;
      if (texts[i]) el.style.setProperty(to, !by ? texts[i] : Array.isArray(by) ? turnBand(texts[i], by) : turnSeeds(texts[i], /** @type {number} */ (by)));
    });
  };
  lay();
  phone?.addEventListener?.('change', lay);
  return () => { phone?.removeEventListener?.('change', lay); off(); };
}

/** A settlement's dark band: the page's image `--wash-dark` at the number `turn`, laid on its bar as `--dark-turned`, which src/styles/siteWash.css
 *  draws; a turned one by its own slices. @param {HTMLElement} bar @param {number} turn @returns {() => void} the way back */
export function layDarkBand(bar, turn) {
  const back = layTurned(bar, [{ from: '--wash-dark', to: '--dark-turned', salt: DARK_SALTS[turn], onPhone: DARK_PHONE_SALTS[turn] }], 'dossier');
  const own = turn ? ['slice', 'band'] : [];
  own.forEach((k) => bar.style.setProperty(`--dark-${k}`, `var(--wash-dark-${k}-in)`));
  return () => { back(); own.forEach((k) => bar.style.removeProperty(`--dark-${k}`)); };
}

/** The same for what a component draws: `salts`, a number a property; where each is 0 nothing is read and nothing laid.
 *  @param {{ current: any }} ref @param {Record<string, number>} salts */
export function useTurnedEdges(ref, salts) {
  const key = JSON.stringify(salts);
  useLayoutEffect(() => {
    const el = ref.current, images = Object.entries(JSON.parse(key)).filter(([, salt]) => salt).map(([prop, salt]) => ({ from: prop, to: prop, salt, onPhone: salt }));
    return el && images.length ? layTurned(el, images) : undefined;
  }, [ref, key]);
}
