/**
 * pointPeople.test.js: WHO STANDS FOR EACH POWER IN A CONFLICT (domain/people/pointPeople.js), on records made by hand, and the line
 * that names them (domain/display/pointPeopleLine.js). The generated settlements are read in tests/joins/conflictsSeam.test.js
 * and, as a reader is served them, in tests/security/conflictPeopleServed.test.js.
 */
import { describe, expect, test } from 'vitest';
import { STRESS_ECONOMIC_EFFECTS } from '../../../src/data/npcData.js';
import { homePlaceOf } from '../../../src/generators/people/standing.js';
import { MINOR_PLACE, TENSE_KINDS, oddsOfTie, pairsAtOdds, peaceMadeIn, pointPeopleOf, readerPointPeopleOf, sideOf } from '../../../src/domain/people/pointPeople.js';
import { pointLineOf, pointLineWords } from '../../../src/domain/display/pointPeopleLine.js';

const M = 'Merchants', A = 'Artisans', G = 'Guild Council';
const card = (id, places, more = {}) => ({ id, name: `N ${id}`, memberships: places.map(([power, rank, share]) => ({ power, rank, share })), ...more });
const tie = (from, to, type, more = {}) => ({ id: `tie_${from}`, from, to, type, ...more });
const conflict = { parties: [M, A], issue: 'Guild fees', stakes: 'Who sets them', intensity: 'moderate' };

/** Six people: the first three of each power. */
const six = () => [
  card('m1', [[M, 1, 1]]), card('m2', [[M, 2, 1]]), card('m3', [[M, 3, 1]]),
  card('a1', [[A, 1, 1]]), card('a2', [[A, 2, 1]]), card('a3', [[A, 3, 1]]),
];

describe('the kinds of tie that set two people at odds', () => {
  test('every tense kind is a kind of the store, by its own printed name, and none is an enemy or a rival', () => {
    for (const [key, name] of Object.entries(TENSE_KINDS)) {
      expect(STRESS_ECONOMIC_EFFECTS[key]?.label, key).toBe(name);
      expect(['political', 'debtor_creditor', 'family'], key).toContain(STRESS_ECONOMIC_EFFECTS[key].type);
    }
    // set to the chair's ruling of 2026-12-25: the political kinds, the family kind and the kinds of debt, but for the two whose own lines tell of thanks and patience
    const taken = Object.entries(STRESS_ECONOMIC_EFFECTS).filter(([, row]) => ['political', 'debtor_creditor', 'family'].includes(row.type)).map(([key]) => key)
      .filter((key) => !['old_debt', 'money_on_account'].includes(key)).sort();
    expect(taken).toEqual(Object.keys(TENSE_KINDS).sort());
    expect(Object.keys(TENSE_KINDS)).toContain('secret_between');
  });
  test('an old debt and money on account set nobody at odds, by key or by printed name', () => {
    for (const key of ['old_debt', 'money_on_account']) {
      expect(oddsOfTie({ type: 'debtor_creditor', archetypeKey: key }), key).toBe(null);
      expect(oddsOfTie({ type: 'debtor_creditor', typeName: STRESS_ECONOMIC_EFFECTS[key].label }), key).toBe(null);
    }
    const record = { npcs: six(), relationships: [tie('m1', 'a1', 'debtor_creditor', { archetypeKey: 'old_debt' }), tie('m2', 'a2', 'debtor_creditor', { archetypeKey: 'money_on_account' })] };
    expect(pointPeopleOf(record, conflict)).toEqual({ people: ['m1', 'a1'], standing: null, pairs: 0 });
  });
  test('an enemy, a rival, a tense kind by its key or by its printed name; never a covert tie, never a friendly kind', () => {
    expect(oddsOfTie({ type: 'enemy' })).toBe('enemies');
    expect(oddsOfTie({ type: 'rival' })).toBe('rivals');
    expect(oddsOfTie({ type: 'political', archetypeKey: 'mutual_leverage' })).toBe('tense');
    expect(oddsOfTie({ type: 'debtor_creditor', typeName: 'Financial Dependence' })).toBe('tense'); // set to the ruling: an old debt is no strain
    expect(oddsOfTie({ type: 'enemy', covert: true })).toBe(null);
    expect(oddsOfTie({ type: 'debtor_creditor', archetypeKey: 'handler_debt', covert: true })).toBe(null);
    expect(oddsOfTie({ type: 'ally', archetypeKey: 'wary_alliance' })).toBe(null);
    expect(oddsOfTie(null)).toBe(null);
  });
});

