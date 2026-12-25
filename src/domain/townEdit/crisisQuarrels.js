/**
 * domain/townEdit/crisisQuarrels.js: A CRISIS THAT COMES AND GOES GIVES BACK THE CONFLICTS THERE WERE (the chair's order of 2026-12-25, on a
 * fault the lane of the old reds measured). A crisis that comes moves the conflicts: the working chooses them anew under it. When it left, the
 * working chose again, over people who still stood where the crisis had put them, and the settlement kept another conflict than it had.
 *
 * So a crisis KEEPS the conflicts that stood before it, as an institution that leaves keeps them (houseKept.js): in the record's own memory,
 * `townPlaces.crisisQuarrels`, one entry a crisis in the order they came: `{ type, was, under }`, `was` the conflicts before it, word for word,
 * `under` those that stood once its step had ended, each by its two powers and its issue. No page prints it and it is on no reader's face.
 *
 * WHEN THE CRISIS LEAVES, each conflict is asked on its own, so what the maker did in between stays and what they did not touch comes back:
 *   - a conflict that stood before the crisis and stands still is as it was before, word for word; where its maker chose it meanwhile
 *     (setQuarrel.js :: isMakersQuarrel) it stays as they made it;
 *   - one that stood before it and that the crisis took out comes back, in its old place, unless its two powers quarrel by another hand now,
 *     or its issue is taken;
 *   - one that stood before it, stood under it and is gone since was ended by its maker (deleted, given other powers or another cause, or peace
 *     was made): it is not brought back;
 *   - one the crisis brought leaves with it, unless its maker chose it; one that came since by another road stays;
 *   - no conflict stands whose power is gone; a power its maker renamed meanwhile is read by its name of today (houseKept.js :: newNamesOf).
 * The ranks, the notes between the powers and the cards are laid on the conflicts at the step's end, as after every step (door.js).
 *
 * WHICH CRISIS: the one that came last of those that stand. One that leaves from under a later one goes by the working as before; the one
 * that came next then keeps what the settlement would have without all of them. A crisis the record remembers nothing of (the settlement was
 * born under it, or the save is older than this memory) goes by the working as before, and what later ones kept under it is forgotten, for
 * it was kept of a settlement in that crisis.
 * Why this way and not the whole record's way back (firstPlace.js, `_config.crisisWas`): that one is sealed on the whole record, so any change
 * in between breaks it, and it brings nothing back of a settlement changed in between. This one holds for a settlement of any seat law.
 * Draw-free. Nothing here reads the store, the browser, the network or a clock.
 * @enforced-by tests/domain/townEdit/crisisQuarrels.test.js
 */
import { CARD_KINDS } from '../display/cardKinds.js';
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { nameOf } from '../rulingPower.js';
import { newNamesOf } from './houseKept.js';
import { isMakersQuarrel } from './setQuarrel.js';

/** @typedef {import('./setQuarrel.js').Rec} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {{ type: string, was: Rec[], under?: Rec[] }} Kept what one crisis keeps */

/** The memory's key in `townPlaces`. */
export const CRISIS_QUARRELS = 'crisisQuarrels';

/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const idOf = (/** @type {Rec} */ c) => String(CARD_KINDS.conflict.idOf(c));
/** A conflict's two powers, unordered (houseWorking.js :: quarrelKey). @param {Rec} c */
const pairOf = (c) => (Array.isArray(c.parties) && c.parties.length === 2 ? c.parties.map(String).sort().join('\u0000') : '');
/** The conflicts of a record, from the home that holds them. @param {Rec | null | undefined} s @returns {Rec[]} */
const quarrelsOf = (s) => list(Array.isArray(s?.conflicts) ? s?.conflicts : s?.powerStructure?.conflicts);
/** What the record keeps, for the crises it holds. @param {Rec | null | undefined} s @returns {Kept[]} */
export const keptQuarrelsOf = (s) => list(s?.townPlaces?.[CRISIS_QUARRELS]).map((m) => ({ type: String(m.type), was: list(m.was), ...(Array.isArray(m.under) ? { under: list(m.under) } : {}) }));

/** The memory written, or taken out where it is empty. @param {Rec} settlement written in place @param {Kept[]} kept */
function write(settlement, kept) {
  const { [CRISIS_QUARRELS]: _was, ...rest } = settlement.townPlaces ?? {};
  const next = kept.length ? { ...rest, [CRISIS_QUARRELS]: kept } : rest;
  if (Object.keys(next).length) settlement.townPlaces = next; else delete settlement.townPlaces;
}
const TOLD = Object.freeze({ op: /** @type {const} */ ('change'), thing: Object.freeze({ kind: 'part', name: 'townPlaces' }) });

/**
 * A CRISIS HAS COME: it keeps the conflicts that stood before it. @param {Rec} settlement the record the step leaves, written in place
 * @param {string} type @param {Rec} before the record at the step's start @returns {DeltaLine[]}
 */
export function quarrelsKept(settlement, type, before) {
  const kept = keptQuarrelsOf(settlement).filter((m) => m.type !== type);
  write(settlement, [...kept, { type, was: structuredClone(quarrelsOf(before)) }]);
  return [{ ...TOLD, cause: 'crisis_added' }];
}

/**
 * At the end of the step that brought a crisis: which conflicts stand under it. @param {Rec} after the record with every step's end laid on it
 * @returns {Rec} the same record where no crisis is new
 */
