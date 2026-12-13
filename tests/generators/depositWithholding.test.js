/**
 * THE WITHHOLDING EXTENDED TO THE DEPOSITS (ENGINE STEP 1, unit 2; E-115 point 3 (g); M7). A house that wins a deposit
 * (`deposit: true` in the recipes: the stone quarry, the mine, the open-cast mine, the salt works) is withheld where the
 * record names none of its grounds, in any state, and no ground that stands in for one, ON EVERY TERRAIN. One question,
 * one function (`src/domain/supply/depositWithholding.js :: depositWithholdsHouse`); the draw, the cascade and the faction
 * boost ask it after their own draw, beside `landWithholdsHouse`, so the draw is consumed and no other draw shifts.
 *
 * RED FIRST (`da5fb7befa`): the named births of the banked corpus each held a deposit house with no ground of its own,
 * drawn (`generated`) or cascaded (`cascade`, the 31 of unit 1 (b)); the positive controls keep their deposit house on a
 * named ground before and after.
 */
import { describe, expect, test } from 'vitest';
import { depositWithholdsHouse } from '../../src/domain/supply/depositWithholding.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';
import { supplyTownInputs } from '../../src/domain/supply/supplyTownInputs.js';

await loadGenerationLawPayloads();
const land = (nearbyResources, terrainType = 'plains') => ({ terrainType, tradeRoute: 'road', nearbyResources });

describe('the one question', () => {
  test('a deposit house with none of its grounds named is withheld, on every terrain', () => {
    for (const t of ['plains', 'hills', 'mountains', 'desert', 'coastal', 'forest']) {
      expect(depositWithholdsHouse(land(['grain_fields'], t), 'Stone quarry')).toBe(true);
      expect(depositWithholdsHouse(land([], t), 'Salt works')).toBe(true);
    }
    expect(depositWithholdsHouse(land(['grain_fields']), 'Mine')).toBe(true);
    expect(depositWithholdsHouse(land(['grain_fields']), 'Mine (open cast)')).toBe(true);
  });
  test('one of its own grounds named, in any state, keeps it; a ground that stands in for one keeps it', () => {
    expect(depositWithholdsHouse(land(['stone_quarry']), 'Stone quarry')).toBe(false);
    expect(depositWithholdsHouse(land(['coal_deposits']), 'Mine')).toBe(false);
    expect(depositWithholdsHouse(land(['stone_quarry']), 'Mine (open cast)')).toBe(false);
    expect(depositWithholdsHouse(land(['desert_salt']), 'Salt works')).toBe(false);
    expect(depositWithholdsHouse(land(['salt_flats']), 'Salt works')).toBe(false);
  });
  test('a house that wins no deposit, a house of the living land, a custom house and no land are never withheld here', () => {
    expect(depositWithholdsHouse(land([]), 'Blacksmith')).toBe(false);
    expect(depositWithholdsHouse(land([]), "Hunter's lodge")).toBe(false);
    expect(depositWithholdsHouse(land([]), { name: 'Stone quarry', isCustom: true, source: 'custom' })).toBe(false);
    expect(depositWithholdsHouse(null, 'Stone quarry')).toBe(false);
  });
  test('a roster row by its catalogue id, else by its exact name', () => {
    expect(depositWithholdsHouse(land([]), { name: 'Stone quarry', catalogId: 'stone_quarry' })).toBe(true);
    expect(depositWithholdsHouse(land([]), { name: 'Salt works', source: 'cascade' })).toBe(true);
  });
});

const plan = censusPlan('r2');
const born = (seed) => { const row = plan.find((r) => r.seed === seed); return generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} }); };
const names = (s) => s.institutions.map((h) => h.name);
/** the named births and the deposit house each held with no ground at the base (source in brackets) */
const NAMED = {
  'r2r-hamlet-2': 'Salt works', // generated
  'r2r-village-8': 'Stone quarry', // generated
  // r2r-village-13's Mine moved to the controls by a ruled change (list G, E-122: the mine wins the precious-metal ground that
  // village names; the chair, 17:58 UTC). Its place: the first birth of the plan's order with a Mine drawn at unit 2's parent
  // and none of the mine's grounds named under list G, found by execution. No village of the corpus is such a birth.
  'r2r-town-51': 'Mine', // generated
  'r2r-town-2': 'Salt works', // cascade
};
/** the positive controls: a deposit house on a named ground of its own */
const CONTROLS = { 'r2r-hamlet-3': 'Salt works', 'r2r-village-3': 'Mine', 'r2r-village-4': 'Stone quarry', 'r2r-village-13': 'Mine' };

/** towns of the moved set (E-118's ruling (A) of 16:54 UTC: the cascade draws another set where a deposit house is withheld) */
const MOVED = ['r2r-village-36', 'r2r-town-28', 'r2r-city-22', 'r2r-city-41'];

describe('the births', () => {
  for (const seed of [...Object.keys(NAMED), ...MOVED]) {
    test(`${seed}: after every roster pass, no deposit house stands with none of its grounds named`, () => {
      const s = born(seed);
      const nearbyResources = supplyTownInputs(s).input.grounds.map((g) => g.key);
      expect(s.institutions.filter((h) => depositWithholdsHouse({ nearbyResources }, h)).map((h) => h.name)).toEqual([]);
    });
  }
  for (const [seed, house] of Object.entries(NAMED)) {
    test(`${seed}: no ${house} stands where the record names none of its grounds`, () => {
      expect(names(born(seed)).length, 'the town is born with its houses').toBeGreaterThan(0);
      expect(names(born(seed))).not.toContain(house); // anchored: the line above proves the born town's houses are there to be searched
    });
  }
  for (const [seed, house] of Object.entries(CONTROLS)) {
    test(`${seed}: the ${house} on its own named ground stands`, () => {
      expect(names(born(seed))).toContain(house);
    });
  }
});
