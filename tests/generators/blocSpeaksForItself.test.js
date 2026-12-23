/**
 * A SECOND GROUP OF ONE KIND SPEAKS FOR ITSELF (SAMPLE CURES S14, 2026-12-23): the density law's second group stands on the page under the power
 * it leans on, with the line of that kind and never its host's own. What says how near it stands to the others follows the line.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { BLOC_LINES } from '../../src/data/blocNames.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

/** @type {any[]} */ let powers;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  powers = ['town', 'city'].flatMap((settType) => Array.from({ length: 8 }, (_, i) => generateSettlementPipeline({
    ...birthConfig({ settType, selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3,
  }, null, { seed: `bloc-${i}`, customContent: {} }))).map((/** @type {any} */ s) => s.powerStructure.factions);
});

describe('a second group of one kind', () => {
  it('has the line of the kind it leans on, before anything else is said of it', () => {
    const blocs = powers.flatMap((list) => list.filter((/** @type {any} */ f) => f.contestsNiche && BLOC_LINES[f.of]));
    expect(new Set(blocs.map((f) => f.of)).size).toBeGreaterThan(2);
    for (const f of blocs) expect([f.of, f.desc.slice(0, BLOC_LINES[f.of].length)]).toEqual([f.of, BLOC_LINES[f.of]]);
  });

  it('never says what its host says', () => {
    const first = (/** @type {any} */ f) => String(f.desc || '').split(/[.;]/)[0];
    for (const list of powers) {
      for (const f of list) if (f.contestsNiche && BLOC_LINES[f.of]) expect(list.map(first).filter((/** @type {string} */ line) => line === first(f))).toHaveLength(1);
    }
  });
});
