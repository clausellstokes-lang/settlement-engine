/**
 * THE TABLE NAMES NO GRAIN BUT THE ONE THE TOWN EATS FIRST (STAPLE BUILD 13; the nineteenth chair's N-106 point 5 (b),
 * N-107 point 4 (a)). Words alone: no draw, no figure, no house and no good moves.
 * - In a town whose first grain is rice, the grain source's phrases of the foodways line take rice's word ("bread from the
 *   home fields" reads "rice from the home fields"). The mill's phrases and "the field grain" name no grain and stand.
 * - Where bread grain is not the first grain, the Bakers' "Fresh bread" loses the sentence that calls bread the staple
 *   food of most people; nothing else of it moves.
 * Red on `fe0d2ea97266`.
 */
// RE-KEYED 2026-12-23 (RUN 16; the forge's figures set for the opening): the lowest rice-first r2r-city whose foodways line draws the home fields, r2r-city-42 -> r2r-city-75 (the plan read at twice its length, to reach it)
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';
import { foodwaysLineOf } from '../../src/domain/foodways.js';
import { firstGrainOf } from '../../src/generators/stapleOf.js';

const plan = new Map(censusPlan('r2', 2).map((row) => [row.seed, row]));
const birth = (seed) => generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} });
const breadLines = (s) => Object.values(s.availableServices || {}).flat().filter((svc) => svc?.name === 'Fresh bread').map((svc) => svc.desc);

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('a rice-first town: its table names rice, and its Bakers do not call bread the staple of most people', () => {
  it('r2r-city-75: the foodways line names rice where it named bread from the home fields', () => {
    const s = birth('r2r-city-75');
    expect(firstGrainOf(s.economicState.foodSecurity.foodRecord.staple.mix)).toBe('rice');
    const line = foodwaysLineOf(s);
    expect(line).toMatch(/\brice from the home fields\b/);
    expect(line).not.toMatch(/\bbread\b/i); // anchored: the line names rice on the line above
    expect(s.culturalIdentity.foodways).toBe(line);
  }, 60_000);
  it('r2r-town-45: the Bakers\' bread is daily bread, not the staple food of most people', () => {
    const s = birth('r2r-town-45');
    expect(firstGrainOf(s.economicState.foodSecurity.foodRecord.staple.mix)).toBe('rice');
    expect(breadLines(s)).toEqual(['Daily bread. Some of it is better than the rest.']);
  }, 60_000);
});
