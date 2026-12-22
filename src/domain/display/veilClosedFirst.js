/**
 * THE HIDE GOES FIRST (LIFT 3, unit H1; the chair's ruling on READER 3's finding of 2026-12-21, amended 22:14 UTC). A share's
 * hides are keyed by names and places that a rename of a power or a regeneration of the people moves. Two pure sets of a share's
 * `gallery_member_overrides`, for the write before such a change and the write after it:
 *
 *   closedSetOf(row, carried)        before: every hide of the row and every hide of the carried set, and only the showings that
 *                                    stand in both
 *   withRowHides(row, before, next)  after: `next` with every hide the row holds, none taken out, whatever set them
 *
 * A hide is a delta written hidden or a person's entry with revealDm false; a showing is a delta written shown or an entry with
 * any other revealDm. Hides stand last in the list, so the list's bound never drops a hide for a showing. Pure: nothing handed in
 * is mutated; `withRowHides` hands `next` back as it came where the row adds nothing.
 * @enforced-by tests/domain/display/veilClosedFirst.test.js
 */
import { VEIL_OVERRIDE_KEY, clampVeilDeltas, readShareVeil, writeShareVeil } from './galleryVeil.js';
import { RUMOR_ADDRESS_PREFIX, liftedRumorIdsOf } from './rumorLift.js';

/** @typedef {Record<string, any>} Rec */
/** @param {unknown} v @returns {v is Rec} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** The stored list, address by address, the last writing winning. @param {unknown} o @returns {Map<string, boolean>} */
const writingsOf = (o) => new Map(clampVeilDeltas(isRec(o) && isRec(o[VEIL_OVERRIDE_KEY]) ? o[VEIL_OVERRIDE_KEY].deltas : null).map((d) => [d.address, d.hidden]));
/** Each person's entry of the overrides. @param {unknown} o @returns {Array<[string, Rec]>} */
const entriesOf = (o) => (isRec(o) ? Object.entries(o).filter((e) => e[0] !== VEIL_OVERRIDE_KEY && isRec(e[1])) : []);
/** An entry's revealDm (undefined where none stands). @param {unknown} o @param {string} key */
const eyeOf = (o, key) => (isRec(o) && isRec(o[key]) ? o[key].revealDm : undefined);
/** @param {Iterable<[string, boolean]>} writings @returns {Array<{ address: string, hidden: boolean }>} */
const showingsThenHides = (writings) => [...writings].map(([address, hidden]) => ({ address, hidden })).sort((a, b) => Number(a.hidden) - Number(b.hidden));

/**
 * @param {unknown} row the row's overrides as they stand @param {unknown} carried the overrides carried across the change
 * @returns {Rec}
 */
export function closedSetOf(row, carried) {
  /** @type {Rec} */
  const base = { ...(isRec(row) ? row : {}) };
  for (const key of new Set([...entriesOf(row), ...entriesOf(carried)].map(([k]) => k))) {
    const [a, b] = [eyeOf(row, key), eyeOf(carried, key)];
    const { revealDm: _eye, ...rest } = isRec(base[key]) ? base[key] : {};
    const eye = a === false || b === false ? { revealDm: false } : a !== undefined && b !== undefined ? { revealDm: a } : {};
    const entry = { ...rest, ...eye };
    if (Object.keys(entry).length) base[key] = entry; else delete base[key];
  }
  if (!readShareVeil(row).marked && !readShareVeil(carried).marked) return base;
  const [r, c] = [writingsOf(row), writingsOf(carried)];
  /** @type {Map<string, boolean>} */
  const out = new Map();
  for (const address of new Set([...r.keys(), ...c.keys()])) {
    if (r.get(address) === true || c.get(address) === true) out.set(address, true);
    else if (r.get(address) === false && c.get(address) === false) out.set(address, false);
  }
  return writeShareVeil(base, showingsThenHides(out));
}

/**
 * @param {unknown} row the row's overrides read just before the write @param {unknown} before the overrides `next` was made from
 * @param {unknown} next @returns {unknown} the overrides to write; a rumour `before` lifts and the row no longer lifts is not lifted
 */
export function withRowHides(row, before, next) {
  const [r, n] = [writingsOf(row), writingsOf(next)];
  const [liftedRow, liftedBefore] = [liftedRumorIdsOf(row), liftedRumorIdsOf(before)];
  const marks = readShareVeil(row).marked && !readShareVeil(next).marked;
  let moved = marks;
  for (const [address, hidden] of [...n]) {
    if (hidden || !address.startsWith(RUMOR_ADDRESS_PREFIX)) continue;
    const id = address.slice(RUMOR_ADDRESS_PREFIX.length);
    if (!liftedRow.has(id) && liftedBefore.has(id)) { n.delete(address); moved = true; }
  }
  for (const [address, hidden] of r) {
    if (!hidden || n.get(address) === true) continue;
    n.delete(address);
    n.set(address, true);
    moved = true;
  }
  const shut = entriesOf(row).filter(([key, entry]) => entry.revealDm === false && eyeOf(next, key) !== false).map(([key]) => key);
  if (!moved && !shut.length) return next;
  /** @type {Rec} */
  const base = { ...(isRec(next) ? next : {}) };
  for (const key of shut) base[key] = { ...(isRec(base[key]) ? base[key] : {}), revealDm: false };
  if (!marks && !readShareVeil(next).marked) return base;
  return writeShareVeil(base, [...n].map(([address, hidden]) => ({ address, hidden })));
}
