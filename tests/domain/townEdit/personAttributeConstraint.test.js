/**
 * THE CONSTRAINT, AN ATTRIBUTE OF A PERSON (REMOVING 1, (z); the owner's word of 2026-12-18: all of an NPC on the one page). On the fourteen
 * towns of every size: the lines offered are those the birth chooses the post's limit among; one is set by its words, asked for, or written;
 * empty words empty it; nothing else of the town moves; and what the maker chose stands through the town's other changes and where the
 * engine works the posts out anew over a person who is kept.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { personAttributeOptions } from '../../../src/domain/townEdit/personAttribute.js';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { regenNPCsPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';

/** @type {any[]} */ let saves;
beforeAll(async () => { await loadGenerationLawPayloads(); saves = forgeTowns().map((t) => frozenSave(t.settlement)); }, 120_000);
const change = (id, more) => ({ kind: 'set-person-attribute', id, attribute: 'constraint', ...more });
const cardOf = (s, id) => s.npcs.find((p) => p.id === id);
const without = (s, id) => JSON.stringify({ ...s, npcs: s.npcs.map((p) => (p.id === id ? { ...p, activeConstraint: 0 } : p)) });

/** A card without the ledger's mark on the line its maker set (src/domain/people/chosenLines.js), which comes with the line. */
const unmarked = ({ _userEdits, _authored, ...card }) => card;

describe('a person\'s constraint', () => {
  test('the lines offered are the birth\'s own; a person with no post is offered none', () => {
    let held = 0; let several = 0;
    for (const { settlement: s } of saves) for (const p of s.npcs) {
      const listed = personAttributeOptions(s, p.id, 'constraint');
      expect(listed.ok).toBe(true);
      if (!p.activeConstraint) { expect(listed.current).toBeNull(); if (!p.structuralPosition) expect(listed.options).toEqual([]); continue; }
      held += 1;
      expect(listed.current).toBe(p.activeConstraint);
      expect(listed.options).not.toContain(p.activeConstraint); // anchored: the same offer is found to hold this line below, where the person lacks it
      // the birth's own line is one of them, once the line is empty
      const { activeConstraint, ...bare } = p;
      expect(personAttributeOptions({ ...s, npcs: s.npcs.map((q) => (q === p ? bare : q)) }, p.id, 'constraint').options, activeConstraint).toContain(activeConstraint);
      for (const line of listed.options) expect(line).not.toMatch(/[{}]/); // anchored: each line is read off the offered list on this line, and the count of such lists is held below
      if (listed.options.length > 1) several += 1;
    }
    expect(held, 'NOT VACUOUS').toBeGreaterThan(20);
    expect(several, 'NOT VACUOUS').toBeGreaterThan(5);
  });

  test('set by its words, asked for, written and emptied: the one field moves, and it is told', () => {
    let seen = 0;
    for (const save of saves) {
      const s = save.settlement;
      const p = s.npcs.find((q) => q.activeConstraint && personAttributeOptions(s, q.id, 'constraint').options.length > 1);
      if (!p) continue;
      seen += 1;
      const { options } = personAttributeOptions(s, p.id, 'constraint');
      for (const [more, words] of [[{ value: options[0] }, options[0]], [{ ask: 0 }, null], [{ typed: ' Owes  the ferrymen. ' }, 'Owes the ferrymen.'], [{ typed: options[1] }, options[1]], [{ typed: '' }, undefined]]) {
        const done = applyTownChange(save, change(p.id, more));
        expect(done.ok, JSON.stringify(done.code)).toBe(true);
        const now = cardOf(done.town.settlement, p.id).activeConstraint;
        if (words === null) expect(options).toContain(now); else expect(now).toBe(words);
        // round 2: a line the maker chose or wrote is marked as theirs (`townPlaces.chosen`), so that no later change deals it again
        const marked = words === null ? [] : [['change', 'part', undefined]];
        expect(done.delta.map((l) => [l.op, l.thing.kind, l.field])).toEqual([['change', 'person', 'activeConstraint'], ...marked]);
        expect(unlistedDifferences(s, done.town.settlement, done.delta)).toEqual([]);
        expect(without({ ...done.town.settlement, townPlaces: s.townPlaces, npcs: done.town.settlement.npcs.map((q) => (q.id === p.id ? { ...p, ...unmarked(q) } : q)) }, p.id)).toBe(without(s, p.id));
      }
      expect(applyTownChange(save, change(p.id, { value: 'Not a line of the post.' }))).toMatchObject({ ok: false, code: 'not_an_option' });
      expect(applyTownChange(save, change(p.id, { typed: 'a\nb' }))).toMatchObject({ ok: false, code: 'bad_words' });
    }
    expect(seen, 'NOT VACUOUS').toBeGreaterThan(5);
  });

  test('the maker\'s line stands: a person added, a tie changed, a person removed, and the cast dealt anew over a kept person', () => {
    const save = saves.find(({ settlement: s }) => s.tier === 'town');
    // RE-KEYED 2026-12-25: the first person with a limit -> the first whose tie can be changed (the mine captain answers to a hidden power now, and such a tie is no choice)
    const p = save.settlement.npcs.find((q) => q.activeConstraint && personAttributeOptions(save.settlement, q.id, 'tie').options.length);
    const mine = 'Owes the ferrymen.';
    let town = applyTownChange(save, change(p.id, { typed: mine })).town;
    const stands = () => expect(cardOf(town.settlement, p.id).activeConstraint).toBe(mine);
    const others = town.settlement.npcs.filter((q) => q.id !== p.id && !q.activeConstraint && q.influence !== 'high');
    for (const step of [{ kind: 'add-person', role: 'the miller', institution: null }, { kind: 'set-person-attribute', id: p.id, attribute: 'tie', ask: 1 }, { kind: 'remove-person', id: others[0].id }]) {
      const done = applyTownChange(town, step);
      expect(done.ok, `${step.kind}: ${done.code}`).toBe(true);
      town = done.town;
      stands();
    }
    const record = structuredClone(town.settlement);
    cardOf(record, p.id).canonStatus = 'canon'; // a person the dealing keeps (regenerationPolicy.js); one it does not keep is another person
    const parts = regenNPCsPipeline(record, record.config, { seed: 'anew', mode: 'rebalance' });
    const kept = parts.npcs.find((q) => q.name === p.name);
    expect(kept?.activeConstraint).toBe(mine);
    expect(parts.npcs.some((q) => q !== kept && q.activeConstraint), 'NOT VACUOUS: the others\' posts are worked out anew').toBe(true);
  }, 120_000);
});
