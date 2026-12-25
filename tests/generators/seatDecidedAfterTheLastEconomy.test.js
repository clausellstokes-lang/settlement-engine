/**
 * tests/generators/seatDecidedAfterTheLastEconomy.test.js: a birth under the grid's law (seat law 3; GOVERNMENT TWO 3, 6, 7 and
 * 8), through the real road. The seat is decided once, over the last economy; the step before it knows no government; the
 * replay at the assembly lays what stands; one roster difference is accepted, in the deciding pass alone.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { getStepMeta } from '../../src/generators/pipeline.js';
import { reconcilePowerStructure } from '../../src/generators/power/economyReconciliation.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { ALL_GOVERNMENT_NAMES, GOVERNMENT_HOUSES, OLD_GOVERNMENT_NAMES } from '../../src/data/governmentGrid.js';
import { decisionOf } from '../../src/domain/seat/governmentRecord.js';
import { houseFits } from '../../src/domain/seat/houseThatFits.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @param {string} tier @param {string} seed @param {Record<string, unknown>} [over] @param {object} [options] */
const forge = (tier, seed, over = {}, options = {}) => generateSettlementPipeline(
  { ...birthConfig({ settType: tier, tradeRouteAccess: 'road', culture: 'germanic', ...over }), _seatLawVersion: 3 }, null, { seed, customContent: {}, ...options });
const struck = (kind) => ({ selectedStresses: [kind], selectedStressesRandom: false });
const forced = (tier, name) => ({ _institutionToggles: { [`${tier}::Government::${name}`]: { allow: true, require: true } } });
const typesOf = (s) => (Array.isArray(s.stress) ? s.stress : [s.stress]).filter(Boolean).map((e) => e.type);

/** The law of the record (plan 1.1): one marked row, its name the governing name, the government the name of no row. @param {any} s */
function holdsTheLaw(s) {
  const ps = s.powerStructure;
  const marked = ps.factions.filter((f) => f.isGoverning === true);
  expect(marked).toHaveLength(1);
  expect(ps.governingName).toBe(marked[0].faction);
  const names = ps.factions.map((f) => f.faction);
  for (const n of names) expect([n, ALL_GOVERNMENT_NAMES.includes(n) || OLD_GOVERNMENT_NAMES.includes(n)]).toEqual([n, false]);
  expect(typeof ps.government).toBe('string');
  expect(names).not.toContain(ps.government); // anchored: the same names are found to hold the seat's power above
  expect(names).not.toContain('Occupation Authority'); // anchored: the same names are found to hold the seat's power above
  expect(ps.factions.reduce((a, f) => a + f.power, 0)).toBe(100);
  expect(ps.seat).toMatchObject({ v: 1, from: 'born' });
  for (const r of ps.factionRelationships) expect(r.pair[0]).not.toBe(r.pair[1]);
  for (const g of [ps.seat, ps.seat.folk, ps.seat.standing?.government].filter(Boolean)) {
    expect(g.verdicts.body).toBe(g.way === 'council' || g.way === 'assembly');
    expect(g.title === null).toBe(g.verdicts.body);
  }
}

beforeAll(() => loadGenerationLawPayloads());

