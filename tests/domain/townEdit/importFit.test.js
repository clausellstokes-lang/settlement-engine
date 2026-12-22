// TOWN FIT 2, unit F7 (d) (the chair's orders of 22:27 and 22:55 UTC on 2026-12-18): WHETHER A GOOD FITS A TOWN AS AN
// IMPORT (src/domain/townEdit/importFit.js). H1: it draws nothing and changes nothing. H2: every import the simulator wrote
// fits the town without it, over the fourteen towns of AMEND 1's scripts. Each reason and fact on a town that shows it.
// A chance (the seed's pick of a house's input) is never a reason; the folding is a fact.
import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { importFit, IMPORT_REASON_CODES, IMPORT_FACT_CODES } from '../../../src/domain/townEdit/importFit.js';
import { expectAbsentWithAnchor, expectPresentThenAbsent } from '../../helpers/anchoredNegatives.js';

const AMEND_TOWNS = [
  ['thorp', 'plains', 'road'], ['hamlet', 'forest', 'isolated'], ['village', 'hills', 'river'],
  ['village', 'coastal', 'port'], ['town', 'riverside', 'road'], ['town', 'mountain', 'mountain_pass'],
  ['town', 'desert', 'crossroads'], ['city', 'plains', 'crossroads'], ['city', 'coastal', 'port'],
  ['city', 'forest', 'river'], ['metropolis', 'riverside', 'port'], ['metropolis', 'hills', 'road'],
  ['village', 'mountain', 'isolated'], ['town', 'plains', 'port'],
].map(([settType, terrainOverride, tradeRouteAccess], i) => ({
  seed: `amend-m2-${i}`,
  config: { settType, terrainOverride, tradeRouteAccess, culture: 'germanic', monsterThreat: 'moderate' },
}));
const forge = ({ seed, config }) => generateSettlementPipeline(config, null, { seed, customContent: {} });
const codes = (list) => list.map((r) => r.code);
const withImports = (town, list) => ({ ...town, economicState: { ...town.economicState, primaryImports: list } });

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

/** @type {any[]} */
let towns = [];
beforeAll(() => { towns = AMEND_TOWNS.map(forge); }, 120000);
afterEach(() => { vi.restoreAllMocks(); });

describe('H2: every import the simulator wrote fits the town without it', () => {
  it('over the fourteen towns', () => {
    let asked = 0;
    let byChance = 0;
    const misfits = [];
    for (const town of towns) {
      for (const label of town.economicState.primaryImports) {
        asked += 1;
        const fit = importFit(withImports(town, town.economicState.primaryImports.filter((x) => x !== label)), label);
        if (fit.facts.some((f) => f.code === 'by-chance')) byChance += 1;
        if (!fit.fits) misfits.push([town.tier, label, fit.reasons]);
      }
    }
    expect(asked).toBe(113);
    expect(byChance).toBeGreaterThan(0);
    expect(misfits).toEqual([]);
  });
});

describe('H1: the fit draws nothing and changes nothing', () => {
  it('asks no source of chance and leaves a deep-frozen town as it was', () => {
    const town = forge(AMEND_TOWNS[8]);
    const before = JSON.stringify(town);
    deepFreeze(town);
    const rng = { random: () => { throw new Error('asked for chance'); }, chance: () => { throw new Error('asked for chance'); } };
    vi.spyOn(Math, 'random').mockImplementation(() => { throw new Error('Math.random asked'); });
    for (const label of [...town.economicState.primaryImports, 'Grain', 'Moon cheese', 'Wool']) importFit(town, label, { rng });
    expect(JSON.stringify(town)).toBe(before);
  });
});

describe('each reason and fact, on a town that shows it', () => {
  it('already held', () => {
    const town = towns[4];
    expect(codes(importFit(town, town.economicState.primaryImports[0]).reasons)).toEqual(['already-held']);
  });
  it('an isolated small town brings nothing in', () => {
    expect(codes(importFit(towns[1], 'Salt').reasons)).toEqual(['no-trade']);
    expect(importFit(towns[1], 'Salt').reasons[0]).toEqual({ code: 'no-trade', townSize: 'hamlet' });
  });
  it('nothing in the town needs it', () => {
    expect(codes(importFit(towns[0], 'Moon cheese').reasons)).toEqual(['not-asked']);
  });
  it('the world\'s law: a good it refuses is refused where magic does not work', () => {
    const town = towns[10];
    const dead = { ...town, config: { ...town.config, magicExists: false, priorityMagic: 0 } };
    const label = 'Enchanted spell components and magical reagents';
    expectPresentThenAbsent(codes(importFit(dead, label).reasons), codes(importFit(town, label).reasons), 'theme');
    // the lawful world's answer is held by the pair above
  });
  it('the folding is a fact: another label of a good the town imports is counted under it', () => {
    const town = withImports(towns[7], ['Grain']);
    const fit = importFit(town, 'Bulk grain');
    expect(fit.facts).toContainEqual({ code: 'folded', under: 'Grain' });
    expect(codes(fit.reasons)).not.toContain('already-held'); // anchored: the same reading is found to carry the folded fact on the line above; no reason at all is a pass
  });
  it('a chance is never a reason: a house\'s input the seed may pick fits, with the fact', () => {
    const town = towns.find((t) => t.economicState.primaryImports.some((l) => {
      const fit = importFit(withImports(t, t.economicState.primaryImports.filter((x) => x !== l)), l);
      return fit.facts.some((f) => f.code === 'by-chance');
    }));
    const label = town.economicState.primaryImports.find((l) => importFit(withImports(town, town.economicState.primaryImports.filter((x) => x !== l)), l).facts.some((f) => f.code === 'by-chance'));
    const fit = importFit(withImports(town, town.economicState.primaryImports.filter((x) => x !== label)), label);
    expect(fit.fits).toBe(true);
    expect(IMPORT_FACT_CODES).toContain('by-chance');
    expectAbsentWithAnchor(IMPORT_REASON_CODES, 'by-chance', 'theme');
  });
});
