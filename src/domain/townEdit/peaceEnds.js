/**
 * domain/townEdit/peaceEnds.js: PEACE ENDS A CONFLICT (the owner's word of 2026-12-25: a conflict between two powers stems from people at
 * odds in them). Where a maker's step changes or removes ties so that no two people stand at odds across the two powers any more, and
 * two did before the step, the conflict ends: its note between the two powers is taken back first, it leaves both its homes, and the
 * goals that spoke of it are dealt again as when a maker gives a conflict other powers (setQuarrel.js :: quarrelGone).
 *
 * NEVER ENDED: a conflict whose two powers or whose cause the maker chose (setQuarrel.js :: isMakersQuarrel), or one the maker wrote words
 * on; one that had no two people at odds before the step (people made anew); one whose people at odds the step took away (a person removed
 * or ousted: it passes to the next pair at odds, else to the next in rank, by people/pointPeople.js alone); one whose people changed sides
 * while their tie stands. A settlement with no seed deals no goal, so nothing ends there.
 *
 * AND THERE IT STOPS: the places read the conflicts, so they are laid once more without the conflict, and no further. Where those places set
 * two other people at odds across its two powers, the conflict has ended all the same: a birth too leaves powers with people at odds and
 * no conflict between them. A goal in a maker's own words that still names it is told to the maker (`left`).
 *
 * A CONFLICT WHOSE POWER IS GONE ENDS TOO (the chair's word on R82, 2026-12-25; it was kept by its name alone until then): where one of
 * its parties is no longer a power of the place, by whatever change, the conflict ends at that step's end, unless its maker wrote words
 * on it or chose it by hand. A power that only goes by another name is not gone: the step that renames it renames its conflicts. Where the
 * lost party held the seat, the conflict passes to the power that holds the seat now, if its matter is open to the two
 * (setQuarrel.js :: quarrelPassed) and the same two people stand for its two sides; else it ends.
 * WHAT WENT WITH A POWER COMES BACK WITH IT: such a conflict is kept in the record's own memory (`townPlaces.goneQuarrels`: the power, the
 * conflict as it stood, its place in the list, and what it passed into), which no page prints and which is on no reader's face. Where the
 * power is a power of the place again (the first ruler chosen again, a crisis over), the conflict stands again as it stood, or the one it
 * passed into is the old one again: unless that one is the maker's by now or gone, its two powers quarrel by another hand, its issue is
 * taken, or its other power is gone. So another ruler and the first one again leaves the conflicts as they were.
 *
 * A QUARREL OF THE OTHERS THAT CAME UNDER ANOTHER RULER GOES WHEN THE FIRST ONE IS SEATED AGAIN (the chair's word of 2026-12-26): where a power takes back a
 * seat it had lost, a conflict between two other powers that was raised in between ends, unless its maker wrote words on it or chose it. One that stood
 * when the seat was lost stays, and so does one the power itself is in.
 *
 * Asked once by placesAnew.js, after the places are laid and before a crisis is weighed. Draw-free but for the goals, which are dealt on a
 * stream of the step's own.
 * @enforced-by tests/domain/townEdit/peaceEnds.test.js
 */
import { createPRNG } from '../../kernel/prng.js';
import { CARD_KINDS } from '../display/cardKinds.js';
import { pairsAtOdds, partiesOf, peaceMadeIn, pointPeopleOf } from '../people/pointPeople.js';
import { goalOfQuarrelGone, isMakersQuarrel, quarrelBecomes, quarrelGone, quarrelPassed, quarrelStandsAgain } from './setQuarrel.js';
import { applyFactionRenameToSettlement } from '../factionRename.js';
import { newNamesOf } from './houseKept.js';
import { nameOf } from '../rulingPower.js';
import { seatMemoryOf } from './seatKept.js';

export { goalOfQuarrelGone };