describe('a birth under the grid\'s law', () => {
  test('every size: one power in the seat, one government beside it, and the same bytes from the same seed', () => {
    expectNoSeedFailures(collectSeedFailures(TIERS.flatMap((tier) => ['seat-a', 'seat-b', 'seat-c'].map((seed) => ({ tier, seed }))), ({ tier, seed }) => {
      const s = forge(tier, `${seed}-${tier}`);
      holdsTheLaw(s);
      expect(JSON.stringify(forge(tier, `${seed}-${tier}`))).toBe(JSON.stringify(s));
    }), 'one power in the seat and the same bytes from the same seed');
  }, 60000);

  test('no step before the decision knows a government, and every step after it reads the same one', () => {
    for (const tier of ['village', 'city']) {
      /** @type {Array<[string, unknown, unknown]>} */ const seen = [];
      const s = forge(tier, `seat-steps-${tier}`, {}, { onStep: (name, ctx) => { if (ctx.powerStructure) seen.push([name, ctx.powerStructure.government, ctx.powerStructure.seat?.name]); } });
      const at = seen.findIndex(([name]) => name === 'powerEconomyReconcilePass');
      expect(at).toBeGreaterThan(0);
      for (const [name, government, seat] of seen.slice(0, at)) expect([name, government, seat]).toEqual([name, null, undefined]);
      for (const [name, government] of seen.slice(at)) expect([name, government]).toEqual([name, s.powerStructure.government]);
    }
    expect(getStepMeta().find((m) => m.name === 'powerEconomyReconcilePass').mutates).toContain('institutions');
  }, 30000);

  // RE-AIMED 2026-12-23 (in a crisis every institution decides for itself, R128 to R132, 81215189b0): no council of the crisis is laid in
  // front any more; the standing government rules under its own name, and the houses' answers to the call lie on the record
  test('a crisis lays no council in front: the standing government rules under its own name, and the answers are written', () => {
    for (const kind of ['under_siege', 'plague_onset']) {
      const s = forge('town', `seat-crisis-${kind}`, struck(kind));
      expect(typesOf(s)).toContain(kind);
      holdsTheLaw(s);
      const { seat, government } = s.powerStructure;
      expect([government, seat.crisis, seat.officePart]).toEqual([seat.name, null, 0]); // the seat adds nothing to a figure
      expect(s.powerStructure.crisisMoves.length, `${kind}: the houses' answers`).toBeGreaterThan(0);
      expect(ALL_GOVERNMENT_NAMES).toContain(seat.name);
    }
  }, 30000);

  test('an occupier holds the seat with one government at every size, and the standing seat is decided beneath it', () => {
    for (const tier of TIERS) {
      const s = forge(tier, `seat-occupied-${tier}`, struck('occupied'));
      expect(typesOf(s)).toContain('occupied');
      holdsTheLaw(s);
      const { seat, government, governingName } = s.powerStructure;
      expect([tier, governingName, government, seat.kind, seat.way, seat.why]).toEqual([tier, 'The Occupiers', 'Occupation Authority', 'occupation', 'office', { seat: 'occupied', way: [] }]);
      // R83 (the owner's word of 05:28:54 UTC on 2026-12-22): the title is the people's own word for the box, here the Germanic one
      const [his, hers] = ['thorp', 'hamlet', 'village'].includes(tier) ? ['Burgvogt', 'Burgvögtin'] : tier === 'town' ? ['Landvogt', 'Landvögtin'] : ['Landpfleger', 'Landpflegerin'];
      // RE-AIMED 2026-12-25: a seat of no sex wore the older form; it wears now the form of the one of the seat's power who holds it (625a1c4eb4)
      expect(seat.sex).toBe(null);
      const holder = s.npcs.find((p) => p.memberships.some((m) => m.power === governingName && m.rank === 1));
      expect(seat.title).toBe(holder?.gender === 'female' ? hers : his);
      expect(seat.standing.power).not.toBe('The Occupiers');
      expect(ALL_GOVERNMENT_NAMES).toContain(seat.standing.government.name);
    }
  }, 40000);
});

