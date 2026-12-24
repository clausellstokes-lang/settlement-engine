/**
 * TOWN HOUSE 5: THE CRISIS'S SECOND UNIT (the town chair's ruling of 04:26 UTC on 2026-12-19). After a crisis is added
 * or removed: only the DIFFERENCE between the forge's landing of the memberships (castPowers.js :: landMemberships,
 * the houses' shares by powerSupport.js :: houseBacksOf) over the town before the change and after it is applied,
 * draw-free (landing_moved), the floor never touched; ranks close up draw-free; a gone power's mints and a removed
 * crisis's temporary person leave by the people's own removal (power_dropped, crisis_removed); a power only a mint
 * could face keeps power_faces_not_made. Every change through the door, R1 by the proof, on the fourteen towns.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { crisesOf } from '../../../src/domain/townEdit/houseCrisis.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';

let towns = [];
const town = (label) => towns.find((t) => t.label === label).settlement;
const types = (s) => crisesOf(s.stress).map((e) => e.type);
const change = (s, c, label = '') => {
  const save = frozenSave(s);
  const r = applyTownChange(save, c);
  expect(r.ok, `${label} ${c.kind} ${c.type}: ${r.code}`).toBe(true);
  expect(unlistedDifferences(save.settlement, r.town.settlement, r.delta), `${label} ${c.kind} ${c.type}`).toEqual([]);
  return r;
};
const person = (s, id) => (s.npcs || []).find((p) => p.id === id);
const powersOf = (p) => (p?.memberships || []).map((m) => m.power);
const causes = (r, cause) => r.left.filter((l) => l.cause === cause);

beforeAll(() => { towns = forgeTowns(); }, 600_000);

describe("the crisis's second unit", () => {
  it('a siege moves the garrison from Military/Guard to War Council by the landing, listed landing_moved, the War Council ranked', () => {
    const r = change(town('city/coastal/port'), { kind: 'add-crisis', type: 'under_siege' });
    const next = r.town.settlement;
    const g = person(next, 'npc_garrison');
    expect(powersOf(g)).toContain('War Council');
    expect(powersOf(g)).not.toContain('Military/Guard'); // anchored: the same powers are found to hold "War Council" on the line above
    expect(r.delta).toContainEqual({ op: 'change', thing: { kind: 'person', id: 'npc_garrison' }, field: 'memberships', cause: 'landing_moved' });
    expect(next.npcs.some((p) => p.memberships?.some((m) => m.power === 'War Council' && m.rank === 1))).toBe(true);
    expect(causes(r, 'power_faces_not_made')).toEqual([]);
  }, 600_000);

  it('THE FLOOR: a membership the landing never gave (a council seat of a later pass) is never touched', () => {
    const s = town('city/plains/crossroads');
    expect(powersOf(person(s, 'npc_merchant_guilds_15_40'))).toContain('City Council');
    const r = change(s, { kind: 'add-crisis', type: 'famine' });
    const after = person(r.town.settlement, 'npc_merchant_guilds_15_40');
    expect(powersOf(after)).toContain('City Council');
    expect(powersOf(after)).toContain('Grain Holders');
  }, 600_000);

  it("whoever stands for a power that only a crisis brings leaves with it (power_dropped); whoever stands for one of the settlement's own lives on without the office", () => {
    const [creditor, lord] = [
      ['thorp/plains/road', { kind: 'remove-crisis', type: 'indebted' }, 'npc_power_creditor_s_representative'],
      ['town/riverside/road', { kind: 'add-crisis', type: 'under_siege' }, 'npc_power_gentry'],
    ].map(([label, c, id]) => ({ id, was: town(label), r: change(town(label), c, label) }));
    expect(person(creditor.r.town.settlement, creditor.id)).toBeUndefined();
    expect(creditor.r.delta).toContainEqual({ op: 'remove', thing: { kind: 'person', id: creditor.id }, cause: 'power_dropped' });
    expect(powersOf(person(lord.was, lord.id))).toEqual(['Gentry']);
    expect(powersOf(person(lord.r.town.settlement, lord.id)), 'the Gentry gives way to the siege, the lord is there still').toEqual([]);
    expect(change(lord.r.town.settlement, { kind: 'remove-crisis', type: 'under_siege' }).town.settlement.npcs).toEqual(lord.was.npcs);
    for (const { id, r } of [creditor, lord]) {
      const powers = new Set(r.town.settlement.powerStructure.factions.map((f) => f.faction));
      for (const l of r.left) if (l.thing.kind === 'power') expect(powers.has(l.thing.name), `${l.cause} ${l.thing.name}`).toBe(true);
      expect(r.left.filter((l) => l.thing.id === id)).toEqual([]);
    }
  }, 600_000);

  it("a removed crisis's temporary person leaves (crisis_removed); the structural people stay; no stand_in_left", () => {
    const s = town('hamlet/forest/isolated');
    expect(person(s, 'npc_temp_grain')).toBeTruthy();
    const r = change(s, { kind: 'remove-crisis', type: 'famine' });
    expect(person(r.town.settlement, 'npc_temp_grain')).toBeUndefined();
    expect(r.delta).toContainEqual({ op: 'remove', thing: { kind: 'person', id: 'npc_temp_grain' }, cause: 'crisis_removed' });
    expect(person(r.town.settlement, 'npc.grain_holders_guildmaster_0')).toBeTruthy();
    expect(causes(r, 'stand_in_left')).toEqual([]);
  }, 600_000);

  it('a power only a mint could face keeps power_faces_not_made, for that power alone', () => {
    const r = change(town('town/desert/crossroads'), { kind: 'remove-crisis', type: 'famine' });
    expect(causes(r, 'power_faces_not_made')).toEqual([{ thing: { kind: 'power', name: 'Gentry' }, cause: 'power_faces_not_made' }]);
    // a power the houses face (a siege's War Council, a Thieves' Guild) is not listed
    const add = change(town('town/riverside/road'), { kind: 'add-crisis', type: 'under_siege' });
    expect(causes(add, 'power_faces_not_made')).toEqual([]);
  }, 600_000);

  it('the fourteen towns both ways: R1, and no membership a house face holds by the landing names a gone power', () => {
    for (const t of towns) {
      const s = t.settlement;
      const cs = [{ kind: 'add-crisis', type: types(s).includes('under_siege') ? 'famine' : 'under_siege' }];
      if (types(s)[0]) cs.push({ kind: 'remove-crisis', type: types(s)[0] });
      for (const c of cs) {
        const r = change(s, c, t.label);
        for (const l of causes(r, 'membership_power_gone')) {
          const p = person(r.town.settlement, l.thing.id);
          expect(p?.institution?.kind === 'house', `${t.label} ${c.kind} ${l.thing.id} ${l.where}`).toBe(false);
        }
      }
    }
  }, 900_000);
});