/** @typedef {import('./setQuarrel.js').Rec} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
/** A conflict's card id, as its page prints it. @param {Rec} c @returns {string} */
export const quarrelIdOf = (c) => String(CARD_KINDS.conflict.idOf(c));
/** The conflicts of a record, each once, from both homes. @param {Rec} s @returns {Rec[]} */
const quarrelsOf = (s) => {
  const seen = new Set();
  return [...list(s?.conflicts), ...list(s?.powerStructure?.conflicts)].filter((c) => { const id = quarrelIdOf(c); if (seen.has(id)) return false; seen.add(id); return true; });
};

/** The conflicts the maker wrote words on, by their card's id, from the saved row. @param {Rec | null | undefined} row @returns {Set<string>} */
export const wordedQuarrelsOf = (row) => new Set(list(row?.dossier_edits).flatMap((e) => /^card:conflict:(.+)$/.exec(String(e.part ?? ''))?.[1] ?? []));

/**
 * THE CONFLICTS THAT END IN PEACE at a step: of those that stood before it and stand after it, the ones where peace was made
 * (people/pointPeople.js :: peaceMadeIn) and nobody stands at odds across the two powers at the step's end.
 * @param {Rec} before the record at the step's start @param {Rec} s the record the step leaves, its places laid
 * @param {{ worded?: ReadonlySet<string> }} [opts] `worded`: the conflicts the maker wrote words on, by id
 * @returns {Rec[]}
 */
export function conflictsAtPeace(before, s, { worded = new Set() } = {}) {
  const stood = new Set(quarrelsOf(before).map(quarrelIdOf));
  const makers = isMakersQuarrel(s);
  return quarrelsOf(s).filter((c) => {
    const parties = partiesOf(c);
    if (!parties || !stood.has(quarrelIdOf(c)) || worded.has(quarrelIdOf(c)) || makers(c)) return false;
    return peaceMadeIn(before, s, c) && !pairsAtOdds(s?.npcs, s?.relationships, parties[0], parties[1]).length;
  });
}

/** A goal in a maker's own words that names a conflict which ended by itself: told as gone, never as removed (copy/townPages.js). */
export const WORDS_NAME_ENDED = 'words_name_ended';

/** The names of a record's powers. @param {Rec | null | undefined} s @returns {Set<string>} */
const powersOf = (s) => new Set(list(s?.powerStructure?.factions).map((f) => String(nameOf(f))));
/** Who holds the seat, by name; '' where nobody does. @param {Rec | null | undefined} s @returns {string} */
const seatOf = (s) => String(nameOf(list(s?.powerStructure?.factions).find((f) => f.isGoverning === true)) ?? '');

/**
 * THE CONFLICTS WHOSE POWER IS GONE: those of a record with a party that is no power of the place, but the maker's own (chosen by hand,
 * or with words of the maker's on them). @param {Rec} s @param {{ worded?: ReadonlySet<string> }} [opts] @returns {Rec[]}
 */
export function conflictsOfGonePowers(s, { worded = new Set() } = {}) {
  const powers = powersOf(s);
  const makers = isMakersQuarrel(s);
  return quarrelsOf(s).filter((c) => {
    const parties = partiesOf(c);
    return !!parties && !worded.has(quarrelIdOf(c)) && !makers(c) && parties.some((name) => !powers.has(name));
  });
}

/**
 * THE CONFLICTS RAISED UNDER ANOTHER RULER, at the step that seats a power again: those between two others that did not stand when the seat left it.
 * What the Occupiers leave behind is the crisis's own matter (crisisQuarrels.js). A seat lost before the settlement remembered its conflicts tells nothing, and nothing ends.
 * @param {Rec} before the record at the step's start @param {Rec} s the record the step leaves @param {{ worded?: ReadonlySet<string> }} [opts] @returns {Rec[]}
 */
export function raisedUnderAnother(before, s, { worded = new Set() } = {}) {
  const seat = seatOf(s);
  const stood = seat && seat !== seatOf(before) && before.powerStructure?.seat?.kind !== 'occupation' ? seatMemoryOf(before, seat)?.quarrels : null;
  if (!stood) return [];
  const [makers, powers, passed] = [isMakersQuarrel(s), powersOf(s), goneQuarrelsOf(s).flatMap((m) => (m.now ? [quarrelIdOf(m.now)] : []))];
  // a power that has another name since is no power's name today, and its conflict is known by the other of the two
  const did = (/** @type {Rec} */ c) => list(stood).some((m) => m.issue === c.issue && (partiesOf(m) ?? []).every((name) => !powers.has(name) || partiesOf(c)?.includes(name)));
  return quarrelsOf(s).filter((c) => !!partiesOf(c) && !partiesOf(c)?.includes(seat) && !did(c) && !passed.includes(quarrelIdOf(c)) && !worded.has(quarrelIdOf(c)) && !makers(c));
}

