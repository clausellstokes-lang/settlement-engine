/**
 * TOWN HOUSE 1, unit H1: ADD AN INSTITUTION through the one door, by the paired working (the chair's ruling of 22:24
 * UTC on 2026-12-18). Towns: the fourteen of AMEND 1's scripts and one forged town of each size (among them the floor
 * town `town-house-h0-town`; the other two floor towns are `amend-m2-4` and `amend-m2-11`).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { pairedWorking, takeUnits } from '../../../src/domain/townEdit/houseWorking.js';
import { catalogIdForName } from '../../../src/data/institutionalCatalog.js';
import { eligibleCustomContent } from '../../../src/domain/customContentSchema.js';
import { customContentReferencePack } from '../../fixtures/customContentReferencePack.js';
import { seatInstitution, addRosters, ADDED_MARK } from '../../../src/domain/townEdit/houseAdd.js';
import { institutionChoices } from '../../../src/domain/townEdit/institutionChoices.js';
import { institutionSizes } from '../../../src/domain/townEdit/institutionSizes.js';
import { recordBatteryFindings } from '../../../src/generators/recordBatteryFindings.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { movedForNothing } from '../../helpers/linesOfAfter.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
let towns = [];

/** The catalogue rows this program leaves out of every example and fixture, by their catalogue id. */
const LEFT_OUT = new Set(['slave_market', 'slave_market_district']);
/** Every catalogue row a town may be offered at a size ('all' for every size), the rows LEFT_OUT left out. */
const offered = (town, size = town.tier) => institutionChoices(town, { size: size === 'all' ? null : size }).groups.flatMap((g) => g.rows)
  .filter((x) => !LEFT_OUT.has(catalogIdForName(x.name)));
