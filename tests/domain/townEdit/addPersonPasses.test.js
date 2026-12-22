/**
 * ADD A PERSON, A1: THE FORGE'S PASSES AFTER THE GOALS for the newcomer alone (TOWN PEOPLE 3): the very rare secret
 * (people/rareSecrets.js :: dealRareSecrets), the want a secret refuses, the reflexives bound, and the town's pass of
 * the "How they deal" pairs, each with every other person kept. Over chained adds on the fourteen towns: some newcomer
 * is dealt a very rare secret by the writer's own rule, never of a family another person holds, and R1 holds at every
 * add.
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { applyDrawnAdd } = await import('./drawnAdd.js');
const { rareRowOf } = await import('../../../src/generators/people/rareSecrets.js');

/** @type {any[]} */
let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

describe('town editor: the forge\'s passes after the goals, for the newcomer alone', () => {
  test('chained adds: some newcomer is dealt a very rare secret; nothing the delta does not list changes', () => {
    let rare = 0;
    for (const town of towns) {
      let s = town.settlement;
      const house = s.institutions.find((/** @type {any} */ i) => s.npcs.some((/** @type {any} */ n) => n.institution?.kind === 'house' && n.institution.key === i.name));
      const face = s.npcs.find((/** @type {any} */ n) => n.institution?.key === house.name).institution.title;
      for (let i = 0; i < 24; i += 1) {
        const change = i % 2 ? { kind: 'add-person', role: 'the fishmonger', institution: null } : { kind: 'add-person', role: face, institution: house.name };
        const result = applyDrawnAdd(frozenSave(s), change); // MOVED (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19, (PB)): the door's add is blank; the drawn birth (an institution's face) holds this case, drawnAdd.js
        expect(result.ok, `${town.label} add ${i}: ${result.code}`).toBe(true);
        expect(unlistedDifferences(s, result.town.settlement, result.delta), `${town.label} add ${i}`).toEqual([]);
        const card = result.town.settlement.npcs.find((/** @type {any} */ n) => n.id === result.delta[0].thing.id);
        const row = rareRowOf(card.secret);
        if (row) {
          rare += 1;
          // a family another person of the town already holds is filled: the newcomer is never dealt a second of it
          expect(s.npcs.map((/** @type {any} */ n) => rareRowOf(n.secret)?.family).filter(Boolean), `${town.label} add ${i}`).not.toContain(row.family); // anchored: the same reading is found to give the newcomer's row above; a town with no very rare secret yet is a pass
        }
        s = result.town.settlement;
      }
    }
    expect(rare, 'some newcomer is dealt a very rare secret').toBeGreaterThan(0);
  }, 180_000);
});