/**
 * The stream a conflict's wants are dealt on: the step's own, by what happens to the conflict (it ends in peace, it passes with the seat,
 * it comes back with its power). @param {string} seed @param {string} what @param {string} stream the step's word @param {Rec} quarrel
 */
const streamOf = (seed, what, stream, quarrel) => createPRNG(seed).fork('town-edit').fork(what).fork(stream).fork(quarrelIdOf(quarrel));

/** The memory's key in `townPlaces`: the conflicts that went with a power. */
export const GONE_QUARRELS = 'goneQuarrels';
/** @typedef {{ power: string, was: Rec, at: number, now?: Rec }} Gone `now`: the conflict it passed into, by its two powers and its issue */
/** A conflict by its two powers and its issue. @param {Rec} c @returns {Rec} */
const markOf = (c) => ({ ...(c.id == null ? {} : { id: c.id }), parties: structuredClone(c.parties), issue: c.issue });
/** What the record keeps of the conflicts that went with a power, by the names its powers bear today. @param {Rec | null | undefined} s @returns {Gone[]} */
export function goneQuarrelsOf(s) {
  const kept = list(s?.townPlaces?.[GONE_QUARRELS]).map((m) => ({ power: String(m.power), was: m.was, at: Number(m.at) || 0, ...(m.now ? { now: m.now } : {}) }));
  const names = kept.length ? newNamesOf(s ?? {}) : new Map();
  if (!names.size) return kept;
  return kept.map((m) => {
    const stand = { conflicts: structuredClone([m.was, ...(m.now ? [m.now] : [])]) };
    for (const [old, now] of names) applyFactionRenameToSettlement(stand, old, now);
    return { ...m, power: names.get(m.power) ?? m.power, was: stand.conflicts[0], ...(m.now ? { now: stand.conflicts[1] } : {}) };
  });
}
/** The memory written, or taken out where it is empty. @param {Rec} s written in place @param {Gone[]} kept */
function keep(s, kept) {
  const { [GONE_QUARRELS]: _was, ...rest } = s.townPlaces ?? {};
  const next = kept.length ? { ...rest, [GONE_QUARRELS]: kept } : rest;
  if (JSON.stringify(next) === JSON.stringify(s.townPlaces ?? {})) return;
  if (Object.keys(next).length) s.townPlaces = next; else delete s.townPlaces;
}
/** A trial's record laid on the step's own: `Object.assign` alone would leave a memory standing that the trial took out. @param {Rec} s @param {Rec} trial */
function lay(s, trial) {
  Object.assign(s, trial);
  if (!('townPlaces' in trial)) delete s.townPlaces;
}
/** A conflict's place in the record's list. @param {Rec} s @param {Rec} quarrel */
const placeOf = (s, quarrel) => Math.max(0, quarrelsOf(s).findIndex((c) => quarrelIdOf(c) === quarrelIdOf(quarrel)));

/**
 * THE CONFLICTS THAT COME BACK WITH THEIR POWER: each kept conflict whose power is a power of the place again (this file's head).
 * @param {Rec} s the step's record, its people copies; written @param {ReadonlySet<string>} worded @param {string} seed @param {string} stream
 * @returns {number} how many came back
 */
