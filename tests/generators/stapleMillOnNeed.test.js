/**
 * THE MILL ON NEED (STAPLE BUILD 1, unit U3; E-143 point 5 (A) amended, E-144): the catalogue's mill row works the
 * bread grain, and it is required only where the place's staple need is not a substitute. A thorp, a hamlet or a village
 * that lives on a wild source its land gives, within that source's ceiling, keeps no mill row; one that farms keeps it.
 * The necessity guard that asks grain of a port reads the same need.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';
import { worksStapleOf } from '../../src/data/institutionalCatalog.js';
import { generateTradeIncomeStreams } from '../../src/generators/economy/tradeGoods.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { setActiveRng } from '../../src/kernel/rngContext.js';
import { everyRow } from '../helpers/everyRow.js';

const MILL_ROWS = ['Access to external mill', 'Mill', 'Mills (2-5)'];
const plan = new Map(censusPlan('r2').map((row) => [row.seed, row]));
const birth = (seed) => generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} });
const millRows = (s) => s.institutions.filter((i) => MILL_ROWS.includes(i.name)).map((i) => i.name);

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('the mill row works the bread grain', () => {
  it('marks every mill row, the stand-in among them, and no other row', () => {
    for (const name of MILL_ROWS) expect(worksStapleOf(name)).toBe('bread_grain');
    expect(worksStapleOf('Bakers (5-15)')).toBe(null);
    expect(worksStapleOf('Subsistence farming')).toBe(null);
  });
});

describe('the mill row is required only where the need is not a substitute', () => {
  it('%s lives on %s and keeps no mill row', () => everyRow([
    ['r2r-thorp-8', 'game'],
    ['r2r-thorp-14', 'livestock'],
    ['r2r-hamlet-1', 'fish'],
    ['r2r-village-2', 'fish'],
  ], (seed, source) => {
    const s = birth(seed);
    expect(s.economicState.foodSecurity.foodRecord.staple).toMatchObject({ need: 'substitute', substitute: source });
    expect(millRows(s)).toEqual([]);
  }), 60_000);
  it('%s farms its staple and keeps its %s', () => everyRow([
    ['r2r-thorp-1', 'Access to external mill'],
    ['r2r-village-1', 'Mill'],
  ], (seed, row) => {
    const s = birth(seed);
    expect(s.economicState.foodSecurity.foodRecord.staple.need).toBe('farmed');
    expect(millRows(s)).toEqual([row]);
  }), 60_000);
});

describe('the necessity guard reads the need', () => {
  const config = (nearbyResources) => ({ terrainType: 'coastal', tradeRouteAccess: 'port', nearbyResources, cultureProfileKey: 'norse' });
  it('a port hamlet that lives on rich fish is not asked for grain; one that does not is', () => {
    setActiveRng(createPRNG('staple-guard'));
    expect(generateTradeIncomeStreams('hamlet', [], 'port', {}, config(['fishing_grounds'])).necessityImports).not.toContain('Grain'); // anchored: the same call's list holds Grain on the next line
    expect(generateTradeIncomeStreams('hamlet', [], 'port', {}, config([])).necessityImports).toContain('Grain');
  });
});
