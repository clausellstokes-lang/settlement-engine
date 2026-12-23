/**
 * ONE 11: THE LATER STEPS, AND HOW MANY POWERS STAND. Where a record carries a seat the government is no row: the least and the most powers
 * are one lower, a criminal power in the seat is found by the steps that look for one, and its points are its own part's.
 */
import { describe, expect, it } from 'vitest';
import { DENSITY_BANDS, factionEnvelopeForTier, powersBesideGovernment } from '../../src/domain/density/densityBands.js';
import { planDensityCadence } from '../../src/domain/density/densityCadence.js';
import { rollDensityPlan } from '../../src/generators/density/densityRoll.js';
import { layCriminalPower } from '../../src/generators/weightPass.js';
import { criminalCaptureOf } from '../../src/generators/economy/criminalCapture.js';
import { reckonIncomeShares } from '../../src/generators/economy/incomeShares.js';
import { mergeNPCLists } from '../../src/generators/npcGenerator.js';
import { foldSeat } from '../../src/domain/seat/foldSeat.js';
import { layGovernment, markIsThePower, ownWeightOf, seatPowerOf, weighedRecord } from '../../src/domain/seat/governmentRecord.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { clearActiveRng, setActiveRng } from '../../src/kernel/rngContext.js';
import { TIERS, forgedTown } from '../helpers/oldSeatTowns.js';

const government = { way: 'council', box: null, name: 'Town Council', title: null, desc: null, modifier: null, modifiers: [], verdicts: null };
const decision = (power, kind, officePart, over = {}) => ({ ...government, from: 'born', power, kind, sex: null, officePart, crisis: null, standing: null, folk: government, why: null, vacant: false, captureState: null, ...over });
const copy = (value) => JSON.parse(JSON.stringify(value));

describe('how many powers stand', () => {
  it('one fewer at each end where the government is no row, never under one, and the table is not moved', () => {
    const seat = { v: 1 };
    expect(TIERS.map((tier) => powersBesideGovernment(DENSITY_BANDS[tier].factions, seat))).toEqual([
      { min: 1, max: 1 }, { min: 1, max: 1 }, { min: 1, max: 2 }, { min: 2, max: 4 }, { min: 4, max: 7 }, { min: 6, max: 9 },
    ]);
    for (const tier of TIERS) expect(powersBesideGovernment(DENSITY_BANDS[tier].factions, undefined)).toBe(DENSITY_BANDS[tier].factions);
    expect(DENSITY_BANDS.metropolis.factions).toEqual({ min: 7, max: 10 });
  });

  // RE-AIMED 2026-12-23 (every major power for every settlement, 81215189b0): beside the government every power the place raised stands, so
  // the band bounds the older roll alone, and the second claimants beside keep the tier's own bound
  it('beside the government every raised power stands, and the older roll keeps its band', () => {
    const powers = Array.from({ length: 12 }, (_each, i) => ({ key: `P${i}`, name: `P${i}`, category: 'economy', power: 30 - i, isGoverning: i === 2, officeRoleKey: null }));
    for (const tier of TIERS) {
      const band = DENSITY_BANDS[tier].factions;
      for (let i = 0; i < 40; i += 1) {
        const at = { tier, powers, particulars: null };
        const beside = rollDensityPlan({ ...at, rng: createPRNG(`one-seat-${i}`), governmentStandsBeside: true });
        const among = rollDensityPlan({ ...at, rng: createPRNG(`one-seat-${i}`) });
        expect(beside.factions.map((each) => each.name).sort()).toEqual(powers.map((each) => each.name).sort());
        expect(beside.doubledNiches.length).toBeLessThanOrEqual(DENSITY_BANDS[tier].doubledNiches.max);
        // the houses the older roll holds: the powers seated and the second claimants of their niches
        const older = among.factions.length + among.doubledNiches.length;
        expect(older).toBeGreaterThanOrEqual(band.min);
        expect(older).toBeLessThanOrEqual(band.max + (DENSITY_BANDS[tier].rivalBonusSeat || 0));
        // the power in the seat stands, though it is the third by weight
        expect(beside.factions.some((each) => each.isGoverning)).toBe(true);
      }
    }
  });

  it('a folded place asks for no new power that it did not lack before', () => {
    const { min } = factionEnvelopeForTier('town');
    const rows = Array.from({ length: min - 1 }, (_each, i) => ({ faction: `P${i}`, power: 20, isGoverning: i === 1 }));
    const at = (powerStructure) => planDensityCadence({ tier: 'town', config: { _densityLawVersion: 2 }, powerStructure, candidatePowers: [{ key: 'New', name: 'New' }] }).step;
    expect(at({ factions: rows })).toBe('thicken');
    expect(at({ factions: rows, seat: { v: 1 } })).toBe('at_band');
  });
});