describe('whose side a person is on', () => {
  test('the power they lead, though their home is elsewhere; else their home; else none', () => {
    expect(sideOf(card('x', [[M, 1, 0.3], [A, null, 0.7]]), M, A)).toBe(M);
    expect(sideOf(card('x', [[M, 2, 0.3], [A, null, 0.7]]), M, A)).toBe(A);
    expect(sideOf(card('x', [[G, 1, 0.9], [A, 3, 0.1]]), M, A)).toBe(null);
    expect(sideOf(card('x', []), M, A)).toBe(null);
  });
  test('a home is read as the people\'s own reckoning reads it', () => {
    for (const c of [card('x', [[M, 2, 0.5], [A, 3, 0.5]]), card('y', [[A, null, 0.2], [M, null, 0.8]]), card('z', [])]) {
      const home = homePlaceOf(c)?.power ?? null;
      expect(sideOf(c, M, A)).toBe(home);
    }
  });
});

describe('the pair', () => {
  test('the best ranked pair at odds: the leaders before anybody else', () => {
    const record = { npcs: six(), relationships: [tie('m2', 'a2', 'enemy'), tie('a1', 'm1', 'rival'), tie('m3', 'a3', 'enemy')] };
    expect(pointPeopleOf(record, conflict)).toEqual({ people: ['m1', 'a1'], standing: 'rivals', pairs: 3 });
  });
  test('the worse place of the two decides first: second against second before first against third', () => {
    const record = { npcs: six(), relationships: [tie('m1', 'a3', 'enemy'), tie('m2', 'a2', 'rival')] };
    expect(pointPeopleOf(record, conflict).people).toEqual(['m2', 'a2']);
  });
  test('at equal places open enemies and rivals stand before a tense tie, then the roster decides', () => {
    const record = { npcs: six(), relationships: [tie('m1', 'a2', 'political', { archetypeKey: 'mutual_leverage' }), tie('m2', 'a1', 'rival')] };
    expect(pointPeopleOf(record, conflict)).toEqual({ people: ['m2', 'a1'], standing: 'rivals', pairs: 2 });
    const two = { npcs: six(), relationships: [tie('m2', 'a1', 'rival'), tie('m1', 'a2', 'enemy')] };
    expect(pointPeopleOf(two, conflict).people).toEqual(['m1', 'a2']);
  });
  test('two ties between the same two: the stronger says how they stand', () => {
    const record = { npcs: six(), relationships: [tie('m1', 'a1', 'debtor_creditor', { archetypeKey: 'old_debt' }), tie('a1', 'm1', 'enemy')] };
    expect(pointPeopleOf(record, conflict)).toEqual({ people: ['m1', 'a1'], standing: 'enemies', pairs: 1 });
  });
  test('the people answer in the order of the conflict\'s parties', () => {
    const record = { npcs: six(), relationships: [tie('a1', 'm1', 'rival')] };
    expect(pointPeopleOf(record, { parties: [A, M] }).people).toEqual(['a1', 'm1']);
  });
  test('never a covert tie, never an ousted person, never one person on both sides', () => {
    const covert = { npcs: six(), relationships: [tie('m1', 'a1', 'enemy', { covert: true })] };
    expect(pointPeopleOf(covert, conflict)).toEqual({ people: ['m1', 'a1'], standing: null, pairs: 0 });
    const people = six(); people[0].ousted = true;
    const ousted = { npcs: people, relationships: [tie('m1', 'a1', 'enemy'), tie('m3', 'a3', 'rival')] };
    expect(pointPeopleOf(ousted, conflict)).toEqual({ people: ['m3', 'a3'], standing: 'rivals', pairs: 1 });
    const both = { npcs: [card('x', [[M, 2, 0.5], [A, 2, 0.5]]), card('y', [[M, 3, 0.5], [A, 3, 0.5]])], relationships: [tie('x', 'y', 'enemy')] };
    const found = pointPeopleOf(both, conflict);
    expect(found.standing).toBe(null);
    expect(found.people[0]).not.toBe(found.people[1]);
  });
  test('a minor figure counts as the fourth place', () => {
    const record = { npcs: [...six(), card('m9', [[M, null, 1]])], relationships: [tie('m9', 'a1', 'enemy')] };
    expect(pairsAtOdds(record.npcs, record.relationships, M, A)[0].ranks).toEqual([MINOR_PLACE, 1]);
  });
});

