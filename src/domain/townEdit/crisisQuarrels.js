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
 * WHAT WENT WITH A POWER MEANWHILE (peaceEnds.js; `townPlaces.goneQuarrels`, whose reader and writer stand here, for both files keep it):
 * when the crisis leaves, what that crisis brought leaves that memory too, and so does a conflict it had passed into; and a conflict of
 * before the crisis that cannot come back only because its power is away is handed on to that memory, to come back with its power.
 *
 * WHICH CRISIS: the one that came last of those that stand. One that leaves from under later ones goes by the working as before, and each
 * later one keeps its list with that crisis's part taken out of it, and without what stood under it and ended since: a conflict its
 * maker took out under a later crisis (or made peace across, or gave another power) is in no list any more, so no crisis gives it back. A crisis the record remembers nothing of (the settlement was born under
 * it, or the save is older than this memory) goes by the working as before, and what later ones kept under it is forgotten, for it was kept
 * of a settlement in that crisis.
 * Why this way and not the whole record's way back (firstPlace.js, `_config.crisisWas`): that one is sealed on the whole record, so any change
 * in between breaks it, and it brings nothing back of a settlement changed in between. This one holds for a settlement of any seat law.
 * Draw-free. Nothing here reads the store, the browser, the network or a clock.
 * @enforced-by tests/domain/townEdit/crisisQuarrels.test.js
 */
import { CARD_KINDS } from '../display/cardKinds.js';
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { nameOf } from '../rulingPower.js';
import { GRID_POWER_OF_ROW } from '../seat/majorPowers.js';
import { newNamesOf } from './houseKept.js';
import { isMakersQuarrel, issuesOfCrisis } from './setQuarrel.js';

/** @typedef {import('./setQuarrel.js').Rec} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {{ type: string, was: Rec[], under?: Rec[], aside?: Rec[], cards?: Array<[string, string]> }} Kept what one crisis keeps; `cards`: for a kept conflict renamed here by another size, the id its card has by now and the id it had when it was kept; `aside`: until its list is noted anew, the conflicts that came by another road and are none of its own */

/** The memory's key in `townPlaces`. */
export const CRISIS_QUARRELS = 'crisisQuarrels';

/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
/** A conflict's two powers, unordered (houseWorking.js :: quarrelKey). @param {Rec} c */
const pairOf = (c) => (Array.isArray(c.parties) && c.parties.length === 2 ? c.parties.map(String).sort().join('\u0000') : '');
/** The conflicts of a record, from the home that holds them. @param {Rec | null | undefined} s @returns {Rec[]} */
const quarrelsOf = (s) => list(Array.isArray(s?.conflicts) ? s?.conflicts : s?.powerStructure?.conflicts);
/** What the record keeps, for the crises it holds. @param {Rec | null | undefined} s @returns {Kept[]} */
export const keptQuarrelsOf = (s) => list(s?.townPlaces?.[CRISIS_QUARRELS]).map((m) => ({ type: String(m.type), was: list(m.was), ...(Array.isArray(m.under) ? { under: list(m.under) } : {}), ...(Array.isArray(m.aside) ? { aside: list(m.aside) } : {}), ...(Array.isArray(m.cards) ? { cards: m.cards } : {}) }));

/** A conflict by its two powers and its issue (and its own id, where it has one), so that a power's new name is followed as in a conflict itself. @param {Rec} c @returns {Rec} */
const markOf = (c) => ({ ...(c.id == null ? {} : { id: c.id }), parties: structuredClone(c.parties), issue: c.issue });
/** The names of a record's powers. @param {Rec | null | undefined} s @returns {Set<string>} */
const powersOf = (s) => new Set(list(s?.powerStructure?.factions).map((f) => String(nameOf(f))));
/** The crises a record holds, by type. @param {Rec | null | undefined} s @returns {string[]} */
const crisesOf = (s) => list(Array.isArray(s?.stress) ? s?.stress : [s?.stress]).map((e) => String(e.type ?? '')).filter(Boolean);

/**
 * THE NAME A KEPT POWER BEARS TODAY, for each power some kept conflicts name that is no power of the place under that name: the name its
 * maker gave it since (houseKept.js :: newNamesOf); else the name of the row that is the same power at another size, where one stands
 * (the Elders of a village are the Officials of a town; the Manor, the Gentry, the Nobility: seat/majorPowers.js). A change of size
 * renames only the powers that stand (placeChange.js, which lays those names on the memory itself: `quarrelsRenamed`); a power that is
 * away has no row to be renamed by, and comes back under whichever of its names the place gives it. One that is away under every name
 * keeps the name it was kept by. @param {Rec | null | undefined} settlement @param {Rec[]} quarrels @returns {Map<string, string>}
 */
