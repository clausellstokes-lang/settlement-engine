/**
 * THE ONE DOOR of the town editor (TOWN PEOPLE 1, unit P0): src/domain/townEdit/door.js.
 * T2: the door never changes its input, and gives the same result twice.
 * T3 (R8): a canon town is refused, no kind runs, and nothing is written.
 * The door's own refusals, and the shape check of a kind's delta.
 */
import { describe, expect, test, vi } from 'vitest';
import { applyTownChange, kindsByWord, runTownChange } from '../../../src/domain/townEdit/door.js';

const deepFreeze = (v) => {
  if (v && typeof v === 'object' && !Object.isFrozen(v)) {
    Object.freeze(v);
    for (const k of Object.keys(v)) deepFreeze(v[k]);
  }
  return v;
};

const makeSave = (over = {}) => ({
  id: 'save-1',
  name: 'Kettlebrook',
  versionHistory: [{ kind: 'save', ts: 1 }],
  settlement: {
    name: 'Kettlebrook',
    npcs: [
      { id: 'npc_mill', name: 'Ada', goal: { short: 'grind' } },
      { id: 'npc_smithy', name: 'Bert', goal: { short: 'forge' } },
    ],
    relationships: [{ id: 'tie_npc_mill', from: 'npc_mill', to: 'npc_smithy' }],
  },
  ...over,
});

// A test kind that CHANGES the copy it is handed in place, as a real kind may.
const renameGoal = {
  kind: 'test-set-goal',
  apply(settlement, change) {
    const person = settlement.npcs.find((n) => n.id === change.id);
    if (!person) return { ok: false, code: 'no_such_person' };
    person.goal.short = change.goal;
    return { ok: true, settlement, delta: [{ op: 'change', thing: { kind: 'person', id: change.id }, field: 'goal', cause: 'test' }] };
  },
};
const KINDS = kindsByWord({ renameGoal });
const CHANGE = { kind: 'test-set-goal', id: 'npc_mill', goal: 'sell' };

