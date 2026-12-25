/**
 * (P3) A PERSON'S TEMPERAMENT AND FLAW, ANOTHER OPTION (TOWN PEOPLE 6): `personAttributeOptions(settlement, id,
 * 'temperament', { part })`, the part 'temperament' (the card's `personality.dominant`, printed "Temperament") or 'flaw'
 * (printed "Flaw"); the modifier is printed nowhere and is not offered. The temperament's options are the birth's pool
 * (`NPC_PERSONALITY_TRAITS.positive`) less any the simulator would make yield (to the flaw, to the secret); the flaw's
 * the birth's pool (`.negative`). RE-AIMED (TRAIT CHOICES, the owner's words of 2026-12-25): neither offers what is contrary to a word that stands
 * on either line, and a flaw chosen never moves the temperament. On the fourteen towns, every fifth
 * person: listed drawing nothing (twice the same), the person's own left out; a chosen option and an ask change the
 * personality and what follows only (R1); a goal of the personality's family
 * stands under a chosen word's cluster or is dealt again; a "How they deal" line keyed to the traits follows them;
 * the same ask twice the same; history and the tick untouched (TC-6).
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { personAttributeOptions } = await import('../../../src/domain/townEdit/personAttribute.js');
const { NPC_PERSONALITY_TRAITS, FLAWS_DENIED_BY_TEMPERAMENT, dealingLineFor, temperamentYieldsToSecret } = await import('../../../src/data/npcData.js');
const { contraryToAny } = await import('../../../src/data/people/contraryTraits.js');
const { PERSONALITY_CLUSTER_OF } = await import('../../../src/data/people/goalFamilies.js');

/** @param {any} p */
const clustersOf = (p) => [p?.flaw, p?.dominant].map((w) => PERSONALITY_CLUSTER_OF[String(w ?? '').toLowerCase()]).filter(Boolean);
/** @param {string | null} t @param {string | null} flaw */
const deniesFlaw = (t, flaw) => !!(t && flaw && (FLAWS_DENIED_BY_TEMPERAMENT[t] || []).includes(flaw));

/** @type {any[]} */
let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

