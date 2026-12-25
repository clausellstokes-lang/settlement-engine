/**
 * src/lib/edgeSeeds.js: AN EDGE THAT CARRIES A SEED, TURNED (EDGES 1; the turn itself is src/lib/edgeTurn.js). A dark band's edge, the home
 * page's four sheets and the paper of the forging screen are each one image, an SVG in its page's own sheet of style, whose noise has seeds.
 * The same image with other seeds is another edge of the same recipe. So nothing is carried twice: the image's own text is read from the
 * style, its seeds are moved by the turn's number, and the result is laid on the element, in one step and before the browser paints it
 * (a layout effect or a ref: the element is drawn for the first time with the edge it keeps; e2e/edges-turn.spec.js reads the frames).
 * The numbers are chosen and measured (src/design/edgeSalts.js, written by scripts/generate-edge-turns.mjs); 0 is the image as it stands.
 */
import { useLayoutEffect } from 'react';

/** The image's text with each seed moved by `salt`. @param {string} text @param {number} salt */
export const turnSeeds = (text, salt) => (salt ? text.replace(/(seed%3D%22)(\d+)/g, (_, k, seed) => k + (+seed + salt)) : text);

/** Lays the image of the property `from` on `el` as `to`, turned; read again where a phone's own image takes over (600 px).
 *  @param {HTMLElement} el @param {string} from @param {string} to @param {number} salt @returns {() => void} the way back */
export function layTurned(el, from, to, salt) {
  const lay = () => {
    if (to === from) el.style.removeProperty(to);
    const text = getComputedStyle(el).getPropertyValue(from).trim();
    if (text) el.style.setProperty(to, turnSeeds(text, salt));
  };
  lay();
  const phone = typeof window.matchMedia === 'function' ? window.matchMedia('(max-width: 600px)') : null;
  phone?.addEventListener?.('change', lay);
  return () => { phone?.removeEventListener?.('change', lay); el.style.removeProperty(to); };
}

/** The same for what a component draws: `salts`, a number a property. @param {{ current: any }} ref @param {Record<string, number>} salts */
export function useTurnedEdges(ref, salts) {
  const key = JSON.stringify(salts);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const back = Object.entries(JSON.parse(key)).filter(([, salt]) => salt).map(([prop, salt]) => layTurned(el, prop, prop, salt));
    return () => back.forEach((undo) => undo());
  }, [ref, key]);
}