function backWithTheirPowers(s, worded, seed, stream) {
  const kept = goneQuarrelsOf(s);
  if (!kept.length) return 0;
  const powers = powersOf(s);
  const makers = isMakersQuarrel(s);
  const pairOf = (/** @type {Rec} */ c) => [...(partiesOf(c) ?? [])].sort().join('\u0000');
  /** @type {Gone[]} */
  const away = [];
  let back = 0;
  for (const m of kept) {
    if (!powers.has(m.power)) { away.push(m); continue; }
    const standing = quarrelsOf(s);
    const parties = partiesOf(m.was);
    if (!parties || !parties.every((name) => powers.has(name)) || standing.some((c) => quarrelIdOf(c) === quarrelIdOf(m.was))) continue;
    const passed = m.now ? standing.find((c) => quarrelIdOf(c) === quarrelIdOf(/** @type {Rec} */ (m.now))) : null;
    const others = standing.filter((c) => c !== passed);
    if ((m.now && (!passed || makers(passed) || worded.has(quarrelIdOf(passed)))) || others.some((c) => pairOf(c) === pairOf(m.was) || c.issue === m.was.issue)) continue;
    if (passed) quarrelBecomes(s, passed, m.was, streamOf(seed, 'power-back', stream, m.was));
    else quarrelStandsAgain(s, m.was, m.at);
    back += 1;
  }
  keep(s, away);
  return back;
}

/**
 * A conflict whose lost party held the seat, passed to the power that holds it now, where its matter and its people still fit.
 * @param {Rec} before the record at the step's start @param {Rec} s the step's record, its people copies; written where it passes
 * @param {Rec} quarrel @param {string} seed @param {string} stream @returns {LeftLine[] | null} what the passing leaves; null where it does not pass
 */
function passedWithTheSeat(before, s, quarrel, seed, stream) {
  const parties = partiesOf(quarrel);
  const powers = powersOf(s);
  const lost = parties ? parties.filter((name) => !powers.has(name)) : [];
  const [held, holder] = [seatOf(before), seatOf(s)];
  if (!parties || lost.length !== 1 || lost[0] !== held || !holder || holder === held) return null;
  const who = pointPeopleOf(before, quarrel).people;
  /** @type {Rec} */
  const trial = { ...s, npcs: list(s.npcs).map((p) => ({ ...p })) };
  const passed = quarrelPassed(trial, quarrel, held, holder, streamOf(seed, 'seat-passed', stream, quarrel));
  if (!passed || who.some((id) => id === null) || String(pointPeopleOf(trial, passed.next).people) !== String(who)) return null;
  lay(s, trial);
  keep(s, [...goneQuarrelsOf(s), { power: held, was: structuredClone(quarrel), at: placeOf(before, quarrel), now: markOf(passed.next) }]);
  return passed.left;
}

/**
 * One conflict taken out of the record (setQuarrel.js :: quarrelGone: the note between the two powers first, then both homes, then the
 * goals that spoke of it), on a stream of the step's own.
 * @param {Rec} s written: its lists are new lists, its people must be copies @param {Rec} quarrel @param {string} seed @param {string} stream the step's word
 * @returns {LeftLine[]} what its going leaves for the maker
 */
function takeOut(s, quarrel, seed, stream) {
  const { left } = quarrelGone(s, quarrel, streamOf(seed, 'peace', stream, quarrel));
  return left.map((line) => (line.cause === 'words_name_gone' ? { ...line, cause: WORDS_NAME_ENDED } : line));
}

/**
 * THE CONFLICTS AT PEACE TAKEN OUT, each on its own: the conflict goes, and the places (which read the conflicts) are laid once more
 * without it. There it stops: whoever those places set at odds, the conflict has ended. No loop: each conflict is asked once.
 * @param {Rec} before the record at the step's start @param {Rec} s the record the step leaves, its places laid; written where a conflict ends
 * @param {{ worded?: ReadonlySet<string>, stream?: string, settle: (town: Rec) => ReadonlySet<string> }} opts `stream`: the step's word; `settle`: lays the
 *   places of a record anew, writes its ties, and answers whose place moved
 * @returns {{ ended: Rec[], places: Set<string>, left: LeftLine[] }} the conflicts that ended, whose place moved with them, and what their
 *   going leaves for the maker, each line once
 */
