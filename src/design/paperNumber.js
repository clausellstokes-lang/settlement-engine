// src/design/paperNumber.js: A PAPER'S NUMBER (PAPER 1, unit P2). The part of the paper's recipe a page needs at its first
// paint, kept apart from the recipe itself (src/design/paperEdge.js) so that the entry carries only this: the hash that
// seeds every paper, and the four offsets a page's address gives its strips of edge.

import { SHALLOW, HEAD_SHALLOW, HEAD, FOOT, BAND_LEFT, BAND_RIGHT } from './paperRooms.js';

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
 *  above; every other number deals each side anew from the address and the number, inside the rooms of its strip that were measured
 *  (src/design/paperRooms.js, generated): the head and the foot where the strip reads nowhere straight at any depth and width a sheet has, and
 *  (`sheet`: a settlement's) the two sides where the paper is wider than its dark band's ends at every row of the band. THE HEADS AND THE FEET
 *  OF ONE ADDRESS STAND EVENLY APART: the room has eleven parts, one a turn, the address choosing the first, and in each the place half a part
 *  off from where the first edge stands in its own; so no two of the twelve lie close (two dealt by chance lay 2 px apart). 12 is a sheet's
 *  alone, in the first edge's stead (src/lib/edgeTurn.js): it stands half a part from the one whose part it shares.
 *  @param {string} address @param {number} [turn] @param {boolean} [sheet] */
export function paperOffsets(address, turn = 0, sheet = false) {
  const deal = (/** @type {string} */ of) => { const r = rng(fnv(of)), px = () => Math.floor(r() * STRIP_LENGTH); return { l: px(), r: px(), t: px(), b: px() }; };
  const o = deal(`${address}:paper`);
  for (const [side, n] of Object.entries(PAPER_DEALT_AGAIN[address] || {})) o[side] = Math.floor(rng(fnv(`${address}:paper:${side}:${n}`))() * STRIP_LENGTH);
  if (!turn) return o;
  const apart = (/** @type {readonly number[]} */ [from, to], /** @type {number} */ first) => {
    const part = (to - from) / 11, at = (first - from + STRIP_LENGTH) % STRIP_LENGTH / part;
    return Math.floor(from + ((fnv(address) + turn * 5) % 11 + (at + (turn > 11 ? 0 : 0.5)) % 1) * part);
  };
  const { l, r } = deal(`${address}:paper:turn:${turn}`);
  return { l: sheet ? inRoom(BAND_LEFT, l) : l, r: sheet ? inRoom(BAND_RIGHT, r) : r, t: apart(SHALLOW.test(address) ? HEAD_SHALLOW : HEAD, o.t), b: apart(FOOT, o.b) };
}
/** A number of the whole strip laid into its room: from, to, and where the room is in two pieces the second's from and to.
 *  @param {readonly number[]} room @param {number} at */
function inRoom([a, b, c = b, d = b], at) {
  const px = a + Math.floor(at / STRIP_LENGTH * (b - a + d - c));
  return px < b ? px : px + c - b;
}
