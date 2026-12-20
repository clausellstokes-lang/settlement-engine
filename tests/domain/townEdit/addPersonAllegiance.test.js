/**
 * ADD A PERSON, A1's first line: THE HIDDEN ALLEGIANCE (the chair's A1, "full detail"; TOWN PEOPLE 3). A born card is
 * dealt an allegiance by domain/people/allegiance.js :: dealAllegiances (a roll on a fork keyed by the card's id, among
 * the town's criminal houses with a face) and handed a handler by assignHandlers after the ranks; an added person is
 * dealt one by the same two writers, the newcomer alone, and no other person's allegiance moves.
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { applyDrawnAdd } = await import('./drawnAdd.js');
const { criminalHousesOf } = await import('../../../src/domain/people/allegiance.js');

/** @type {any[]} */
let towns;
beforeAll(() => { towns = forgeTowns().filter((t) => t.settlement.npcs.some((/** @type {any} */ n) => n.allegiance)); }, 120_000);

describe('town editor: an added person is dealt a hidden allegiance as a born one is', () => {
  test('on the towns whose born people hold allegiances, a run of adds deals some, each by the forge\'s own shape; nothing else moves', () => {
    expect(towns.length, 'some town holds a born allegiance').toBeGreaterThan(0);
    let dealt = 0;
    let handled = 0;
    let putBack = false;
    for (const town of towns) {
      let s = town.settlement;
      const born = s.npcs.find((/** @type {any} */ n) => n.allegiance).allegiance;
      const crimHouses = new Set(criminalHousesOf(s).map((/** @type {any} */ h) => String(h.name)));
      const house = s.institutions.find((/** @type {any} */ i) => !crimHouses.has(String(i.name)) && s.npcs.some((/** @type {any} */ n) => n.institution?.kind === 'house' && n.institution.key === i.name));
      const face = s.npcs.find((/** @type {any} */ n) => n.institution?.key === house.name).institution.title;
      for (let i = 0; i < 24; i += 1) {
        const change = i % 2 ? { kind: 'add-person', role: 'the fishmonger', institution: null } : { kind: 'add-person', role: face, institution: house.name };
        const result = applyDrawnAdd(frozenSave(s), change); // MOVED (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19, (PB)): the door's add is blank; the drawn birth (an institution's face) holds this case, drawnAdd.js
        expect(result.ok, `${town.label} add ${i}: ${result.code}`).toBe(true);
        expect(unlistedDifferences(s, result.town.settlement, result.delta), `${town.label} add ${i}`).toEqual([]);
        const card = result.town.settlement.npcs.find((/** @type {any} */ n) => n.id === result.delta[0].thing.id);
        if (card.allegiance) {
          dealt += 1;
          expect(Object.keys(card.allegiance).sort()).toEqual(Object.keys(born).sort());
          expect(card.allegiance).toMatchObject({ veiled: true, covert: true });
          expect(crimHouses.has(String(card.allegiance.house))).toBe(true);
          if (!putBack) {
            // THE PUT-BACK: an agent of the town whose handler stands off the roster is not handed one by the newcomer's
            // rule (assignHandlers re-deals every allegiance whose handler is unset or gone; the removal's own find)
            putBack = true;
            const loose = structuredClone(s);
            const agent = loose.npcs.find((/** @type {any} */ n) => n.allegiance);
            agent.allegiance.handler = 'npc_gone';
            const again = applyDrawnAdd(frozenSave(loose), change);
            expect(again.ok, again.code).toBe(true);
            expect(unlistedDifferences(loose, again.town.settlement, again.delta)).toEqual([]);
            expect(again.town.settlement.npcs.find((/** @type {any} */ n) => n.id === agent.id).allegiance.handler).toBe('npc_gone');
            expect(again.town.settlement.npcs.find((/** @type {any} */ n) => n.id === card.id).allegiance.handler).toBeTruthy();
          }
          if (card.allegiance.handler) {
            handled += 1;
            expect(result.town.settlement.npcs.some((/** @type {any} */ n) => n.id === card.allegiance.handler && n.id !== card.id)).toBe(true);
          } else {
            expect(result.left).toContainEqual({ thing: { kind: 'person', id: card.id }, cause: 'handler_none' });
          }
        }
        s = result.town.settlement;
      }
    }
    expect(dealt, 'some added person is dealt an allegiance').toBeGreaterThan(0);
    expect(putBack).toBe(true);
    expect(handled, 'a dealt newcomer is handed a handler, as every born agent of these towns is').toBe(dealt);
  }, 120_000);
});