describe('where no pair at odds stands', () => {
  test('the first in rank of each side, standing null', () => {
    expect(pointPeopleOf({ npcs: six().reverse(), relationships: [] }, conflict)).toEqual({ people: ['m1', 'a1'], standing: null, pairs: 0 });
  });
  test('a side with nobody answers nobody; a member whose side is elsewhere stands where the power has no one of its own', () => {
    expect(pointPeopleOf({ npcs: [card('m1', [[M, 1, 1]])], relationships: [] }, conflict).people).toEqual(['m1', null]);
    const guest = { npcs: [card('m1', [[M, 1, 1]]), card('g', [[G, 2, 0.8], [A, null, 0.2]])], relationships: [] };
    expect(pointPeopleOf(guest, conflict).people).toEqual(['m1', 'g']);
    expect(pointPeopleOf({ npcs: [], relationships: [] }, conflict).people).toEqual([null, null]);
  });
  test('whoever leads the other power never stands for this one, whichever of the two is named first', () => {
    // the leader of the Artisans has a lesser place among the Merchants, who have nobody of their own
    const people = [card('a1', [[A, 1, 0.4], [M, 2, 0.6]]), card('a2', [[A, 2, 1]])];
    expect(pointPeopleOf({ npcs: people, relationships: [] }, conflict).people).toEqual([null, 'a1']);
    expect(pointPeopleOf({ npcs: people, relationships: [] }, { parties: [A, M] }).people).toEqual(['a1', null]);
    // one whose home is the other power stands for it, and never for this one
    const homed = [card('h', [[A, 2, 0.7], [M, 2, 0.3]])];
    expect(pointPeopleOf({ npcs: homed, relationships: [] }, conflict).people).toEqual([null, 'h']);
    expect(pointPeopleOf({ npcs: homed, relationships: [] }, { parties: [A, M] }).people).toEqual(['h', null]);
  });
  test('total over anything', () => {
    for (const record of [null, undefined, {}, { npcs: 'x', relationships: 3 }, { npcs: [null, 4, {}], relationships: [null, {}] }]) {
      expect(pointPeopleOf(record, conflict).people).toEqual([null, null]);
      expect(pointPeopleOf(record, null).people).toEqual([null, null]);
      expect(pointPeopleOf(record, { parties: [M, M] }).people).toEqual([null, null]);
    }
  });
  test('it writes nothing', () => {
    const record = { npcs: six(), relationships: [tie('m1', 'a1', 'enemy')] };
    const before = JSON.stringify([record, conflict]);
    pointPeopleOf(record, conflict); readerPointPeopleOf(record, conflict); pointLineOf(record, conflict);
    expect(JSON.stringify([record, conflict])).toBe(before);
  });
});

