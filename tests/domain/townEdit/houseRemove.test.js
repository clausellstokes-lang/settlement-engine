/**
 * TOWN HOUSE 1, unit H2: REMOVE AN INSTITUTION through the one door, by the paired working. Until TOWN PEOPLE 2's
 * removal of a person is joined, an institution with a person made for it is refused (`awaiting_people_removal`), so
 * the removals here are of institutions with none. Towns: the fourteen of AMEND 1's scripts and one forged town of
 * each size.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { madePeopleOf, namesLeft } from '../../../src/domain/townEdit/houseRemove.js';
import { pairedWorking, workTown, sameJson, WORKED_PARTS } from '../../../src/domain/townEdit/houseWorking.js';
import { recordBatteryFindings } from '../../../src/generators/recordBatteryFindings.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
let towns = [];

beforeAll(() => {
  towns = [
    ...forgeTowns(),
    ...SIZES.map((settType) => ({
      label: `${settType}/forged`, seed: `town-house-h0-${settType}`,
      settlement: generateSettlementPipeline({ settType }, null, { seed: `town-house-h0-${settType}`, customContent: {} }),
    })),
  ].map((t) => {
    const free = t.settlement.institutions.filter((i) => !madePeopleOf(t.settlement, i.name).length);
    const name = free[1 % free.length].name;
    const save = frozenSave(t.settlement);
    return { ...t, name, save, result: applyTownChange(save, { kind: 'remove-institution', name }) };
  });
}, 600_000);

describe('remove-institution (H2)', () => {
  it('U1 (R1): on every town the removal changes only what its delta lists; the rest of the roster stands in order', () => {
    for (const t of towns) {
      expect(t.result.ok, t.label).toBe(true);
      const after = t.result.town.settlement;
      expect(unlistedDifferences(t.save.settlement, after, t.result.delta), t.label).toEqual([]);
      expect(t.result.delta[0]).toEqual({ op: 'remove', thing: { kind: 'institution', name: t.name }, cause: 'institution_removed' });
      expect(after.institutions).toEqual(t.save.settlement.institutions.filter((i) => i.name !== t.name));
    }
  });

  it('U5: after a removal the name stands in no stored field but the lines `left` lists by address', () => {
    for (const t of towns) {
      const listed = new Set(t.result.left.filter((l) => l.cause === 'name_still_stands').map((l) => l.where));
      expect(namesLeft(t.result.town.settlement, t.name).filter((at) => !listed.has(at)), t.label).toEqual([]);
      // the fields the start file names as cleaned are never left standing
      const cleaned = /^(availableServices\.[^.]+\[\d+\]\.institution|stress|stressors|economicState\.(tradeDependencies|activeChains)|defenseProfile|spatialLayout\.quarters\[\d+\]\.landmarks|resourceAnalysis\.gaps|npcs\[\d+\]\.(institution|allegiance|goal\.intent))/;
      expect([...listed].filter((at) => cleaned.test(at)), t.label).toEqual([]);
    }
  });

  it('U2: no person the delta does not name changes', () => {
    for (const t of towns) {
      const named = new Set(t.result.delta.filter((l) => l.thing.kind === 'person').map((l) => l.thing.id));
      const before = t.save.settlement.npcs.filter((p) => !named.has(p.id));
      expect(t.result.town.settlement.npcs.filter((p) => !named.has(p.id)), t.label).toEqual(before);
      expect(t.result.town.settlement.relationships, t.label).toEqual(t.save.settlement.relationships);
    }
  });

  it('the late mark is read against the stored order: where the stored order\'s working equals the record, no unit is late', { timeout: 300_000 }, () => {
    let seen = 0;
    for (const t of towns.slice(0, 6)) {
      const s = t.save.settlement;
      const own = workTown(s, s.institutions);
      if (!WORKED_PARTS.every((k) => sameJson(own[k], s[k]))) continue;
      seen += 1;
      const gone = s.institutions.find((i) => i.name === t.name);
      const rest = s.institutions.filter((i) => i !== gone);
      expect(pairedWorking(s, [...rest, gone], rest, s.institutions).units.filter((u) => u.late), t.label).toEqual([]);
    }
    expect(seen).toBeGreaterThan(2);
  });

  it('a stored service line that still names the removed institution is cleaned', () => {
    const t = towns[2];
    const services = structuredClone(t.settlement.availableServices);
    services.food = [...(services.food || []), { name: 'A held line', desc: 'held', institution: t.name }];
    const r = applyTownChange(frozenSave({ ...t.settlement, availableServices: services }), { kind: 'remove-institution', name: t.name });
    expect(r.ok).toBe(true);
    expect(r.town.settlement.availableServices.food.some((l) => l.institution === t.name)).toBe(false);
  });

  it('(v) the receipt is equal; the record\'s battery finds nothing new; the same change gives the same town', () => {
    for (const t of towns) {
      const after = t.result.town.settlement;
      expect(after.generationCoherenceReceipt, t.label).toEqual(t.save.settlement.generationCoherenceReceipt);
      const seen = new Set(recordBatteryFindings(t.save.settlement).map((f) => JSON.stringify(f)));
      expect(recordBatteryFindings(after).filter((f) => !seen.has(JSON.stringify(f))), t.label).toEqual([]);
    }
    expect(applyTownChange(towns[3].save, { kind: 'remove-institution', name: towns[3].name })).toEqual(towns[3].result);
  });

  it('an institution with a person made for it waits for the people\'s removal and writes nothing', () => {
    const t = towns[4];
    const faced = t.save.settlement.institutions.find((i) => madePeopleOf(t.save.settlement, i.name).length);
    expect(applyTownChange(t.save, { kind: 'remove-institution', name: faced.name })).toEqual({ ok: false, code: 'awaiting_people_removal' });
    expect(applyTownChange(t.save, { kind: 'remove-institution', name: 'No such house' })).toEqual({ ok: false, code: 'unknown_institution' });
  });

  it('a crisis\'s levers on it are dropped and listed; a hide or a maker\'s word on it is listed by its address, untouched', () => {
    const t = towns.find((x) => x.seed === 'amend-m2-6');
    const save = frozenSave({ ...t.settlement, _userEdits: { 'institution:Weekly market:desc': 'kept' } });
    const r = applyTownChange(save, { kind: 'remove-institution', name: 'Weekly market' });
    expect(r.ok).toBe(true);
    expect(r.left.filter((l) => l.cause === 'lever_lost').length).toBeGreaterThan(0);
    expect(JSON.stringify(r.town.settlement.stress)).not.toContain('"institution":"Weekly market"');
    expect(r.left).toContainEqual({ thing: { kind: 'institution', name: 'Weekly market' }, cause: 'maker_mark_on_removed', where: '_userEdits.institution:Weekly market:desc' });
    expect(r.town.settlement._userEdits).toEqual(save.settlement._userEdits);
  });

  it('a person the maker placed there stays, without a place; the person the editor made with an added institution waits with it', () => {
    const t = towns[2];
    const house = t.save.settlement.institutions.find((i) => !madePeopleOf(t.save.settlement, i.name).length);
    const placed = applyTownChange(t.save, { kind: 'add-person', role: 'the guild master', institution: house.name });
    expect(placed.ok).toBe(true);
    const id = placed.delta[0].thing.id;
    const r = applyTownChange(frozenSave(placed.town.settlement), { kind: 'remove-institution', name: house.name });
    expect(r.ok).toBe(true);
    expect(r.town.settlement.npcs.find((p) => p.id === id).institution).toBe(null);
    expect(r.left).toContainEqual({ thing: { kind: 'person', id }, cause: 'placeless', where: house.name });
    const added = applyTownChange(t.save, { kind: 'add-institution', name: 'Pawnbroker' });
    expect(added.ok).toBe(true);
    expect(applyTownChange(frozenSave(added.town.settlement), { kind: 'remove-institution', name: 'Pawnbroker' }))
      .toEqual({ ok: false, code: 'awaiting_people_removal' });
  });

  it('U8: a canon town is refused at the door', () => {
    const t = towns[0];
    expect(applyTownChange(frozenSave(t.settlement, { phase: 'canon' }), { kind: 'remove-institution', name: t.name }))
      .toEqual({ ok: false, code: 'canon_locked' });
  });
});
