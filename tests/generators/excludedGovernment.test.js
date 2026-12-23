/**
 * A GOVERNMENT THE DM EXCLUDES DOES NOT STAND (SAMPLE CURES S16, 2026-12-23): another of the size that is not excluded stands in its place, with
 * no new draw.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { GOVERNMENT_HOUSES } from '../../src/data/governmentGrid.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const housesOf = (/** @type {string} */ settType, /** @type {string} */ seed, /** @type {string[]} */ excluded = []) => /** @type {any} */ (generateSettlementPipeline({
  ...birthConfig({ settType, selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3,
  _institutionToggles: Object.fromEntries(excluded.map((name) => [`${settType}::Government::${name}`, { allow: false, require: false, forceExclude: true }])),
}, null, { seed, customContent: {} })).institutions.map((/** @type {any} */ i) => i.name).filter((/** @type {string} */ name) => Object.hasOwn(GOVERNMENT_HOUSES, name));

describe('a government the DM excludes', () => {
  beforeAll(loadGenerationLawPayloads);
  it.each(['thorp', 'hamlet', 'village', 'town', 'city'])('%s: it does not stand', (size) => {
    let asked = 0;
    for (let i = 0; i < 8; i += 1) {
      const born = housesOf(size, `kept-out-${i}`);
      if (!born.length) continue;
      asked += 1;
      expect(housesOf(size, `kept-out-${i}`, born).filter((/** @type {string} */ name) => born.includes(name))).toEqual([]);
    }
    expect(asked).toBeGreaterThan(0);
  });
});
