/**
 * THE PROOF OF R1 (tests/helpers/townEditProof.js), held on a forged town (TOWN PEOPLE 1, unit P0).
 * It must find every difference a delta does not list, name each by its thing (never by its
 * position), and pass a difference a line lists.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { differences, expectOnlyListed, unlistedDifferences } from '../../helpers/townEditProof.js';

let town;
beforeAll(() => {
  town = generateSettlementPipeline(
    { settType: 'village', terrainOverride: 'hills', tradeRouteAccess: 'river', culture: 'germanic', monsterThreat: 'moderate' },
    null,
    { seed: 'amend-m2-2', customContent: {} },
  );
});
const copy = () => structuredClone(town);
const line = (op, thing, field, cause = 'test') => (field ? { op, thing, field, cause } : { op, thing, cause });

describe('town editor: the proof of R1', () => {
  test('a town compared with its own copy has no difference', () => {
    expect(differences(town, copy())).toEqual([]);
  });

  test('a changed field of a person is found by the person, and a line naming it passes', () => {
    const after = copy();
    const person = after.npcs[2];
    person.goal = { ...person.goal, short: 'Something else entirely.' };
    const diff = unlistedDifferences(town, after, []);
    expect(diff.map(({ op, thing, field }) => ({ op, thing, field }))).toEqual([{ op: 'change', thing: { kind: 'person', id: person.id }, field: 'goal' }]);
    expect(unlistedDifferences(town, after, [line('change', { kind: 'person', id: person.id }, 'goal')])).toEqual([]);
    expect(unlistedDifferences(town, after, [line('change', { kind: 'person', id: person.id })])).toEqual([]);
    // a line on another field, or another person, does not cover it
    expect(unlistedDifferences(town, after, [line('change', { kind: 'person', id: person.id }, 'secret')])).toHaveLength(1);
    expect(unlistedDifferences(town, after, [line('change', { kind: 'person', id: after.npcs[0].id }, 'goal')])).toHaveLength(1);
  });

  test('a removed person is one remove by id: the people after them are not changed by their position', () => {
    const after = copy();
    const [gone] = after.npcs.splice(1, 1);
    expect(unlistedDifferences(town, after, []).map((d) => d.op + ' ' + d.at)).toEqual([`remove npcs[${gone.id}]`]);
    expect(unlistedDifferences(town, after, [line('remove', { kind: 'person', id: gone.id })])).toEqual([]);
  });

  test('a remove listed with its ties left unlisted is caught: the ties are named by their id', () => {
    const after = copy();
    const gone = after.npcs[0];
    after.npcs = after.npcs.filter((n) => n.id !== gone.id);
    const ties = after.relationships.filter((t) => t.from === gone.id || t.to === gone.id);
    expect(ties.length).toBeGreaterThan(0);
    after.relationships = after.relationships.filter((t) => !ties.includes(t));
    const unlisted = unlistedDifferences(town, after, [line('remove', { kind: 'person', id: gone.id })]);
    expect(unlisted.map((d) => d.thing)).toEqual(ties.map((t) => ({ kind: 'tie', id: t.id })));
    const full = [line('remove', { kind: 'person', id: gone.id }), ...ties.map((t) => line('remove', { kind: 'tie', id: t.id }))];
    expect(() => expectOnlyListed(town, after, full)).not.toThrow();
  });

  test('an added person is one add, and an add line does not cover a change of anyone else', () => {
    const after = copy();
    after.npcs.push({ id: 'npc_maker_1', name: 'New Person' });
    after.npcs[0].secret = null;
    const add = [line('add', { kind: 'person', id: 'npc_maker_1' })];
    const unlisted = unlistedDifferences(town, after, add);
    expect(unlisted.map(({ op, thing, field }) => ({ op, thing, field }))).toEqual([{ op: 'change', thing: { kind: 'person', id: town.npcs[0].id }, field: 'secret' }]);
    expect(() => expectOnlyListed(town, after, add)).toThrow(/R1: 1 difference/);
  });

  test('institutions and powers are named by name; a power is found inside the power structure', () => {
    const after = copy();
    const inst = after.institutions[3];
    inst.desc = 'Other words.';
    const power = after.powerStructure.factions[0];
    power.power += 1;
    after.powerStructure.stability = 'other';
    const got = unlistedDifferences(town, after, []).map(({ op, thing, field }) => ({ op, thing, field }));
    expect(got).toEqual(expect.arrayContaining([
      { op: 'change', thing: { kind: 'institution', name: inst.name }, field: 'desc' },
      { op: 'change', thing: { kind: 'power', name: power.faction }, field: 'power' },
      { op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'stability' },
    ]));
    expect(got).toHaveLength(3);
  });

  test('a list put in another order is a change of the list\'s order; any other part is named by its key', () => {
    const after = copy();
    after.npcs.reverse();
    after.pressureSentence = 'Another line.';
    const got = unlistedDifferences(town, after, []).map(({ op, thing, field }) => ({ op, thing, field }));
    expect(got).toEqual([
      { op: 'change', thing: { kind: 'part', name: 'npcs' }, field: 'order' },
      { op: 'change', thing: { kind: 'part', name: 'pressureSentence' }, field: undefined },
    ]);
    expect(unlistedDifferences(town, after, [
      line('change', { kind: 'part', name: 'npcs' }, 'order'),
      line('change', { kind: 'part', name: 'pressureSentence' }),
    ])).toEqual([]);
  });

  test('a key holding undefined is the same as no key, as the saved record reads it', () => {
    const after = copy();
    after.npcs[0].extra = undefined;
    expect(differences(town, after)).toEqual([]);
  });
});
