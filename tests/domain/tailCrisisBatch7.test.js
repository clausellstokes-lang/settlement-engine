/**
 * TAIL-CRISIS batch 7 (TAIL-CRISIS-5, the chair's ruling K22 of 2026-11-15, vetoable by the owner): THE STORED STAKE ROW.
 * READ-ALL X9 22718, "Revolt Leadership has no stake yet · it could side with either camp" (8 towns, the exports): the slave
 * revolt's own leadership, pushed onto the roster by the crisis itself, was stored as untouched by it. A declared move of
 * stored text (granted): the stake keeps the waverer's `split` (no cast role moves) and its reason says it leads the revolt.
 *
 * One collected test on births of the census's own seeds (CENSUS-3 seedcfg.mjs, the r2s- arm, copied): each FALSE pair a
 * (seed, stored reason) red at 3f45e6fa9, with what is stored in its place; each KEEP pair a true sibling, green at both.
 */
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import * as cast from '../../src/domain/crisis/crisisCast.js';
import { outrankingRivalOf } from '../../src/domain/dossier/powerStrata.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const { STAKE_REASONS } = cast;
/** Read through the namespace, so the pairs run (and red) at a base that has no table. @type {Record<string, string>} */
const RAISED_TO_LEAD = /** @type {any} */ (cast).RAISED_TO_LEAD || {};

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };

/** @type {Map<string, any>} */
const born = new Map();
/** @type {(seed: string) => any} */
let birth;

beforeAll(async () => {
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  await loadGenerationLawPayloads();
  birth = (seed) => {
    if (born.has(seed)) return born.get(seed);
    const m = seed.match(new RegExp(`^r2s-(\\w+)-${SIZE}-(\\d+)$`));
    if (!m) throw new Error(`no configuration for ${seed}`);
    const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
    const s = generateSettlementPipeline(cfg, null, { seed, customContent: {} });
    born.set(seed, s);
    return s;
  };
}, 120000);

/** The stored stake of a power in the town's slave revolt. @param {any} s @param {string} power */
const stakeOf = (s, power) => ([].concat(s.stress || []).find((/** @type {any} */ e) => e?.type === 'slave_revolt')?.cast?.stakes || [])
  .find((/** @type {any} */ k) => k.factionId === power);

/** @param {any} s @returns {string[]} the powers on the roster */
const powersOf = (s) => (s.powerStructure?.factions || []).map((/** @type {any} */ f) => f.faction);

/** [seed] where the leadership was stored as untouched (the 8 of the census). */
// RE-KEYED 2026-12-23 (the forge's figures set for the opening, 3d53e4737e and 3d544685b9: what stands, how a place is ruled): the leadership outweighs the seat now
// in town-0, town-3, city-1, city-2, metropolis-0 and metropolis-5; the lowest of each family where it does not, by the stored stake and by the shares alike
const FALSE = ['r2s-slave_revolt-town-1', 'r2s-slave_revolt-town-2', 'r2s-slave_revolt-city-9', 'r2s-slave_revolt-city-10', // RE-PICKED 2026-12-22 (the grid's law): were town-2 and city-3, whose leadership outweighs the seat now
  // RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands): metropolis-1 and -2, whose leadership outweighs the seat now, to -4 and -5
  // RE-KEYED 2026-12-25 (the people of a conflict, the ranks): city-12, metropolis-4 and -8 were the ones whose leadership outweighs the seat now; the lowest of each family again
  'r2s-slave_revolt-metropolis-3', 'r2s-slave_revolt-metropolis-2', 'r2s-slave_revolt-metropolis-6', 'r2s-slave_revolt-metropolis-7'];

