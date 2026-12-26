/**
 * store/quarrelMarks.js: THE MARKS GO WITH THE CONFLICT (the chair's order of 2026-12-25). A conflict's card is known by its two powers and
 * its issue, so a conflict that passes with the seat, comes back with its power, or is given back at a crisis's end may stand under another
 * card id than it had (domain/townEdit/peaceEnds.js :: quarrelCardsMoved). What its maker marked on the card, on the whole of it or on one
 * of its fields, is kept on the saved row by that id. Every town page saves through one door (townEditSession.js), and that door asks here:
 *
 *   - BEFORE THE RECORD: over every step of the working copy, each mark at a card id a conflict left is carried to the id it has after the
 *     step, the old one kept (domain/display/veilRename.js :: carryWritingsTo, the carry a power's new name uses), and written first, with
 *     the row read as it stands (store/shareVeilFirst.js :: closeShareFirst). A read or a write that is refused refuses the save, with
 *     nothing written.
 *   - AFTER THE RECORD HAS LANDED: the carried marks are written (shareVeilFirst.js :: writeCarried).
 * With no cloud the carried marks are laid on the store's row once the record has landed. A row with no marks, and a save none of whose
 * steps moved a conflict's card, reads nothing and writes nothing here.
 * Lazy: fetched by the save at its press; it rides no first-paint byte.
 */
import { quarrelCardsMoved } from '../domain/townEdit/peaceEnds.js';
import { carryWritingsTo } from '../domain/display/veilRename.js';
import { servedCardIdSetsOf } from '../domain/display/unseenCaptureIds.js';
import { readShareVeil } from '../domain/display/galleryVeil.js';
import { saves } from '../lib/saves.js';

/**
 * The cards one step moved, as the carry takes them: each id a conflict's card had (its own, and every id it was drawn under) to every id
 * it has after the step. @param {unknown} before @param {unknown} after @returns {Map<string, string[]>} keyed `conflict\u0000<old id>`
 */
export function quarrelMarksMovedBy(before, after) {
  /** @type {Map<string, string[]>} */
  const moved = new Map();
  const moves = quarrelCardsMoved(/** @type {any} */ (before), /** @type {any} */ (after));
  if (!moves.length) return moved;
  const [drawnThen, drawnNow] = [servedCardIdSetsOf(before), servedCardIdSetsOf(after)];
  for (const [from, to] of moves) {
    const news = [to, ...(drawnNow.get(`conflict:${to}`) ?? [])];
    for (const old of [from, ...(drawnThen.get(`conflict:${from}`) ?? [])]) moved.set(`conflict\u0000${old}`, [...new Set([...(moved.get(`conflict\u0000${old}`) ?? []), ...news])]);
  }
  return moved;
}

/**
 * The row's marks carried over every step of a working copy, each step with its own record before and after.
 * @param {unknown} overrides the row's marks @param {unknown} base the record the working copy began from
 * @param {ReadonlyArray<{ town?: { settlement?: unknown } }>} steps oldest first @returns {unknown} the same object where nothing moves
 */
export function quarrelMarksCarried(overrides, base, steps) {
  let before = base;
  let out = overrides;
  for (const step of Array.isArray(steps) ? steps : []) {
    const after = step?.town?.settlement ?? before;
    out = carryWritingsTo(out, quarrelMarksMovedBy(before, after));
    before = after;
  }
  return out;
}

/**
 * @param {() => any} get the store's own reader @param {string | number} saveId @param {{ settlement?: unknown, gallery_member_overrides?: unknown }} row
 *   the saved row as the store holds it @param {ReadonlyArray<{ town?: { settlement?: unknown } }>} steps the working copy's steps
 * @returns {Promise<{ ok: boolean, landed: () => void }>} `ok` false: the save is refused; `landed`: called once the record has landed
 */
export async function marksGoFirst(get, saveId, row, steps) {
  const none = { ok: true, landed: () => {} };
  const overrides = row?.gallery_member_overrides ?? null;
  if (!overrides || !readShareVeil(overrides).deltas.length) return none;
  const carry = (/** @type {unknown} */ o) => quarrelMarksCarried(o, row.settlement, steps);
  if (carry(overrides) === overrides) return none;
  const { closeShareFirst, writeCarried } = await import('./shareVeilFirst.js');
  if (saves.isConfigured !== true) {
    const next = carry(overrides);
    return { ok: true, landed: () => writeCarried(get, saveId, overrides, next, { cloud: false, tag: 'conflict' }) };
  }
  const first = await closeShareFirst(saveId, overrides, carry);
  if (!first.ok) return { ok: false, landed: () => {} };
  return { ok: true, landed: () => { if (first.carried !== overrides) writeCarried(get, saveId, first.closed, first.carried, { cloud: true, tag: 'conflict', record: true }); } };
}
