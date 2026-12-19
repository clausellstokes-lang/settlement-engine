// src/design/paperNumber.js: A PAPER'S NUMBER (PAPER 1, unit P2). The part of the paper's recipe a page needs at its first
// paint, kept apart from the recipe itself (src/design/paperEdge.js) so that the entry carries only this: the hash that
// seeds every paper, and the four offsets a page's address gives its strips of edge.

/** FNV-1a, as the wash's generator seeds its outlines. */
export function fnv(s) { let h = 0x811c9dc5; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
/** xorshift32 from a seed: a number in [0, 1) at each call. */
export function rng(seed) { let x = seed || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

/** The length of a strip of edge, px (src/design/paperEdge.js draws the strips at it). */
export const STRIP_LENGTH = 2048;

/** A page's four strip offsets from its address: px along each strip. */
export function paperOffsets(address) {
  const r = rng(fnv(`${address}:paper`)), L = STRIP_LENGTH;
  return { l: Math.floor(r() * L), r: Math.floor(r() * L), t: Math.floor(r() * L), b: Math.floor(r() * L) };
}

/** THE PARCHMENT TRIAL (PAPER 1, unit P3; the twenty-third chair's Z-14 point 3 (h)): the ONE NAME the owner strikes. The
 *  addresses whose paper takes the parchment while it is on trial: the landing (its first cream scene) and one Compendium
 *  section. (A settlement's page is not yet on it: its card's ground is painted inline, which no sheet can lay a texture
 *  under; named to the chair.) The wrapper of a page at one of them carries `data-parchment` (src/App.jsx);
 *  empty this list and no page shows it. */
export const PARCHMENT_TRIAL = Object.freeze(['/home', '/compendium/economy']);
