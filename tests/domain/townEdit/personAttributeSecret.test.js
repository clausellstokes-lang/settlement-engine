/**
 * (P3) A PERSON'S SECRET, ANOTHER OPTION (TOWN PEOPLE 5): `personAttributeOptions(settlement, id, 'secret')` lists the
 * rows the person's birth draws a secret from (a titled face's own rows the place admits, else every row the holder's
 * draw could reach, admitted to the holder by the town's misfit settle), none another person holds, each by its words
 * (`rows` beside: what and stakes). On the fourteen towns, every fifth person: listed drawing nothing (twice the same),
 * the person's own left out; a category row is admitted to the holder (`admitsSecretRow`); a chosen option and an ask
 * change the secret and what follows only (R1); the stored secret the listed row; afterwards the simulator's want
 * refusal finds nothing beside the new secret; a presentation drawn from the old secret's words is dealt again; the same
 * ask twice the same.
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTownOf, forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { personAttributeOptions } = await import('../../../src/domain/townEdit/personAttribute.js');
const { refuseWantsBesideSecrets } = await import('../../../src/generators/people/goals.js');
const { admitsSecretRow } = await import('../../../src/generators/npc/factionLeaderSecret.js');
const { heldCardLine } = await import('../../../src/data/people/personMention.js');
const { NPC_PRESENTATION_MODES } = await import('../../../src/data/npcData.js');
const BOUND = new Set(Object.values(NPC_PRESENTATION_MODES).flat().map((p) => JSON.stringify(p)));

/** @type {any[]} */
let towns;
// ONE TOWN MORE (RUN 21, 2026-12-23): with what stands where set again (3d53e4737e) no want is refused beside a new secret in the
// fourteen; amend-m2-66 is the lowest further seed of the family that shows one
beforeAll(() => { towns = [...forgeTowns(), forgeTownOf(66)]; }, 120_000);

describe('town editor: a person\'s secret, another option', () => {
  test('listed drawing nothing; a chosen option and an ask change the secret and what follows only', () => {
    let offered = 0; let category = 0; let refused = 0; let bound = 0;
    for (const town of towns) {
      const save = frozenSave(town.settlement);
      const s = save.settlement;
      s.npcs.forEach((/** @type {any} */ card, /** @type {number} */ k) => {
        if (k % 5) return;
        const label = `${town.label} ${card.id}`;
        const first = personAttributeOptions(s, card.id, 'secret');
        expect(first.ok, `${label}: ${first.code}`).toBe(true);
        expect(personAttributeOptions(s, card.id, 'secret'), label).toEqual(first);
        expect(first.current, label).toBe(card.secret?.what ?? null);
        expect(first.rows.map((/** @type {any} */ r) => r.what), label).toEqual(first.options);
        const others = new Set(s.npcs.filter((/** @type {any} */ p) => p.id !== card.id).map((/** @type {any} */ p) => heldCardLine(String(p.secret?.what ?? '')).trim()).filter(Boolean));
        for (const row of first.rows) {
          expect(row.what, `${label}: the person's own`).not.toBe(first.current);
          expect(others.has(heldCardLine(row.what).trim()), `${label}: held by another`).toBe(false);
          if (first.pool === 'category') expect(admitsSecretRow({ secret: row.what }, first.holderClass, card.personality?.dominant ?? null), `${label}: a misfit`).toBe(true);
        }
        if (first.pool === 'category') category += 1;
        if (!first.options.length) return;
        offered += 1;
        for (const change of [{ value: first.options[first.options.length - 1] }, { ask: 4 }]) {
          const out = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'secret', ...change });
          expect(out.ok, `${label}: ${out.code}`).toBe(true);
          const a = out.town.settlement;
          const after = a.npcs.find((/** @type {any} */ p) => p.id === card.id);
          const row = first.rows.find((/** @type {any} */ r) => r.what === after.secret.what);
          expect(row, label).toBeTruthy();
          if ('value' in change) expect(after.secret.what, label).toBe(change.value);
          expect(after.secret, label).toEqual({ what: row.what, stakes: row.stakes });
          expect(out.delta[0], label).toEqual({ op: 'change', thing: { kind: 'person', id: card.id }, field: 'secret', cause: 'attribute_set' });
          // round 2: a line the maker chose is marked as theirs beside it (`townPlaces.chosen`)
          for (const line of out.delta.filter((l) => l.thing.name !== 'townPlaces')) expect(line.thing, label).toEqual({ kind: 'person', id: card.id });
          if (out.delta.some((/** @type {any} */ l) => l.cause === 'goal_refused_beside_secret')) refused += 1;
          if (out.delta.some((/** @type {any} */ l) => l.cause === 'secret_presentation_redealt')) { bound += 1; expect(after.presentation, label).not.toEqual(card.presentation); }
          if (BOUND.has(JSON.stringify(card.presentation ?? null))) expect(out.delta.some((/** @type {any} */ l) => l.cause === 'secret_presentation_redealt') || out.left.some((/** @type {any} */ l) => l.cause === 'presentation_unfit'), `${label}: a presentation drawn from the old secret`).toBe(true);
          expect(unlistedDifferences(s, a, out.delta), label).toEqual([]);
          const keep = new Set(a.npcs.filter((/** @type {any} */ p) => p.id !== card.id).map((/** @type {any} */ p) => String(p.id)));
          expect(refuseWantsBesideSecrets(a, a.npcs, a.relationships || [], { keep }), `${label}: a want refused beside the secret`).toBe(a.npcs);
        }
        expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'secret', ask: 4 }), label)
          .toEqual(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'secret', ask: 4 }));
      });
    }
    expect(offered, 'some person is offered another secret').toBeGreaterThan(40);
    expect(category, 'some person draws from the category').toBeGreaterThan(0);
    expect(refused, 'some want is refused beside a new secret').toBeGreaterThan(0);
    expect(bound, 'some presentation drawn from the old secret is dealt again').toBeGreaterThan(0);
  }, 600_000);
});
