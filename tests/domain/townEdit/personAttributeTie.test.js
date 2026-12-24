/**
 * (P3) A PERSON'S TIE, ANOTHER OPTION (TOWN PEOPLE 5): the person's one outgoing tie (`tie_<id>`), its other end chosen.
 * `personAttributeOptions(settlement, id, 'tie')` lists the people the tie's writer may draw as its target (every other
 * person; none where the tie is forced: an agent's to its handler, a power's minted face's to the seat), drawing nothing;
 * the kind, the strength and the words are the writer's (`ties.js :: drawTies`, the person alone its source). On the
 * fourteen towns, every fifth person: listed twice the same (the town frozen), neither the person nor the current
 * target; a chosen option and an ask change the tie and what follows from it only (R1); the tie stands from the person
 * to the chosen person, by its id; afterwards no goal of the town aims, as a tie's goal, at a person with whom its holder
 * stands in no open tie of that kind; a rumour of the prominent tie names the old pair only while a tie between them
 * stands; the same ask twice the same.
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { personAttributeOptions } = await import('../../../src/domain/townEdit/personAttribute.js');
const { TIE_TYPE_TO_GOAL_SUBKIND } = await import('../../../src/data/people/goalFamilies.js');
const { wholeNameTest } = await import('../../../src/domain/townEdit/removePerson.js');

/** @type {any[]} */
let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

/** Every goal of the town aimed as a tie's goal at a person with whom its holder stands in no open tie of its kind. */
function unfitTieGoals(/** @type {any} */ s) {
  const out = [];
  for (const p of s.npcs) for (const v of ['short', 'long']) {
    const it = p.goal?.intent?.[v];
    if (it?.family !== 'TIES' || it.target?.kind !== 'npc') continue;
    const fits = (s.relationships || []).some((/** @type {any} */ t) => !t.covert && !t.handler && ((t.from === p.id && t.to === it.target.id && TIE_TYPE_TO_GOAL_SUBKIND[t.type]?.from === it.kind) || (t.to === p.id && t.from === it.target.id && TIE_TYPE_TO_GOAL_SUBKIND[t.type]?.to === it.kind)));
    if (!fits) out.push(`${p.id} ${v}`);
  }
  return out;
}

describe('town editor: a person\'s tie, another option', () => {
  test('listed drawing nothing; a chosen option and an ask change the tie and what follows only', () => {
    let offered = 0; let forced = 0; let goals = 0;
    for (const town of towns) {
      const save = frozenSave(town.settlement);
      const s = save.settlement;
      const floor = unfitTieGoals(s);
      s.npcs.forEach((/** @type {any} */ card, /** @type {number} */ k) => {
        if (k % 5) return;
        const label = `${town.label} ${card.id}`;
        const first = personAttributeOptions(s, card.id, 'tie');
        expect(first.ok, `${label}: ${first.code}`).toBe(true);
        expect(personAttributeOptions(s, card.id, 'tie'), label).toEqual(first);
        const own = (s.relationships || []).find((/** @type {any} */ t) => t.id === `tie_${card.id}`);
        expect(first.current, label).toBe(own ? own.to : null);
        expect(first.options, label).not.toContain(card.id); // anchored: the same options are counted offered over forty times below, and a forced tie is held empty
        if (own) expect(first.options, label).not.toContain(own.to); // anchored: the same options are counted offered over forty times below, and a forced tie is held empty
        if (own?.handler || card.institution?.kind === 'power') { forced += 1; expect(first.options, `${label}: a forced tie`).toEqual([]); }
        if (!first.options.length) return;
        offered += 1;
        for (const change of [{ value: first.options[first.options.length - 1] }, { ask: 2 }]) {
          const out = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'tie', ...change });
          expect(out.ok, `${label}: ${out.code}`).toBe(true);
          const a = out.town.settlement;
          const tie = a.relationships.find((/** @type {any} */ t) => t.id === `tie_${card.id}`);
          expect(tie.from, label).toBe(card.id);
          if ('value' in change) expect(tie.to, label).toBe(change.value); else expect(first.options, label).toContain(tie.to);
          expect(typeof tie.type === 'string' && typeof tie.description === 'string', label).toBe(true);
          expect(out.delta[0], label).toEqual({ op: own ? 'change' : 'add', thing: { kind: 'tie', id: `tie_${card.id}` }, ...(own ? { field: undefined } : {}), cause: 'attribute_set' });
          if (out.delta.some((/** @type {any} */ l) => l.cause === 'tie_goal_redealt')) goals += 1;
          expect(unlistedDifferences(s, a, out.delta), label).toEqual([]);
          expect(unfitTieGoals(a).filter((x) => !floor.includes(x)), `${label}: a tie's goal with no tie`).toEqual([]);
          if (own && own.to !== tie.to && a.prominentRelationship) {
            const old = s.npcs.find((/** @type {any} */ p) => p.id === own.to);
            const both = [card.name, old.name].map((n) => wholeNameTest(String(n).replace(/\s*\(.*\)$/, '').trim()));
            const text = JSON.stringify(a.prominentRelationship);
            const stands = a.relationships.some((/** @type {any} */ t) => (t.from === old.id && t.to === card.id));
            if (both.every((re) => re && re.test(text)) && !stands) expect(a.prominentRelationship, `${label}: the rumour names the old pair`).not.toEqual(s.prominentRelationship);
          }
        }
        expect(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'tie', ask: 2 }), label)
          .toEqual(applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'tie', ask: 2 }));
      });
    }
    expect(offered, 'some person is offered another tie').toBeGreaterThan(40);
    expect(goals, 'some tie\'s goal is dealt again').toBeGreaterThan(0);
    expect(forced, 'some forced tie is met').toBeGreaterThan(0);
  }, 600_000);

  test('"none" (REMOVING 1): the person\'s own tie goes and nothing else of the ties; every difference is told; a forced tie and a tie that is not there are refused', () => {
    let gone = 0;
    let refused = 0;
    for (const town of towns.filter((_, k) => k % 4 === 0)) {
      const s = /** @type {any} */ (town.settlement);
      const save = { id: `tie-${town.label}`, settlement: s };
      for (const card of s.npcs.filter((/** @type {any} */ p) => p.id != null)) {
        const own = (s.relationships || []).find((/** @type {any} */ t) => t.id === `tie_${card.id}`);
        const out = applyTownChange(save, { kind: 'set-person-attribute', id: card.id, attribute: 'tie', value: 'none' });
        expect(!!personAttributeOptions(s, card.id, 'tie').none, `${town.label} ${card.id}`).toBe(!own?.handler && card.institution?.kind !== 'power');
        if (!own || own.handler || card.institution?.kind === 'power') { refused += 1; expect(out.ok).toBe(false); continue; }
        gone += 1;
        // RE-AIMED 2026-12-24 (RANKS C): a tie that leaned on a place the missing tie moved follows, and is named; every other stands
        const followed = new Set(out.delta.filter((/** @type {any} */ l) => l.cause === 'tie_followed').map((/** @type {any} */ l) => l.thing.id));
        const others = (/** @type {any[]} */ rows) => rows.filter((t) => t !== own && !followed.has(t.id));
        expect(others(out.town.settlement.relationships)).toEqual(others(s.relationships));
        expect(out.town.settlement.relationships.map((/** @type {any} */ t) => t.id)).toEqual(s.relationships.filter((/** @type {any} */ t) => t !== own).map((/** @type {any} */ t) => t.id));
        expect(unlistedDifferences(s, out.town.settlement, out.delta)).toEqual([]);
      }
    }
    expect([gone > 5, refused > 0]).toEqual([true, true]);
  }, 180_000);
});
