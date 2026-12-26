/**
 * peaceEnds.test.js: PEACE ENDS A CONFLICT (domain/townEdit/peaceEnds.js), on records made by hand and through the one door on forged
 * settlements: the maker makes peace between the people at odds, tie by tie, by the pages' own steps. While two still stand at odds the
 * conflict stands and passes to them; when nobody does it ends, in both its homes, with its note and the goals that spoke of it. A person
 * taken away ends nothing; a conflict the maker wrote words on, or whose powers or cause the maker chose, never ends. Where it ends it has
 * ended, whoever the places laid anew set at odds; a goal in the maker's own words that still names it is told as naming what is gone.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { forged } from '../../helpers/forgedTown.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { conflictsAtPeace, conflictsOfGonePowers, endAtPeace, goalOfQuarrelGone, goneQuarrelsOf, quarrelCardsMoved, quarrelIdOf, wordedQuarrelsOf } from '../../../src/domain/townEdit/peaceEnds.js';
import { isMakersQuarrel, quarrelChoices } from '../../../src/domain/townEdit/setQuarrel.js';
import { playersRecordAtRest } from '../../../src/domain/display/playersRecordAtRest.js';
import { powerNameWithArticle } from '../../../src/domain/display/powerSentenceName.js';
import { leftPlace } from '../../../src/copy/townPages.js';
import { followsTold } from '../../../src/components/townPages/followsTold.js';
import { GOAL_FAMILY_LINES } from '../../../src/data/people/goalFamilies.js';

/** A goal line of a conflict as its writer fills it, read from the writers' own table. @param {string} rival as a sentence names it @param {string} issue */
const quarrelGoal = (rival, issue) => String(GOAL_FAMILY_LINES.POWER.conflict.short[0]).replace('{rival}', rival).replace('{issue}', issue);
import { oddsOfTie, pairsAtOdds, pointPeopleOf } from '../../../src/domain/people/pointPeople.js';

const M = 'Merchants', A = 'Artisans';
const card = (id, places, more = {}) => ({ id, name: `N ${id}`, memberships: places.map(([power, rank, share]) => ({ power, rank, share })), ...more });
const tie = (from, to, type, more = {}) => ({ id: `tie_${from}`, from, to, type, ...more });
const quarrel = () => ({ parties: [M, A], issue: 'Guild fees', stakes: 'Who sets them', intensity: 'moderate', desc: '', plotHooks: [] });
const town = (npcs, relationships, conflicts = [quarrel()]) => ({ _seed: 'peace', npcs, relationships, conflicts, powerStructure: { factions: [{ faction: M }, { faction: A }], conflicts: structuredClone(conflicts) } });
const four = () => [card('m1', [[M, 1, 1]]), card('m2', [[M, 2, 1]]), card('a1', [[A, 1, 1]]), card('a2', [[A, 2, 1]])];

describe('which conflicts are at peace after a step', () => {
  test('the one tie at odds is taken away or made friendly: the conflict is at peace', () => {
    const before = town(four(), [tie('m1', 'a1', 'rival')]);
    expect(conflictsAtPeace(before, town(four(), [])).map((c) => c.issue)).toEqual(['Guild fees']);
    expect(conflictsAtPeace(before, town(four(), [tie('m1', 'a1', 'ally', { archetypeKey: 'wary_alliance' })])).length).toBe(1);
    const tense = town(four(), [tie('m1', 'a1', 'political', { archetypeKey: 'mutual_leverage' })]);
    expect(conflictsAtPeace(tense, town(four(), [tie('m1', 'a1', 'respect', { archetypeKey: 'genuine_respect' })])).length).toBe(1);
  });
  test('while two still stand at odds across the powers, it is not', () => {
    const before = town(four(), [tie('m1', 'a1', 'rival'), tie('m2', 'a2', 'enemy')]);
    expect(conflictsAtPeace(before, town(four(), [tie('m2', 'a2', 'enemy')]))).toEqual([]);
    expect(conflictsAtPeace(before, before)).toEqual([]);
  });
  test('never one that had nobody at odds before the step', () => {
    expect(conflictsAtPeace(town(four(), []), town(four(), []))).toEqual([]);
    expect(conflictsAtPeace(town(four(), [tie('m1', 'm2', 'rival')]), town(four(), []))).toEqual([]);
  });
  test('never by a person taken away or ousted: the conflict passes on', () => {
    const before = town(four(), [tie('m1', 'a1', 'rival')]);
    expect(conflictsAtPeace(before, town(four().filter((p) => p.id !== 'a1'), []))).toEqual([]);
    const ousted = four(); ousted[2].ousted = true;
    expect(conflictsAtPeace(before, town(ousted, [tie('m1', 'a1', 'rival')]))).toEqual([]);
  });
  test('never where the two changed sides and their tie stands', () => {
    const before = town(four(), [tie('m1', 'a1', 'rival')]);
    const moved = four(); moved[2] = card('a1', [[M, 3, 1]]);
    expect(conflictsAtPeace(before, town(moved, [tie('m1', 'a1', 'rival')]))).toEqual([]);
  });
  test('never one the maker wrote words on, and never one the step itself brought', () => {
    const before = town(four(), [tie('m1', 'a1', 'rival')]);
    const worded = wordedQuarrelsOf({ dossier_edits: [{ part: `card:conflict:${quarrelIdOf(quarrel())}`, field: ['issue'], html: 'Fees' }, { part: 'card:relationship:tie_m1' }] });
    expect([...worded]).toEqual([quarrelIdOf(quarrel())]);
    expect(conflictsAtPeace(before, town(four(), []), { worded })).toEqual([]);
    expect(conflictsAtPeace(town(four(), [tie('m1', 'a1', 'rival')], []), town(four(), []))).toEqual([]);
  });
});

