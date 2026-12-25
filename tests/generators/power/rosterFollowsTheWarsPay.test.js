/**
 * THE ROW THAT FOLLOWS THE WAR'S PAY MAY COME OR GO WITH THE ECONOMY (2026-12-25): under the older law of the seat a town at war could
 * stop its birth. The war is won, the first pass reads the place as poor, so the war does not pay it and the Peace Movement stands; the
 * last pass reads it as moderate, the war pays, and the row is gone. That is the economy's word and no change of the generated roster.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { createPRNG } from '../../../src/kernel/prng.js';
import { createPowerGenerationIntent, projectPowerGenerationIntent, reconcilePowerStructure } from '../../../src/generators/power/economyReconciliation.js';

const intent = () => createPowerGenerationIntent({
  stepRng: createPRNG('wars-pay').fork('generatePower'), tier: 'town', neighbourRelationship: null,
  config: { settType: 'town', stressTypes: ['wartime'], _seatLawVersion: 2 },
  institutions: [{ name: 'Town hall', category: 'Government' }, { name: 'Garrison', category: 'Defense' }, { name: 'Market square', category: 'Economy' }],
  stressEntries: /** @type {any} */ ([{ type: 'wartime', summaryRoll: { profit: true } }]),
});
const economy = (/** @type {string} */ prosperity) => /** @type {any} */ ({ prosperity, primaryExports: [], primaryImports: [] });
const names = (/** @type {any} */ p) => p.factions.map((/** @type {any} */ f) => f.faction);

describe('the roster of the powers and the pay of the war', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

  it('a town at war is born whose first economy is poor and whose last is moderate (bar0-city-wartime-rand-122, the older law of the seat)', () => {
    const config = { ...DEFAULT_CONFIG, settType: 'city', selectedStressesRandom: false, selectedStresses: ['wartime'], _randomizePriorities: true };
    const town = /** @type {any} */ (generateSettlementPipeline({ ...birthConfig(config), _seatLawVersion: 2 }, null, { seed: 'bar0-city-wartime-rand-122', customContent: {} }));
    expect(town.economicState.prosperity).toBe('Moderate');
    expect(town.powerStructure.factions.length).toBeGreaterThan(2);
  }, 60_000);

  it('the row goes where the war comes to pay, and comes where it no longer does', () => {
    const poor = projectPowerGenerationIntent(intent(), economy('Poor'));
    const paid = projectPowerGenerationIntent(intent(), economy('Moderate'));
    expect(names(poor)).toContain('Peace Movement');
    expect(names(paid)).toContain('War Council');
    expect(names(paid)).not.toContain('Peace Movement'); // anchored: the war's other row is shown to stand on the line above
    reconcilePowerStructure(poor, economy('Moderate'), intent());
    expect([...names(poor)].sort()).toEqual([...names(paid)].sort());
    reconcilePowerStructure(paid, economy('Poor'), intent());
    expect(names(paid)).toContain('Peace Movement');
  });

  it('every other row still has to stand: a roster short of one is refused', () => {
    const poor = projectPowerGenerationIntent(intent(), economy('Poor'));
    poor.factions = poor.factions.filter((/** @type {any} */ f) => f.faction !== 'War Council');
    expect(() => reconcilePowerStructure(poor, economy('Moderate'), intent())).toThrow('Power intent replay changed the generated faction identity roster');
  });
});
