/**
 * EVERY ROW THE STAPLE WITHHOLDS LEAVES ITS TRACE LINE (STAPLE BUILD 7, unit 3; N-25 point 3 (d), N-26 point 2 (f)): the
 * roster step's and the cascade's, the mill's row and the Bakers' alike. THE SENTENCE NAMES THE PLACE'S FIRST GRAIN, each
 * the owner's to veto: maize, "This <tier> lives on maize, which it grinds at home."; rice, "This <tier> lives on rice,
 * and bakes little bread."; a substitute, the substitute's own. Where rice and maize tie at the top (N-32 point 3), "This
 * <tier> lives on rice and maize, and bakes little bread."
 * The births: the Bakers withheld by the roster step in a maize-whole town and a rice-first city, by the cascade in a
 * maize-whole city and a rice-first city (each read at `42d8bb4c28`, where none of them left a line).
 * Red on `42d8bb4c28`.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';
import { firstGrainOf, stapleWithheldCause } from '../../src/generators/stapleOf.js';

const plan = new Map(censusPlan('r2').map((row) => [row.seed, row]));
const birth = (seed) => generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} });
const lineOf = (s, targetId) => (s.simulationTrace || [])
  .filter((t) => t.targetId === targetId && t.result === 'withheld')
  .map((t) => [t.step, t.causes.map((c) => `${c.source}: ${c.reason}`).join(' | ')]);

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('the sentence names the place\'s first grain', () => {
  it('maize, rice, a substitute, and rice with maize where the first grains tie', () => {
    expect(firstGrainOf({ bread_grain: 0.2, rice: 0.8, maize: 0 })).toBe('rice');
    expect(firstGrainOf({ bread_grain: 0, rice: 0.5, maize: 0.5 })).toBe(null);
    expect(stapleWithheldCause('town', { need: 'farmed', mix: { bread_grain: 0, rice: 0, maize: 1 } }))
      .toEqual({ source: 'staple.bread_share', effect: 'withheld', reason: 'This town lives on maize, which it grinds at home.' });
    expect(stapleWithheldCause('city', { need: 'bought', mix: { bread_grain: 0.2, rice: 0.8, maize: 0 } }))
      .toEqual({ source: 'staple.bread_share', effect: 'withheld', reason: 'This city lives on rice, and bakes little bread.' });
    expect(stapleWithheldCause('hamlet', { need: 'substitute', substitute: 'fish', mix: { bread_grain: 0, rice: 0, maize: 1 } }))
      .toEqual({ source: 'staple.substitute', effect: 'withheld', reason: 'This hamlet lives on the fish of its own waters.' });
    // N-32 point 3 (the chair's message of 11:20 UTC on 2026-12-13), turned over from "a tie takes none": at a tie of the
    // first grains (bread grain below), rice with maize, the one sentence for both rows. A made mix: the corpus holds none.
    expect(stapleWithheldCause('town', { need: 'farmed', mix: { bread_grain: 0, rice: 0.5, maize: 0.5 } }))
      .toEqual({ source: 'staple.bread_share', effect: 'withheld', reason: 'This town lives on rice and maize, and bakes little bread.' });
    expect(stapleWithheldCause('city', { need: 'bought', mix: { bread_grain: 0.1, rice: 0.45, maize: 0.45 } }))
      .toEqual({ source: 'staple.bread_share', effect: 'withheld', reason: 'This city lives on rice and maize, and bakes little bread.' });
  });
});

describe('a withheld Bakers row leaves its line, the roster step\'s and the cascade\'s', () => {
  it.each([
    ['r2r-town-36', 'assembleInstitutions', 'This town lives on maize, which it grinds at home.'],
    ['r2r-city-9', 'assembleInstitutions', 'This city lives on rice, and bakes little bread.'],
    ['r2s-occupied-city-3', 'cascadePass', 'This city lives on maize, which it grinds at home.'],
    // RE-AIMED 2026-12-25: this city's Bakers are drawn by the roster step now. No place that eats rice has its Bakers from the cascade in several thousand births (its mills
    // stand, so little calls for them), so the cascade's second witness is plague_onset-city-3; the rice sentence is read at the roster step, twice
    ['r2s-politically_fractured-city-3', 'assembleInstitutions', 'This city lives on rice, and bakes little bread.'],
    ['r2s-plague_onset-city-3', 'cascadePass', 'This city lives on maize, which it grinds at home.'],
  ])('%s', (seed, step, sentence) => {
    const s = birth(seed);
    expect(s.institutions.some((i) => i.name === 'Bakers (5-15)')).toBe(false);
    expect(lineOf(s, 'institution.bakers_5_15')).toEqual([[step, `staple.bread_share: ${sentence}`]]);
  }, 60_000);
  it('the mill row keeps its line beside the Bakers\' (`r2r-town-36`)', () => {
    const s = birth('r2r-town-36');
    expect(lineOf(s, 'institution.mills_2_5')).toEqual([['assembleInstitutions', 'staple.bread_share: This town lives on maize, which it grinds at home.']]);
  }, 60_000);
});