describe('the conflicts at peace taken out', () => {
  const none = () => new Set();
  test('the conflict ends though the places laid without it set two others at odds across its powers', () => {
    const before = town(four(), [tie('m1', 'a1', 'rival')]);
    const s = town(four(), []);
    // the places laid anew bring a tie at odds between the two seconds
    const settle = (/** @type {any} */ trial) => { trial.relationships = [tie('m2', 'a2', 'enemy')]; return new Set(['m2']); };
    const done = endAtPeace(before, s, { settle });
    expect(done.ended.map((c) => c.issue)).toEqual(['Guild fees']);
    expect([...done.places]).toEqual(['m2']);
    expect([s.conflicts, s.powerStructure.conflicts]).toEqual([[], []]);
    expect(pairsAtOdds(s.npcs, s.relationships, M, A).length).toBe(1); // at odds, and no conflict: as a birth too may leave two powers
  });
  test('"What changes" says that it ends, though two others stand at odds by then; a conflict its maker took out is told as before', () => {
    const ended = (/** @type {any} */ a, /** @type {any} */ b) => followsTold(a, b).parts.find((/** @type {any} */ part) => part.id === 'conflicts-ended')?.lines;
    const before = town(four(), [tie('m1', 'a1', 'rival')]);
    const ends = `The conflict between the ${M} and the ${A} ends.`;
    expect(ended(before, town(four(), [], []))).toEqual([ends]);
    expect(ended(before, town(four(), [tie('m2', 'a2', 'enemy')], []))).toEqual([ends]);
    expect(ended(before, town(four(), [tie('m1', 'a1', 'rival')], []))).toEqual(['Merchants against Artisans: Guild fees']);
  });
  test('a goal in the maker\'s own words that names the conflict is handed on, once a person, as naming what is gone', () => {
    const people = four();
    people[1].goal = { short: 'Put an end to guild fees.', long: 'See guild fees forgotten.' };
    people[3].goal = { short: 'Live to be old.', long: 'Die rich.' };
    const s = town(people, []);
    const done = endAtPeace(town(four(), [tie('m1', 'a1', 'rival')]), s, { settle: none });
    expect(done.left).toEqual([{ thing: { kind: 'person', id: 'm2' }, cause: 'words_name_ended' }]);
    expect(s.npcs[1].goal).toEqual(people[1].goal);
    // the sentence: nobody removed the conflict, so it never says "what you removed"
    expect(leftPlace('words_name_ended', 'N m2', 'Stowe')).toEqual({ left: 'Some words on N m2 still mention what is gone.' });
    expect(leftPlace('words_name_ended', '', 'Stowe')).toEqual({ left: 'Some words still mention what is gone.' });
    expect(leftPlace('words_name_gone', 'N m2', 'Stowe')).toEqual({ left: 'Some words on N m2 still mention what you removed.' });
  });
  test('a conflict whose two powers or whose cause the maker chose never ends by peace', () => {
    const before = town(four(), [tie('m1', 'a1', 'rival')]);
    const marked = { ...town(four(), []), townPlaces: { madeQuarrels: [{ issue: 'Guild fees' }] } };
    expect(isMakersQuarrel(marked)(quarrel())).toBe(true);
    expect(conflictsAtPeace(before, marked)).toEqual([]);
    expect(endAtPeace(before, marked, { settle: none }).ended).toEqual([]);
    // the mark of another conflict protects only its own
    expect(conflictsAtPeace(before, { ...town(four(), []), townPlaces: { madeQuarrels: [{ issue: 'Market tolls' }] } }).length).toBe(1);
  });
  test('a goal that speaks of a conflict holds while that conflict stands, and no longer', () => {
    const goal = { short: quarrelGoal('the Artisans', 'guild fees'), long: 'Live to be old.',
      intent: { short: { family: 'POWER', kind: 'conflict', target: { kind: 'power', id: A } }, long: { family: 'SELF', kind: 'age' } } };
    expect(goalOfQuarrelGone(goal, town(four(), []))).toBe(false);
    expect(goalOfQuarrelGone(goal, town(four(), [], []))).toBe(true);
    expect(goalOfQuarrelGone(goal, town(four(), [], [{ ...quarrel(), issue: 'Market tolls' }]))).toBe(true);
    expect(goalOfQuarrelGone(goal, town(four(), [], [{ ...quarrel(), parties: [M, 'Clergy'] }]))).toBe(true);
    // a goal of another kind, or in the maker's own words, speaks of no conflict
    expect(goalOfQuarrelGone({ short: 'Put an end to guild fees.', long: 'x' }, town(four(), [], []))).toBe(false);
    expect(goalOfQuarrelGone(null, town(four(), [], []))).toBe(false);
  });
});

