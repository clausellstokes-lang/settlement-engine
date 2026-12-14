/**
 * powerWordBandOfStoredShare.test.js: ENGINE-CURE 18 (the nineteenth chair's N-53 point 3; the class, the eighteenth
 * chair's E-106 point 5): A STORED WORD THAT IS THE BAND OF A FIGURE IS THE BAND OF THE FIGURE AS STORED.
 *
 * THE GUARANTEE: in every town, however it is made, every power's stored strength word (`powerLabel`) is the band of its
 * stored share (`power`) by the engine's one band table (`domain/factions/powerBands.js :: powerLabelOf`), the one-Dominant
 * rule (`keepOneDominant`) applied after.
 *
 * MEASURED (ENGINE-CURE 17, `docs/chair/2026-12-05/sixteenth/engine-cure/tools/powerWord.measure.mjs`): through the create
 * boundary (`birthConfig`), 847 of 1,844 powers of the golden master's 525 configurations held a word one band or more
 * below the band of their stored share, in 296 towns: the density law's seat-power conservation
 * (`applyDensityLaw.js :: conserveSeatPower`) renormalises the roster after the power step labelled it, and set no word.
 *
 * The arm: a fifth of the golden master's configurations (every fifth row, all six tiers), each made through the create
 * boundary with its own seed; every power of every town is read. The expected word is the one band table, read here.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { keepOneDominant, powerLabelOf } from '../../src/domain/factions/powerBands.js';
import { goldenCorpus } from '../helpers/goldenMasterCorpus.js';

/** The words the one band table and the one-Dominant rule give a roster's stored shares. @param {any[]} factions */
function wordsOfStoredShares(factions) {
  const rows = factions.map((f) => ({ power: f.power, powerLabel: powerLabelOf(f.power) }));
  keepOneDominant(rows);
  return rows.map((r) => r.powerLabel);
}

describe('ENGINE-CURE 18: every power\'s stored strength word is the band of its stored share', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180_000);

  it('through the create boundary, every fifth configuration of the golden master\'s corpus: no power\'s word is off its share', () => {
    const rows = goldenCorpus().filter((_, i) => i % 5 === 0);
    /** @type {string[]} */
    const off = [];
    let powers = 0;
    for (const config of rows) {
      const { _seed, ...raw } = config;
      const town = /** @type {any} */ (generateSettlementPipeline(birthConfig(raw), null, { seed: _seed, customContent: {} }));
      const factions = town.powerStructure?.factions || [];
      const want = wordsOfStoredShares(factions);
      factions.forEach((f, i) => {
        powers += 1;
        if (f.powerLabel !== want[i]) off.push(`${raw.settType}|${raw.culture}|${_seed} :: ${f.faction} ${f.power} "${f.powerLabel}" (the band: "${want[i]}")`);
      });
    }
    expect(powers).toBeGreaterThan(0);
    expect(off).toEqual([]);
  }, 1_800_000);
});