describe('the house beside the government', () => {
  test('a house the maker forced binds the way, whoever holds the seat, and it stands', () => {
    for (let i = 0; i < 4; i += 1) {
      const s = forge('town', `seat-forced-${i}`, forced('town', 'Merchant oligarchy'));
      expect(s.institutions.map((h) => h.name)).toContain('Merchant oligarchy');
      expect(s.powerStructure.seat.way).toBe('council');
      expect(s.powerStructure.seat.why.way).toEqual([]);
    }
    const thorp = forge('thorp', 'seat-reeve', forced('thorp', "Lord's reeve"));
    expect(thorp.powerStructure).toMatchObject({ governingName: 'Elders', government: 'Elder Stewardship' });
    // RE-AIMED 2026-12-23 (every major power for every settlement, 81215189b0): the Manor the reeve backs is listed now; it is not in the seat
    expect(thorp.powerStructure.factions.filter((f) => ['Elders', 'Manor'].includes(f.faction)).map((f) => [f.faction, f.isGoverning === true]).sort()).toEqual([['Elders', true], ['Manor', false]]);
  }, 30000);

  test('no house that stands denies the government; where one gave way the seat was laid before it and the power stands', () => {
    let swaps = 0;
    for (const tier of TIERS) for (let i = 0; i < 6; i += 1) {
      const s = forge(tier, `seat-house-${tier}-${i}`);
      const standing = s.powerStructure.seat.standing ?? { kind: s.powerStructure.seat.kind, government: s.powerStructure.seat };
      for (const h of s.institutions) if (Object.hasOwn(GOVERNMENT_HOUSES, h.name)) {
        expect([tier, i, h.name, houseFits(h.name, { kind: standing.kind, name: standing.government.name, way: standing.government.way })]).toEqual([tier, i, h.name, true]);
      }
      if (s.simulationTrace.some((t) => t.result === 'gave_way')) swaps += 1;
      const receipts = s.simulationTrace.filter((t) => t.step === 'economyReconcilePass').map((t) => t.targetId);
      expect(new Set(receipts).size).toBe(receipts.length); // the second reckoning's receipts stand in the first's place
    }
    expect(swaps).toBeGreaterThan(2);
  }, 60000);
});

describe('held through the replays', () => {
  /** @param {string} seed @returns {{ structure: any, economy: any, intent: any }} the state after the deciding pass */
  const decided = (seed) => {
    /** @type {any} */ let state = null;
    forge('town', seed, {}, { onStep: (name, ctx) => { if (name === 'powerEconomyReconcilePass') state = structuredClone({ structure: ctx.powerStructure, economy: ctx.economicState, intent: ctx.powerIntent }); } });
    return state;
  };

  test('a replay asks nothing and lays the same decision; a caller\'s decide is not heard once a seat stands', () => {
    const { structure, economy, intent } = decided('seat-replay');
    const before = structuredClone(structure);
    reconcilePowerStructure(structure, economy, intent, { decide: () => { throw new Error('asked again'); } });
    expect(decisionOf(structure)).toEqual(decisionOf(before));
    expect(structure.factions.map((f) => [f.faction, f.power])).toEqual(before.factions.map((f) => [f.faction, f.power]));
  }, 20000);

  test('only the row that stands by the office may come or go, and in the deciding pass alone', () => {
    // a town whose officials do not hold the seat: their row stood by the office alone in an earlier answer
    const { structure, economy, intent } = ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => decided(`seat-guard-${x}`)).find((d) => !d.structure.factions.some((f) => f.faction === 'Officials'));
    const settled = () => structuredClone(structure);
    const other = structure.factions.find((f) => !f.isGoverning).faction;
    const lost = { ...settled(), factions: settled().factions.filter((f) => f.faction !== other) };
    expect(() => reconcilePowerStructure(structuredClone(lost), economy, intent, {})).toThrow(/identity roster/);
    const decide = () => decisionOf(structure);
    expect(() => reconcilePowerStructure({ ...structuredClone(lost), seat: undefined }, economy, intent, { decide })).toThrow(/identity roster/);
    const rows = [...settled().factions.map((f) => ({ ...f, isGoverning: false })), { faction: 'Officials', category: 'government', power: 20, isGoverning: true }];
    const moved = { ...settled(), seat: undefined, governingName: 'Officials', factions: rows };
    reconcilePowerStructure(moved, economy, intent, { decide });
    expect(moved.factions.map((f) => [f.faction, f.isGoverning === true])).toEqual(settled().factions.map((f) => [f.faction, f.isGoverning === true]));
    // the same change at the assembly, where the seat stands, throws
    expect(() => reconcilePowerStructure({ ...settled(), factions: structuredClone(rows) }, economy, intent, {})).toThrow(/identity roster/);
  }, 20000);
});