function todaysNames(settlement, quarrels) {
  const [renamed, stands] = [newNamesOf(settlement ?? {}), powersOf(settlement)];
  /** @type {Map<string, string>} */
  const sameAt = new Map();
  for (const name of stands) if (Object.hasOwn(GRID_POWER_OF_ROW, name) && !sameAt.has(GRID_POWER_OF_ROW[name])) sameAt.set(GRID_POWER_OF_ROW[name], name);
  /** @type {Map<string, string>} */
  const out = new Map();
  for (const name of new Set(quarrels.flatMap((c) => (Array.isArray(c?.parties) ? c.parties.map(String) : [])))) {
    if (stands.has(name)) continue;
    const now = renamed.get(name) ?? (Object.hasOwn(GRID_POWER_OF_ROW, name) ? sameAt.get(GRID_POWER_OF_ROW[name]) : undefined);
    if (now !== undefined && now !== name) out.set(name, now);
  }
  return out;
}

/** The key in `townPlaces` of the conflicts that went with a power (peaceEnds.js). */
export const GONE_QUARRELS = 'goneQuarrels';
/**
 * @typedef {{ was: Rec, at: number, card: string, now?: Rec, wants?: Array<{ id: string, was: unknown, now?: unknown }>, who?: Array<string | null> }} Gone one conflict
 *   that went with a power: `was` as it stood, `at` its place in the list when its step began, `card` the id its card had then, `now` the
 *   conflict it passed into (two powers and issue), `wants` the wants that spoke of it, each as it was and, from the next step on, as
 *   its going dealt it; `who`, where its lost power held the seat: the two people who stood for its sides then (it follows the seat)
 */
/** A kept entry read from the record. @param {Rec} m @returns {Gone} */
const goneOf = (m) => ({ was: m.was, at: Number(m.at) || 0, card: String(m.card ?? CARD_KINDS.conflict.idOf(m.was)), ...(m.now ? { now: m.now } : {}), ...(Array.isArray(m.wants) && m.wants.length ? { wants: m.wants } : {}), ...(Array.isArray(m.who) ? { who: m.who } : {}) });
/**
 * What the record keeps of the conflicts that went with a power, by the names its powers bear today (`todaysNames`).
 * @param {Rec | null | undefined} s @returns {Gone[]}
 */
export function goneQuarrelsOf(s) {
  const kept = list(s?.townPlaces?.[GONE_QUARRELS]).filter((m) => m.was && typeof m.was === 'object').map(goneOf);
  const names = kept.length ? todaysNames(s, kept.flatMap((m) => [m.was, ...(m.now ? [m.now] : [])])) : new Map();
  if (!names.size) return kept;
  return kept.map((m) => renamedEntry(m, (stand) => { for (const [old, now] of names) applyFactionRenameToSettlement(stand, old, now); }));
}
/**
 * One kept entry with its powers renamed: the conflict, what it passed into, and the wants kept with it, which name the other side in
 * their words and their aim (the site's own rename, as a person's want takes a power's new name). @param {Gone} m
 * @param {(stand: Rec) => void} rename renames a record in place @returns {Gone}
 */
function renamedEntry(m, rename) {
  const wants = m.wants ?? [];
  const stand = { conflicts: structuredClone([m.was, ...(m.now ? [m.now] : [])]),
    npcs: structuredClone(wants.flatMap((w) => [{ id: `${w.id}:was`, goal: w.was }, ...('now' in w ? [{ id: `${w.id}:now`, goal: w.now }] : [])])) };
  rename(stand);
  let at = 0;
  const next = wants.map((w) => ({ ...w, was: stand.npcs[at++].goal, ...('now' in w ? { now: stand.npcs[at++].goal } : {}) }));
  return { ...m, was: stand.conflicts[0], ...(m.now ? { now: stand.conflicts[1] } : {}), ...(wants.length ? { wants: next } : {}) };
}
/** That memory written, or taken out where it is empty. @param {Rec} s written in place @param {Gone[]} kept */
export function goneQuarrelsKept(s, kept) {
  const { [GONE_QUARRELS]: _was, ...rest } = s.townPlaces ?? {};
  const next = kept.length ? { ...rest, [GONE_QUARRELS]: kept } : rest;
  if (JSON.stringify(next) === JSON.stringify(s.townPlaces ?? {})) return;
  if (Object.keys(next).length) s.townPlaces = next; else delete s.townPlaces;
}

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
  const key = (/** @type {Rec} */ c) => `${pairOf(c)}\u0001${String(c.issue)}`;
  // a list noted anew (a crisis left from under this one) leaves out what came by another road: that is none of this crisis's own
  write(next, kept.map((m) => {
    if (m.under) return m;
    const aside = new Set(byTodaysNames(after, m.aside ?? []).map(key));
    const { aside: _was, ...rest } = m;
    return { ...rest, under: quarrelsOf(after).filter((c) => !aside.has(key(c))).map(markOf) };
  }));
  return next;
}