export function endAtPeace(before, s, { worded = new Set(), stream = '', settle }) {
  const seed = String(s?._seed ?? s?.id ?? '');
  /** @type {Rec[]} */
  const ended = [];
  /** @type {Set<string>} */
  const places = new Set();
  /** @type {Map<string, LeftLine>} */
  const left = new Map();
  if (seed === '') return { ended, places, left: [] };
  const end = (/** @type {Rec} */ quarrel, /** @type {(trial: Rec) => LeftLine[]} */ how) => {
    /** @type {Rec} */
    const trial = { ...s, npcs: list(s.npcs).map((p) => ({ ...p })) };
    for (const line of how(trial)) left.set(JSON.stringify([line.thing, line.cause]), line);
    for (const id of settle(trial)) places.add(id);
    lay(s, trial);
    ended.push(quarrel);
  };
  // those of the others that came under another ruler go first: one of them may hold the matter of a conflict that comes back
  for (const quarrel of raisedUnderAnother(before, s, { worded })) end(quarrel, (trial) => takeOut(trial, quarrel, seed, stream));
  // what went with a power that stands again comes back with it
  if (goneQuarrelsOf(s).length) {
    /** @type {Rec} */
    const trial = { ...s, npcs: list(s.npcs).map((p) => ({ ...p })) };
    if (backWithTheirPowers(trial, worded, seed, stream)) { for (const id of settle(trial)) places.add(id); ended.push({}); }
    lay(s, trial);
  }
  // a conflict whose power is gone passes with the seat where it can, else ends; then those at peace
  const gone = conflictsOfGonePowers(s, { worded });
  for (const quarrel of [...gone, ...conflictsAtPeace(before, s, { worded }).filter((c) => !gone.includes(c))]) end(quarrel, (trial) => {
    const lines = gone.includes(quarrel) ? passedWithTheSeat(before, trial, quarrel, seed, stream) : null;
    if (lines) return lines;
    // one that ends for want of a power is kept for the day that power stands again
    const lost = gone.includes(quarrel) ? (partiesOf(quarrel) ?? []).filter((name) => !powersOf(trial).has(name)) : [];
    if (lost.length === 1) keep(trial, [...goneQuarrelsOf(trial), { power: lost[0], was: structuredClone(quarrel), at: placeOf(trial, quarrel) }]);
    return takeOut(trial, quarrel, seed, stream);
  });
  return { ended, places, left: [...left.values()] };
}

/**
 * The door's lines for the conflicts a step's end took out or passed on: one that ended in peace, one whose power is gone, one that passed
 * with the seat (it goes under its old address and comes under its new one). One of the others that goes with another ruler is told as one that ended in peace:
 * no page prints the cause.
 * @param {Rec} ended the record the step left @param {Rec} placed the record at the step's end
 * @returns {DeltaLine[]}
 */
export function peaceLines(ended, placed) {
  const [was, stands] = [quarrelsOf(ended), new Set(quarrelsOf(placed).map(quarrelIdOf))];
  const had = new Set(was.map(quarrelIdOf));
  const powers = powersOf(placed);
  const gone = was.filter((c) => !stands.has(quarrelIdOf(c)));
  const come = quarrelsOf(placed).filter((c) => !had.has(quarrelIdOf(c)));
  if (!gone.length && !come.length) return [];
  const why = (/** @type {Rec} */ c) => (come.length && come.some((x) => x.issue === c.issue) ? 'passed_with_seat' : partiesOf(c)?.every((name) => powers.has(name)) ? 'peace_made' : 'power_gone');
  /** @type {DeltaLine[]} */
  const lines = [...gone.map((c) => ({ op: /** @type {const} */ ('remove'), thing: { kind: 'quarrel', id: quarrelIdOf(c) }, cause: why(c) })),
    ...come.map((c) => ({ op: /** @type {const} */ ('add'), thing: { kind: 'quarrel', id: quarrelIdOf(c) }, cause: 'passed_with_seat' }))];
  const cause = gone.length ? why(gone[0]) : 'passed_with_seat';
  if (Array.isArray(ended?.conflicts)) lines.push({ op: 'change', thing: { kind: 'part', name: 'conflicts' }, cause });
  if (Array.isArray(ended?.powerStructure?.conflicts)) lines.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'conflicts', cause });
  return lines;
}
