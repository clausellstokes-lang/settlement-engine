// src/design/paperNumber.js: A PAPER'S NUMBER (PAPER 1, unit P2). The part of the paper's recipe a page needs at its first
// paint, kept apart from the recipe itself (src/design/paperEdge.js) so that the entry carries only this: the hash that
// seeds every paper, and the four offsets a page's address gives its strips of edge.

import { SHALLOW, HEAD_SHALLOW, HEAD, FOOT } from './paperRooms.js';

/** FNV-1a, as the wash's generator seeds its outlines. */
export function fnv(s) { let h = 0x811c9dc5; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
/** xorshift32 from a seed: a number in [0, 1) at each call. */
export function rng(seed) { let x = seed || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

/** The length of a strip of edge, px (src/design/paperEdge.js draws the strips at it). */
export const STRIP_LENGTH = 2048;

/** A SIDE DEALT AGAIN (PAPER 8, (5); the twenty-third chair's Z-34 point 8): where the stretch of strip an address's number
 *  gives one side still reads as a straight line on what the browser paints (200 px or more by the paper lane's measure of
 *  straightness), that side alone takes the n-th deal of a number of its own, the first that reads under it; the page's
 *  other sides, and every other address, keep their numbers. The Guide's head read 234 px; its second deal reads 148. */
export const PAPER_DEALT_AGAIN = Object.freeze({ '/about/guide': Object.freeze({ t: 2 }) });

/** A page's four strip offsets from its address: px along each strip. `turn` (EDGES 1, src/lib/edgeTurn.js): 0 is the page's first edge, as
 *  above; 1 to 11 are eleven more, each side dealt anew from the address and the turn, the head and the foot inside the room of their strip
 *  that reads nowhere straight at any depth and width a sheet has (src/design/paperRooms.js, generated and measured). */
export function paperOffsets(address, turn = 0) {
  const r = rng(fnv(`${address}:paper${turn ? `:turn:${turn}` : ''}`)), L = STRIP_LENGTH;
  const o = { l: Math.floor(r() * L), r: Math.floor(r() * L), t: Math.floor(r() * L), b: Math.floor(r() * L) };
  if (turn) {
    const room = (/** @type {readonly number[]} */ [from, to], /** @type {number} */ v) => from + Math.floor(v / L * (to - from));
    o.t = room(SHALLOW.test(address) ? HEAD_SHALLOW : HEAD, o.t); o.b = room(FOOT, o.b);
  } else for (const [side, n] of Object.entries(PAPER_DEALT_AGAIN[address] || {})) o[side] = Math.floor(rng(fnv(`${address}:paper:${side}:${n}`))() * L);
  return o;
}