/**
 * Conflicts of another moment by the names their powers bear today (`todaysNames`): the kept ones, and for the save the ones that stood
 * before a step (peaceEnds.js :: quarrelCardsMoved). @param {Rec | null | undefined} settlement @param {Rec[]} was @returns {Rec[]}
 */
export function byTodaysNames(settlement, was) {
  const stand = { conflicts: structuredClone(was) };
  for (const [old, now] of todaysNames(settlement, stand.conflicts)) applyFactionRenameToSettlement(stand, old, now);
  return stand.conflicts;
}

/**
 * A POWER GOES BY ANOTHER NAME (a change of size renames powers and keeps no former name): the kept conflicts follow, by the site's own
 * rename. @param {Rec} settlement written in place @param {string} old @param {string} now
 */
export function quarrelsRenamed(settlement, old, now) {
  const named = (/** @type {Rec[]} */ quarrels) => { const stand = { conflicts: structuredClone(quarrels) }; applyFactionRenameToSettlement(stand, old, now); return stand.conflicts; };
  const kept = keptQuarrelsOf(settlement);
  const idOf = (/** @type {Rec} */ c) => String(CARD_KINDS.conflict.idOf(c));
  const next = kept.map((m) => {
    const was = named(m.was);
    // the id a kept conflict's card had when it was kept is remembered, for what its maker marked on it stands there
    const cards = new Map((m.cards ?? []).map(([now_, first]) => [now_, first]));
    m.was.forEach((c, i) => { const [then, here] = [idOf(c), idOf(was[i])]; if (then !== here) { cards.set(here, cards.get(then) ?? then); cards.delete(then); } });
    return { ...m, was, ...(m.under ? { under: named(m.under) } : {}), ...(cards.size ? { cards: [...cards] } : {}) };
  });
  if (JSON.stringify(next) !== JSON.stringify(kept)) write(settlement, next);
  // and the conflicts that went with a power: the same names; the id their card had stays as it was
  const gone = list(settlement.townPlaces?.[GONE_QUARRELS]).map(goneOf);
  const again = gone.map((m) => renamedEntry(m, (stand) => { applyFactionRenameToSettlement(stand, old, now); }));
  if (JSON.stringify(again) !== JSON.stringify(gone)) goneQuarrelsKept(settlement, again);
}


/**
 * THE CONFLICTS WITHOUT ONE CRISIS: of a list that stands, and what that crisis kept, each conflict asked on its own (this file's head).
 * @param {Rec} settlement the record as the step leaves it: its powers, and what its maker chose @param {Rec[]} now @param {Kept} memory
 * @param {{ leaves?: ReadonlySet<string>, standing?: ReadonlyArray<string>, whoever?: boolean, gone?: Gone[] }} [opts] `leaves`: the powers
 *   that leave in this very step; `standing`: the crises that stand on; `whoever`: asked of a kept list while a later crisis stands still,
 *   which may hold a power away that comes back with its end, so no conflict is kept out for want of a power; `gone`: what went with a power
 * @returns {{ conflicts: Rec[], away: Array<{ was: Rec, at: number }>, brought: (c: Rec) => boolean, goesWithIt: (c: Rec) => boolean }} the
 *   list; the conflicts of before the crisis that are kept out only because a power is away, each with its place; whether the crisis
 *   brought a conflict; and whether a conflict that stands leaves with the crisis (it brought it, or what it passed out of)
 */