describe('a conflict whose power is gone (the chair\'s word on R82)', () => {
  const none = () => new Set();
  const without = (/** @type {any} */ s, /** @type {string} */ power) => ({ ...s, powerStructure: { ...s.powerStructure, factions: s.powerStructure.factions.filter((/** @type {any} */ f) => f.faction !== power) } });
  const again = (/** @type {any} */ s, /** @type {string} */ power) => ({ ...s, powerStructure: { ...s.powerStructure, factions: [...s.powerStructure.factions, { faction: power }] } });
  test('it ends at the step\'s end, in both homes, whatever took the power off the list; the record remembers it', () => {
    const before = town(four(), [tie('m1', 'a1', 'rival')]);
    const s = without(town(four(), [tie('m1', 'a1', 'rival')]), A);
    expect(conflictsOfGonePowers(s).map((c) => c.issue)).toEqual(['Guild fees']);
    expect(conflictsOfGonePowers(before)).toEqual([]);
    const done = endAtPeace(before, s, { settle: none });
    expect(done.ended.map((c) => c.issue)).toEqual(['Guild fees']);
    expect([s.conflicts, s.powerStructure.conflicts]).toEqual([[], []]);
    // SET TO THE FIFTH TURN'S MEMORY (2026-12-25; it held one power's name): the conflict as it stood, its place, and the id its card had
    expect(goneQuarrelsOf(s)).toEqual([{ was: quarrel(), at: 0, card: quarrelIdOf(quarrel()) }]);
  });
  test('never one the maker chose by hand, and never one with words of the maker on it', () => {
    const before = town(four(), []);
    const chosen = { ...without(town(four(), []), A), townPlaces: { madeQuarrels: [{ issue: 'Guild fees' }] } };
    expect(conflictsOfGonePowers(chosen)).toEqual([]);
    expect(endAtPeace(before, chosen, { settle: none }).ended).toEqual([]);
    expect(chosen.conflicts).toEqual([quarrel()]);
    const worded = new Set([quarrelIdOf(quarrel())]);
    const written = without(town(four(), []), A);
    expect(conflictsOfGonePowers(written, { worded })).toEqual([]);
    expect(endAtPeace(before, written, { worded, settle: none }).ended).toEqual([]);
    expect([written.conflicts, written.townPlaces]).toEqual([[quarrel()], undefined]);
  });
  test('it comes back with its power, as it stood and where it stood; not where its two powers quarrel by another hand or its issue is taken', () => {
    const other = { ...quarrel(), parties: [M, 'Clergy'], issue: 'Market tolls' };
    const three = (/** @type {any[]} */ conflicts) => { const s = town(four(), [], conflicts); s.powerStructure.factions.push({ faction: 'Clergy' }); return s; };
    const gone = without(three([quarrel(), other]), A);
    endAtPeace(three([quarrel(), other]), gone, { settle: none });
    expect(gone.conflicts).toEqual([other]);
    const back = again(structuredClone(gone), A);
    endAtPeace(gone, back, { settle: none });
    expect([back.conflicts, back.powerStructure.conflicts, back.townPlaces]).toEqual([[quarrel(), other], [quarrel(), other], undefined]);
    // meanwhile the maker set the two against each other over another matter, or the issue went to another pair: it stays out, and is forgotten
    for (const meanwhile of [{ ...quarrel(), issue: 'A boundary' }, { ...quarrel(), parties: [M, 'Clergy'] }]) {
      const taken = again(structuredClone(gone), A);
      taken.conflicts = [meanwhile]; taken.powerStructure.conflicts = [structuredClone(meanwhile)];
      endAtPeace(gone, taken, { settle: none });
      expect([taken.conflicts, taken.townPlaces]).toEqual([[meanwhile], undefined]);
    }
    // while the power is away the record remembers it on
    const still = structuredClone(gone);
    endAtPeace(gone, still, { settle: none });
    expect(goneQuarrelsOf(still).map((m) => m.was.parties)).toEqual([[M, A]]);
  });
  const C = 'Clergy';
  const powersIn = (/** @type {string[]} */ names, /** @type {any[]} */ conflicts, places = undefined) => ({ _seed: 'peace', npcs: four(), relationships: [], conflicts: structuredClone(conflicts),
    powerStructure: { factions: names.map((faction) => ({ faction })), conflicts: structuredClone(conflicts) }, ...(places ? { townPlaces: structuredClone(places) } : {}) });
  /** One step: the list of powers set to `names`, the rest as the record before it left it. */
  const stepTo = (/** @type {any} */ was, /** @type {string[]} */ names) => { const s = powersIn(names, was.conflicts, was.townPlaces); endAtPeace(was, s, { settle: none }); return s; };
  test('an entry is kept as long as either of its two powers is away: one leaves, then the other, the first comes back, then the second', () => {
    let s = stepTo(powersIn([M, A, C], [quarrel()]), [M, C]);
    expect(s.conflicts).toEqual([]);
    s = stepTo(s, [C]);
    s = stepTo(s, [C, A]);
    expect([s.conflicts, goneQuarrelsOf(s).length]).toEqual([[], 1]);
    s = stepTo(s, [C, A, M]);
    expect([s.conflicts, s.powerStructure.conflicts, s.townPlaces]).toEqual([[quarrel()], [quarrel()], undefined]);
  });
  test('both its powers leave in one step: it is remembered all the same, and stands again once both stand', () => {
    let s = stepTo(powersIn([M, A, C], [quarrel()]), [C]);
    expect([s.conflicts, goneQuarrelsOf(s).map((m) => m.was.issue)]).toEqual([[], ['Guild fees']]);
    s = stepTo(s, [C, M]);
    expect(s.conflicts).toEqual([]);
    s = stepTo(s, [C, M, A]);
    expect([s.conflicts, s.townPlaces]).toEqual([[quarrel()], undefined]);
  });
  test('where what it passed into is itself kept, the first one comes back; while its power is away, the passed one does', () => {
    const passed = { ...quarrel(), parties: [C, A] };
    const kept = { goneQuarrels: [{ was: quarrel(), at: 0, card: quarrelIdOf(quarrel()), now: { parties: [C, A], issue: 'Guild fees' } }, { was: passed, at: 0, card: quarrelIdOf(passed) }] };
    // the first holder rules again and the other power is back: the first conflict, and nothing left in the memory
    const first = stepTo(powersIn([C], [], kept), [C, M, A]);
    expect([first.conflicts, first.townPlaces]).toEqual([[quarrel()], undefined]);
    // the other power is back and the first holder is not: the conflict the new holder had, and the first one waits on
    const second = stepTo(powersIn([C], [], kept), [C, A]);
    expect([second.conflicts, goneQuarrelsOf(second).map((m) => m.was.parties)]).toEqual([[passed], [[M, A]]]);
    // then the first holder: the conflict is the first one again
    const third = stepTo(second, [C, A, M]);
    expect([third.conflicts, third.townPlaces]).toEqual([[quarrel()], undefined]);
  });
  test('two that end in one step come back in the order they stood in', () => {
    const [x, y, z] = [quarrel(), { ...quarrel(), parties: [C, A], issue: 'Market tolls' }, { ...quarrel(), parties: [M, C], issue: 'A boundary' }];
    let s = stepTo(powersIn([M, A, C], [x, y, z]), [M, C]);
    expect([s.conflicts, goneQuarrelsOf(s).map((m) => m.at)]).toEqual([[z], [0, 1]]);
    s = stepTo(s, [M, C, A]);
    expect([s.conflicts, s.powerStructure.conflicts]).toEqual([[x, y, z], [x, y, z]]);
  });
  test('the wants its going dealt anew come back with it, each where nobody has touched it since', () => {
    const [mine, theirs, dealt] = [{ short: 'Win the fees.', long: 'Rest.' }, { short: 'Hold the fees.', long: 'Rest.' }, { short: 'Find other work.', long: 'Rest.' }];
    const kept = { goneQuarrels: [{ was: quarrel(), at: 0, card: quarrelIdOf(quarrel()), wants: [{ id: 'm1', was: mine, now: dealt }, { id: 'a1', was: theirs, now: dealt }] }] };
    const away = powersIn([M, C], [], kept);
    away.npcs[0].goal = structuredClone(dealt);                       // as the going dealt it: given back
    away.npcs[2].goal = { short: 'Something the maker wrote.', long: 'Rest.' }; // touched since: left as it is
    const back = powersIn([M, C, A], [], kept);
    back.npcs = structuredClone(away.npcs);
    endAtPeace(away, back, { settle: none });
    expect([back.conflicts, back.npcs[0].goal, back.npcs[2].goal]).toEqual([[quarrel()], mine, { short: 'Something the maker wrote.', long: 'Rest.' }]);
  });
  test('the cards a step moved: one that passed with the seat, one that came back, each also under the name a power bears by then', () => {
    const [x, passed] = [quarrel(), { ...quarrel(), parties: [C, A] }];
    const entry = { was: x, at: 0, card: quarrelIdOf(x), now: { parties: [C, A], issue: 'Guild fees' } };
    // it passed: the record remembers it since this step, with what it passed into
    const then = powersIn([M, A, C], [x]);
    const away = powersIn([A, C], [passed], { goneQuarrels: [entry] });
    expect(quarrelCardsMoved(then, away)).toEqual([[quarrelIdOf(x), quarrelIdOf(passed)]]);
    // it came back: the passed one is the first one again
    expect(quarrelCardsMoved(away, powersIn([A, C, M], [x]))).toEqual([[quarrelIdOf(passed), quarrelIdOf(x)]]);
    // it ended and came back with its power under the name its maker gave that power meanwhile
    const named = { ...x, parties: ['Traders', A] };
    const kept = powersIn([A, C], [], { goneQuarrels: [{ was: x, at: 0, card: quarrelIdOf(x) }] });
    const back = powersIn([A, C], [named]);
    back.powerStructure.factions.push({ faction: 'Traders', formerNames: [M] });
    expect(quarrelCardsMoved(kept, back)).toEqual([[quarrelIdOf(x), quarrelIdOf(named)]]);
    // given back at a crisis's end, its power renamed under the crisis
    const under = powersIn([A, C], [], { crisisQuarrels: [{ type: 'famine', was: [x], under: [] }] });
    under.powerStructure.factions.push({ faction: 'Traders', formerNames: [M] });
    expect(quarrelCardsMoved(under, back)).toEqual([[quarrelIdOf(x), quarrelIdOf(named)]]);
    // it stands on under another id: its two powers named the other way round, or one of them called otherwise since
    const turned = { ...x, parties: [A, M] };
    expect(quarrelCardsMoved(powersIn([M, A], [x]), powersIn([M, A], [turned]))).toEqual([[quarrelIdOf(x), quarrelIdOf(turned)]]);
    const called = powersIn([A, C], [named]);
    called.powerStructure.factions.push({ faction: 'Traders', formerNames: [M] });
    expect(quarrelCardsMoved(then, called)).toEqual([[quarrelIdOf(x), quarrelIdOf(named)]]);
    // the first one comes back through a chain (what it had passed into had itself gone with a power): from that one's card too
    const chain = powersIn([C], [], { goneQuarrels: [entry, { was: passed, at: 0, card: quarrelIdOf(passed) }] });
    expect(quarrelCardsMoved(chain, powersIn([C, M, A], [x]))).toEqual([[quarrelIdOf(passed), quarrelIdOf(x)]]);
    // a conflict that stands where it stood, and one that only ended, moved no card
    expect([quarrelCardsMoved(then, then), quarrelCardsMoved(then, powersIn([A, C], [], { goneQuarrels: [{ was: x, at: 0, card: quarrelIdOf(x) }] }))]).toEqual([[], []]);
  });
  test('a power renamed while it is away: the wants kept with its conflict name it as it is called now', () => {
    const goal = { short: quarrelGoal(`the ${M}`, 'guild fees'), long: 'Rest.', intent: { short: { family: 'POWER', kind: 'conflict', target: { kind: 'power', id: M } } } };
    const kept = { goneQuarrels: [{ was: quarrel(), at: 0, card: quarrelIdOf(quarrel()), wants: [{ id: 'a1', was: goal, now: { short: 'Find other work.', long: 'Rest.' } }] }] };
    const s = powersIn([A, C], [], kept);
    s.powerStructure.factions.push({ faction: 'Traders', formerNames: [M] });
    const [entry] = goneQuarrelsOf(s);
    expect([entry.was.parties, entry.wants?.[0].was.intent.short.target.id, String(entry.wants?.[0].was.short).includes('the Traders')]).toEqual([['Traders', A], 'Traders', true]);
  });
  test('a settlement with no seed deals no want, so nothing ends there', () => {
    const s = without(town(four(), []), A);
    delete (/** @type {any} */ (s))._seed;
    expect(endAtPeace(town(four(), []), s, { settle: none }).ended).toEqual([]);
    expect(s.conflicts).toEqual([quarrel()]);
  });
});

