/**
 * TOWN HOUSE 1, unit H2: REMOVE AN INSTITUTION through the one door, by the paired working; with TOWN PEOPLE 2's
 * removal of a person joined (TOWN HOUSE 2), an institution's made person leaves with it. On every town two removals
 * are run: one of an institution with no made person, one of an institution with one. Towns: the fourteen of AMEND 1's
 * scripts and one forged town of each size.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { madePeopleOf, namesLeft } from '../../../src/domain/townEdit/houseRemove.js';
import { CARD_KINDS, VEIL_OVERRIDE_KEY } from '../../../src/domain/display/galleryVeil.js';
import { pairedWorking, workTown, WORKED_PARTS } from '../../../src/domain/townEdit/houseWorking.js';
import { sameJson } from '../../../src/kernel/sameJson.js';
import { recordBatteryFindings } from '../../../src/generators/recordBatteryFindings.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';
import { expectPresentThenAbsent } from '../../helpers/anchoredNegatives.js';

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
    const faced = t.settlement.institutions.filter((i) => madePeopleOf(t.settlement, i.name).length);
    const facedName = faced.length ? faced[Math.floor(faced.length / 2)].name : null;
    const save = frozenSave(t.settlement);
    return {
      ...t, name, save, result: applyTownChange(save, { kind: 'remove-institution', name }),
      facedName, faced: facedName ? applyTownChange(save, { kind: 'remove-institution', name: facedName }) : null,
    };
  });
}, 600_000);

/** Both removals of a town, as `[label, name, result]` (a town with no made person has the one). */
const both = (t) => [[t.label, t.name, t.result], ...(t.faced ? [[`${t.label} (made person)`, t.facedName, t.faced]] : [])];
/** The value at a stored address of the form `a.b[2].c`. */
const valueAt = (obj, at) => at.split(/\.|\[(\d+)\]/).filter((k) => k !== undefined && k !== '').reduce((v, k) => (v == null ? v : v[k]), obj);
/**
 * The battery's new findings after a change that no line of `left` tells: `seat_unfilled` passes by name against
 * `seat_empty`; a finding of words is passed by its own `words_name_gone` line alone (its path, its detail, and an
 * address whose words hold its evidence).
 */
const unpassedFindings = (before, result) => {
  const seen = new Set(recordBatteryFindings(before).map((f) => JSON.stringify(f)));
  const empty = result.left.some((l) => l.cause === 'seat_empty');
  const words = result.left.filter((l) => l.cause === 'words_name_gone');
  return recordBatteryFindings(result.town.settlement).filter((f) => !seen.has(JSON.stringify(f)))
    .filter((f) => !(empty && String(f.detail).startsWith('seat_unfilled:')))
    .filter((f) => !words.some((l) => {
      const head = `${f.path}:${f.detail}@`;
      if (!l.where.startsWith(head)) return false;
      const text = valueAt(result.town.settlement, l.where.slice(head.length));
      return typeof text === 'string' && text.includes(String(f.evidence ?? '').slice(0, 60));
    }));
};
/** The towns with an institution that has a made person. */
const facedTowns = () => towns.filter((t) => t.faced);