function without(settlement, now, memory, { leaves = new Set(), standing = [], whoever = false, gone = [] } = {}) {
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
  const ofItsMatter = (/** @type {Rec} */ c) => its.has(String(c.issue)) && !others.has(String(c.issue));
  const brought = (/** @type {Rec} */ c) => !before0.has(matterOf(c)) && (under.has(matterOf(c)) || ofItsMatter(c));
  // one that passed with the seat is the conflict it was: it stood before the crisis, or the crisis brought it, as that one did
  const passedFrom = new Map(gone.filter((m) => m.now).map((m) => [matterOf(/** @type {Rec} */ (m.now)), m.was]));
  const firstOf = (/** @type {Rec} */ c) => passedFrom.get(matterOf(c)) ?? c;
  const stoodBefore = (/** @type {Rec} */ c) => before0.has(matterOf(c)) || before0.has(matterOf(firstOf(c)));
  const ofTheCrisis = (/** @type {Rec} */ c) => under.has(matterOf(c)) || under.has(matterOf(firstOf(c))) || ofItsMatter(c);
  // what went with a power and is kept for its return is not gone by its maker's hand: it is neither brought back here nor forgotten
  const keptAway = new Set(gone.map((m) => matterOf(m.was)));
  // of today's: the maker's own, those that stood before the crisis, and those that came since by another road over a matter not the crisis's
  const staying = now.filter((c) => !goes(c) && (makers(c) || stoodBefore(c) || !ofTheCrisis(c)));
  // an issue is taken by a conflict that came since; one that stood beside it before the crisis, over the same issue, is not in its way
  const [pairs, issues] = [new Set(staying.map(pairOf)), new Set(staying.filter((c) => !before0.has(matterOf(c))).map((c) => String(c.issue)))];
  /** @type {Rec[]} */
  const out = [];
  /** @type {Array<{ was: Rec, at: number }>} */
  const away = [];
  for (const [at, old] of was.entries()) {
    const here = staying.find((c) => matterOf(c) === matterOf(old));
    if (here) { out.push(makers(here) ? here : old); continue; }
    if (keptAway.has(matterOf(old)) || goes(old) || under.has(matterOf(old)) || pairs.has(pairOf(old)) || issues.has(String(old.issue))) continue;
    if (!mayComeBack(old)) { if (two(old)) away.push({ was: old, at }); continue; }
    out.push(old);
  }
  for (const c of staying) if (!out.some((x) => matterOf(x) === matterOf(c))) out.push(c);
  return { conflicts: out, away, brought, goesWithIt: (c) => !makers(c) && !stoodBefore(c) && ofTheCrisis(c) };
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
  const standing = crisesOf(settlement).filter((t) => t !== type);
  const key = (/** @type {Rec} */ c) => `${pairOf(c)}\u0001${String(c.issue)}`;
  /** The two homes set to a list, with the lines for what moved. @param {Rec[]} out @param {DeltaLine[]} lines */
  const lay = (out, lines) => {
    const same = (/** @type {unknown} */ home) => JSON.stringify(home) === JSON.stringify(out);
    if (Array.isArray(settlement.conflicts) && !same(settlement.conflicts)) settlement.conflicts = structuredClone(out);
    if (Array.isArray(settlement.powerStructure?.conflicts) && !same(settlement.powerStructure.conflicts)) settlement.powerStructure = { ...settlement.powerStructure, conflicts: structuredClone(out) };
    if (Array.isArray(settlement.conflicts) && JSON.stringify(settlement.conflicts) !== JSON.stringify(before.conflicts)) lines.push({ op: 'change', thing: { kind: 'part', name: 'conflicts' }, cause });
    if (Array.isArray(settlement.powerStructure?.conflicts) && JSON.stringify(settlement.powerStructure.conflicts) !== JSON.stringify(before.powerStructure?.conflicts)) lines.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'conflicts', cause });
    return lines;
  };
  if (at < 0 || at < all.length - 1 || last !== type) {
    // IT GOES BY THE WORKING, as before: the record remembers nothing of it (the settlement was born under it, or the save is older than
    // this memory), or it leaves from under later ones.
    /** @type {Kept} */
    const memory = at < 0 ? { type, was: [], under: [] } : all[at];
    if (at < 0 && all.length) write(settlement, []); // what the later ones kept was kept of a settlement in this crisis
    if (at >= 0) {
      // Each later one keeps its list with this crisis's part taken out of it; the last of them notes at the step's end which conflicts
      // stand under it now, for the working has chosen them again
      const part = (/** @type {Rec[]} */ quarrels) => without(settlement, quarrels, memory, { standing, whoever: true }).conflicts;
      // WHAT STOOD UNDER A LATER CRISIS AND ENDED SINCE is in no list: of a middle one, what the next crisis did not find standing; of the
      // last one, what does not stand as this step begins. Else the next crisis to leave would take it for one that crisis took out.
      const today = (/** @type {Rec[]} */ quarrels) => new Set(byTodaysNames(settlement, quarrels).map(key));
      const rest = all.slice(at + 1);
      const later = rest.map((m, i) => {
        const lastOne = i === rest.length - 1;
        const stoodUnder = today(m.under ?? []);
        const alive = lastOne ? new Set(quarrelsOf(before).map(key)) : today(rest[i + 1].was);
        const ended = new Set([...stoodUnder].filter((k) => !alive.has(k)));
        const was = part(m.was).filter((c) => !ended.has(key(byTodaysNames(settlement, [c])[0])));
        // WHAT CAME BY ANOTHER ROAD while the last one stood (it stands as this step begins, and neither stood under that crisis when
        // it came nor before it) is none of its own: it is left out when its list is noted anew, so it does not go with that crisis
        const own = new Set([...stoodUnder, ...today(m.was)]);
        // (and what is kept of a power that is away is no conflict of this crisis's when the working draws it again)
        // (the ids the kept conflicts' cards had go on with the lists they are in: this one's and the leaving crisis's)
        const cards = [...new Map([...(memory.cards ?? []), ...(m.cards ?? [])])];
        const aside = lastOne ? [...quarrelsOf(before).filter((c) => !own.has(key(c))), ...goneQuarrelsOf(settlement).map((g) => g.was).filter((c) => !own.has(key(c)))].map(markOf) : [];
        return { type: m.type, was: structuredClone(was), ...(!lastOne && m.under ? { under: part(m.under).map(markOf) } : {}), ...(aside.length ? { aside } : {}), ...(cards.length ? { cards } : {}) };
      });
      write(settlement, [...all.slice(0, at), ...(later.length && later[later.length - 1].type === last ? later : [])]);
    }
    // WHAT THIS CRISIS BROUGHT IS GONE WITH IT, here too: a conflict of its own that the working left standing (one that had passed
    // with the seat is no conflict of the working's to move) leaves both homes, and what it brought and went with a power meanwhile
    // leaves that memory. Of a crisis nothing is kept of, what it brought is known by its own matters alone.
    const gone = goneQuarrelsOf(settlement);
    const { brought, goesWithIt } = without(settlement, [], memory, { standing, whoever: true, gone });
    goneQuarrelsKept(settlement, gone.filter((m) => !brought(m.was)));
    const left = quarrelsOf(settlement);
    const out = left.filter((c) => !goesWithIt(c));
    // the working's own choice is told by the step that asked; only what is taken out here is told here
    const lines = out.length < left.length ? lay(out, []) : [];
    return at < 0 && !all.length && !lines.length && JSON.stringify(settlement.townPlaces ?? null) === JSON.stringify(before.townPlaces ?? null) ? [] : [{ ...TOLD, cause }, ...lines];
  }
  write(settlement, all.slice(0, at));
  const there = powersOf(settlement);
  const leaves = new Set([...powersOf(before)].filter((name) => !there.has(name)));
  const gone = goneQuarrelsOf(settlement);
  const { conflicts: out, away, brought } = without(settlement, quarrelsOf(before), all[at], { leaves, standing, gone });
  // WHAT WENT WITH A POWER: what this crisis brought is forgotten there; what stood before it and waits only for its power is handed on
  // (as it stood before the crisis, word for word, where the working under the crisis had named its two powers the other way round).
  // ONE THAT HAD PASSED WITH THE SEAT INTO A CONFLICT THAT LEAVES NOW (its new holder was the crisis's own power) waits for its powers
  // as one that ended: what it passed into is gone by the crisis's hand, not by its maker's
  const stays = new Set(out.map(key));
  const first = new Map(byTodaysNames(settlement, all[at].was).map((c) => [key(c), c]));
  const keeps = gone.filter((m) => !brought(m.was)).map((m) => {
    const was = first.has(key(m.was)) ? structuredClone(/** @type {Rec} */ (first.get(key(m.was)))) : m.was;
    const { now, ...rest } = m;
    return now && stays.has(key(now)) ? { ...m, was } : { ...rest, was };
  });
  goneQuarrelsKept(settlement, [...keeps, ...away.map((m) => ({ was: structuredClone(m.was), at: m.at, card: String(CARD_KINDS.conflict.idOf(m.was)) }))]);
  return lay(out, [{ ...TOLD, cause }]);
}
