/**
 * TOWN HOUSE 1, unit H1: ADD AN INSTITUTION through the one door, by the paired working (the chair's ruling of 22:24
 * UTC on 2026-12-18). Towns: the fourteen of AMEND 1's scripts and one forged town of each size (among them the floor
 * town `town-house-h0-town`; the other two floor towns are `amend-m2-4` and `amend-m2-11`).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { pairedWorking } from '../../../src/domain/townEdit/houseWorking.js';
import { seatInstitution, addRosters, ADDED_MARK } from '../../../src/domain/townEdit/houseAdd.js';
import { institutionChoices } from '../../../src/domain/townEdit/institutionChoices.js';
import { institutionSizes } from '../../../src/domain/townEdit/institutionSizes.js';
import { recordBatteryFindings } from '../../../src/generators/recordBatteryFindings.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
let towns = [];

/** The add each town takes: the middle row, by name, of the rows at its size that fit and stand on no ladder with it. */
function addPick(town) {
  const rows = institutionChoices(town, { size: town.tier }).groups.flatMap((g) => g.rows)
    .filter((x) => x.fit?.fits && !x.absorbs.takesIn.length && !x.absorbs.takenInBy.length && !/slave/.test(x.name))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
  return rows[Math.floor(rows.length / 2)].name;
}
const sum = (rows, key) => rows.reduce((a, r) => a + (Number(r[key]) || 0), 0);

beforeAll(() => {
  towns = [
    ...forgeTowns(),
    ...SIZES.map((settType) => ({
      label: `${settType}/forged`, seed: `town-house-h0-${settType}`,
      settlement: generateSettlementPipeline({ settType }, null, { seed: `town-house-h0-${settType}`, customContent: {} }),
    })),
  ].map((t) => {
    const name = addPick(t.settlement);
    const save = frozenSave(t.settlement);
    return { ...t, name, save, result: applyTownChange(save, { kind: 'add-institution', name }) };
  });
}, 600_000);

