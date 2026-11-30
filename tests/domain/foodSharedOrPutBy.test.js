/**
 * foodSharedOrPutBy.test.js — SURVEY S-D F2 (the chair's ruling of 15:45 UTC, 2026-11-28): THE FOOD PAIRS. The Daily Life
 * fare's `FOOD_CULTURE.surplus` S4, "Most households eat well, and what is left over is shared or put by.", was undeclared
 * (`needs: []`) and printed on towns holding under three months in store, beside `DS-ECO-8::COMFORTABLE#4` ("…nobody here
 * keeps more in store than the coming season needs", `stores: < 3`). S4 declares the same side of the stores row as the
 * Economics tail's "…some to put by…" (`stores: ≥ 3`); COMFORTABLE#4 stays.
 *   C:dp-thorp-27 (surplus fare, 1.5 months): printed S4; now a sibling of its branch.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { deriveDailyLife } from '../../src/domain/dailyLife.js';
import { storesMonthsOf } from '../../src/domain/facts/storesMonths.js';
import { FOOD_CULTURE } from '../../src/data/dailyLife/foodCulture.js';

const S4 = 'Most households eat well, and what is left over is shared or put by.';

describe('S-D F2: "…shared or put by" declares the stores it says are kept', () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const row = TOWNS.find((t) => t.plan === 'C' && t.seed === 'dp-thorp-27');
    const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    town = withPublicProse(b, composePublicProse(b));
  }, 180000);

  it('the row declares the kept side of the stores row', () => {
    const row = FOOD_CULTURE.surplus.find((r) => r.id === 'S4');
    expect(row.text).toBe(S4);
    expect(row.needs).toContain('stores: ≥ 3');
  });

  it('C:dp-thorp-27, 1.5 months in store: the fare does not say what is left over is put by', () => {
    expect(storesMonthsOf(town)).toBeLessThan(3);
    const fare = deriveDailyLife(town, { audience: 'owner' }).slots.food_culture.text;
    expect(typeof fare === 'string' && fare.length > 0, 'the fare slot is not EMPTY').toBe(true);
    expect(fare).not.toBe(S4); // anchored: the row's own declaration (above) and the town's months (here) are both shown
  });
});
