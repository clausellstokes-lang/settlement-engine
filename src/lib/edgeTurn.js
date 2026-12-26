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
 * TURN 0 IS THE EDGE EVERY PAPER HAD BEFORE; the dark band's first edge has a bare notch in its foot, so where the turn is 0 a reader gets a twelfth
 * measured band in its place (`sheetTurn`). In the test builds (MODE `test` and `e2e`, the browser specs' own) every number is 0 unless a
 * test opens the door `window.__sfEdgeTurn` before the page loads: a number, or a number a kind (`{ ribbon: 3 }`), or 'live' for what a
 * reader gets. No other build has the door, and nothing here asks whether a person or a program drives the browser.
 */
import { fnv, paperOffsets } from '../design/paperNumber.js';

/** How many px along its own noise the ribbon's head moves with each turn (measured: scripts/generate-edge-turns.mjs). */
export const RIBBON_STEP = 390;

/** The document's four turns, for a reader. */
const site = /** @type {Record<string, number>} */ ({});
let left = Math.floor(performance.timeOrigin / 1000), sum = 0;
for (const kind of ['page', 'ribbon', 'dossier', 'mark']) { sum += left % 12; left = Math.floor(left / 12); site[kind] = sum % 12; }

/** What a test asks for; undefined: what a reader gets. */
const asked = () => {
  const door = typeof window === 'undefined' ? 0 : /** @type {any} */ (window).__sfEdgeTurn ?? 0;
  return door === 'live' ? undefined : typeof door === 'number' ? { page: door, ribbon: door, dossier: door, mark: door } : door;
};
/** The door stands in the tests' own builds alone; every other build carries none of it. */
const test = () => (import.meta.env.MODE === 'e2e' || import.meta.env.MODE === 'test' ? asked() : undefined);

/** The number of one kind: the document's turn, or (`own`: a settlement's address) that settlement's own, always the same.
 *  @param {string} kind @param {string} [own] @returns {number} */
export const edgeTurn = (kind, own) => (test() ? test()[kind] ?? 0 : own ? fnv(`${own}:${kind}`) % 12 : site[kind]);

/** The address of a saved settlement. @param {string | number} id */
export const savedAt = (id) => ({ pathname: `/settlements/${encodeURIComponent(id)}`, search: '' });

/** The settlements saved from a draft since this document was loaded (store/settlementSliceHelpers.js, where every save of one lands): they
 *  keep the draft's edge until the next load, so no edge changes under a reader's eyes. */
const saved = new Set();
/** @param {string | number} id */
export const keepEdge = (id) => { saved.add(savedAt(id).pathname); };

/** The settlement an address stands for: `/settlements/<id>` (its previews too) or `/gallery/<slug>` (also written `?slug=`); undefined for
 *  none. @param {{ pathname: string, search: string }} at @returns {string | undefined} */
export const settlementAt = ({ pathname, search }) => /^\/(settlements|gallery)\/[^/?]+/.exec(pathname + search.replace(/^.*[?&]slug=([^&]+).*/, '/$1'))?.[0];

/** A settlement's sheet: the address its edges are dealt from, and `id`, whose number they take (none: a draft, which takes the document's turn
 *  and Forge's address). @param {{ pathname: string, search: string }} at */
function sheetAt(at) {
  const own = settlementAt(at), draft = saved.has(own);
  return { address: draft ? '/forge' : own || at.pathname, id: draft ? undefined : own };
}

/** Four offsets as the wrapper's own properties. @param {string} name @param {string} address @param {number} turn @param {boolean} [sheet] */
const offsets = (name, address, turn, sheet) => Object.fromEntries(Object.entries(paperOffsets(address, turn, sheet)).map(([side, px]) => [`--${name}-o${side}`, `${px}px`]));

/** The edge of a paper the pages have in common: a page's, by its address, or one that stands inside a page (a pop-up, the page of a shared
 *  settlement that is gone), by its own name. @param {string} name */
export const paperEdge = (name) => offsets('paper', name, edgeTurn('page'));

/** What the painted wrapper carries (src/styles/siteWash.css): the ribbon's shift on every page; where the page stands on paper, its four
 *  offsets; on a settlement's page the bookmark's four as well. `dossier`: a settlement stands on the page.
 *  @param {{ pathname: string, search: string }} at @param {boolean} paper @param {boolean} dossier */
export function edgeStyle(at, paper, dossier) {
  const { address, id } = sheetAt(at);
  // where a sheet's number is 0 a reader's stands inside the measured rooms too: what an address gives by itself was never measured
  const dealt = (/** @type {string} */ kind) => edgeTurn(kind, id) || (test() ? 0 : 12);
  return { '--ribbon-x': `${edgeTurn('ribbon') * RIBBON_STEP}px`,
    ...(paper && (dossier ? { ...offsets('paper', address, dealt('dossier'), true), ...offsets('mark', address, dealt('mark')) } : paperEdge(at.pathname))) };
}
/** THE SIDE OF THE SKIN A PAPER LIES ON (the owner's order of 2026-12-26), by the number its head is dealt: the hair side or the flesh side. A page takes
 *  another as it takes another edge, and a saved settlement keeps its own. @param {Record<string, string>} worn what `edgeStyle` answers */
export const skinSide = (worn) => (parseInt(worn['--paper-ot'], 10) % 2 ? 'flesh' : 'hair');
/** The number of a settlement's sheet, its paper's and its dark band's, one and the same: of the one saved as `id`, where its page stands on
 *  Forge's address (generate/SavedOnCreate.jsx), or of the one at the window's address; for a reader 12 where it is 0 (this file's head).
 *  @param {string | number | null} [id] */
export const sheetTurn = (id) => (typeof window === 'undefined' ? 0 : edgeTurn('dossier', sheetAt(id == null ? window.location : savedAt(id)).id) || (test() ? 0 : 12));