describe('town editor: the one door', () => {
  test('T2: a deep-frozen town and change are never changed, and the next town carries the change', () => {
    const save = deepFreeze(makeSave());
    const change = deepFreeze({ ...CHANGE });
    const before = JSON.stringify(save);
    const result = runTownChange(KINDS, save, change);
    expect(result.ok).toBe(true);
    expect(JSON.stringify(save)).toBe(before);
    expect(result.town.settlement.npcs[0].goal.short).toBe('sell');
    expect(result.town.settlement).not.toBe(save.settlement);
    // every other key of the saved row is carried as it was
    const { settlement: _a, ...restBefore } = save;
    const { settlement: _b, ...restAfter } = result.town;
    expect(restAfter).toEqual(restBefore);
    expect(result.delta).toEqual([{ op: 'change', thing: { kind: 'person', id: 'npc_mill' }, field: 'goal', cause: 'test' }]);
  });

  test('T2: the same town and the same change give the same result, every time', () => {
    const save = deepFreeze(makeSave());
    const one = runTownChange(KINDS, save, CHANGE);
    const two = runTownChange(KINDS, save, CHANGE);
    expect(JSON.stringify(two)).toBe(JSON.stringify(one));
  });

  test.each([
    ['phase on the row', { phase: 'canon' }],
    ['a canon stamp on the row', { canonizedAt: 1765000000000 }],
    ['the campaign state', { campaignState: { phase: 'canon' } }],
  ])('T3: a canon town (%s) is refused and no kind runs', (_label, over) => {
    const apply = vi.fn(renameGoal.apply);
    const kinds = kindsByWord({ k: { kind: 'test-set-goal', apply } });
    const save = deepFreeze(makeSave(over));
    const before = JSON.stringify(save);
    expect(runTownChange(kinds, save, CHANGE)).toEqual({ ok: false, code: 'canon_locked' });
    expect(apply).not.toHaveBeenCalled();
    expect(JSON.stringify(save)).toBe(before);
  });

  test('T3: a canon stamp on the record itself is refused too', () => {
    const save = makeSave();
    const canon = deepFreeze({ ...save, settlement: { ...save.settlement, phase: 'canon' } });
    expect(runTownChange(KINDS, canon, CHANGE)).toEqual({ ok: false, code: 'canon_locked' });
  });

  test('the door refuses what it cannot take, each with its code', () => {
    const save = deepFreeze(makeSave());
    expect(runTownChange(KINDS, null, CHANGE)).toEqual({ ok: false, code: 'no_settlement' });
    expect(runTownChange(KINDS, { id: 'x' }, CHANGE)).toEqual({ ok: false, code: 'no_settlement' });
    expect(runTownChange(KINDS, { id: 'x', settlement: [] }, CHANGE)).toEqual({ ok: false, code: 'no_settlement' });
    expect(runTownChange(KINDS, save, null)).toEqual({ ok: false, code: 'bad_change' });
    expect(runTownChange(KINDS, save, { id: 'npc_mill' })).toEqual({ ok: false, code: 'bad_change' });
    expect(runTownChange(KINDS, save, { kind: 'no-such-kind' })).toEqual({ ok: false, code: 'unknown_kind' });
    expect(runTownChange(KINDS, save, { ...CHANGE, id: 'npc_nobody' })).toEqual({ ok: false, code: 'no_such_person' });
  });

  test.each([
    ['no list', undefined],
    ['an unknown op', [{ op: 'move', thing: { kind: 'person', id: 'npc_mill' }, cause: 't' }]],
    ['an unknown kind of thing', [{ op: 'add', thing: { kind: 'castle', name: 'x' }, cause: 't' }]],
    ['a person named by name', [{ op: 'add', thing: { kind: 'person', name: 'Ada' }, cause: 't' }]],
    ['an institution named by id', [{ op: 'remove', thing: { kind: 'institution', id: 'x' }, cause: 't' }]],
    ['a field on an add', [{ op: 'add', thing: { kind: 'person', id: 'npc_x' }, field: 'goal', cause: 't' }]],
    ['no cause', [{ op: 'change', thing: { kind: 'power', name: 'Council' } }]],
  ])('a kind whose delta has %s is refused as bad_delta', (_label, delta) => {
    const kinds = kindsByWord({ k: { kind: 'test-bad', apply: (s) => ({ ok: true, settlement: s, delta }) } });
    const result = runTownChange(kinds, deepFreeze(makeSave()), { kind: 'test-bad' });
    expect(result.ok).toBe(false);
    expect(result.code).toBe('bad_delta');
  });

  test('D-1: a kind that throws is refused as kind_failed, with the fault\'s message, and the town is unchanged', () => {
    const kinds = kindsByWord({ k: { kind: 'test-throw', apply: () => { throw new Error('broke inside'); } } });
    const save = deepFreeze(makeSave());
    const before = JSON.stringify(save);
    expect(runTownChange(kinds, save, { kind: 'test-throw' })).toEqual({ ok: false, code: 'kind_failed', detail: 'broke inside' });
    expect(JSON.stringify(save)).toBe(before);
  });

  test('D-2: what a change leaves comes back beside the delta; none given is an empty list', () => {
    const left = [{ thing: { kind: 'institution', name: 'Mill' }, cause: 'no_face' }, { thing: { kind: 'person', id: 'npc_mill' }, cause: 'still_names', where: 'pressureSentence' }];
    const kinds = kindsByWord({ k: { kind: 'test-left', apply: (s) => ({ ok: true, settlement: s, delta: [], left }) } });
    expect(runTownChange(kinds, deepFreeze(makeSave()), { kind: 'test-left' }).left).toEqual(left);
    expect(runTownChange(KINDS, deepFreeze(makeSave()), CHANGE).left).toEqual([]);
  });

  test.each([
    ['not a list', 'x'],
    ['an op on a line', [{ op: 'add', thing: { kind: 'person', id: 'npc_x' }, cause: 't' }]],
    ['no cause', [{ thing: { kind: 'person', id: 'npc_x' } }]],
    ['a person named by name', [{ thing: { kind: 'person', name: 'Ada' }, cause: 't' }]],
    ['an empty where', [{ thing: { kind: 'part', name: 'stress' }, cause: 'role_empty', where: '' }]],
  ])('D-2: a kind whose left has %s is refused as bad_left', (_label, left) => {
    const kinds = kindsByWord({ k: { kind: 'test-left', apply: (s) => ({ ok: true, settlement: s, delta: [], left }) } });
    expect(runTownChange(kinds, deepFreeze(makeSave()), { kind: 'test-left' }).code).toBe('bad_left');
  });

  test('two kinds of one word, or a module without { kind, apply }, make the table unusable', () => {
    expect(() => kindsByWord({ a: renameGoal, b: renameGoal })).toThrow(/two kinds/);
    expect(() => kindsByWord({ a: { kind: 'x' } })).toThrow(/kind module/);
  });

  test('D-3: the door mirrors a moved institution toggle map into the returned row; the handed save unchanged; an unmoved record leaves the row', () => {
    const toggle = { kind: 'test-toggle', apply(/** @type {any} */ s, /** @type {any} */ c) {
      s._config = { ...(s._config || {}), _institutionToggles: { ...((s._config || {})._institutionToggles || {}), [c.key]: { require: true } } };
      return { ok: true, settlement: s, delta: [{ op: 'change', thing: { kind: 'part', name: '_config' }, field: '_institutionToggles', cause: 'maker_toggle' }] };
    } };
    const kinds = kindsByWord({ toggle, renameGoal });
    const bags = { institutionToggles: { 'town::Economy::Mill': { allow: true, require: false, forceExclude: false } }, categoryToggles: { Economy: { allow: false } }, goodsToggles: { grain: true }, servicesToggles: { inn: true } };
    const base = makeSave({ ...bags });
    base.settlement._config = { _institutionToggles: { ...bags.institutionToggles } };
    const save = deepFreeze(base);
    const before = JSON.stringify(save);
    const out = runTownChange(kinds, save, { kind: 'test-toggle', key: 'town::Crafts::Smithy' });
    expect(out.ok).toBe(true);
    expect(out.town.institutionToggles).toEqual(out.town.settlement._config._institutionToggles);
    expect(out.town.institutionToggles).not.toBe(out.town.settlement._config._institutionToggles);
    expect(out.town.institutionToggles['town::Crafts::Smithy']).toEqual({ require: true });
    for (const bag of ['categoryToggles', 'goodsToggles', 'servicesToggles']) expect(out.town[bag]).toBe(save[bag]);
    expect(JSON.stringify(save)).toBe(before);
    // an unmoved record: the row's key as it was, and a row with no such key gains none
    expect(runTownChange(kinds, save, CHANGE).town.institutionToggles).toBe(save.institutionToggles);
    expect(Object.hasOwn(runTownChange(KINDS, deepFreeze(makeSave()), CHANGE).town, 'institutionToggles')).toBe(false);
  });

  test('the real door over the real table: a canon town is refused, an unknown kind is refused', () => {
    expect(applyTownChange(deepFreeze(makeSave({ phase: 'canon' })), { kind: 'add-person' })).toEqual({ ok: false, code: 'canon_locked' });
    expect(applyTownChange(deepFreeze(makeSave()), { kind: 'no-such-kind' })).toEqual({ ok: false, code: 'unknown_kind' });
  });
});
