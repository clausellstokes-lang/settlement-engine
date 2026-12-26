/**
 * (P3) A PERSON'S ATTRIBUTES, ANOTHER OPTION (TOWN PEOPLE 4): `personAttributeOptions` and the kind
 * `set-person-attribute`, so far the hook. On the fourteen towns, for every fifth person: the options are listed
 * drawing nothing (twice the same, the town deep-frozen and unchanged), none another person holds and none the
 * person's own; a chosen option and an ask through the door change only the person's hook (R1); the same ask twice
 * gives the same option, one the lister gives. Never the looks, the tell or the speech (X-48). Refusals.
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { personAttributeOptions, PERSON_ATTRIBUTES, NEVER_OFFERED } = await import('../../../src/domain/townEdit/personAttribute.js');

/** @type {any[]} */
let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

describe('town editor: a person\'s hook, another option', () => {
  test('listed drawing nothing; a chosen option and an ask change only the hook', () => {
    let offered = 0;
    for (const town of towns) {
      const save = frozenSave(town.settlement);
      const s = save.settlement;
      s.npcs.forEach((/** @type {any} */ card, /** @type {number} */ k) => {
        if (k % 5) return;
        const label = `${town.label} ${card.id}`;
        const first = personAttributeOptions(s, card.id, 'hook');
        expect(first.ok, label).toBe(true);
        expect(personAttributeOptions(s, card.id, 'hook'), label).toEqual(first);
        const others = new Set(s.npcs.filter((/** @type {any} */ p) => p.id !== card.id).flatMap((/** @type {any} */ p) => p.plotHooks || []).map((/** @type {string} */ h) => h.trim()));
        for (const line of first.options) {
          expect(others.has(line), `${label}: held by another`).toBe(false);
          expect(line, `${label}: the person's own`).not.toBe(first.current);
        }
        if (!first.options.length) return;
        offered += 1;
        const chosen = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'hook', value: first.options[0] });
        expect(chosen.ok, `${label}: ${chosen.code}`).toBe(true);
        expect(chosen.town.settlement.npcs.find((/** @type {any} */ p) => p.id === card.id).plotHooks, label).toEqual([first.options[0]]);
        expect(chosen.delta, label).toEqual([{ op: 'change', thing: { kind: 'person', id: card.id }, field: 'plotHooks', cause: 'attribute_set' },
          // round 2: a line the maker chose is marked as theirs (`townPlaces.chosen`), so that no later change deals it again
          { op: 'change', thing: { kind: 'part', name: 'townPlaces' }, cause: 'people_of_power' }]);
        expect(unlistedDifferences(s, chosen.town.settlement, chosen.delta), label).toEqual([]);
        const asked = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'hook', ask: 2 });
        expect(asked.ok, label).toBe(true);
        const line = asked.town.settlement.npcs.find((/** @type {any} */ p) => p.id === card.id).plotHooks[0];
        expect(first.options, label).toContain(line);
        expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'hook', ask: 2 }), label).toEqual(asked);
        expect(unlistedDifferences(s, asked.town.settlement, asked.delta), label).toEqual([]);
      });
    }
    expect(offered, 'some person is offered another hook').toBeGreaterThan(20);
  }, 300_000);

  test('X-48: never the looks, the tell or the speech; refusals', () => {
    const save = frozenSave(towns[4].settlement);
    const id = save.settlement.npcs[0].id;
    for (const word of NEVER_OFFERED) {
      expect(personAttributeOptions(save.settlement, id, word)).toEqual({ ok: false, code: 'never_offered' });
      expect(applyTownChange(save, { kind: 'set-person-attribute', id, attribute: word })).toEqual({ ok: false, code: 'never_offered' });
    }
    expect(PERSON_ATTRIBUTES.some((a) => NEVER_OFFERED.includes(a))).toBe(false);
    expect(applyTownChange(save, { kind: 'set-person-attribute', id: 'npc_nobody', attribute: 'hook' })).toEqual({ ok: false, code: 'unknown_person' });
    expect(applyTownChange(save, { kind: 'set-person-attribute', id, attribute: 'mood' })).toEqual({ ok: false, code: 'unknown_attribute' });
    expect(applyTownChange(save, { kind: 'set-person-attribute', id, attribute: 'hook', value: 'A line of no pool.' })).toEqual({ ok: false, code: 'not_an_option' });
    for (const word of PERSON_ATTRIBUTES) expect(personAttributeOptions(save.settlement, id, word, word === 'goal' ? { part: 'short' } : {}).code, word).not.toBe('not_built');
    expect(applyTownChange(frozenSave(towns[4].settlement, { phase: 'canon' }), { kind: 'set-person-attribute', id, attribute: 'hook' }).code).toBe('canon_locked');
  }, 120_000);
});