describe('add-institution (H1)', () => {
  it('U1 (R1): on every town the add changes only what its delta lists; the institution stands last, marked', () => {
    for (const t of towns) {
      expect(t.result.ok, t.label).toBe(true);
      const after = t.result.town.settlement;
      expect(unlistedDifferences(t.save.settlement, after, t.result.delta), t.label).toEqual([]);
      expect(t.result.delta[0]).toEqual({ op: 'add', thing: { kind: 'institution', name: t.name }, cause: 'institution_added' });
      const last = after.institutions[after.institutions.length - 1];
      expect([last.name, last[ADDED_MARK], last.source, last.forcedByToggle], t.label).toEqual([t.name, true, 'forced', true]);
      expect(after.institutions.slice(0, -1)).toEqual(t.save.settlement.institutions);
    }
  });

  it('U2: no draw of the roster or of a person the delta does not name: every other card and tie is equal', () => {
    for (const t of towns) {
      const before = t.save.settlement;
      const after = t.result.town.settlement;
      const added = new Set(t.result.delta.filter((l) => l.op === 'add' && l.thing.kind === 'person').map((l) => l.thing.id));
      expect(after.npcs.filter((p) => !added.has(p.id)), t.label).toEqual(before.npcs);
      expect(after.relationships.slice(0, before.relationships.length), t.label).toEqual(before.relationships);
    }
  });

  it('the institution\'s person is made by the people\'s own add, with an id from the town\'s counter', () => {
    let made = 0;
    for (const t of towns) {
      const lines = t.result.delta.filter((l) => l.op === 'add' && l.thing.kind === 'person');
      for (const l of lines) {
        made += 1;
        expect(l.thing.id).toMatch(/^npc_added_\d+$/);
        expect(t.result.town.settlement.npcs.find((p) => p.id === l.thing.id).institution.key).toBe(t.name);
      }
    }
    expect(made).toBeGreaterThan(0);
  });

  it('(i) THE FLOOR IS EMPTY BY CONSTRUCTION: a working over the same roster twice takes nothing, the floor towns among them', { timeout: 300_000 }, () => {
    const floor = towns.filter((t) => ['amend-m2-4', 'amend-m2-11', 'town-house-h0-town', 'amend-m2-0', 'amend-m2-10'].includes(t.seed));
    expect(floor).toHaveLength(5);
    for (const t of floor) {
      const roster = t.save.settlement.institutions;
      expect(pairedWorking(t.save.settlement, roster, roster), t.label).toEqual({ parts: {}, units: [] });
    }
  });

  it('(ii) no unit of an institution the change does not name is taken (the named one stands last in both workings)', { timeout: 300_000 }, () => {
    for (const t of towns.slice(0, 8)) {
      const roster = t.save.settlement.institutions;
      const { units } = pairedWorking(t.save.settlement, ...addRosters(roster, seatInstitution(t.name, t.settlement.tier)));
      expect(units.filter((u) => u.institution && u.institution !== t.name), t.label).toEqual([]);
    }
  });

  it('(iii) the same save and the same change give the same town, letter for letter', () => {
    for (const t of towns.slice(0, 3)) {
      const again = applyTownChange(t.save, { kind: 'add-institution', name: t.name });
      expect(again).toEqual(t.result);
    }
  });

  it('(iv) every list that must add up adds up after the change: the powers\' shares and the incomes', () => {
    for (const t of towns) {
      const after = t.result.town.settlement;
      expect(sum(after.powerStructure.factions, 'power'), t.label).toBe(sum(t.save.settlement.powerStructure.factions, 'power'));
      expect(sum(after.economicState.incomeSources, 'percentage'), t.label).toBe(sum(t.save.settlement.economicState.incomeSources, 'percentage'));
    }
  });

  it('(v) the forge\'s receipt is equal before and after; the record\'s battery finds nothing new', () => {
    for (const t of towns) {
      const after = t.result.town.settlement;
      expect(after.generationCoherenceReceipt, t.label).toEqual(t.save.settlement.generationCoherenceReceipt);
      const seen = new Set(recordBatteryFindings(t.save.settlement).map((f) => JSON.stringify(f)));
      expect(recordBatteryFindings(after).filter((f) => !seen.has(JSON.stringify(f))), t.label).toEqual([]);
    }
  });

  it('U3 (D2): never two of one name; no id is minted on an institution or a power; an unknown name is refused', () => {
    const t = towns[2];
    const held = t.save.settlement.institutions[0].name;
    expect(applyTownChange(t.save, { kind: 'add-institution', name: held })).toEqual({ ok: false, code: 'institution_held' });
    expect(applyTownChange(t.save, { kind: 'add-institution', name: 'No such row' })).toEqual({ ok: false, code: 'unknown_institution' });
    for (const x of towns) {
      const after = x.result.town.settlement;
      expect(after.institutions.at(-1)).not.toHaveProperty('id');
      for (const f of after.powerStructure.factions) expect(f).not.toHaveProperty('id');
    }
  });

  it('U4 (R3): the maker\'s words and hides are untouched by an add', () => {
    const t = towns[4];
    const name = t.save.settlement.institutions[0].name;
    const save = frozenSave({ ...t.settlement, _userEdits: { [`institution:${name}:desc`]: 'kept' }, userCanon: { hidden: [`institution:${name}`] } });
    const r = applyTownChange(save, { kind: 'add-institution', name: t.name });
    expect(r.ok).toBe(true);
    expect(r.town.settlement._userEdits).toEqual(save.settlement._userEdits);
    expect(r.town.settlement.userCanon).toEqual(save.settlement.userCanon);
  });

  it('U8: a canon town is refused at the door and nothing is written', () => {
    const t = towns[0];
    const save = frozenSave(t.settlement, { phase: 'canon' });
    expect(applyTownChange(save, { kind: 'add-institution', name: t.name })).toEqual({ ok: false, code: 'canon_locked' });
  });

  it('a town that took an added person first is worked from what it holds, and the person stands after', () => {
    const t = towns[5];
    const first = applyTownChange(t.save, { kind: 'add-person', role: 'the guild master', institution: null });
    expect(first.ok).toBe(true);
    const save = frozenSave(first.town.settlement);
    const r = applyTownChange(save, { kind: 'add-institution', name: t.name });
    expect(r.ok).toBe(true);
    expect(unlistedDifferences(save.settlement, r.town.settlement, r.delta)).toEqual([]);
    const person = save.settlement.npcs.at(-1);
    expect(r.town.settlement.npcs.find((p) => p.id === person.id)).toEqual(person);
  });

  it('a row the town\'s size does not list is seated as the row of the nearest size that lists it', () => {
    const big = institutionSizes('Opera house');
    const seat = seatInstitution('Opera house', 'thorp');
    expect([seat.outOfTier, seat.nativeTier]).toEqual([true, big.smallest]);
    const small = institutionSizes('Local fence');
    const low = seatInstitution('Local fence', 'metropolis');
    expect(low.nativeTier ?? 'metropolis').toBe(small.sizes.includes('metropolis') ? 'metropolis' : small.largest);
  });
});
