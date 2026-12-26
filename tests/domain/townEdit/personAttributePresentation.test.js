/**
 * (P3) A PERSON'S PRESENTATION, ANOTHER OPTION (TOWN PEOPLE 5): `personAttributeOptions(settlement, id, 'presentation')`
 * lists the rows the person's birth draws a presentation from (a titled face's own rows the place admits, else the
 * category's rows the place admits, the "How they deal" line keyed to the person's traits and given out by the town's
 * pass), each by its first impression, with the three printed lines beside it (`rows`). On the fourteen towns, every
 * fifth person: listed drawing nothing (twice the same, the town frozen), the person's own left out, no "How they deal"
 * line another person prints where the pool holds one nobody prints; a chosen option and an ask change only the
 * person's presentation (R1), to the row listed, as the simulator's last passes leave it (the reflexives bound, the town's
 * pass of the "How they deal" pairs moving nothing); the same ask twice the same.
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { personAttributeOptions } = await import('../../../src/domain/townEdit/personAttribute.js');
const { boundReflexives, heldCardLine } = await import('../../../src/data/people/personMention.js');
const { dealingLinesOfTown } = await import('../../../src/generators/people/dealingLinesOfTown.js');

/** @type {any[]} */
let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

describe('town editor: a person\'s presentation, another option', () => {
  test('listed drawing nothing; a chosen option and an ask change only the presentation', () => {
    let offered = 0;
    for (const town of towns) {
      const save = frozenSave(town.settlement);
      const s = save.settlement;
      s.npcs.forEach((/** @type {any} */ card, /** @type {number} */ k) => {
        if (k % 5) return;
        const label = `${town.label} ${card.id}`;
        const first = personAttributeOptions(s, card.id, 'presentation');
        expect(first.ok, `${label}: ${first.code}`).toBe(true);
        expect(personAttributeOptions(s, card.id, 'presentation'), label).toEqual(first);
        expect(first.current, label).toBe(card.presentation?.impression ?? null);
        expect(first.rows.map((/** @type {any} */ r) => r.impression), label).toEqual(first.options);
        const others = new Set(s.npcs.filter((/** @type {any} */ p) => p.id !== card.id).map((/** @type {any} */ p) => heldCardLine(String(p.presentation?.behaviour ?? '')).trim()).filter(Boolean));
        const free = first.rows.filter((/** @type {any} */ r) => !others.has(heldCardLine(r.behaviour).trim()));
        for (const row of first.rows) {
          expect(row.impression, `${label}: the person's own`).not.toBe(first.current);
          for (const key of ['impression', 'disposition', 'behaviour']) expect(typeof row[key] === 'string' && row[key].length > 0, `${label}: ${key}`).toBe(true);
          if (free.length && first.pool === 'title') expect(others.has(heldCardLine(row.behaviour).trim()), `${label}: a held line offered beside a free one`).toBe(false);
        }
        if (!first.options.length) return;
        offered += 1;
        for (const change of [{ value: first.options[first.options.length - 1] }, { ask: 1 }]) {
          const out = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'presentation', ...change });
          expect(out.ok, `${label}: ${out.code}`).toBe(true);
          const after = out.town.settlement.npcs.find((/** @type {any} */ p) => p.id === card.id);
          const row = first.rows.find((/** @type {any} */ r) => r.impression === after.presentation.impression);
          expect(row, label).toBeTruthy();
          if ('value' in change) expect(after.presentation.impression, label).toBe(change.value);
          expect(after.presentation, label).toEqual({ ...card.presentation, ...row });
          // round 2: a line the maker chose is marked as theirs (`townPlaces.chosen`), so that no later change deals it again
          const marked = 'value' in change ? [{ op: 'change', thing: { kind: 'part', name: 'townPlaces' }, cause: 'people_of_power' }] : [];
          expect(out.delta, label).toEqual([{ op: 'change', thing: { kind: 'person', id: card.id }, field: 'presentation', cause: 'attribute_set' }, ...marked]);
          expect(unlistedDifferences(s, out.town.settlement, out.delta), label).toEqual([]);
          // the stored row is what the simulator's last passes leave: its reflexives bound, the town's pass of the pairs moving nothing
          expect(boundReflexives(after), label).toEqual(after);
          const keep = new Set(s.npcs.filter((/** @type {any} */ p) => p.id !== card.id).map((/** @type {any} */ p) => String(p.id)));
          const npcs = out.town.settlement.npcs;
          expect(dealingLinesOfTown(npcs, String(s._seed ?? s.id), { keep }), `${label}: the pairs' pass`).toBe(npcs);
        }
        expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'presentation', ask: 1 }), label)
          .toEqual(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'presentation', ask: 1 }));
      });
    }
    expect(offered, 'some person is offered another presentation').toBeGreaterThan(40);
  }, 600_000);

  test('a titled row whose "How they deal" line another person prints is not offered beside a free one (a record made for it)', () => {
    // no titled person of the fourteen towns meets one: the record is made so, one other person handed a row's line
    const s = structuredClone(towns[7].settlement);
    const card = s.npcs.find((/** @type {any} */ p) => personAttributeOptions(s, p.id, 'presentation').pool === 'title' && personAttributeOptions(s, p.id, 'presentation').options.length >= 2);
    expect(card, 'a titled person with two rows').toBeTruthy();
    const before = personAttributeOptions(s, card.id, 'presentation');
    const other = s.npcs.find((/** @type {any} */ p) => p.id !== card.id);
    other.presentation = { ...other.presentation, behaviour: before.rows[0].behaviour };
    const after = personAttributeOptions(s, card.id, 'presentation');
    expect(after.options).not.toContain(before.options[0]); // anchored: the same options are held equal to the rest of the list on the line below
    expect(after.options).toEqual(before.options.slice(1));
  }, 120_000);
});