const byName = (a, b) => (a.name < b.name ? -1 : 1);
const middle = (rows) => rows.sort(byName)[Math.floor(rows.length / 2)];
/** The add each town takes: the middle row, by name, of the rows at its size that fit and stand on no ladder with it. */
function addPick(town) {
  return middle(offered(town).filter((x) => x.fit?.fits && !x.absorbs.takesIn.length && !x.absorbs.takenInBy.length)).name;
}
/** The battery's new findings after a change, as the set of their paths. */
const newFindingPaths = (before, after) => {
  const seen = new Set(recordBatteryFindings(before).map((f) => JSON.stringify(f)));
  return [...new Set(recordBatteryFindings(after).filter((f) => !seen.has(JSON.stringify(f))).map((f) => f.path))].sort();
};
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
      // round 2: a place in the order, a limit and a want the settlement gives no more are dealt again (linesToday.js); the delta names each, and one it still gives stays
      expect(movedForNothing(before, after), t.label).toEqual([]);
      // RE-AIMED 2026-12-24 (RANKS B, C): the newcomer may move another's place, and a tie that leaned on it follows; the delta names each
      const named = new Set(t.result.delta.filter((l) => l.op === 'change' && ['person', 'tie'].includes(l.thing.kind)).map((l) => l.thing.id));
      const others = (rows) => rows.filter((x) => !added.has(x.id) && !named.has(x.id));
      expect(others(after.npcs), t.label).toEqual(others(before.npcs));
      expect(after.npcs.filter((p) => !added.has(p.id)).map((p) => p.id), t.label).toEqual(before.npcs.map((p) => p.id));
      for (const p of after.npcs.filter((x) => named.has(x.id))) expect(t.result.delta.filter((l) => l.thing.id === p.id).map((l) => l.field).filter((f) => !['memberships', 'importance', 'structuralRank', 'goal', 'structuralPosition', 'activeConstraint', 'settlementCondition'].includes(f)), `${t.label} ${p.name}`).toEqual([]);
      expect(others(after.relationships.slice(0, before.relationships.length)), t.label).toEqual(others(before.relationships));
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
      expect(after.institutions.at(-1)).toHaveProperty('name');
      expect(after.institutions.at(-1)).not.toHaveProperty('id'); // anchored: the same institution is found to hold its name on the line above
      for (const f of after.powerStructure.factions) {
        expect(f).toHaveProperty('faction');
        expect(f).not.toHaveProperty('id'); // anchored: the same power is found to hold its name on the line above
      }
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

  it('no town\'s pick is a row left out by its catalogue id', () => {
    for (const t of towns) expect(LEFT_OUT.has(catalogIdForName(t.name)), t.label).toBe(false);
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

describe('add-institution: the chair\'s word on (H1) of 23:04 UTC', () => {
  /** U1, U2, (iii), (iv) and the receipt, for one add through the door; the set of new battery paths. */
  function heldAdd(t, name) {
    const r = applyTownChange(t.save, { kind: 'add-institution', name });
    expect(r.ok, `${t.label} ${name}`).toBe(true);
    const before = t.save.settlement;
    const after = r.town.settlement;
    expect(unlistedDifferences(before, after, r.delta), name).toEqual([]);
    const added = new Set(r.delta.filter((l) => l.op === 'add' && l.thing.kind === 'person').map((l) => l.thing.id));
    const named = new Set(r.delta.filter((l) => l.op === 'change' && l.thing.kind === 'person').map((l) => l.thing.id)); // whose place the newcomer moved (RANKS B)
    expect(after.npcs.filter((p) => !added.has(p.id) && !named.has(p.id)), name).toEqual(before.npcs.filter((p) => !named.has(p.id)));
    expect(applyTownChange(t.save, { kind: 'add-institution', name }), name).toEqual(r);
    expect(sum(after.powerStructure.factions, 'power'), name).toBe(sum(before.powerStructure.factions, 'power'));
    expect(sum(after.economicState.incomeSources, 'percentage'), name).toBe(sum(before.economicState.incomeSources, 'percentage'));
    expect(after.generationCoherenceReceipt, name).toEqual(before.generationCoherenceReceipt);
    return { r, paths: newFindingPaths(before, after) };
  }

  it('takeKeyed: a new item the stored record lacks and the first working holds is late', () => {
    const line = (desc) => ({ institution: 'A house', name: 'A service', desc });
    const { units } = takeUnits({ availableServices: { food: [] } }, { availableServices: { food: [line('one way')] } }, { availableServices: { food: [line('another')] } });
    expect(units).toEqual([{ path: ['availableServices', 'food'], key: 'A house|A service', op: 'change', late: true, institution: 'A house' }]);
  });

  it('(a) an add the fit says does not fit at the town\'s own size, for a missing need, on a floor town', () => {
    const t = towns.find((x) => x.seed === 'amend-m2-4');
    const row = middle(offered(t.settlement).filter((x) => !x.fit.fits && x.fit.sizeSteps === 0
      && x.fit.reasons.some((why) => why.code === 'needs-institution') && !x.absorbs.takesIn.length && !x.absorbs.takenInBy.length));
    const { paths } = heldAdd(t, row.name);
    expect(paths).toEqual([]);
  });

  it('(b) an add two sizes above the town\'s, on village/hills/river, seated out of its size', () => {
    const t = towns.find((x) => x.label === 'village/hills/river');
    const row = middle(offered(t.settlement, 'all').filter((x) => institutionSizes(x.name)?.smallest === 'city'
      && !x.absorbs.takesIn.length && !x.absorbs.takenInBy.length));
    const { r, paths } = heldAdd(t, row.name);
    const seat = r.town.settlement.institutions.find((i) => i.name === row.name);
    expect([seat.outOfTier, seat.nativeTier]).toEqual([true, 'city']);
    expect(paths).toEqual([]);
  });

  it('(c) an add on a ladder with an institution the town holds: since (H3) the smaller form is taken in, unless protected', () => {
    const t = towns.find((x) => x.label === 'town/riverside/road');
    const row = offered(t.settlement, 'all').filter((x) => x.absorbs.takesIn.length).sort(byName)[0];
    const r = applyTownChange(t.save, { kind: 'add-institution', name: row.name });
    expect(r.ok, row.name).toBe(true);
    expect(unlistedDifferences(t.save.settlement, r.town.settlement, r.delta), row.name).toEqual([]);
    for (const held of row.absorbs.takesIn) {
      expect(r.town.settlement.institutions.some((i) => i.name === held.name), held.name).toBe(held.protected);
    }
    expect(newFindingPaths(t.save.settlement, r.town.settlement)).toEqual([]);
  });

  it('custom content: a town that holds custom content is refused with custom_content_held, and nothing is written', () => {
    const settlement = generateSettlementPipeline({ settType: 'town', tradeRouteAccess: 'crossroads', terrainOverride: 'plains' }, null,
      { seed: 'reference-pack-town', customContent: eligibleCustomContent(customContentReferencePack(), { tier: 'town' }) });
    const save = frozenSave(settlement);
    expect(applyTownChange(save, { kind: 'add-institution', name: 'Pawnbroker' })).toEqual({ ok: false, code: 'custom_content_held' });
    const house = settlement.institutions[0].name;
    expect(applyTownChange(save, { kind: 'remove-institution', name: house })).toEqual({ ok: false, code: 'custom_content_held' });
  });

  it('SEAT PARITY: the seat equals the forge\'s own forced institution key by key, but the editor\'s mark and the desc\'s variant', () => {
    for (const [name, size] of [['Pawnbroker', 'village'], ['Opera house', 'village'], ['Smuggling operation', 'town']]) {
      const seat = seatInstitution(name, size);
      const forged = generateSettlementPipeline({ settType: size, _institutionToggles: { [`${size}::${seat.category}::${name}`]: { require: true } } }, null,
        { seed: `parity-${name}`, customContent: {} }).institutions.find((i) => i.name === name);
      expect(forged, name).toBeTruthy();
      const keys = [...new Set([...Object.keys(forged), ...Object.keys(seat)])].filter((k) => k !== ADDED_MARK && k !== 'desc');
      expect(Object.fromEntries(keys.map((k) => [k, seat[k]])), name).toEqual(Object.fromEntries(keys.map((k) => [k, forged[k]])));
    }
  });
});
