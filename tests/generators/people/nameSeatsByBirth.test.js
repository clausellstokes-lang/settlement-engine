/**
 * THE SEAT IS KEYED BY THE BIRTH AS WELL (the nineteenth chair's N-43, find 2; NAME FORMS BUILD 5). Keyed by the power's name
 * alone, every Germanic-inspired town of one governing power bore one and the same seat, and every cathedral's face of a house's
 * form one and the same house. RULED: the governing power's seat and a card's own seat take the birth into their key; the key is
 * a value no rename moves (the record's seed); every seam of one birth reads the same seat for the same power; within a town no
 * two powers share a seat (N-20 point 6 (b)). Read on the pure maker and on the product's births.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { governingSeatOf, makeName, seatsFor } from '../../../src/generators/people/nameMaker.js';
import { NOBLE_GOVERNING_POWERS } from '../../../src/data/people/nameFormRows.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const { generateSettlementPipeline } = await import('../../../src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await import('../../../src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await import('../../../src/store/configSlice.js');
const { configOf } = await import('../../components/pageCensusWalk.shared.mjs');

const SEEDS = Array.from({ length: 40 }, (_, i) => `nfs-seed-${i}`);

describe('N-43, find 2: the seat is keyed by the birth as well, on the pure maker', () => {
  it("one governing power bears another seat in another birth, and the same seat in the same birth", () => {
    for (const power of NOBLE_GOVERNING_POWERS) {
      const seats = SEEDS.map((seed) => governingSeatOf('germanic', power, undefined, seed));
      expect(new Set(seats).size).toBeGreaterThan(20);
      expect(SEEDS.map((seed) => governingSeatOf('germanic', power, undefined, seed))).toEqual(seats);
    }
  });
  it("a card's own seat is keyed by the birth as well; no two powers of one birth share a seat", () => {
    const own = (/** @type {string} */ seed) => makeName({ culture: 'germanic', gender: 'male', given: 'Konrad', second: 'X', value: 0.5, id: 'npc_great_cathedral', title: 'the bishop', tier: 'city', houseKey: 'Great cathedral', birth: seed }).name;
    const borne = SEEDS.map(own).filter((n) => / von /.test(n));
    expect(borne.length).toBeGreaterThan(20);
    expect(new Set(borne).size).toBeGreaterThan(borne.length / 2);
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      const seats = seatsFor('germanic', ['Feudal Stewardship', 'House Adler', 'House Brand', 'House Falke'], undefined, new Set(), seed);
      expect(new Set(seats.values()).size).toBe(4);
    }), 'four houses of one town take four seats');
  });
});

describe('N-43, find 2: on the product\'s births', () => {
  /** @type {Array<{ seed: string, town: any, again: any }>} */ const births = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const birth = (/** @type {string} */ seed, /** @type {string} */ size) => generateSettlementPipeline({ ...configOf({ seed, size, crisis: null }, DEFAULT_CONFIG, birthConfig), culture: 'germanic', _seatLawVersion: 2 /* the law before the grid of governments, where a governing power is a seat's own (2026-12-22) */ }, null, { seed, customContent: {} });
    for (const size of ['city', 'metropolis']) for (let i = 0; i < 10; i += 1) {
      const seed = `nfs-germanic-${size}-${i}`;
      births.push({ seed, town: birth(seed, size), again: i === 0 ? birth(seed, size) : null });
    }
  }, 240000);

  it("every town's noble cards of its governing power bear the seat its birth keys, and the towns of one power bear more than one", () => {
    /** @type {Map<string, Set<string>>} */ const byPower = new Map();
    let read = 0;
    for (const { seed, town } of births) {
      const power = String(town.powerStructure?.governingName || '');
      if (!NOBLE_GOVERNING_POWERS.includes(power)) continue;
      const seat = String(governingSeatOf('germanic', power, undefined, seed));
      const seatCard = town.npcs.find((/** @type {any} */ n) => n.institution?.kind === 'house' && / von /.test(n.name) && n.name.includes(`von ${seat}`));
      if (!seatCard) continue;
      read += 1;
      if (!byPower.has(power)) byPower.set(power, new Set());
      /** @type {Set<string>} */ (byPower.get(power)).add(seat);
    }
    expect(read).toBeGreaterThanOrEqual(4);
    const many = [...byPower.values()].filter((s) => s.size > 1);
    expect(many.length).toBeGreaterThan(0);
  });
  it("one card's own seat, and one noble mint's (the same id in many towns), is not one seat in every town", () => {
    /** @type {Map<string, Set<string>>} */ const byId = new Map(); /** @type {Map<string, number>} */ const count = new Map();
    for (const { seed, town } of births) for (const n of town.npcs) {
      const seat = / von (\S+)/.exec(String(n.name))?.[1];
      const power = String(town.powerStructure?.governingName || '');
      if (!seat || (NOBLE_GOVERNING_POWERS.includes(power) && seat === governingSeatOf('germanic', power, undefined, seed))) continue;
      if (!byId.has(n.id)) byId.set(n.id, new Set());
      /** @type {Set<string>} */ (byId.get(n.id)).add(seat); count.set(n.id, (count.get(n.id) || 0) + 1);
    }
    const often = [...count].filter(([, c]) => c >= 3).map(([id]) => id);
    expect(often.length).toBeGreaterThan(0);
    expect(often.some((id) => String(id).startsWith('npc_power_'))).toBe(true); // a noble mint of the coherence seam among them
    for (const id of often) expect(/** @type {Set<string>} */ (byId.get(id)).size).toBeGreaterThan(1);
  });
  it('no two powers of one town share a seat: a seat borne by two cards is borne only by the governing power\'s noble cards', () => {
    expectNoSeedFailures(collectSeedFailures(births, ({ seed, town }) => {
      const power = String(town.powerStructure?.governingName || '');
      const gov = NOBLE_GOVERNING_POWERS.includes(power) ? governingSeatOf('germanic', power, undefined, seed) : null;
      /** @type {Map<string, number>} */ const bearers = new Map();
      for (const n of town.npcs) { const seat = / von (\S+)/.exec(String(n.name))?.[1]; if (seat) bearers.set(seat, (bearers.get(seat) || 0) + 1); }
      for (const [seat, c] of bearers) if (c > 1) expect(seat).toBe(gov);
    }), 'a seat is shared only by the governing power\u0027s noble cards');
  });
  it('two births of one seed bear the same names, byte for byte', () => {
    for (const { town, again } of births.filter((b) => b.again)) expect(again.npcs.map((/** @type {any} */ n) => n.name)).toEqual(town.npcs.map((/** @type {any} */ n) => n.name));
  });
});
