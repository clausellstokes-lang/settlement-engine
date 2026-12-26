/**
 * TOWN HOUSE 4: THE GOODS KINDS (the town chair's TC-1 point 6 (a) to (c)): add-export, remove-export, add-import,
 * remove-import, each `{ label }`, written through the settings' `customTradeGoods` in both homes and worked by the
 * working with the two lists set back after the narratives step. Every change through the door, R1 by the proof.
 * Also (T)'s case (b): the save handed to the door keeps its settings letter for letter.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { holdsCustomContent, workTown } from '../../../src/domain/townEdit/houseWorking.js';
import { importChoices } from '../../../src/domain/townEdit/houseGoods.js';
import { goodsUniverse } from '../../../src/domain/townEdit/goodFit.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { movedForNothing } from '../../helpers/linesOfAfter.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';

let towns = [];
const town = (label) => towns.find((t) => t.label === label).settlement;
const low = (s) => String(s).toLowerCase();
const holds = (list, label) => (list || []).some((l) => low(l) === low(label));
/** A card without the lines a step's end asks again (linesToday.js). */
const besidesTheAsked = ({ structuralPosition: _p, activeConstraint: _l, settlementCondition: _c, goal: _g, stressNote: _n, ...card }) => card;
const settings = (s) => structuredClone([s.config, s._config]);
const change = (s, c) => {
  const save = frozenSave(s);
  const r = applyTownChange(save, c);
  expect(r.ok, `${c.kind} ${c.label}: ${r.code}`).toBe(true);
  expect(unlistedDifferences(save.settlement, r.town.settlement, r.delta), `${c.kind} ${c.label}`).toEqual([]);
  return r;
};

beforeAll(() => { towns = forgeTowns(); }, 600_000);