describe('remove-institution (H2)', () => {
  it('U1 (R1): on every town each removal changes only what its delta lists; the rest of the roster stands in order', () => {
    for (const t of towns) {
      for (const [label, name, result] of both(t)) {
        expect(result.ok, label).toBe(true);
        const after = result.town.settlement;
        expect(unlistedDifferences(t.save.settlement, after, result.delta), label).toEqual([]);
        expect(result.delta[0]).toEqual({ op: 'remove', thing: { kind: 'institution', name }, cause: 'institution_removed' });
        expect(after.institutions).toEqual(t.save.settlement.institutions.filter((i) => i.name !== name));
      }
    }
  });

  it('U5: after a removal the name stands in no stored field but the lines `left` lists by address', () => {
    for (const t of towns) {
      for (const [label, name, result] of both(t)) {
        const listed = new Set(result.left.filter((l) => l.cause === 'name_still_stands').map((l) => l.where));
        expect(namesLeft(result.town.settlement, name).filter((at) => !listed.has(at)), label).toEqual([]);
        // the fields the start file names as cleaned are never left standing
        // (a value that only holds the name inside another name, such as a guild of that trade, is not the name)
        const cleaned = /^(availableServices\.[^.]+\[\d+\]\.institution|stress|stressors|economicState\.(tradeDependencies|activeChains)|defenseProfile|spatialLayout\.quarters\[\d+\]\.landmarks|resourceAnalysis\.gaps|npcs\[\d+\]\.(institution|allegiance|goal\.intent))/;
        expect([...listed].filter((at) => cleaned.test(at) && valueAt(result.town.settlement, at) === name), label).toEqual([]);
      }
    }
  });

  it('U2: no person and no tie the delta does not name changes', () => {
    for (const t of towns) {
      for (const [label, , result] of both(t)) {
        const named = new Set(result.delta.filter((l) => l.thing.kind === 'person').map((l) => l.thing.id));
        const before = t.save.settlement.npcs.filter((p) => !named.has(p.id));
        expect(result.town.settlement.npcs.filter((p) => !named.has(p.id)), label).toEqual(before);
        const ties = new Set(result.delta.filter((l) => l.thing.kind === 'tie').map((l) => l.thing.id));
        expect(result.town.settlement.relationships.filter((r) => !ties.has(r.id)), label)
          .toEqual(t.save.settlement.relationships.filter((r) => !ties.has(r.id)));
      }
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

  it('(v) the receipt is equal; the record\'s battery finds nothing new (`seat_unfilled` alone, by name, where the seat stands empty); the same change gives the same town', () => {
    for (const t of towns) {
      for (const [label, , result] of both(t)) {
        const after = result.town.settlement;
        expect(after.generationCoherenceReceipt, label).toEqual(t.save.settlement.generationCoherenceReceipt);
        const seen = new Set(recordBatteryFindings(t.save.settlement).map((f) => JSON.stringify(f)));
        expect(unpassedFindings(t.save.settlement, result), label).toEqual([]);
      }
    }
    expect(applyTownChange(towns[3].save, { kind: 'remove-institution', name: towns[3].name })).toEqual(towns[3].result);
    const f = facedTowns()[1];
    expect(applyTownChange(f.save, { kind: 'remove-institution', name: f.facedName })).toEqual(f.faced);
  });

  it('an institution\'s made person leaves with it by the people\'s own removal, its lines after the institution\'s own; no `no_face` for it', () => {
    expect(facedTowns().length).toBeGreaterThan(10);
    for (const t of facedTowns()) {
      const made = madePeopleOf(t.save.settlement, t.facedName).map((p) => p.id);
      const after = t.faced.town.settlement;
      for (const id of made) expect(after.npcs.some((p) => p.id === id), t.label).toBe(false);
      const at = made.map((id) => t.faced.delta.findIndex((l) => l.op === 'remove' && l.thing.kind === 'person' && l.thing.id === id));
      expect(at.every((i) => i > 0), t.label).toBe(true);
      const own = t.faced.delta.findLastIndex((l) => l.cause === 'institution_removed');
      expect(Math.min(...at), t.label).toBeGreaterThan(own);
      expect(t.faced.left.filter((l) => l.cause === 'no_face' && l.thing.name === t.facedName), t.label).toEqual([]);
    }
    expect(applyTownChange(towns[4].save, { kind: 'remove-institution', name: 'No such house' })).toEqual({ ok: false, code: 'unknown_institution' });
  });

  it('seat_empty is written by the kind where the whole change leaves the seat with no holder (the steward of the hamlet, the royal seat of the city)', () => {
    for (const [label, name] of [['hamlet/forest/isolated', "Lord's steward"], ['city/coastal/port', 'Royal seat']]) {
      const t = towns.find((x) => x.label === label);
      const r = applyTownChange(t.save, { kind: 'remove-institution', name });
      expect(r.ok, label).toBe(true);
      expect(r.left.filter((l) => l.cause === 'seat_empty').length, label).toBe(1);
      expect(unpassedFindings(t.save.settlement, r), label).toEqual([]);
    }
  });

  it('words that speak of what the town no longer holds are listed, each by the battery\'s own code and place (a garrison removed)', () => {
    const t = towns.find((x) => x.label === 'city/coastal/port');
    const r = applyTownChange(t.save, { kind: 'remove-institution', name: 'Garrison' });
    expect(r.ok).toBe(true);
    const words = r.left.filter((l) => l.cause === 'words_name_gone');
    expect(words.length).toBeGreaterThan(0);
    for (const l of words) expect(l.where).toMatch(/^battery\.[a-z-]+:.+@\S+$/);
    expect(unpassedFindings(t.save.settlement, r)).toEqual([]);
  });

  it('leftOnRow: a hide on the institution and on its made person are listed by address, the row untouched', () => {
    const t = facedTowns()[5];
    const house = t.save.settlement.institutions.find((i) => i.name === t.facedName);
    const face = madePeopleOf(t.save.settlement, t.facedName)[0];
    const address = `card:institution:${CARD_KINDS.institution.idOf(house)}`;
    const overrides = { [face.id]: { revealDm: false }, [VEIL_OVERRIDE_KEY]: { deltas: [{ address, hidden: true }] } };
    const save = frozenSave(t.settlement, { gallery_member_overrides: overrides });
    const r = applyTownChange(save, { kind: 'remove-institution', name: t.facedName });
    expect(r.ok).toBe(true);
    expect(r.left).toContainEqual({ thing: { kind: 'institution', name: t.facedName }, cause: 'maker_mark_on_removed', where: address });
    expect(r.left).toContainEqual({ thing: { kind: 'person', id: face.id }, cause: 'hide_on_removed', where: face.id });
    expect(r.town.gallery_member_overrides).toEqual(overrides);
  });

  it('a crisis\'s levers on it are dropped and listed; a hide or a maker\'s word on it is listed by its address, untouched', () => {
    const t = towns.find((x) => x.seed === 'amend-m2-6');
    const save = frozenSave({ ...t.settlement, _userEdits: { 'institution:Weekly market:desc': 'kept' } });
    const r = applyTownChange(save, { kind: 'remove-institution', name: 'Weekly market' });
    expect(r.ok).toBe(true);
    expect(r.left.filter((l) => l.cause === 'lever_lost').length).toBeGreaterThan(0);
    expectPresentThenAbsent(JSON.stringify(save.settlement.stress), JSON.stringify(r.town.settlement.stress), '"institution":"Weekly market"');
    expect(r.left).toContainEqual({ thing: { kind: 'institution', name: 'Weekly market' }, cause: 'maker_mark_on_removed', where: '_userEdits.institution:Weekly market:desc' });
    expect(r.town.settlement._userEdits).toEqual(save.settlement._userEdits);
  });

  it('a person the maker placed there stays, without a place; the person the editor made with an added institution leaves with it', () => {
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
    const face = added.town.settlement.institutions.find((i) => i.name === 'Pawnbroker').townEditFace;
    const gone = applyTownChange(frozenSave(added.town.settlement), { kind: 'remove-institution', name: 'Pawnbroker' });
    expect(gone.ok).toBe(true);
    if (face) {
      expect(gone.town.settlement.npcs.some((p) => p.id === face)).toBe(false);
      expect(gone.delta).toContainEqual({ op: 'remove', thing: { kind: 'person', id: face }, cause: 'removed' });
    }
  });

  it('(a) a list whose one stored line names the removed institution, which the working does not hold, is listed service_gone', () => {
    const t = towns[2];
    const named = new Set(Object.values(t.settlement.availableServices).flat().map((l) => l.institution));
    const house = t.settlement.institutions.find((i) => !madePeopleOf(t.settlement, i.name).length && !named.has(i.name));
    const services = { ...structuredClone(t.settlement.availableServices), rare: [{ name: 'A held line', desc: 'held', institution: house.name }] };
    const r = applyTownChange(frozenSave({ ...t.settlement, availableServices: services }), { kind: 'remove-institution', name: house.name });
    expect(r.ok).toBe(true);
    expect(r.town.settlement.availableServices.rare).toEqual([]);
    expect(r.left).toContainEqual({ thing: { kind: 'part', name: 'availableServices' }, cause: 'service_gone', where: 'rare' });
  });

  it('(b) a goal that names the removed institution by its words, not its target, is dealt again', () => {
    const t = towns[2];
    const house = t.settlement.institutions.find((i) => !madePeopleOf(t.settlement, i.name).length);
    const npcs = structuredClone(t.settlement.npcs);
    const at = npcs.findIndex((p) => p.institution?.key !== house.name && p.goal);
    npcs[at].goal = { ...npcs[at].goal, short: `Win the favour of ${house.name} before the season turns.` };
    const r = applyTownChange(frozenSave({ ...t.settlement, npcs }), { kind: 'remove-institution', name: house.name });
    expect(r.ok).toBe(true);
    expect(r.delta).toContainEqual({ op: 'change', thing: { kind: 'person', id: npcs[at].id }, field: 'goal', cause: 'goal_aimed_at_removed' });
    expectPresentThenAbsent(npcs[at].goal.short, r.town.settlement.npcs[at].goal.short, house.name);
  });

  it('U8: a canon town is refused at the door', () => {
    const t = towns[0];
    expect(applyTownChange(frozenSave(t.settlement, { phase: 'canon' }), { kind: 'remove-institution', name: t.name }))
      .toEqual({ ok: false, code: 'canon_locked' });
  });
});
