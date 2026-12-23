/**
 * TOWN HOUSE 3, unit H3: THE ABSORBING (the start file's (H3); the chair's word of 01:24 UTC on 2026-12-19, point 3).
 * The ladders are read by TOWN FIT 1's `institutionAbsorbs` alone. A larger form added takes in the smaller forms the
 * town holds that the forge does not protect; a smaller form added where the larger stands is refused, unless the
 * maker keeps it apart; removing the larger form brings no smaller form back.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { institutionAbsorbs } from '../../../src/domain/townEdit/institutionAbsorbs.js';
import { KEPT_APART_MARK, ADDED_MARK } from '../../../src/domain/townEdit/houseAdd.js';
import { madePeopleOf } from '../../../src/domain/townEdit/houseRemove.js';
import { recordBatteryFindings } from '../../../src/generators/recordBatteryFindings.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { forgeTownOf, forgeTowns, frozenSave } from './townEditTowns.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

let towns = [];
const town = (label) => towns.find((t) => t.label === label);
const names = (s) => s.institutions.map((i) => i.name);
/** The battery's new findings after a change, as the set of their paths. */
const newFindingPaths = (before, after) => {
  const seen = new Set(recordBatteryFindings(before).map((f) => JSON.stringify(f)));
  return [...new Set(recordBatteryFindings(after).filter((f) => !seen.has(JSON.stringify(f))).map((f) => f.path))].sort();
};

/** R1, the receipt, the same change twice, and every person the delta does not name equal. */
function held(t, change) {
  const save = frozenSave(t.settlement);
  const r = applyTownChange(save, change);
  expect(r.ok, `${t.label} ${change.name}`).toBe(true);
  const before = save.settlement;
  const after = r.town.settlement;
  expect(unlistedDifferences(before, after, r.delta), change.name).toEqual([]);
  expect(after.generationCoherenceReceipt).toEqual(before.generationCoherenceReceipt);
  expect(applyTownChange(frozenSave(t.settlement), change)).toEqual(r);
  const named = new Set(r.delta.filter((l) => l.thing.kind === 'person').map((l) => l.thing.id));
  expect(after.npcs.filter((p) => !named.has(p.id))).toEqual(before.npcs.filter((p) => !named.has(p.id)));
  return { r, before, after };
}

beforeAll(() => { towns = forgeTowns(); }, 600_000);