describe('the goods kinds', () => {
  it('add-export: the list holds it, the settings carry it, it earns its income, every line listed', () => {
    const s = town('village/hills/river');
    const r = change(s, { kind: 'add-export', label: 'Furs and pelts' });
    const eco = r.town.settlement.economicState;
    expect(holds(eco.primaryExports, 'Furs and pelts')).toBe(true);
    expect(r.delta).toContainEqual({ op: 'add', thing: { kind: 'export', label: 'Furs and pelts' }, cause: 'added_by_maker' });
    for (const home of ['config', '_config']) {
      expect(r.town.settlement[home].customTradeGoods).toEqual({ exports: ['Furs and pelts'] });
      expect(r.delta).toContainEqual({ op: 'change', thing: { kind: 'part', name: home }, field: 'customTradeGoods', cause: 'maker_good' });
    }
    // a good that is added earns its income (the owner's order of 2026-12-23)
    expect(r.delta).toContainEqual(expect.objectContaining({ op: 'change', field: 'incomeSources', cause: 'added_by_maker' }));
    expect(eco.incomeSources.some((row) => /furs and pelts/i.test(`${row.source} ${row.desc}`))).toBe(true);
    expect(r.left).toEqual([]);
    expect(r.town.settlement.history).toEqual(s.history);
    expect(r.town.settlement.npcs).toEqual(s.npcs);
  });

  it('add-export where no road reaches the place: it earns nothing, and that is left by code', () => {
    const r = change(town('hamlet/forest/isolated'), { kind: 'add-export', label: 'Furs and pelts' });
    expect(holds(r.town.settlement.economicState.primaryExports, 'Furs and pelts')).toBe(true);
    expect(r.left).toEqual([{ thing: { kind: 'export', label: 'Furs and pelts' }, cause: 'not_in_income' }]);
  });

  it('remove-export and remove-import on each of the fourteen towns: gone, history held, R1', () => {
    for (const t of towns) {
      const s = t.settlement;
      for (const [kind, list] of [['remove-export', 'primaryExports'], ['remove-import', 'primaryImports']]) {
        const label = (s.economicState[list] || [])[0];
        if (!label) continue;
        const r = change(s, { kind, label });
        expect(holds(r.town.settlement.economicState[list], label), `${t.label} ${kind} ${label}`).toBe(false);
        expect(r.delta, `${t.label} ${kind}`).toContainEqual({ op: 'remove', thing: { kind: kind.slice(7), label }, cause: 'removed_by_maker' });
        expect(r.town.settlement.history, t.label).toEqual(s.history);
        // RE-AIMED 2026-12-25 (round 2, the lane "after", classes 1 and 2): the place and the wants of a card are read from what the settlement sells and
        // what it lacks, so they are asked again; a line the settlement still gives stays letter for letter, and whatever else a card says is held
        expect(movedForNothing(s, r.town.settlement), t.label).toEqual([]);
        expect(r.town.settlement.npcs.map(besidesTheAsked), t.label).toEqual(s.npcs.map(besidesTheAsked));
      }
    }
  }, 600_000);

  it('the trade lists held (K-2): with the hold a good the settings take out stays out of the working; without it, it comes back', () => {
    const s = town('town/desert/crossroads');
    const changed = { ...s, config: { ...s.config, customTradeGoods: { removed: ['Grain'] } } };
    expect(holds(workTown(changed, s.institutions, { holdTradeLists: true }).economicState.primaryImports, 'Grain')).toBe(false);
    expect(holds(workTown(changed, s.institutions).economicState.primaryImports, 'Grain')).toBe(true);
  });

  it('a removal takes out a good the working cannot see (put there by the record\'s narratives step)', () => {
    const s = town('town/mountain/mountain_pass');
    expect(holds(workTown(s, s.institutions, { holdTradeLists: true }).economicState.primaryImports, 'Clay and raw materials')).toBe(false);
    const r = change(s, { kind: 'remove-import', label: 'Clay and raw materials' });
    expect(holds(r.town.settlement.economicState.primaryImports, 'Clay and raw materials')).toBe(false);
    expect(r.delta).toContainEqual({ op: 'remove', thing: { kind: 'import', label: 'Clay and raw materials' }, cause: 'removed_by_maker' });
  });

  it('add-import: the list holds it and the settings carry it; R1', () => {
    const s = town('town/riverside/road');
    const r = change(s, { kind: 'add-import', label: 'Hunting dogs' });
    expect(holds(r.town.settlement.economicState.primaryImports, 'Hunting dogs')).toBe(true);
    expect(r.town.settlement._config.customTradeGoods).toEqual({ imports: ['Hunting dogs'] });
  });

  it('an add and its removal, and a removal and its add back, leave the settings letter for letter', () => {
    const s = town('village/hills/river');
    const added = change(s, { kind: 'add-export', label: 'Furs and pelts' }).town.settlement;
    expect(settings(change(added, { kind: 'remove-export', label: 'Furs and pelts' }).town.settlement)).toEqual(settings(s));
    const first = s.economicState.primaryImports[0];
    const removed = change(s, { kind: 'remove-import', label: first }).town.settlement;
    expect(removed._config.customTradeGoods).toEqual({ removed: [first], removedImports: [first] });
    expect(settings(change(removed, { kind: 'add-import', label: first }).town.settlement)).toEqual(settings(s));
  });

  it('refusals by code', () => {
    const s = town('village/hills/river');
    const save = frozenSave(s);
    expect(applyTownChange(save, { kind: 'add-export', label: '  ' })).toEqual({ ok: false, code: 'bad_good' });
    expect(applyTownChange(save, { kind: 'add-import', label: 'x'.repeat(81) })).toEqual({ ok: false, code: 'bad_good' });
    expect(applyTownChange(save, { kind: 'add-export', label: low(s.economicState.primaryExports[0]) })).toEqual({ ok: false, code: 'good_held' });
    expect(applyTownChange(save, { kind: 'remove-import', label: 'Furs and pelts' })).toEqual({ ok: false, code: 'good_not_held' });
  });

  it('the simulator\'s own words only: an export from the goods universe, an import from it or the catalogue; typed words refused', () => {
    const s = town('village/hills/river');
    const save = frozenSave(s);
    expect(goodsUniverse().some((e) => e.label === 'Dressed stone')).toBe(false);
    expect(importChoices()).toContain('Dressed stone');
    expect(applyTownChange(save, { kind: 'add-export', label: 'Wool cloth' })).toEqual({ ok: false, code: 'bad_good' });
    expect(applyTownChange(save, { kind: 'add-import', label: 'Wool cloth' })).toEqual({ ok: false, code: 'bad_good' });
    expect(applyTownChange(save, { kind: 'add-export', label: 'Dressed stone' })).toEqual({ ok: false, code: 'bad_good' });
    const r = change(s, { kind: 'add-import', label: 'Dressed stone' });
    expect(holds(r.town.settlement.economicState.primaryImports, 'Dressed stone')).toBe(true);
    expect(change(s, { kind: 'add-import', label: 'DRESSED STONE' }).town.settlement._config.customTradeGoods).toEqual({ imports: ['Dressed stone'] });
    const spelled = change(s, { kind: 'add-export', label: 'furs and pelts' });
    expect(spelled.town.settlement._config.customTradeGoods).toEqual({ exports: ['Furs and pelts'] });
  });

  it('a hand-added good is not custom content: the town still takes an institution\'s add and removal (TC-1 point 6 (c))', () => {
    const s = change(town('village/hills/river'), { kind: 'add-export', label: 'Furs and pelts' }).town.settlement;
    expect(holdsCustomContent(s)).toBe(false);
    const added = change(s, { kind: 'add-institution', name: 'Pawnbroker' }).town.settlement;
    expect(holds(added.economicState.primaryExports, 'Furs and pelts')).toBe(true);
    change(added, { kind: 'remove-institution', name: 'Brewer' });
  });

  it('the save handed to the door keeps its settings letter for letter (unit T, case (b))', () => {
    const s = town('village/hills/river');
    for (const c of [{ kind: 'add-institution', name: 'Pawnbroker' }, { kind: 'remove-institution', name: 'Brewer' }, { kind: 'add-export', label: 'Furs and pelts' }]) {
      const save = { id: 'save-1', settlement: structuredClone(s), config: structuredClone(s._config) };
      const before = structuredClone(save);
      const r = applyTownChange(save, c);
      expect(r.ok, c.kind).toBe(true);
      expect(save, c.kind).toEqual(before);
      expect(r.town.config, c.kind).toEqual(before.config);
      expect(r.town.settlement._config, c.kind).not.toEqual(before.settlement._config);
    }
  });
});
