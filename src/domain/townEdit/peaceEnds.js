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
 * WHAT WENT WITH A POWER COMES BACK WITH IT: such a conflict is kept in the record's own memory (`townPlaces.goneQuarrels`, whose reader and
 * writer stand in crisisQuarrels.js: the conflict as it stood, its place in the list when its step began, the id its card had, what it
 * passed into, and the wants that spoke of it), which no page prints and which is on no reader's face. It is kept as long as either of
 * its two powers is away, also where both left in one step. Once both are powers of the place again (the first ruler chosen again, a
 * crisis over, an institution built again), the conflict stands again as it stood and where it stood, or the one it passed into is the
 * old one again: unless that one is the maker's by now or gone by another hand, its two powers quarrel by another hand, or its issue is
 * taken. Where what it passed into is itself kept (the new holder's conflict went with the other power), the first one comes back. So
 * another ruler and the first one again leaves the conflicts as they were.
 * WHAT COMES BACK IS ASKED OF THE PLACE AS IT STANDS (setQuarrel.js :: quarrelBorne): a conflict over walls that are gone, or over a trade
 * that a siege has stopped, is kept on until the place bears it again; one that stands ends where a step takes that ground from it, and is
 * kept likewise (`borneNoMore`); a hook that is so no more gives way to one that is (hooksAsBorne).
 * WHAT WAS RAISED UNDER ANOTHER RULER goes when the first power is seated again (`raisedUnderAnother`), before anything comes back.
 * THE WANTS COME BACK WITH IT: the wants that spoke of the conflict when its step began are kept with it, each as it was; what each was
 * dealt is read when the next step begins; and each is given back with the conflict where its person still had that dealt want when the
 * step of the return began and no words of the maker's stand on it.
 * ANOTHER SIZE calls some powers otherwise: a kept conflict is read by the name its power bears when it stands again, whichever of its
 * names the place gives it (crisisQuarrels.js :: todaysNames).
 * A CRISIS THAT LEAVES takes out of this memory what that crisis brought, and hands on what waits only for a power (crisisQuarrels.js).
 * THE MARKS GO WITH THE CONFLICT: `quarrelCardsMoved` answers which conflict's card a step moved, for the save (store/quarrelMarks.js).
 *
 * Asked by placesAnew.js, after the places are laid and before a crisis is weighed; and once more, of the powers alone, where that last
 * weighing moved the list of powers. Draw-free but for the goals, which are dealt on a
 * stream of the step's own.
 * @enforced-by tests/domain/townEdit/peaceEnds.test.js
 */
import { createPRNG } from '../../kernel/prng.js';
import { CARD_KINDS } from '../display/cardKinds.js';
import { pairsAtOdds, partiesOf, peaceMadeIn, pointPeopleOf } from '../people/pointPeople.js';
import { goalOfQuarrel, goalOfQuarrelGone, hooksAsBorne, isMakersQuarrel, quarrelBecomes, quarrelBorne, quarrelGone, quarrelGround, quarrelPassed, quarrelStandsAgain } from './setQuarrel.js';
import { byTodaysNames, GONE_QUARRELS, goneQuarrelsKept, goneQuarrelsOf, keptQuarrelsOf } from './crisisQuarrels.js';
import { nameOf } from '../rulingPower.js';
import { GRID_POWER_OF_ROW } from '../seat/majorPowers.js';
import { isEdited } from '../userEdits.js';
import { seatMemoryOf } from './seatKept.js';

export { goalOfQuarrelGone, GONE_QUARRELS, goneQuarrelsOf };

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

/**
 * The conflicts the maker wrote words on, by their card's id, from the saved row: each id the row holds words at, and the id today of a
 * conflict of these records whose card had one of those ids before (one of its powers is called otherwise since, or they are named the
 * other way round), for the words' address is written anew only once the record has landed (editKit/namesFollow.js).
 * @param {Rec | null | undefined} row @param {ReadonlyArray<Rec>} records @returns {Set<string>}
 */
export function wordedQuarrelsOf(row, ...records) {
  const held = new Set(list(row?.dossier_edits).flatMap((e) => /^card:conflict:(.+)$/.exec(String(e.part ?? ''))?.[1] ?? []));
  if (held.size) for (const s of records) for (const c of quarrelsOf(s)) if (cardsHad(s, c).some((id) => held.has(id))) held.add(quarrelIdOf(c));
  return held;
}
/** Every id a conflict's card can have had: its two powers under each name they bore (a maker's, another size's), either named first. @param {Rec} s @param {Rec} c @returns {string[]} */
function cardsHad(s, c) {
  const parties = partiesOf(c);
  if (!parties) return [];
  const rows = [...list(s?.powerStructure?.factions), ...list(s?.townPlaces?.powers).map((m) => m.row)];
  const [first, second] = parties.map((name) => {
    const bore = [name, ...rows.filter((f) => nameOf(f) === name).flatMap((f) => (Array.isArray(f.formerNames) ? f.formerNames.map(String) : []))];
    const sizes = new Set(bore.filter((n) => Object.hasOwn(GRID_POWER_OF_ROW, n)).map((n) => GRID_POWER_OF_ROW[n]));
    return [...new Set([...bore, ...Object.keys(GRID_POWER_OF_ROW).filter((n) => sizes.has(GRID_POWER_OF_ROW[n]))])];
  });
  return first.flatMap((a) => second.flatMap((b) => [[a, b], [b, a]].map((two) => quarrelIdOf({ ...c, parties: two }))));
}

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
 * THE CONFLICTS THE STEP HAS TAKEN THE GROUND FROM: those that stood before it, that the place bore then and bears no more (a siege has stopped
 * the trade they were over, the walls are gone). The working ends such a conflict where it would draw it; one that it would not draw
 * over the powers of today (another ruler since, a conflict that passed or came back) it leaves be, so it is asked here. @param {Rec} before @param {Rec} s @param {{ worded?: ReadonlySet<string> }} [opts] @returns {Rec[]}
 */
export function borneNoMore(before, s, { worded = new Set() } = {}) {
  const [makers, stood] = [isMakersQuarrel(s), new Set(byTodaysNames(s, quarrelsOf(before)).map(matterOf))];
  const asked = quarrelsOf(s).filter((c) => !!partiesOf(c) && stood.has(matterOf(c)) && !worded.has(quarrelIdOf(c)) && !makers(c));
  if (!asked.length) return [];
  const ground = quarrelGround(s);
  const lost = asked.filter((c) => !quarrelBorne(ground, c));
  if (!lost.length) return [];
  const then = quarrelGround(before);
  return lost.filter((c) => quarrelBorne(then, c));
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

/** @typedef {import('./crisisQuarrels.js').Gone} Gone */
/** A conflict by its two powers and its issue. @param {Rec} c @returns {Rec} */
const markOf = (c) => ({ ...(c.id == null ? {} : { id: c.id }), parties: structuredClone(c.parties), issue: c.issue });
/** A conflict's two powers, whichever is named first, and its issue. @param {Rec} c @returns {string} */
const pairOf = (c) => [...(partiesOf(c) ?? [])].sort().join('\u0000');
const matterOf = (/** @type {Rec} */ c) => `${pairOf(c)}\u0001${String(c.issue)}`;
/** A trial's record laid on the step's own: `Object.assign` alone would leave a memory standing that the trial took out. @param {Rec} s @param {Rec} trial */
function lay(s, trial) {
  Object.assign(s, trial);
  if (!('townPlaces' in trial)) delete s.townPlaces;
}
/** Each person's want, by id. @param {Rec} s @returns {Map<string, string>} */
const wantsOf = (s) => new Map(list(s.npcs).map((p) => [String(p.id), JSON.stringify(p.goal ?? null)]));
/**
 * THE WANTS A CONFLICT'S GOING DEALS ANEW: the people whose want spoke of it when the step began, each with that want. The step's own
 * end may deal it before the conflict goes, where the want named the power that left (gonePowers.js), and what the step lays later may
 * word it once more, so the want is read from the step's start, and what it was dealt is read when the next step begins (`wantsSeen`).
 * @param {Rec} before the record at the step's start @param {Rec} quarrel @returns {Gone['wants']}
 */
const wantsOfQuarrel = (before, quarrel) => list(before?.npcs).filter((p) => p.id != null && goalOfQuarrel(p.goal, quarrel)).map((p) => ({ id: String(p.id), was: structuredClone(p.goal) }));
/**
 * WHAT EACH OF THOSE WANTS WAS DEALT, read when the next step begins: of the entries the record held then, each want that has no such
 * reading yet takes the want its person had at that moment. One that is the want it was is no want to give back, and goes.
 * @param {Rec} before the record at this step's start @param {Rec} s written in place
 */
function wantsSeen(before, s) {
  const kept = goneQuarrelsOf(s);
  if (!kept.some((m) => m.wants?.some((w) => !('now' in w)))) return;
  const stood = new Set(goneQuarrelsOf(before).map((m) => `${m.card}\u0001${m.at}`));
  const goals = new Map(list(before?.npcs).map((p) => [String(p.id), p.goal ?? null]));
  goneQuarrelsKept(s, kept.map((m) => {
    if (!m.wants || !stood.has(`${m.card}\u0001${m.at}`)) return m;
    const wants = m.wants.map((w) => ('now' in w || !goals.has(w.id) ? w : { ...w, now: structuredClone(goals.get(w.id)) })).filter((w) => !('now' in w) || JSON.stringify(w.now) !== JSON.stringify(w.was));
    const { wants: _was, ...rest } = m;
    return wants.length ? { ...rest, wants } : rest;
  }));
}
/**
 * THE WANTS COME BACK WITH THE CONFLICT, each where nobody has touched it since: when this step began the person still had the want its
 * going dealt them (the step's own end may have dealt it once more since, where it named a power that leaves now).
 * Given after the conflict is laid again, for laying it deals the wants of those who spoke of what it had passed into.
 * @param {Rec} before the record at the step's start @param {Rec} s @param {Gone[]} entries first the one whose going came last
 * @returns {() => void} gives them back
 */
function wantsBack(before, s, entries) {
  /** @type {Map<string, unknown>} */
  const give = new Map();
  /** @type {Map<string, string>} */
  const held = wantsOf(before);
  for (const m of entries) for (const w of m.wants ?? []) {
    if (!('now' in w) || held.get(w.id) !== JSON.stringify(w.now ?? null)) continue;
    held.set(w.id, JSON.stringify(w.was ?? null));
    give.set(w.id, w.was);
  }
  return () => { if (give.size) s.npcs = list(s.npcs).map((p) => (give.has(String(p.id)) && !isEdited(p, 'goal') ? { ...p, goal: structuredClone(give.get(String(p.id))) } : p)); };
}

/**
 * THE CONFLICTS THAT COME BACK WITH THEIR POWERS: each kept conflict whose two powers are powers of the place again (this file's head).
 * An entry is kept as long as either of its two powers is away.
 * @param {Rec} before the record at the step's start @param {Rec} s the step's record, its people copies; written
 * @param {ReadonlySet<string>} worded @param {string} seed @param {string} stream @returns {number} how many came back
 */
function backWithTheirPowers(before, s, worded, seed, stream) {
  const kept = goneQuarrelsOf(s);
  if (!kept.length) return 0;
  const powers = powersOf(s);
  const makers = isMakersQuarrel(s);
  const stands = (/** @type {Rec} */ c) => { const parties = partiesOf(c); return !!parties && parties.every((name) => powers.has(name)); };
  // WHERE WHAT IT PASSED INTO IS ITSELF KEPT (the new holder's conflict went with the other power), THE FIRST ONE COMES BACK: the
  // passed one is forgotten, once the first can stand
  // ONLY WHAT THE PLACE BEARS TODAY COMES BACK (setQuarrel.js :: quarrelBorne)
  const ground = quarrelGround(s);
  const passedKept = (/** @type {Gone} */ m) => (m.now ? kept.find((x) => x !== m && matterOf(x.was) === matterOf(/** @type {Rec} */ (m.now))) : undefined);
  /** @type {Map<Gone, Gone>} the first one to the kept one it had passed into */
  const chained = new Map();
  for (const m of kept) {
    const passed = stands(m.was) && quarrelBorne(ground, m.was) ? passedKept(m) : undefined;
    if (passed) chained.set(m, passed);
  }
  const forgotten = new Set(chained.values());
  // what a crisis that stands brought: it stood under that crisis once its step had ended, and not before it
  const ofACrisis = new Set(keptQuarrelsOf(s).flatMap((k) => { const was = new Set(byTodaysNames(s, k.was).map(matterOf)); return byTodaysNames(s, k.under ?? []).map(matterOf).filter((key) => !was.has(key)); }));
  /** @type {Gone[]} */
  const away = [];
  let back = 0;
  // in the order of their old places, so that two which went in one step stand again in the order they stood in
  for (const m of [...kept].sort((a, b) => a.at - b.at)) {
    if (forgotten.has(m)) continue;
    if (!stands(m.was)) { away.push(m); continue; }
    const standing = quarrelsOf(s);
    if (standing.some((c) => matterOf(c) === matterOf(m.was))) continue;
    const passed = m.now ? standing.find((c) => matterOf(c) === matterOf(/** @type {Rec} */ (m.now))) : null;
    const others = standing.filter((c) => c !== passed);
    // not where what it passed into is gone by another hand or is the maker's by now
    if ((m.now && !passed && !passedKept(m)) || (passed && (makers(passed) || worded.has(quarrelIdOf(passed))))) continue;
    if (!quarrelBorne(ground, m.was)) { away.push(m); continue; }
    // nor where its two powers quarrel by another hand or its issue is taken: forgotten then, unless every conflict in its way is a
    // crisis's own, which leaves with that crisis: it waits for that
    // (its issue is not in its own way where it comes back out of what it passed into: that one holds the same issue already)
    const inTheWay = others.filter((c) => pairOf(c) === pairOf(m.was) || (!passed && c.issue === m.was.issue));
    if (inTheWay.length) { if (inTheWay.every((c) => ofACrisis.has(matterOf(c)))) away.push(m); continue; }
    const give = wantsBack(before, s, [...(chained.has(m) ? [/** @type {Gone} */ (chained.get(m))] : []), m]);
    const again = hooksAsBorne(ground, m.was);
    if (passed) quarrelBecomes(s, passed, again, streamOf(seed, 'power-back', stream, m.was));
    else quarrelStandsAgain(s, again, m.at);
    give();
    back += 1;
  }
  // the memory keeps the order it was written in
  goneQuarrelsKept(s, kept.filter((m) => away.includes(m)));
  return back;
}

/**
 * A conflict whose lost party held the seat, passed to the power that holds it now, where its matter and its people still fit.
 * @param {Rec} s the step's record, its people copies; written where it passes @param {Rec} quarrel as it stands in `s`
 * @param {{ held: string, who: Array<string | null>, at: number, card: string, wants?: Gone['wants'] }} of the power that held the seat and
 *   is gone, the two people who stood for its sides then, its place and its card's id, and the wants that spoke of it
 * @param {string} seed @param {string} stream @returns {LeftLine[] | null} what the passing leaves; null where it does not pass
 */
function passedWithTheSeat(s, quarrel, { held, who, at, card, wants }, seed, stream) {
  const holder = seatOf(s);
  if (!holder || holder === held || powersOf(s).has(held)) return null;
  /** @type {Rec} */
  const trial = { ...s, npcs: list(s.npcs).map((p) => ({ ...p })) };
  const passed = quarrelPassed(trial, quarrel, held, holder, streamOf(seed, 'seat-passed', stream, quarrel));
  if (!passed || who.some((id) => id === null) || String(pointPeopleOf(trial, passed.next).people) !== String(who)) return null;
  lay(s, trial);
  goneQuarrelsKept(s, [...goneQuarrelsOf(s), { was: structuredClone(quarrel), at, card, now: markOf(passed.next), who, ...(wants?.length ? { wants } : {}) }]);
  return passed.left;
}

/**
 * THE SEAT'S CONFLICT FOLLOWS THE SEAT: a kept conflict whose lost power held the seat is asked again whenever another power holds the
 * seat than the one it stands with (or it stands with nobody and the seat has moved in this step), from the conflict as it first stood:
 * it passes to the holder of today where its matter and its people fit, else it ends and is kept. So who holds the seat tells what
 * stands, by whatever road the seat came there.
 * @param {Rec} before @param {Rec} s written @param {ReadonlySet<string>} worded @param {string} seed @param {string} stream
 * @param {(town: Rec) => ReadonlySet<string>} settle @returns {{ moved: Rec[], places: Set<string>, left: LeftLine[] }}
 */
function seatFollowed(before, s, worded, seed, stream, settle) {
  /** @type {{ moved: Rec[], places: Set<string>, left: LeftLine[] }} */
  const out = { moved: [], places: new Set(), left: [] };
  const makers = isMakersQuarrel(s);
  for (const m of goneQuarrelsOf(s)) {
    const { who } = m;
    const powers = powersOf(s);
    const lost = (partiesOf(m.was) ?? []).filter((name) => !powers.has(name));
    if (!who || lost.length !== 1) continue;
    const holder = seatOf(s);
    const passed = m.now ? quarrelsOf(s).find((c) => matterOf(c) === matterOf(/** @type {Rec} */ (m.now))) : undefined;
    // whom it stands with in its lost power's place: the side of what it passed into that is not its own other side
    const other = (partiesOf(m.was) ?? []).find((name) => name !== lost[0]);
    const with_ = passed ? (partiesOf(passed) ?? []).find((name) => name !== other) : undefined;
    if ((m.now && !passed) || (passed && (with_ === holder || makers(passed) || worded.has(quarrelIdOf(passed))))) continue;
    if (!passed && seatOf(before) === holder) continue;
    const others = goneQuarrelsOf(s).filter((x) => !(x.card === m.card && x.at === m.at));
    const wants = m.wants?.map(({ id, was }) => ({ id, was }));
    /** The conflict as it first stood, laid on a copy for the asking. @returns {Rec} */
    const first = () => {
      /** @type {Rec} */
      const trial = { ...s, npcs: list(s.npcs).map((p) => ({ ...p })) };
      goneQuarrelsKept(trial, others);
      if (passed) quarrelBecomes(trial, passed, m.was, streamOf(seed, 'seat-moved', stream, m.was)); else quarrelStandsAgain(trial, m.was, m.at);
      return trial;
    };
    let trial = first();
    let lines = passedWithTheSeat(trial, m.was, { held: lost[0], who, at: m.at, card: m.card, wants }, seed, stream);
    if (!lines && !passed) continue; // it stood with nobody and cannot stand with this holder: as it was
    if (!lines) {
      // it stood with a power that holds the seat no more, and cannot pass to the one that does: it ends, and is kept
      trial = first();
      lines = takeOut(trial, m.was, seed, stream);
      goneQuarrelsKept(trial, [...goneQuarrelsOf(trial), { was: m.was, at: m.at, card: m.card, who, ...(wants?.length ? { wants } : {}) }]);
    }
    for (const id of settle(trial)) out.places.add(id);
    lay(s, trial);
    out.moved.push(m.was);
    out.left.push(...lines);
  }
  return out;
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
 * AND THE CONFLICTS OF THE POWERS THAT ARE GONE OR BACK (this file's head): what went with a power that stands again comes back first;
 * then a conflict whose power is gone passes with the seat where it can, else ends and is kept for the day its powers stand again.
 * @param {Rec} before the record at the step's start @param {Rec} s the record the step leaves, its places laid; written where a conflict ends
 * @param {{ worded?: ReadonlySet<string>, stream?: string, peace?: boolean, settle: (town: Rec) => ReadonlySet<string> }} opts `stream`: the
 *   step's word; `peace`: false where only the powers are asked (the step's last weighing moved the list: placesAnew.js); `settle`: lays
 *   the places of a record anew, writes its ties, and answers whose place moved
 * @returns {{ ended: Rec[], places: Set<string>, left: LeftLine[] }} the conflicts that ended, whose place moved with them, and what their
 *   going leaves for the maker, each line once
 */
export function endAtPeace(before, s, { worded = new Set(), stream = '', peace = true, settle }) {
  const seed = String(s?._seed ?? s?.id ?? '');
  /** @type {Rec[]} */
  const ended = [];
  /** @type {Set<string>} */
  const places = new Set();
  /** @type {Map<string, LeftLine>} */
  const left = new Map();
  if (seed === '') return { ended, places, left: [] };
  // those of the others that came under another ruler go first: one of them may hold the matter of a conflict that comes back
  for (const quarrel of raisedUnderAnother(before, s, { worded })) {
    /** @type {Rec} */
    const trial = { ...s, npcs: list(s.npcs).map((p) => ({ ...p })) };
    for (const line of takeOut(trial, quarrel, seed, stream)) left.set(JSON.stringify([line.thing, line.cause]), line);
    for (const id of settle(trial)) places.add(id);
    lay(s, trial);
    ended.push(quarrel);
  }
  // what went with a power that stands again comes back with it
  if (goneQuarrelsOf(s).length) {
    wantsSeen(before, s);
    /** @type {Rec} */
    const trial = { ...s, npcs: list(s.npcs).map((p) => ({ ...p })) };
    if (backWithTheirPowers(before, trial, worded, seed, stream)) { for (const id of settle(trial)) places.add(id); ended.push({}); }
    lay(s, trial);
  }
  // the seat's conflict follows the seat
  if (goneQuarrelsOf(s).some((m) => m.who)) {
    const followed = seatFollowed(before, s, worded, seed, stream, settle);
    for (const id of followed.places) places.add(id);
    for (const line of followed.left) left.set(JSON.stringify([line.thing, line.cause]), line);
    ended.push(...followed.moved);
  }
  // a conflict whose power is gone passes with the seat where it can, else ends; then those at peace
  const gone = conflictsOfGonePowers(s, { worded });
  // and one the place bears no more ends likewise, and is kept for the day it does
  gone.push(...borneNoMore(before, s, { worded }).filter((c) => !gone.includes(c)));
  // each one's place is read from the list as it stood when the step began; one the step itself brought, from the list as it stands here
  const [atStart, here] = [quarrelsOf(before).map(matterOf), quarrelsOf(s).map(matterOf)];
  const placeOf = (/** @type {Rec} */ c) => { const i = atStart.indexOf(matterOf(c)); return Math.max(0, i >= 0 ? i : here.indexOf(matterOf(c))); };
  for (const quarrel of [...gone, ...(peace ? conflictsAtPeace(before, s, { worded }).filter((c) => !gone.includes(c)) : [])]) {
    /** @type {Rec} */
    const trial = { ...s, npcs: list(s.npcs).map((p) => ({ ...p })) };
    // where its one lost power held the seat when the step began, it goes with the seat: the two people who stood for its sides are kept
    const lost = gone.includes(quarrel) ? (partiesOf(quarrel) ?? []).filter((name) => !powersOf(trial).has(name)) : [];
    const who = lost.length === 1 && lost[0] === seatOf(before) ? pointPeopleOf(before, quarrel).people : undefined;
    const wants = gone.includes(quarrel) ? wantsOfQuarrel(before, quarrel) : undefined;
    let lines = who ? passedWithTheSeat(trial, quarrel, { held: lost[0], who, at: placeOf(quarrel), card: quarrelIdOf(quarrel), wants }, seed, stream) : null;
    if (!lines) {
      lines = takeOut(trial, quarrel, seed, stream);
      // one that ends for want of a power, or of its ground, is kept for the day it can stand again, with the wants that spoke of it
      if (gone.includes(quarrel)) goneQuarrelsKept(trial, [...goneQuarrelsOf(trial), { was: structuredClone(quarrel), at: placeOf(quarrel), card: quarrelIdOf(quarrel), ...(who ? { who } : {}), ...(wants?.length ? { wants } : {}) }]);
    }
    for (const line of lines) left.set(JSON.stringify([line.thing, line.cause]), line);
    const moved = settle(trial);
    lay(s, trial);
    ended.push(quarrel);
    for (const id of moved) places.add(id);
  }
  return { ended, places, left: [...left.values()] };
}

/**
 * THE CARDS OF CONFLICTS A STEP MOVED (the marks go with the conflict): a conflict's card is known by its two powers and its issue, so one
 * that passes with the seat, comes back with its power under another name, or is given back at a crisis's end under another name has
 * another card id than it had. Each such conflict, by the id its card had and the id it has, read from the two records and from what the
 * first of them remembers. Drawing nothing; neither record is written.
 * @param {Rec | null | undefined} before the record at the step's start @param {Rec | null | undefined} after the record the step leaves
 * @returns {Array<[string, string]>} each `[from, to]` once: `to` stands after the step and `from` does not
 */
export function quarrelCardsMoved(before, after) {
  if (!before || !after) return [];
  const [stood, now] = [quarrelsOf(before), quarrelsOf(after)];
  const [had, has] = [new Set(stood.map(quarrelIdOf)), new Set(now.map(quarrelIdOf))];
  const cardAt = new Map(now.map((c) => [matterOf(c), quarrelIdOf(c)]));
  /** @type {Map<string, [string, string]>} */
  const moves = new Map();
  const move = (/** @type {string | undefined} */ from, /** @type {string | undefined} */ to) => { if (from && to && from !== to && has.has(to) && !has.has(from)) moves.set(`${from}\u0000${to}`, [from, to]); };
  // it stands on, under another id: a working named its two powers the other way round, or one of them is called otherwise since (its
  // maker's name, another size's): the same two powers by the names of today, whichever is named first, and the same issue
  const named = byTodaysNames(after, stood);
  stood.forEach((c, i) => move(quarrelIdOf(c), cardAt.get(matterOf(named[i]))));
  const [keptThen, keptNow] = [goneQuarrelsOf(before), goneQuarrelsOf(after)];
  // it passed with the seat: what the record remembers since this step, with what it passed into
  const then = new Set(keptThen.map((m) => `${m.card}\u0001${m.at}`));
  for (const m of keptNow) if (m.now && !then.has(`${m.card}\u0001${m.at}`)) move(m.card, cardAt.get(matterOf(m.now)));
  // it stands with another holder of the seat than before, or with one again: the record remembers it on, with another passing
  const nowBy = new Map(keptNow.map((m) => [`${m.card}\u0001${m.at}`, m]));
  for (const m of keptThen) {
    const next = nowBy.get(`${m.card}\u0001${m.at}`);
    if (!next?.now || (m.now && matterOf(m.now) === matterOf(next.now))) continue;
    move(m.now ? quarrelIdOf(m.now) : m.card, cardAt.get(matterOf(next.now)));
    move(m.card, cardAt.get(matterOf(next.now)));
  }
  // it came back: what the record remembered and remembers no more, its conflict standing again (by the names its powers bear now)
  const still = new Set(keptNow.map((m) => `${m.card}\u0001${m.at}`));
  const byNow = goneQuarrelsOf({ ...after, townPlaces: before.townPlaces });
  keptThen.forEach((m, i) => {
    if (still.has(`${m.card}\u0001${m.at}`)) return;
    const to = cardAt.get(matterOf(byNow[i]?.was ?? m.was));
    if (!to || had.has(to)) return;
    move(m.card, to);
    // and from the card of what it had passed into, whether that one stood until now or had itself gone with a power
    if (m.now) move(quarrelIdOf(m.now), to);
    const passed = m.now ? stood.find((c) => matterOf(c) === matterOf(/** @type {Rec} */ (m.now))) : undefined;
    if (passed) move(quarrelIdOf(passed), to);
  });
  // it was given back at a crisis's end: what a crisis that left kept, standing again
  const crises = new Set(keptQuarrelsOf(after).map((m) => m.type));
  for (const kept of keptQuarrelsOf(before).filter((m) => !crises.has(m.type))) {
    // by the names its powers bear now: the one reader of a kept conflict's names of today
    const named = goneQuarrelsOf({ ...after, townPlaces: { [GONE_QUARRELS]: kept.was.map((was) => ({ was, at: 0 })) } });
    const firstIds = new Map(kept.cards ?? []);
    kept.was.forEach((was, i) => { const to = cardAt.get(matterOf(named[i]?.was ?? was)); if (to && !had.has(to)) { move(quarrelIdOf(was), to); move(firstIds.get(quarrelIdOf(was)), to); } });
  }
  return [...moves.values()];
}

/**
 * The door's lines for the conflicts a step's end took out or passed on: one that ended in peace, one whose power is gone, one that passed
 * with the seat (it goes under its old address and comes under its new one). One of the others that goes with another ruler is told as one
 * that ended in peace: no page prints the cause.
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
