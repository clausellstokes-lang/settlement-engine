/**
 * src/lib/edgeTurn.js: THE SITE'S TURN OF ITS EDGES (EDGES 1; the owner's order of 2026-12-25: every time the site is loaded, another
 * edge of the page's paper, of a settlement's sheet with its dark band, of the ribbon and of the bookmark).
 *
 * Each of the four kinds has twelve edges, 0 to 11, and a turn of its own, so 20,736 combinations come up. The turn is one per document:
 * it holds while a person reads, scrolls, opens another page or goes back, and only a real load takes another.
 *
 * NOTHING IS KEPT ON THE DEVICE AND NOTHING IS ASKED OF A SERVER: the turn is read off the moment the document was loaded. The seconds
 * since 1970 are written in twelves; a kind adds up one more of those figures than the kind before it. So each second is one of the
 * 20,736 in order, and two loads 1 to 11 seconds apart differ in all four kinds.
 *
 * TURN 0 IS THE EDGE EVERY PAPER HAD BEFORE. In the test builds (MODE `test` and `e2e`, the browser specs' own) every number is 0 unless a
 * test opens the door `window.__sfEdgeTurn` before the page loads: a number, or a number a kind (`{ ribbon: 3 }`), or 'live' for what a
 * reader gets. No other build has the door, and nothing here asks whether a person or a program drives the browser.
 */
import { fnv, paperOffsets } from '../design/paperNumber.js';

const KINDS = ['page', 'ribbon', 'dossier', 'mark'];
/** How many px along its own noise the ribbon's head moves with each turn (measured: scripts/generate-edge-turns.mjs). */
export const RIBBON_STEP = 390;

/** What a test asks for; null: what a reader gets. */
const asked = () => {
  if (import.meta.env.MODE !== 'e2e' && import.meta.env.MODE !== 'test') return null;
  const door = typeof window === 'undefined' ? 0 : /** @type {any} */ (window).__sfEdgeTurn ?? 0;
  return door === 'live' ? null : door;
};
const born = Math.floor((globalThis.performance?.timeOrigin || Date.now()) / 1000);

/** The number of one kind: the document's turn, or (`own`: a settlement's address) that settlement's own, always the same.
 *  @param {string} kind @param {string} [own] */
export function edgeTurn(kind, own) {
  const test = asked();
  if (test !== null) return typeof test === 'number' ? test : test[kind] ?? 0;
  if (own) return fnv(`${own}:${kind}`) % 12;
  let sum = 0;
  for (let i = KINDS.indexOf(kind); i >= 0; i--) sum += Math.floor(born / 12 ** i) % 12;
  return sum % 12;
}

/** The settlements saved from a draft since this document was loaded, each with the address the draft stood at: they keep the draft's
 *  edge until the next load, so no edge changes under a reader's eyes. */
const saved = new Map();
/** @param {string | number} id */
export const keepEdge = (id) => { const at = `/settlements/${encodeURIComponent(id)}`; if (!saved.has(at)) saved.set(at, window.location.pathname); };

/** The settlement an address stands for: `/settlements/<id>` (its previews too) or `/gallery/<slug>` (also written `?slug=`); '' for none.
 *  @param {{ pathname: string, search: string }} at */
export function settlementAt({ pathname, search }) {
  const slug = pathname === '/gallery' && new URLSearchParams(search).get('slug');
  return slug ? `/gallery/${slug}` : /^\/(settlements|gallery)\/[^/]+/.exec(pathname)?.[0] || '';
}

/** A settlement's sheet: the address its edges are dealt from, and `id`, whose number they take ('': the document's turn).
 *  @param {{ pathname: string, search: string }} at */
function sheetAt(at) {
  const own = settlementAt(at), draft = asked() === null ? saved.get(own) : undefined;
  return { address: draft || own || at.pathname, id: draft ? '' : own };
}

/** Four offsets as the wrapper's own properties. @param {string} name @param {string} address @param {number} turn @param {boolean} [sheet] */
const offsets = (name, address, turn, sheet) => Object.fromEntries(Object.entries(paperOffsets(address, turn, sheet)).map(([side, px]) => [`--${name}-o${side}`, `${px}px`]));

/** The edge of a paper that stands inside a page (a pop-up, the page of a shared settlement that is gone), by its own name. @param {string} name */
export const paperEdge = (name) => offsets('paper', name, edgeTurn('page'));

/** What the painted wrapper carries (src/styles/siteWash.css): the ribbon's shift on every page; where the page stands on paper, its four
 *  offsets; on a settlement's page the bookmark's four as well. `dossier`: a settlement stands on the page.
 *  @param {{ pathname: string, search: string }} at @param {boolean} paper @param {boolean} dossier */
export function edgeStyle(at, paper, dossier) {
  const ribbon = { '--ribbon-x': `${edgeTurn('ribbon') * RIBBON_STEP}px` };
  if (!paper) return ribbon;
  if (!dossier) return { ...ribbon, ...offsets('paper', at.pathname, edgeTurn('page')) };
  const { address, id } = sheetAt(at);
  // a settlement's own first number deals its offsets too, inside the measured rooms: what an address gives by itself was never measured
  const dealt = (/** @type {string} */ kind) => edgeTurn(kind, id) || (id && asked() === null ? 12 : 0);
  return { ...ribbon, ...offsets('paper', address, dealt('dossier'), true), ...offsets('mark', address, dealt('mark')) };
}
/** The number of the settlement's sheet that stands at the window's address: its paper's and its dark band's, one and the same. */
export const sheetTurn = () => (typeof window === 'undefined' ? 0 : edgeTurn('dossier', sheetAt(window.location).id));