describe('a criminal power in the seat', () => {
  /** A forged town with a criminal power that is not in the seat, and the same town with it there. */
  const town = (() => {
    for (let i = 0; i < 60; i += 1) {
      const s = foldSeat(forgedTown('city', i * 10));
      const crime = s.powerStructure.factions.find((row) => row.category === 'criminal' && !row.isGoverning && row.hidden !== true);
      if (crime && criminalCaptureOf(s).capture > 0) return { s, crime: crime.faction };
    }
    return null;
  })();

  it('is found by the reckoning of its houses\' money, as it is beside the seat', () => {
    expect(town).not.toBe(null);
    const { factions, governingName: _g, government: _w, seat: _s, ...rest } = weighedRecord(town.s).powerStructure;
    const bare = { ...rest, factions: factions.filter((row) => !row.isGoverning) };
    const beside = { ...town.s, powerStructure: layGovernment({ ...bare, factions: bare.factions }, decision(seatPowerOf(town.s), 'merchant', 0)) };
    const seated = { ...town.s, powerStructure: layGovernment({ ...bare, factions: bare.factions }, decision(town.crime, 'criminal', 0)) };
    expect(criminalCaptureOf(beside).power).toBe(town.crime);
    expect(criminalCaptureOf(seated).power).toBe(town.crime);
    expect(criminalCaptureOf(seated).capture).toBeGreaterThan(0);
  });

  it('holds the points its money buys on its own part, and the office keeps the points it had', () => {
    const s = copy(town.s);
    const { factions, seat: _s, governingName: _g, government: _w, ...rest } = weighedRecord(s).powerStructure;
    const rows = factions.filter((row) => !row.isGoverning);
    s.powerStructure = layGovernment({ ...rest, factions: rows }, decision(town.crime, 'criminal', 0.4));
    const office = s.powerStructure.factions.find((row) => row.isGoverning).power * 0.4;
    const laid = layCriminalPower(s).powerStructure;
    expect(laid.factions.reduce((sum, row) => sum + row.power, 0)).toBe(100);
    const row = laid.factions.find((each) => each.isGoverning);
    expect(row.faction).toBe(town.crime);
    expect(row.power - ownWeightOf(laid)).toBeCloseTo(office, 0);
  });
});

describe('a saved town reckons its incomes as it was born', () => {
  it.each(TIERS)('a %s', (tier) => {
    for (let i = 0; i < 6; i += 1) {
      const old = forgedTown(tier, i);
      expect(reckonIncomeShares(foldSeat(old))).toEqual(reckonIncomeShares(old));
      expect(criminalCaptureOf(foldSeat(old))).toEqual(criminalCaptureOf(old));
    }
  });
});

describe('the governing row is the marked one or none', () => {
  it('a list with no mark hands nobody the seat', () => {
    const npcs = [{ name: 'Ada', role: 'elder', goal: { short: 'x' } }];
    const before = setActiveRng(createPRNG('no-mark'));
    try {
      expect(() => mergeNPCLists(npcs, [{ faction: 'Religion', category: 'religious', power: 100 }], [], 'town', {})).not.toThrow();
    } finally { clearActiveRng(before); }
  });

  it('the own weight leaves the office out where the mark is the power\'s, and is the row\'s figure elsewhere', () => {
    const rows = [{ faction: 'Mages', power: 60, category: 'magic' }, { faction: 'Military', power: 24, category: 'military', isGoverning: true }];
    const ps = layGovernment({ factions: rows }, decision('Military', 'military', 0.4));
    expect(markIsThePower(ps)).toBe(true);
    expect(ownWeightOf(ps)).toBeCloseTo(24, 9);
    expect(ownWeightOf({ factions: rows })).toBe(24);
    expect(markIsThePower({ factions: rows })).toBe(false);
  });
});