describe('through the door, on forged settlements', () => {
  /** @type {any[]} */ const TOWNS = [];
  beforeAll(async () => {
    for (const [size, seed] of [['village', 'peace-1'], ['village', 'peace-2'], ['town', 'peace-3'], ['town', 'peace-4'], ['city', 'peace-5'], ['city', 'peace-6'], ['metropolis', 'peace-7']]) TOWNS.push(await forged(size, seed));
  }, 180_000);

  const ids = (/** @type {any} */ s) => [s.conflicts, s.powerStructure.conflicts].map((home) => home.map(quarrelIdOf));
  const pairs = (/** @type {any} */ s, /** @type {any} */ c) => pairsAtOdds(s.npcs, s.relationships, c.parties[0], c.parties[1]);
  /** The open ties at odds between two people. */
  const between = (/** @type {any} */ s, /** @type {any} */ pair) => s.relationships.filter((/** @type {any} */ t) => oddsOfTie(t) && [String(t.from), String(t.to)].sort().join() === [String(pair.a.id), String(pair.b.id)].sort().join());
  const speaksOf = (/** @type {any} */ s, /** @type {any} */ c) => {
    const issue = String(c.issue).toLowerCase();
    const goals = s.npcs.filter((/** @type {any} */ p) => !p._userEdits && [p.goal?.short, p.goal?.long].some((w) => String(w ?? '').toLowerCase().includes(issue))).map((/** @type {any} */ p) => p.name);
    const notes = (s.powerStructure.factionRelationships || []).filter((/** @type {any} */ r) => String(r.narrative || '').toLowerCase().includes(`at odds over ${issue}`)).map((/** @type {any} */ r) => r.pair.join('~'));
    return [...goals, ...notes];
  };

  test('peace made tie by tie: the conflict passes while two stand at odds, and ends when nobody does', () => {
    let ended = 0, passed = 0;
    for (const born of TOWNS) {
      for (const c of born.conflicts) {
        let row = { id: 'x', settlement: structuredClone(born) };
        const id = quarrelIdOf(c);
        if (!pairs(row.settlement, c).length) continue;
        for (let step = 0; step < 40; step += 1) {
          const s = row.settlement;
          const at = pairs(s, c);
          if (!at.length) break;
          const [one] = between(s, at[0]);
          const done = applyTownChange(row, { kind: 'remove-tie', id: String(one.id) });
          if (!done.ok) break; // a tie its page does not offer to take away
          const after = /** @type {any} */ (done.town.settlement);
          const where = `${born.name} ${c.parties.join(' against ')} step ${step}`;
          expect(ids(after)[0], where).toEqual(ids(after)[1]); // both homes alike
          if (ids(after)[0].includes(id)) {
            // it stands: two still stand at odds across its powers, and it is theirs (never a conflict left with nobody at odds)
            expect(pairs(after, c).length, where).toBeGreaterThan(0);
            const found = pointPeopleOf(after, c);
            expect(found.standing, where).not.toBe(null);
            if (String(found.people) !== String(pointPeopleOf(s, c).people)) passed += 1;
          } else {
            ended += 1;
            expect(done.delta.some((/** @type {any} */ l) => l.op === 'remove' && l.thing.kind === 'quarrel' && l.thing.id === id && l.cause === 'peace_made'), where).toBe(true);
            expect(speaksOf(after, c), where).toEqual([]);
            // every other conflict stands as it stood
            expect(ids(after)[0], where).toEqual(ids(s)[0].filter((x) => x !== id));
            break;
          }
          row = /** @type {any} */ (done.town);
        }
      }
    }
    expect(ended).toBeGreaterThan(3);
    expect(passed).toBeGreaterThan(0);
  });

  test('a point person taken away ends nothing: the conflict passes to the next pair at odds, else to the next in rank', () => {
    let seen = 0;
    for (const born of TOWNS) {
      for (const c of born.conflicts) {
        const [first] = pointPeopleOf(born, c).people;
        if (!first) continue;
        const done = applyTownChange({ id: 'x', settlement: structuredClone(born) }, { kind: 'remove-person', id: first });
        if (!done.ok) continue;
        const after = /** @type {any} */ (done.town.settlement);
        seen += 1;
        expect(ids(after)[0]).toEqual(ids(born)[0]);
        expect(ids(after)[1]).toEqual(ids(born)[1]);
        const now = pointPeopleOf(after, c);
        expect(now.people).not.toContain(first);
        expect(now.standing === null).toBe(pairs(after, c).length === 0);
      }
    }
    expect(seen).toBeGreaterThan(3);
  });

  test('a conflict whose cause the maker chose stands when peace is made, by a mark no reader is given', () => {
    let seen = 0;
    for (const born of TOWNS) {
      const c = born.conflicts.find((/** @type {any} */ x) => pairs(born, x).length === 1 && between(born, pairs(born, x)[0]).length === 1);
      if (!c) continue;
      const may = quarrelChoices(born, quarrelIdOf(c));
      const about = may?.kinds.find((/** @type {any} */ k) => k.key !== may.about)?.key;
      if (!about) continue;
      const chosen = applyTownChange({ id: 'x', settlement: structuredClone(born) }, { kind: 'set-quarrel', id: quarrelIdOf(c), from: may.from, to: may.to, about });
      if (!chosen.ok) continue;
      const mine = /** @type {any} */ (chosen.town.settlement);
      const now = mine.conflicts.find((/** @type {any} */ x) => String(x.parties) === String(c.parties));
      // SET TO THE NEW TRUTH 2026-12-26: the mark is known by its two powers and its issue
      expect(mine.townPlaces.madeQuarrels).toEqual([{ parties: now.parties, issue: now.issue }]);
      expect(chosen.delta).toContainEqual({ op: 'change', thing: { kind: 'part', name: 'townPlaces' }, cause: 'attribute_set' });
      expect('townPlaces' in playersRecordAtRest(mine)).toBe(false);
      if (pairs(mine, now).length !== 1) continue; // the goals dealt again moved nobody; where the step's end did, another town shows it
      const [one] = between(mine, pairs(mine, now)[0]);
      const done = applyTownChange(chosen.town, { kind: 'remove-tie', id: String(one.id) });
      if (!done.ok) continue;
      seen += 1;
      expect(pairs(done.town.settlement, now).length).toBe(0);
      expect(ids(done.town.settlement)[0]).toContain(quarrelIdOf(now));
      expect(ids(done.town.settlement)[1]).toContain(quarrelIdOf(now));
    }
    expect(seen).toBeGreaterThan(0);
  });

  test('a goal in the maker\'s own words that names a conflict which ends in peace is told to the maker', () => {
    let seen = 0;
    for (const born of TOWNS) {
      const c = born.conflicts.find((/** @type {any} */ x) => pairs(born, x).length === 1 && between(born, pairs(born, x)[0]).length === 1);
      if (!c) continue;
      const own = structuredClone(born);
      const at = pairs(own, c)[0];
      const writer = own.npcs.find((/** @type {any} */ p) => p.id !== at.a.id && p.id !== at.b.id);
      writer.goal = { short: `Put an end to ${String(c.issue).charAt(0).toLowerCase()}${String(c.issue).slice(1)}.`, long: 'Live to be old.' };
      const [one] = between(own, at);
      const done = applyTownChange({ id: 'x', settlement: own }, { kind: 'remove-tie', id: String(one.id) });
      if (!done.ok || ids(done.town.settlement)[0].includes(quarrelIdOf(c))) continue;
      seen += 1;
      expect(done.left).toContainEqual({ thing: { kind: 'person', id: String(writer.id) }, cause: 'words_name_ended' });
      expect(done.left.some((/** @type {any} */ l) => l.cause === 'words_name_gone')).toBe(false);
      expect(done.town.settlement.npcs.find((/** @type {any} */ p) => p.id === writer.id).goal).toEqual(writer.goal);
    }
    expect(seen).toBeGreaterThan(0);
  });

  test('an institution out, its person\'s goal speaks of a conflict that ends in peace meanwhile: back, the goal speaks of it no more', () => {
    let seen = 0;
    for (const born of TOWNS) {
      for (const c of born.conflicts) {
        if (seen || !pairs(born, c).length) continue;
        const atOdds = new Set(pairs(born, c).flatMap((pair) => [String(pair.a.id), String(pair.b.id)]));
        const housed = (/** @type {any} */ p) => p.institution?.kind === 'house' ? String(p.institution.key) : null;
        const taken = new Set(born.npcs.filter((/** @type {any} */ p) => atOdds.has(String(p.id))).map(housed));
        for (const person of born.npcs.filter((/** @type {any} */ p) => housed(p) && !taken.has(housed(p)) && !atOdds.has(String(p.id)) && p.memberships?.some((/** @type {any} */ m) => c.parties.includes(m.power)))) {
          if (seen) break;
          const own = structuredClone(born);
          const mine = person.memberships.find((/** @type {any} */ m) => c.parties.includes(m.power)).power;
          const rival = c.parties.find((/** @type {string} */ name) => name !== mine);
          const issue = `${String(c.issue).charAt(0).toLowerCase()}${String(c.issue).slice(1)}`;
          const card = own.npcs.find((/** @type {any} */ p) => p.id === person.id);
          card.goal = { ...card.goal, short: quarrelGoal(powerNameWithArticle(rival), issue),
            intent: { ...card.goal?.intent, short: { family: 'POWER', kind: 'conflict', target: { kind: 'power', id: rival } } } };
          let step = applyTownChange({ id: 'x', settlement: own }, { kind: 'remove-institution', name: housed(person) });
          if (!step.ok || step.town.settlement.npcs.some((/** @type {any} */ p) => p.id === person.id) || !ids(step.town.settlement)[0].includes(quarrelIdOf(c))) continue;
          // peace, tie by tie
          for (let i = 0; i < 40 && step.ok && ids(step.town.settlement)[0].includes(quarrelIdOf(c)) && pairs(step.town.settlement, c).length; i += 1) {
            const [one] = between(step.town.settlement, pairs(step.town.settlement, c)[0]);
            step = applyTownChange(step.town, { kind: 'remove-tie', id: String(one.id) });
          }
          if (!step.ok || ids(step.town.settlement)[0].includes(quarrelIdOf(c))) continue;
          const back = applyTownChange(step.town, { kind: 'add-institution', name: housed(person) });
          const again = back.ok ? back.town.settlement.npcs.find((/** @type {any} */ p) => p.id === person.id) : null;
          if (!again || ids(back.town.settlement)[0].includes(quarrelIdOf(c))) continue; // they did not come back, or the conflict did with them
          seen += 1;
          expect(goalOfQuarrelGone(again.goal, back.town.settlement)).toBe(false);
          expect(String(again.goal.short).toLowerCase()).not.toContain(issue.toLowerCase());
          expect(String(again.goal.short)).toMatch(/\S/);
        }
      }
    }
    expect(seen).toBe(1);
  });

  test('a conflict the maker wrote words on stands when peace is made', () => {
    let seen = 0;
    for (const born of TOWNS) {
      const c = born.conflicts.find((/** @type {any} */ x) => pairs(born, x).length === 1 && between(born, pairs(born, x)[0]).length === 1);
      if (!c) continue;
      const id = quarrelIdOf(c);
      const [one] = between(born, pairs(born, c)[0]);
      const plain = applyTownChange({ id: 'x', settlement: structuredClone(born) }, { kind: 'remove-tie', id: String(one.id) });
      const worded = applyTownChange({ id: 'x', settlement: structuredClone(born), dossier_edits: [{ part: `card:conflict:${id}`, field: ['issue'], html: 'In my own words', font: 'lora', size: 'body', ink: 'ink' }] }, { kind: 'remove-tie', id: String(one.id) });
      if (!plain.ok || !worded.ok) continue;
      seen += 1;
      expect(ids(plain.town.settlement)[0]).not.toContain(id);
      expect(ids(worded.town.settlement)[0]).toContain(id);
      expect(ids(worded.town.settlement)[1]).toContain(id);
    }
    expect(seen).toBeGreaterThan(0);
  });
});