export function quarrelsUnder(after) {
  const kept = keptQuarrelsOf(after);
  if (!kept.some((m) => !m.under)) return after;
  const next = { ...after };
  // by its two powers and its issue (and its own id, where it has one), so that a power's new name is followed as in a conflict itself
  const standing = quarrelsOf(after).map((c) => ({ ...(c.id == null ? {} : { id: c.id }), parties: structuredClone(c.parties), issue: c.issue }));
  write(next, kept.map((m) => (m.under ? m : { ...m, under: standing })));
  return next;
}

/** The kept conflicts by the names their powers bear today. @param {Rec} settlement @param {Rec[]} was @returns {Rec[]} */
function byTodaysNames(settlement, was) {
  const names = newNamesOf(settlement);
  const stand = { conflicts: structuredClone(was) };
  for (const old of new Set(stand.conflicts.flatMap((c) => (Array.isArray(c.parties) ? c.parties.map(String) : [])))) {
    const now = names.get(old);
    if (now !== undefined) applyFactionRenameToSettlement(stand, old, now);
  }
  return stand.conflicts;
}

/**
 * THE CONFLICTS WITHOUT ONE CRISIS: of a list that stands, and what that crisis kept, each conflict asked on its own (this file's head).
 * @param {Rec} settlement the record as the step leaves it: its powers, and what its maker chose @param {Rec[]} now @param {Kept} memory
 * @param {boolean} [whoever] a conflict is kept whatever powers stand today: asked where a later crisis stands still, which may hold a power
 *   away that comes back with its end
 * @returns {Rec[]}
 */
function without(settlement, now, memory, whoever = false) {
  const powers = new Set(list(settlement.powerStructure?.factions).map((f) => String(nameOf(f))));
  const stands = (/** @type {Rec} */ c) => Array.isArray(c.parties) && c.parties.length === 2 && (whoever || c.parties.every((/** @type {unknown} */ name) => powers.has(String(name))));
  const makers = isMakersQuarrel(settlement);
  const was = byTodaysNames(settlement, memory.was);
  const [before0, under] = [new Set(was.map(idOf)), new Set(byTodaysNames(settlement, memory.under ?? []).map(idOf))];
  // of today's: the maker's own, those that stood before the crisis, and those that came since by another road
  const staying = now.filter((c) => stands(c) && (makers(c) || before0.has(idOf(c)) || !under.has(idOf(c))));
  const [pairs, issues] = [new Set(staying.map(pairOf)), new Set(staying.map((c) => String(c.issue)))];
  /** @type {Rec[]} */
  const out = [];
  for (const old of was) {
    if (!stands(old)) continue;
    const here = staying.find((c) => idOf(c) === idOf(old));
    if (here) { out.push(makers(here) ? here : old); continue; }
    if (under.has(idOf(old)) || pairs.has(pairOf(old)) || issues.has(String(old.issue))) continue;
    out.push(old);
  }
  for (const c of staying) if (!out.some((x) => idOf(x) === idOf(c))) out.push(c);
  return out;
}

/**
 * A CRISIS LEAVES: the conflicts it kept come back, each on its own (this file's head). Asked at the end of the crisis's own step, once the
 * powers that leave with it are gone. @param {Rec} settlement the record the step leaves, written in place @param {string} type
 * @param {Rec} before the record at the step's start @param {string} [last] the crisis that came last of those the record held
 * @returns {DeltaLine[]}
 */
export function quarrelsBack(settlement, type, before, last = type) {
  const cause = 'crisis_removed';
  const all = keptQuarrelsOf(before);
  const at = all.findIndex((m) => m.type === type);
  if (!all.length) return [];
  // nothing kept of this one: what the later ones kept was kept of a settlement in this crisis
  if (at < 0) { write(settlement, []); return [{ ...TOLD, cause }]; }
  if (at < all.length - 1 || last !== type) {
    // IT LEAVES FROM UNDER A LATER ONE, by the working as before. The one that came next keeps what the settlement would have without all of
    // them (each crisis's kept list asked in turn, the latest first), and notes at the step's end which conflicts stand under it now; what
    // crises later still kept was kept of a settlement in this one, and is forgotten
    const heir = all[at + 1];
    const bare = all.slice(at).reduceRight((now, memory) => without(settlement, now, memory, true), quarrelsOf(before));
    write(settlement, [...all.slice(0, at), ...(heir && heir.type === last ? [{ type: heir.type, was: structuredClone(bare) }] : [])]);
    return [{ ...TOLD, cause }];
  }
  write(settlement, all.slice(0, at));
  const out = without(settlement, quarrelsOf(before), all[at]);
  /** @type {DeltaLine[]} */
  const lines = [{ ...TOLD, cause }];
  const same = (/** @type {unknown} */ home) => JSON.stringify(home) === JSON.stringify(out);
  if (Array.isArray(settlement.conflicts) && !same(settlement.conflicts)) settlement.conflicts = structuredClone(out);
  if (Array.isArray(settlement.powerStructure?.conflicts) && !same(settlement.powerStructure.conflicts)) settlement.powerStructure = { ...settlement.powerStructure, conflicts: structuredClone(out) };
  if (Array.isArray(settlement.conflicts) && JSON.stringify(settlement.conflicts) !== JSON.stringify(before.conflicts)) lines.push({ op: 'change', thing: { kind: 'part', name: 'conflicts' }, cause });
  if (Array.isArray(settlement.powerStructure?.conflicts) && JSON.stringify(settlement.powerStructure.conflicts) !== JSON.stringify(before.powerStructure?.conflicts)) lines.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'conflicts', cause });
  return lines;
}