describe('peace made across a conflict\'s two powers', () => {
  const before = () => ({ npcs: six(), relationships: [tie('m1', 'a1', 'rival'), tie('m2', 'a2', 'enemy')] });
  test('two who stood at odds have no tie at odds left, and everybody who stood at odds is still there', () => {
    expect(peaceMadeIn(before(), { npcs: six(), relationships: [tie('m2', 'a2', 'enemy')] }, conflict)).toBe(true);
    expect(peaceMadeIn(before(), { npcs: six(), relationships: [tie('m1', 'a1', 'ally'), tie('m2', 'a2', 'enemy')] }, conflict)).toBe(true);
    // though others stand at odds across the two powers by now
    expect(peaceMadeIn(before(), { npcs: six(), relationships: [tie('m3', 'a3', 'enemy')] }, conflict)).toBe(true);
  });
  test('not where the ties stand, where nobody stood at odds, or where one who stood at odds is gone or ousted', () => {
    expect(peaceMadeIn(before(), before(), conflict)).toBe(false);
    expect(peaceMadeIn({ npcs: six(), relationships: [] }, { npcs: six(), relationships: [] }, conflict)).toBe(false);
    expect(peaceMadeIn(before(), { npcs: six().slice(1), relationships: [tie('m2', 'a2', 'enemy')] }, conflict)).toBe(false);
    const people = six(); people[0].ousted = true;
    expect(peaceMadeIn(before(), { npcs: people, relationships: [tie('m2', 'a2', 'enemy')] }, conflict)).toBe(false);
    expect(peaceMadeIn(before(), null, conflict)).toBe(false);
    expect(peaceMadeIn(before(), before(), null)).toBe(false);
  });
});

describe('what a reader\'s page may name', () => {
  test('the two who lead the two powers, at odds; of a lesser pair nothing, and never the first in rank alone', () => {
    const leaders = { npcs: six(), relationships: [tie('m1', 'a1', 'rival')] };
    expect(readerPointPeopleOf(leaders, conflict)).toEqual({ people: ['m1', 'a1'], standing: 'rivals', pairs: 1 });
    const lesser = { npcs: six(), relationships: [tie('m2', 'a1', 'rival')] };
    expect(readerPointPeopleOf(lesser, conflict).people).toEqual([null, null]);
    expect(readerPointPeopleOf({ npcs: six(), relationships: [] }, conflict).people).toEqual([null, null]);
  });
});

describe('the line', () => {
  const named = () => { const people = six(); people[0].name = 'Aldric Voss'; people[3].name = 'Bera Thane'; return people; };
  test('two people at odds: both halves and how they stand', () => {
    const line = (type, more) => pointLineWords(pointLineOf({ npcs: named(), relationships: [tie('m1', 'a1', type, more)] }, conflict));
    expect(line('rival')).toBe('Aldric Voss for the Merchants, Bera Thane for the Artisans. They are rivals.');
    expect(line('enemy')).toBe('Aldric Voss for the Merchants, Bera Thane for the Artisans. They are enemies.');
    expect(line('political', { archetypeKey: 'gov_mil_friction' })).toBe('Aldric Voss for the Merchants, Bera Thane for the Artisans; there is tension between them.'); // one sentence: no sentence of five words stands twice on a tab (X-50)
  });
  test('no pair at odds: the first sentence alone; one side empty: the other\'s half; nobody: no line', () => {
    expect(pointLineWords(pointLineOf({ npcs: named(), relationships: [] }, conflict))).toBe('Aldric Voss for the Merchants, Bera Thane for the Artisans.');
    expect(pointLineWords(pointLineOf({ npcs: named().slice(3), relationships: [] }, conflict))).toBe('Bera Thane for the Artisans.');
    expect(pointLineOf({ npcs: [], relationships: [] }, conflict)).toBe(null);
    expect(pointLineWords(null)).toBe('');
  });
  test('a reader\'s line: the leaders at odds or nothing', () => {
    expect(pointLineOf({ npcs: named(), relationships: [] }, conflict, { reader: true })).toBe(null);
    expect(pointLineWords(pointLineOf({ npcs: named(), relationships: [tie('m1', 'a1', 'enemy')] }, conflict, { reader: true })))
      .toBe('Aldric Voss for the Merchants, Bera Thane for the Artisans. They are enemies.');
  });
  test('a rename follows by itself: the line holds no name of its own', () => {
    const record = { npcs: named(), relationships: [tie('m1', 'a1', 'rival')] };
    record.npcs[0].name = 'Aldric the Younger';
    expect(pointLineWords(pointLineOf(record, conflict))).toContain('Aldric the Younger for the Merchants');
  });
});
