/**
 * ONE SERVICE IS SOLD UNDER ONE NAME (SAMPLE CURES S10, 2026-12-23): where a list holds a service by its plain name and by the same name with its
 * detail, the longer stands alone, at its own place; a good, a maker's own label and two services of two details are left as they are.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { subsumeTradeGoods } from '../../src/domain/region/goodsCatalog.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const LEGAL = 'Legal services (contracts, notarial)';
const FINANCE = 'Financial services (letters of credit)';

describe('a list of what is sold', () => {
  it.each([
    [['Legal services', 'Ale', LEGAL], ['Ale', LEGAL]],
    [[FINANCE, 'Financial services', 'Ale'], [FINANCE, 'Ale']],
    [['Financial services (transit)', FINANCE], [FINANCE]],
    [['Educational services', 'Educational services (degrees, training)'], ['Educational services (degrees, training)']],
    [['Legal services (taxed by occupation)', `${LEGAL} (taxed by occupation)`], [`${LEGAL} (taxed by occupation)`]],
  ])('%j says each service once', (list, said) => { expect(subsumeTradeGoods(list)).toEqual(said); });

  it('leaves a service alone, a mark alone, a good, and a label its maker wrote', () => {
    for (const list of [['Legal services', FINANCE], ['Financial services (transit)', 'Financial services'], ['Healing crystals', 'Healing crystals (raw)']]) expect(subsumeTradeGoods(list)).toEqual(list);
    expect(subsumeTradeGoods(['Legal services', LEGAL], { opaque: new Set(['legal services']) })).toEqual(['Legal services', LEGAL]);
  });
});

describe('a forged settlement that is asked to sell the plain name too', () => {
  beforeAll(loadGenerationLawPayloads);
  // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): was 'one-service-one-name', whose city and metropolis sell no contracts now; the lowest of
  // its family whose three places sell the longer name
  const forge = (/** @type {string} */ settType, /** @type {string} */ good) => generateSettlementPipeline({
    ...birthConfig({ settType, selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3, _goodsToggles: { [`${settType}_good_${good}`]: { allow: true, force: true } },
  }, null, { seed: 'one-service-one-name-8', customContent: {} }).economicState.primaryExports;
  it.each([['city', 'Legal services', LEGAL], ['metropolis', 'Legal services', LEGAL], ['metropolis', 'Financial services', FINANCE]])('a %s asked for %s sells it by the longer name alone', (size, plain, longer) => {
    expect(forge(size, plain).filter((/** @type {string} */ name) => name.startsWith(plain))).toEqual([longer]);
  });
});
