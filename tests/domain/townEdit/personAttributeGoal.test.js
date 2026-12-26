/**
 * (P3) A PERSON'S GOAL, ANOTHER OPTION (TOWN PEOPLE 5): `personAttributeOptions(settlement, id, 'goal', { part })` and the
 * kind `set-person-attribute` with `attribute: 'goal'` and `part` ('short', the default, or 'long'). On the fourteen towns,
 * for every fifth person and both parts: the options are listed drawing nothing (twice the same, the town deep-frozen and
 * unchanged), none a goal another person prints and none the person's own; a long's options never of the short's family
 * (two goals, two families, as the deal draws them). A chosen option and an ask through the door change only the person's
 * goal (and the crisis note the deal writes beside a crisis goal), R1 by the proof; the intent follows the text; after a
 * short is set, the long stands in another family, dealt again (`goal_long_redealt`) or kept; the same ask twice is the
 * same. A want the person's own secret refuses is never offered (the simulator's own post-pass, asked of each).
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { personAttributeOptions } = await import('../../../src/domain/townEdit/personAttribute.js');
const { refuseWantsBesideSecrets } = await import('../../../src/generators/people/goals.js');

/** @type {any[]} */
let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

const held = (/** @type {unknown} */ t) => String(t ?? '').replace(/\b(?:him|her)self\b/g, 'themselves').trim();

describe('town editor: a person\'s goal, another option', () => {
  test('listed drawing nothing, fitting what stands above; a chosen option and an ask change only the goal', () => {
    let offered = 0; let redealt = 0;
    for (const town of towns) {
      const save = frozenSave(town.settlement);
      const s = save.settlement;
      s.npcs.forEach((/** @type {any} */ card, /** @type {number} */ k) => {
        if (k % 5) return;
        for (const part of ['short', 'long']) {
          const label = `${town.label} ${card.id} ${part}`;
          const first = personAttributeOptions(s, card.id, 'goal', { part });
          expect(first.ok, `${label}: ${first.code}`).toBe(true);
          expect(personAttributeOptions(s, card.id, 'goal', { part }), label).toEqual(first);
          expect(first.current, label).toBe(card.goal?.[part] ?? null);
          const others = new Set(s.npcs.filter((/** @type {any} */ p) => p.id !== card.id).flatMap((/** @type {any} */ p) => [p.goal?.short, p.goal?.long]).filter(Boolean).map(held));
          for (const line of first.options) {
            expect(others.has(held(line)), `${label}: printed by another`).toBe(false);
            expect(line, `${label}: the person's own`).not.toBe(card.goal?.short);
            expect(line, `${label}: the person's own`).not.toBe(card.goal?.long);
          }
          if (!first.options.length) continue;
          offered += 1;
          for (const change of [{ value: first.options[first.options.length - 1] }, { ask: 3 }]) {
            const out = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'goal', part, ...change });
            expect(out.ok, `${label}: ${out.code}`).toBe(true);
            const after = out.town.settlement.npcs.find((/** @type {any} */ p) => p.id === card.id);
            if ('value' in change) expect(after.goal[part], label).toBe(change.value);
            else expect(first.options, label).toContain(after.goal[part]);
            expect(after.goal.intent[part]?.family, label).toBeTruthy();
            if (after.goal.short && after.goal.long && after.goal.long !== card.goal?.long) expect(after.goal.intent.long.family, `${label}: two families`).not.toBe(after.goal.intent.short.family);
            if (part === 'long') expect(after.goal.intent.long.family, `${label}: two families`).not.toBe(after.goal.intent.short?.family);
            expect(out.delta[0], label).toEqual({ op: 'change', thing: { kind: 'person', id: card.id }, field: 'goal', cause: 'attribute_set' });
            // round 2: a line the maker chose is marked as theirs beside it (`townPlaces.chosen`)
            for (const line of out.delta.filter((/** @type {any} */ l) => l.thing.name !== 'townPlaces')) expect(line.thing, label).toEqual({ kind: 'person', id: card.id });
            if (out.delta.some((/** @type {any} */ l) => l.cause === 'goal_long_redealt')) { redealt += 1; expect(after.goal.long, label).not.toBe(card.goal.long); }
            else expect(after.goal[part === 'short' ? 'long' : 'short'], `${label}: the other part kept`).toBe(card.goal?.[part === 'short' ? 'long' : 'short']);
            expect(unlistedDifferences(s, out.town.settlement, out.delta), label).toEqual([]);
            // the simulator's own post-pass finds nothing to refuse beside the person's secret
            const cast = out.town.settlement.npcs;
            const keep = new Set(cast.filter((/** @type {any} */ p) => p.id !== card.id).map((/** @type {any} */ p) => String(p.id)));
            expect(refuseWantsBesideSecrets(out.town.settlement, cast, out.town.settlement.relationships || [], { keep }), `${label}: refused beside the secret`).toBe(cast);
          }
          expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'goal', part, ask: 3 }), label)
            .toEqual(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'goal', part, ask: 3 }));
        }
      });
    }
    expect(offered, 'some person is offered another goal').toBeGreaterThan(40);
    expect(redealt, 'some long is dealt again under a changed short').toBeGreaterThan(0);
  }, 600_000);

  test('a part no goal has is refused; the default part is the short', () => {
    const save = frozenSave(towns[4].settlement);
    const card = save.settlement.npcs[0];
    expect(personAttributeOptions(save.settlement, card.id, 'goal', { part: 'middle' })).toEqual({ ok: false, code: 'unknown_part' });
    expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'goal', part: 'middle' })).toEqual({ ok: false, code: 'unknown_part' });
    expect(personAttributeOptions(save.settlement, card.id, 'goal')).toEqual(personAttributeOptions(save.settlement, card.id, 'goal', { part: 'short' }));
  }, 120_000);
});