describe('the revolt\'s own leadership is never untouched by the revolt', () => {
  /** The name the revolt's own power prints under since the grid's law (`data/blocNames.js`; was "Revolt Leadership"). */
  const LEADERS = 'The Rebels';
  /** One FALSE row. @param {string} seed */
  const leadsTheRevolt = (seed) => {
    const k = stakeOf(birth(seed), LEADERS);
    expect(powersOf(birth(seed)), `premise: ${LEADERS} stand in ${seed}`).toContain(LEADERS);
    expect(outrankingRivalOf(birth(seed)), `premise: ${LEADERS} do not outweigh the seat of ${seed}`).not.toBe(LEADERS);
    expect(k?.reason, `${seed}: the leadership's stored reason is not "untouched"`).not.toBe(STAKE_REASONS.untouched);
    expect(k, `${seed} stores "it leads the revolt", keeping the waverer's split`).toEqual({ factionId: LEADERS, stake: 'split', reason: 'it leads the revolt, and rises or falls with it' });
  };
  it('each FALSE seed stores "it leads the revolt", keeping the waverer\'s split (red at 3f45e6fa9: "it could side with either camp") (rows 1-4)', () => {
    expectNoSeedFailures(collectSeedFailures(FALSE.slice(0, 4), leadsTheRevolt), 'FALSE rows 1-4: the revolt\'s own leadership stores "it leads the revolt"');
  });
  it('each FALSE seed stores "it leads the revolt", keeping the waverer\'s split (red at 3f45e6fa9: "it could side with either camp") (rows 5-8)', () => {
    expectNoSeedFailures(collectSeedFailures(FALSE.slice(4), leadsTheRevolt), 'FALSE rows 5-8: the revolt\'s own leadership stores "it leads the revolt"');
  });
  it('each KEEP seed KEEPS its earlier rule: the leadership outweighs the seat (gains) (every row)', () => {
    // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2s-slave_revolt-hamlet-2's leadership lit no longer outweighs
    // the seat (`outrankingRivalOf` names another power); the lowest r2s-slave_revolt-hamlet whose outranking rival is the
    // Revolt Leadership is hamlet-10 (10 32 72 138 159 of 200)
    // RE-PICKED 2026-12-22 (the grid's law): the lowest village and town whose leadership outweighs the seat (were hamlet-10, village-2)
    // RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands): the lowest village and town of today (were village-6, town-2)
    // RE-KEYED 2026-12-23 (the forge's figures set for the opening, 3d53e4737e and 3d544685b9: what stands, how a place is ruled):
    // the lowest village and town of today where the shares say it too (were village-9, town-7)
    expectNoSeedFailures(collectSeedFailures(['r2s-slave_revolt-village-4', 'r2s-slave_revolt-town-19'] /* 2026-12-25: was village-0 */, (seed) => {
      expect(outrankingRivalOf(birth(seed)), `premise: ${LEADERS} outweigh the seat of ${seed}`).toBe(LEADERS);
      expect(stakeOf(birth(seed), LEADERS), `${seed} KEEPS its earlier rule: the leadership outweighs the seat (gains)`).toEqual({ factionId: LEADERS, stake: 'gains', reason: STAKE_REASONS.gainsRival });
    }), 'KEEP rows: the leadership outweighs the seat');
  });
  // RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands): was metropolis-0, whose Arcane outweighs whoever rules now
  it('KEEPS a power the revolt did not raise as untouched (r2s-slave_revolt-metropolis-1, Arcane)', () => {
    expect(stakeOf(birth('r2s-slave_revolt-metropolis-1'), 'Arcane')?.reason).toBe(STAKE_REASONS.untouched);
  });
  it('the table names the roster\'s own literal, pushed under the kind it names (stressFactions.js)', () => {
    const src = fs.readFileSync(new URL('../../src/generators/power/stressFactions.js', import.meta.url), 'utf8');
    for (const name of Object.values(RAISED_TO_LEAD)) expect(src, name).toContain(`faction: '${name}'`);
    expect(Object.keys(RAISED_TO_LEAD)).toEqual(['slave_revolt']);
  });
});
