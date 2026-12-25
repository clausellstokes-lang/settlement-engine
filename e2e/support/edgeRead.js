/**
 * e2e/support/edgeRead.js: AN EDGE READ ON WHAT THE BROWSER PAINTS (EDGES 1), the paper lanes' measure of straightness in one place for the
 * specs that read an edge at every turn (e2e/edges-twelve.spec.js): the contour at 15, 50 and 85 per cent of the edge's strength, and its longest
 * run inside a band 4 px wide; 200 px or more reads as a straight line (e2e/paper-edge-straightness.spec.js).
 */
import sharp from 'sharp';

export const LEVELS = [0.15, 0.5, 0.85];
export const STRAIGHT = 200;
const BAND = 4;

/** The turn a page is to stand at: a number, a number a kind, or 'live' (src/lib/edgeTurn.js). Read before the page's first line runs.
 *  @param {import('@playwright/test').Page} page @param {any} turn */
export const standAt = (page, turn) => page.addInitScript((t) => { /** @type {any} */ (window).__sfEdgeTurn = t; }, turn);

/** The window's pixels: one channel and all three. @param {import('@playwright/test').Page} page */
export async function shot(page) {
  const { data, info } = await sharp(await page.screenshot({ animations: 'disabled', caret: 'hide' })).raw().toBuffer({ resolveWithObject: true });
  const at = (/** @type {number} */ x, /** @type {number} */ y) => (y * info.width + x) * info.channels;
  return { width: info.width, height: info.height, g: (/** @type {number} */ x, /** @type {number} */ y) => data[at(x, y) + 1], rgb: (/** @type {number} */ x, /** @type {number} */ y) => [data[at(x, y)], data[at(x, y) + 1], data[at(x, y) + 2]] };
}

/** The longest run, in px, in which a contour stays inside the band; where it was not read (null) no run stands. @param {(number | null)[]} contour */
export function longestRun(contour) {
  let best = 0;
  for (let i = 0; i < contour.length; i++) {
    if (contour[i] == null) continue;
    let lo = contour[i], hi = contour[i], j = i;
    while (j + 1 < contour.length && contour[j + 1] != null) {
      const v = contour[j + 1];
      if (Math.max(hi, v) - Math.min(lo, v) > BAND) break;
      lo = Math.min(lo, v); hi = Math.max(hi, v); j++;
    }
    best = Math.max(best, j - i + 1);
  }
  return best;
}

/** A contour: for each of `n` steps along an edge, how many px in from the outer side the strength first reaches `level`; null where it never
 *  does in `deep` px. @param {number} n @param {number} deep @param {number} level @param {(along: number, inward: number) => number} strength */
export const contour = (n, deep, level, strength) => Array.from({ length: Math.max(0, n) }, (_, i) => { for (let d = 0; d < deep; d++) if (strength(i, d) >= level) return d; return null; });

/** The longest run of an edge at its three levels, and how far its middle contour wanders. */
export function edge(n, deep, strength) {
  const c = LEVELS.map((v) => contour(n, deep, v, strength));
  const mid = c[1].filter((v) => v != null);
  return { run: Math.max(...c.map(longestRun)), read: Math.min(...c.map((k) => k.filter((v) => v != null).length)), wander: Math.max(...mid) - Math.min(...mid), mid: c[1] };
}
