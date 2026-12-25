/**
 * peaceEnds.test.js: PEACE ENDS A CONFLICT (domain/townEdit/peaceEnds.js), on records made by hand and through the one door on forged
 * settlements: the maker makes peace between the people at odds, tie by tie, by the pages' own steps. While two still stand at odds the
 * conflict stands and passes to them; when nobody does it ends, in both its homes, with its note and the goals that spoke of it. A person
 * taken away ends nothing; a conflict the maker wrote words on never ends.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { forged } from '../../helpers/forgedTown.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { conflictsAtPeace, quarrelIdOf, wordedQuarrelsOf } from '../../../src/domain/townEdit/peaceEnds.js';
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
          if (pairs(after, c).length) {
            expect(ids(after)[0], where).toContain(id);
            const found = pointPeopleOf(after, c);
            expect(found.standing, where).not.toBe(null);
            if (String(found.people) !== String(pointPeopleOf(s, c).people)) passed += 1;
          } else if (ids(after)[0].includes(id)) {
            // nobody at odds, and the conflict stands: the places laid without it would set two at odds across its powers again (peaceEnds.js)
            expect(pointPeopleOf(after, c).standing, where).toBe(null);
            expect(done.delta.some((/** @type {any} */ l) => l.thing.kind === 'quarrel'), where).toBe(false);
            break;
          } else {
            ended += 1;
            expect(ids(after)[0], where).not.toContain(id);
            expect(done.delta.some((/** @type {any} */ l) => l.op === 'remove' && l.thing.kind === 'quarrel' && l.thing.id === id && l.cause === 'peace_made'), where).toBe(true);
            expect(speaksOf(after, c), where).toEqual([]);
            // every other conflict stands as it stood
            expect(ids(after)[0], where).toEqual(ids(s)[0].filter((x) => x !== id));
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
