/**
 * src/lib/edgeSeeds.js: AN EDGE THAT CARRIES A SEED, TURNED (EDGES 1; the turn itself is src/lib/edgeTurn.js). A dark band's edge, the home
 * page's four sheets and its fog and the paper of the forging screen are each one image, an SVG in its page's own sheet of style, whose noise has seeds.
 * The same image with other seeds is another edge of the same recipe. So nothing is carried twice: the image's own text is read from the
 * style, its seeds are moved by the turn's number, and the result is laid on the element, in one step and before the browser paints it
 * (a layout effect or a ref: the element is drawn for the first time with the edge it keeps; e2e/edges-turn.spec.js reads the frames).
 * The numbers are chosen and measured (src/design/edgeSalts.js, written by scripts/generate-edge-turns.mjs).
 */
import { useLayoutEffect } from 'react';
import { DARK_PHONE_SALTS, DARK_SALTS } from '../design/edgeSalts.js';

/** The image's text with its seeds moved: by one number, or (a dark band's [head, foot]) the last seed, its foot's and ends', by the second and
 *  the ones before it, its head's, by the first. A dark band's head has two waves of noise along its tile, too few for twelve that part from
 *  one another and none of them straight, so a turned one has three. @param {string} text @param {number | readonly number[]} salt */
export function turnSeeds(text, salt) {
  if (!Array.isArray(salt)) return text.replace(SEED, (_, k, seed) => k + (+seed + /** @type {number} */ (salt)));
  const last = text.lastIndexOf('seed%3D%22');
  return text.replace(SEED, (_, k, seed, at) => k + (+seed + salt[at === last ? 1 : 0]))
    .replace(/(baseFrequency%3D%22)(0\.00\d+)/g, (_, k, f) => k + (f * 1.5).toFixed(5));
}
const SEED = /(seed%3D%22)(\d+)/g;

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
      if (texts[i]) el.style.setProperty(to, by ? turnSeeds(texts[i], by) : texts[i]);
    });
  };
  lay();
  phone?.addEventListener?.('change', lay);
  return () => { phone?.removeEventListener?.('change', lay); off(); };
}

/** A settlement's dark band: the page's image `--wash-dark` at the number `turn`, laid on its bar as `--dark-turned`, which src/styles/siteWash.css
 *  draws. @param {HTMLElement} bar @param {number} turn */
export const layDarkBand = (bar, turn) => layTurned(bar, [{ from: '--wash-dark', to: '--dark-turned', salt: DARK_SALTS[turn], onPhone: DARK_PHONE_SALTS[turn] }], 'dossier');

/** The same for what a component draws: `salts`, a number a property; where each is 0 nothing is read and nothing laid.
 *  @param {{ current: any }} ref @param {Record<string, number>} salts */
export function useTurnedEdges(ref, salts) {
  const key = JSON.stringify(salts);
  useLayoutEffect(() => {
    const el = ref.current, images = Object.entries(JSON.parse(key)).filter(([, salt]) => salt).map(([prop, salt]) => ({ from: prop, to: prop, salt, onPhone: salt }));
    return el && images.length ? layTurned(el, images) : undefined;
  }, [ref, key]);
}
