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
 *   - one the crisis brought leaves with it, unless its maker chose it; so does one that was drawn later under the crisis over a matter of
 *     that crisis (the forge's own table of what a crisis opens), unless another crisis that stands opens the same matter; one that came
 *     since by another road over any other matter stays;
 *   - a conflict goes for want of a power only where that power leaves in this very step, the maker's own too; none comes back whose
 *     power does not stand; a power renamed meanwhile is read by its name of today (a maker's name: houseKept.js :: newNamesOf; another
 *     size's name: laid on the memory by the change of size itself, `quarrelsRenamed`).
 * The ranks, the notes between the powers and the cards are laid on the conflicts at the step's end, as after every step (door.js).
 *
 * WHICH CRISIS: the one that came last of those that stand. One that leaves from under later ones goes by the working as before, and each
 * later one keeps its list with that crisis's part taken out of it. A crisis the record remembers nothing of (the settlement was born under
 * it, or the save is older than this memory) goes by the working as before, and what later ones kept under it is forgotten, for it was kept
 * of a settlement in that crisis.
 * Why this way and not the whole record's way back (firstPlace.js, `_config.crisisWas`): that one is sealed on the whole record, so any change
 * in between breaks it, and it brings nothing back of a settlement changed in between. This one holds for a settlement of any seat law.
 * Draw-free. Nothing here reads the store, the browser, the network or a clock.
 * @enforced-by tests/domain/townEdit/crisisQuarrels.test.js
 */
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { nameOf } from '../rulingPower.js';
import { newNamesOf } from './houseKept.js';
import { isMakersQuarrel, issuesOfCrisis } from './setQuarrel.js';

/** @typedef {import('./setQuarrel.js').Rec} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {{ type: string, was: Rec[], under?: Rec[] }} Kept what one crisis keeps */

/** The memory's key in `townPlaces`. */
export const CRISIS_QUARRELS = 'crisisQuarrels';

/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
/** A conflict's two powers, unordered (houseWorking.js :: quarrelKey). @param {Rec} c */
const pairOf = (c) => (Array.isArray(c.parties) && c.parties.length === 2 ? c.parties.map(String).sort().join('\u0000') : '');
/** The conflicts of a record, from the home that holds them. @param {Rec | null | undefined} s @returns {Rec[]} */
const quarrelsOf = (s) => list(Array.isArray(s?.conflicts) ? s?.conflicts : s?.powerStructure?.conflicts);
/** What the record keeps, for the crises it holds. @param {Rec | null | undefined} s @returns {Kept[]} */
export const keptQuarrelsOf = (s) => list(s?.townPlaces?.[CRISIS_QUARRELS]).map((m) => ({ type: String(m.type), was: list(m.was), ...(Array.isArray(m.under) ? { under: list(m.under) } : {}) }));

/** A conflict by its two powers and its issue (and its own id, where it has one), so that a power's new name is followed as in a conflict itself. @param {Rec} c @returns {Rec} */
const markOf = (c) => ({ ...(c.id == null ? {} : { id: c.id }), parties: structuredClone(c.parties), issue: c.issue });
/** The names of a record's powers. @param {Rec | null | undefined} s @returns {Set<string>} */
const powersOf = (s) => new Set(list(s?.powerStructure?.factions).map((f) => String(nameOf(f))));
/** The crises a record holds, by type. @param {Rec | null | undefined} s @returns {string[]} */
const crisesOf = (s) => list(Array.isArray(s?.stress) ? s?.stress : [s?.stress]).map((e) => String(e.type ?? '')).filter(Boolean);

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
  write(next, kept.map((m) => (m.under ? m : { ...m, under: quarrelsOf(after).map(markOf) })));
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
 * A POWER GOES BY ANOTHER NAME (a change of size renames powers and keeps no former name): the kept conflicts follow, by the site's own
 * rename. @param {Rec} settlement written in place @param {string} old @param {string} now
 */
export function quarrelsRenamed(settlement, old, now) {
  const named = (/** @type {Rec[]} */ quarrels) => { const stand = { conflicts: structuredClone(quarrels) }; applyFactionRenameToSettlement(stand, old, now); return stand.conflicts; };
  const kept = keptQuarrelsOf(settlement);
  const next = kept.map((m) => ({ ...m, was: named(m.was), ...(m.under ? { under: named(m.under) } : {}) }));
  if (JSON.stringify(next) !== JSON.stringify(kept)) write(settlement, next);
  // and the conflicts that went with a power (peaceEnds.js, `townPlaces.goneQuarrels`): the same memory, the same names
  const gone = list(settlement.townPlaces?.goneQuarrels);
  const again = gone.map((m) => ({ ...m, power: m.power === old ? now : m.power, was: named([m.was])[0], ...(m.now ? { now: named([m.now])[0] } : {}) }));
  if (JSON.stringify(again) !== JSON.stringify(gone)) settlement.townPlaces = { ...settlement.townPlaces, goneQuarrels: again };
}

/**
 * THE CONFLICTS WITHOUT ONE CRISIS: of a list that stands, and what that crisis kept, each conflict asked on its own (this file's head).
 * @param {Rec} settlement the record as the step leaves it: its powers, and what its maker chose @param {Rec[]} now @param {Kept} memory
 * @param {{ leaves?: ReadonlySet<string>, standing?: ReadonlyArray<string>, whoever?: boolean }} [opts] `leaves`: the powers that leave in
 *   this very step; `standing`: the crises that stand on; `whoever`: asked of a kept list while a later crisis stands still, which may hold
 *   a power away that comes back with its end, so no conflict is kept out for want of a power
 * @returns {Rec[]}
 */
function without(settlement, now, memory, { leaves = new Set(), standing = [], whoever = false } = {}) {
  const powers = powersOf(settlement);
  const two = (/** @type {Rec} */ c) => Array.isArray(c.parties) && c.parties.length === 2;
  const goes = (/** @type {Rec} */ c) => !two(c) || c.parties.some((/** @type {unknown} */ name) => leaves.has(String(name)));
  const mayComeBack = (/** @type {Rec} */ c) => two(c) && (whoever || c.parties.every((/** @type {unknown} */ name) => powers.has(String(name))));
  const makers = isMakersQuarrel(settlement);
  const was = byTodaysNames(settlement, memory.was);
  // a conflict is known here by its two powers, whichever is named first, and its issue: a working names the same two the other way round
  const matterOf = (/** @type {Rec} */ c) => `${pairOf(c)}\u0001${String(c.issue)}`;
  const [before0, under] = [new Set(was.map(matterOf)), new Set(byTodaysNames(settlement, memory.under ?? []).map(matterOf))];
  // a matter of this crisis, which no crisis that stands on opens
  const its = issuesOfCrisis(memory.type);
  const others = new Set(standing.filter((type) => type !== memory.type).flatMap((type) => [...issuesOfCrisis(type)]));
  const ofTheCrisis = (/** @type {Rec} */ c) => under.has(matterOf(c)) || (its.has(String(c.issue)) && !others.has(String(c.issue)));
  // of today's: the maker's own, those that stood before the crisis, and those that came since by another road over a matter not the crisis's
  const staying = now.filter((c) => !goes(c) && (makers(c) || before0.has(matterOf(c)) || !ofTheCrisis(c)));
  const [pairs, issues] = [new Set(staying.map(pairOf)), new Set(staying.map((c) => String(c.issue)))];
  /** @type {Rec[]} */
  const out = [];
  for (const old of was) {
    const here = staying.find((c) => matterOf(c) === matterOf(old));
    if (here) { out.push(makers(here) ? here : old); continue; }
    if (!mayComeBack(old) || goes(old) || under.has(matterOf(old)) || pairs.has(pairOf(old)) || issues.has(String(old.issue))) continue;
    out.push(old);
  }
  for (const c of staying) if (!out.some((x) => matterOf(x) === matterOf(c))) out.push(c);
  return out;
}

/**
 * A CRISIS LEAVES: the conflicts it kept come back, each on its own (this file's head). Asked in the crisis's own step, once the powers
 * that leave with it are gone and before the words the crisis left are dealt again, so that a want is dealt of the conflicts that stand.
 * @param {Rec} settlement the record the step leaves, written in place @param {string} type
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
  const standing = crisesOf(settlement).filter((t) => t !== type);
  if (at < all.length - 1 || last !== type) {
    // IT LEAVES FROM UNDER LATER ONES, by the working as before. Each later one keeps its list with this crisis's part taken out of it; the
    // last of them notes at the step's end which conflicts stand under it now, for the working has chosen them again
    const part = (/** @type {Rec[]} */ quarrels) => without(settlement, quarrels, all[at], { standing, whoever: true });
    const later = all.slice(at + 1).map((m, i, rest) => ({ type: m.type, was: structuredClone(part(m.was)), ...(i < rest.length - 1 && m.under ? { under: part(m.under).map(markOf) } : {}) }));
    write(settlement, [...all.slice(0, at), ...(later.length && later[later.length - 1].type === last ? later : [])]);
    return [{ ...TOLD, cause }];
  }
  write(settlement, all.slice(0, at));
  const there = powersOf(settlement);
  const leaves = new Set([...powersOf(before)].filter((name) => !there.has(name)));
  const out = without(settlement, quarrelsOf(before), all[at], { leaves, standing });
  /** @type {DeltaLine[]} */
  const lines = [{ ...TOLD, cause }];
  const same = (/** @type {unknown} */ home) => JSON.stringify(home) === JSON.stringify(out);
  if (Array.isArray(settlement.conflicts) && !same(settlement.conflicts)) settlement.conflicts = structuredClone(out);
  if (Array.isArray(settlement.powerStructure?.conflicts) && !same(settlement.powerStructure.conflicts)) settlement.powerStructure = { ...settlement.powerStructure, conflicts: structuredClone(out) };
  if (Array.isArray(settlement.conflicts) && JSON.stringify(settlement.conflicts) !== JSON.stringify(before.conflicts)) lines.push({ op: 'change', thing: { kind: 'part', name: 'conflicts' }, cause });
  if (Array.isArray(settlement.powerStructure?.conflicts) && JSON.stringify(settlement.powerStructure.conflicts) !== JSON.stringify(before.powerStructure?.conflicts)) lines.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'conflicts', cause });
  return lines;
}