describe('town editor: a person\'s temperament and flaw, another option', () => {
  test('a stored first impression in the person\'s own form ("sure of himself") is read as the table writes it: the "How they deal" line follows', () => {
    const held = 'Relaxed and sure of themselves, and not careless with it.'; // NPC_PLOT_HOOKS.military, a row bound to its person
    /** @param {any} town @param {any} card @param {string} impression @param {string} value */
    const flawed = (town, card, impression, value) => {
      const s = structuredClone(town.settlement);
      const p = s.npcs.find((/** @type {any} */ q) => q.id === card.id);
      Object.assign(p, { category: 'military', gender: 'male', presentation: { impression, disposition: 'welcoming', behaviour: dealingLineFor('welcoming', p.personality) } });
      const out = applyTownChange(frozenSave(s), { kind: 'set-person-attribute', id: card.id, attribute: 'temperament', part: 'flaw', value });
      return out.ok && out.delta.some((/** @type {any} */ l) => l.cause === 'temperament_dealing_redealt') ? out.town.settlement.npcs.find((/** @type {any} */ q) => q.id === card.id).presentation.behaviour : null;
    };
    const cases = towns.slice(2, 8).flatMap((town) => town.settlement.npcs.flatMap((/** @type {any} */ card) => NPC_PERSONALITY_TRAITS.negative.slice(0, 6)
      .filter((/** @type {string} */ value) => value !== card.personality?.flaw).map((/** @type {string} */ value) => ({ town, card, value })))).slice(0, 120);
    const moved = cases.map((c) => ({ ...c, line: flawed(c.town, c.card, held, c.value) })).filter((c) => c.line).slice(0, 5);
    expect(moved.length, 'the line follows the traits in the table\'s own form').toBe(5);
    for (const { town, card, value, line } of moved) expect(flawed(town, card, held.replace('themselves', 'himself'), value), `${town.label} ${card.id} ${value}`).toBe(line);
  }, 120_000);

  test('the modifier, the looks, the tell and the speech are never parts of it', () => {
    const s = towns[0].settlement;
    const id = s.npcs[0].id;
    expect(personAttributeOptions(s, id, 'temperament', { part: 'modifier' })).toEqual({ ok: false, code: 'unknown_part' });
    expect(personAttributeOptions(s, id, 'temperament', { part: 'tell' })).toEqual({ ok: false, code: 'unknown_part' });
    expect(applyTownChange(frozenSave(s), { kind: 'set-person-attribute', id, attribute: 'temperament', part: 'speech' })).toEqual({ ok: false, code: 'unknown_part' });
  });

  test('listed drawing nothing; a chosen option and an ask change the personality and what follows only', () => {
    let offered = 0; let beside = 0; let goals = 0; let dealing = 0;
    for (const town of towns) {
      const save = frozenSave(town.settlement);
      const s = save.settlement;
      s.npcs.forEach((/** @type {any} */ card, /** @type {number} */ k) => {
        if (k % 4) return; // one in four since 2026-12-24 (RANKS B: the cast's places moved, and one in five met no temperament that yields)
        const p = card.personality || {};
        for (const part of ['temperament', 'flaw']) {
          const label = `${town.label} ${card.id} ${part}`;
          const first = personAttributeOptions(s, card.id, 'temperament', { part });
          expect(first.ok, `${label}: ${first.code}`).toBe(true);
          expect(personAttributeOptions(s, card.id, 'temperament', { part }), label).toEqual(first);
          const key = part === 'flaw' ? 'flaw' : 'dominant';
          expect(first.current, label).toBe(p[key] ?? null);
          const pool = part === 'flaw' ? NPC_PERSONALITY_TRAITS.negative : NPC_PERSONALITY_TRAITS.positive;
          for (const option of first.options) {
            expect(pool, label).toContain(option);
            expect(option, `${label}: the person's own`).not.toBe(first.current);
            if (part === 'temperament') {
              expect(deniesFlaw(option, p.flaw ?? null), `${label}: ${option} denies the flaw`).toBe(false);
              const scratch = { personality: { dominant: option, flaw: p.flaw ?? null }, secret: card.secret ?? null };
              expect(temperamentYieldsToSecret(scratch).personality.dominant, `${label}: ${option} yields to the secret`).toBe(option);
            }
          }
          // every one but the person's own and what is contrary to a word that stands
          if (part === 'flaw') expect(first.options, label).toEqual(pool.filter((f) => f !== first.current && !contraryToAny(f, [p.dominant, p.flaw])));
          if (!first.options.length) continue;
          offered += 1;
          for (const change of [{ value: first.options[first.options.length - 1] }, { ask: 3 }]) {
            const out = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'temperament', part, ...change });
            expect(out.ok, `${label}: ${out.code}`).toBe(true);
            const a = out.town.settlement;
            const after = a.npcs.find((/** @type {any} */ q) => q.id === card.id);
            expect(first.options, label).toContain(after.personality[key]);
            if ('value' in change) expect(after.personality[key], label).toBe(change.value);
            expect(out.delta[0], label).toEqual({ op: 'change', thing: { kind: 'person', id: card.id }, field: 'personality', cause: 'attribute_set' });
            for (const line of out.delta) expect(line.thing, label).toEqual({ kind: 'person', id: card.id });
            expect(after.personality.modifier ?? null, `${label}: the modifier kept`).toBe(p.modifier ?? null);
            expect(after.personality.tell ?? null, `${label}: the tell kept`).toBe(p.tell ?? null);
            expect(after.personality.speech ?? null, `${label}: the speech kept`).toBe(p.speech ?? null);
            if (part === 'flaw') {
              expect(after.personality.dominant ?? null, `${label}: the temperament is never moved by it`).toBe(p.dominant ?? null);
              if (p.dominant) { beside += 1; expect(contraryToAny(after.personality.flaw, [p.dominant]), `${label}: nor contrary to it`).toBe(false); }
            } else expect(after.personality.flaw ?? null, label).toBe(p.flaw ?? null);
            // a goal of the personality's family stands under a chosen word's cluster, else it was dealt again, else it is listed
            const clusters = clustersOf(after.personality);
            for (const gp of ['short', 'long']) {
              const it = after.goal?.intent?.[gp];
              if (it?.family === 'PERSONALITY' && !clusters.includes(it.kind)) expect(out.left.some((/** @type {any} */ l) => l.cause === 'goal_unfit'), `${label}: ${gp} left unfit`).toBe(true);
            }
            if (out.delta.some((/** @type {any} */ l) => l.cause === 'temperament_goal_redealt')) goals += 1;
            if (out.delta.some((/** @type {any} */ l) => l.cause === 'temperament_dealing_redealt')) { dealing += 1; expect(after.presentation.behaviour, label).not.toBe(card.presentation.behaviour); }
            expect(a.history, `${label}: history held`).toEqual(s.history);
            expect(unlistedDifferences(s, a, out.delta), label).toEqual([]);
          }
          expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'temperament', part, ask: 3 }), label)
            .toEqual(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'temperament', part, ask: 3 }));
        }
      });
    }
    expect(offered, 'some person is offered another temperament or flaw').toBeGreaterThan(40);
    expect(beside, 'some flaw is chosen beside a temperament').toBeGreaterThan(0);
    expect(goals, 'some goal of the personality is dealt again').toBeGreaterThan(0);
    expect(dealing, 'some "How they deal" line follows the traits').toBeGreaterThan(0);
  }, 600_000);
});