describe('the absorbing (H3)', () => {
  it('a larger form added takes in the smaller form: it leaves as a removal, its made person with it, the line says by whom', () => {
    const t = town('village/hills/river');
    const ladder = institutionAbsorbs(t.settlement, 'Taverns (5-20)');
    expect(ladder.takesIn).toEqual([{ name: 'Ale house', protected: false }]);
    const made = madePeopleOf(t.settlement, 'Ale house').map((p) => p.id);
    const { r, before, after } = held(t, { kind: 'add-institution', name: 'Taverns (5-20)' });
    expect(names(after)).toEqual([...names(before).filter((n) => n !== 'Ale house'), 'Taverns (5-20)']);
    expect(r.delta[0]).toEqual({ op: 'add', thing: { kind: 'institution', name: 'Taverns (5-20)' }, cause: 'institution_added' });
    expect(r.delta.filter((l) => l.cause === 'absorbed')).toEqual([{ op: 'remove', thing: { kind: 'institution', name: 'Ale house' }, cause: 'absorbed', by: 'Taverns (5-20)' }]);
    for (const id of made) {
      expect(after.npcs.some((p) => p.id === id), id).toBe(false);
      expect(r.delta.some((l) => l.op === 'remove' && l.thing.kind === 'person' && l.thing.id === id), id).toBe(true);
    }
    expect(r.left.some((l) => l.cause === 'no_face' && l.thing.name === 'Ale house')).toBe(false);
    // the one new finding: the simulator's own note of an out-of-size institution read as a tier word (a town's
    // taverns in a village), which the chair's word of 01:24 UTC point 2 sends to the words pass
    expect(newFindingPaths(before, after)).toEqual(['battery.tier-noun']);
  });

  it('a larger form added takes in every smaller form it would, each by its own line', () => {
    // RE-KEYED (RUN 21, 2026-12-23): amend-m2-10 holds the powerful guild itself since what stands where was set again
    // (3d53e4737e); amend-m2-34 is the lowest of the same port that holds two smaller forms and not the larger
    const t = forgeTownOf(34, 'metropolis/riverside/port');
    const name = "Thieves' guild (powerful)";
    expect(names(t.settlement), 'premise: the larger form does not stand').not.toContain(name);
    const smaller = institutionAbsorbs(t.settlement, name).takesIn;
    expect(smaller.length).toBeGreaterThan(1);
    expect(smaller.every((n) => !n.protected)).toBe(true);
    const { r, after } = held(t, { kind: 'add-institution', name });
    for (const n of smaller) {
      expect(names(after)).toContain(name);
      expect(names(after)).not.toContain(n.name); // anchored: the same list is found to hold the added larger form on the line above
      expect(r.delta).toContainEqual({ op: 'remove', thing: { kind: 'institution', name: n.name }, cause: 'absorbed', by: name });
    }
  });

  it('a smaller form the forge protects is not taken in: it stays, listed not_taken_in', () => {
    const t = town('town/riverside/road');
    const ladder = institutionAbsorbs(t.settlement, 'Daily markets');
    expect(ladder.takesIn).toEqual([{ name: 'Weekly market', protected: true }]);
    const { r, after } = held(t, { kind: 'add-institution', name: 'Daily markets' });
    expect(names(after)).toContain('Weekly market');
    expect(r.delta.some((l) => l.cause === 'absorbed')).toBe(false);
    expect(r.left).toContainEqual({ thing: { kind: 'institution', name: 'Weekly market' }, cause: 'not_taken_in', where: 'Daily markets' });
  });

  it('a smaller form added where the larger stands is refused with larger_form_held, naming it, and nothing is written', () => {
    const t = town('hamlet/forest/isolated');
    const save = frozenSave(t.settlement);
    const copy = structuredClone(save);
    expect(applyTownChange(save, { kind: 'add-institution', name: "Lord's reeve" }))
      .toEqual({ ok: false, code: 'larger_form_held', detail: ["Lord's steward"] });
    expect(save).toEqual(copy);
  });

  it('kept apart at the maker\'s word: seated beside the larger form, marked, the larger untouched', () => {
    const t = town('hamlet/forest/isolated');
    const { r, before, after } = held(t, { kind: 'add-institution', name: "Lord's reeve", keepApart: true });
    expect(names(after)).toEqual([...names(before), "Lord's reeve"]);
    const seat = after.institutions[after.institutions.length - 1];
    expect([seat[KEPT_APART_MARK], seat[ADDED_MARK], seat.forcedByToggle]).toEqual([true, true, true]);
    expect(after.institutions.find((i) => i.name === "Lord's steward")).toEqual(before.institutions.find((i) => i.name === "Lord's steward"));
    expect(r.delta.some((l) => l.cause === 'absorbed')).toBe(false);
  });

  it('removing the larger form brings no smaller form back', () => {
    const t = town('village/hills/river');
    const added = applyTownChange(frozenSave(t.settlement), { kind: 'add-institution', name: 'Taverns (5-20)' });
    expect(added.ok).toBe(true);
    const save = frozenSave(added.town.settlement);
    const r = applyTownChange(save, { kind: 'remove-institution', name: 'Taverns (5-20)' });
    expect(r.ok).toBe(true);
    expectAbsentWithAnchor(names(r.town.settlement), 'Ale house', names(t.settlement)[0]);
    expect(r.delta.some((l) => l.op === 'add' && l.thing.kind === 'institution')).toBe(false);
    expect(unlistedDifferences(save.settlement, r.town.settlement, r.delta)).toEqual([]);
  });
});
