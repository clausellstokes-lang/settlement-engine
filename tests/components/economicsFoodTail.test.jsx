/** @vitest-environment jsdom */
/**
 * economicsFoodTail.test.jsx — SURVEY S-D F1 (the chair's ruling of 15:45 UTC, 2026-11-28): THE ECONOMICS TAIL READS THE
 * STORES. "{S} grows … more than it eats, with some to put by against a bad year." (`EconomicsTab.jsx :: foodSentence`)
 * printed on the production surplus alone, beside `DS-ECO-8::COMFORTABLE#4` ("…nobody here keeps more in store than the
 * coming season needs", declared `stores: < 3`). The tail is chosen by the same `stores` reading COMFORTABLE#4 declares:
 * three months or more, as before; under three, the chair's words "…, though little of it is kept for a bad year."
 *   C:dp-thorp-2 (surplus, 1.7 months in household stores): the low side.
 *   C:dp-town-3 (surplus, 6.1 months): the control, as before. RE-KEYED 2026-12-22 (RUN 2, the law of the seat and the names re-dealt every
 *   birth): dp-town-10 grows no surplus now and no town of the survey's table does; the first town of the C corpus (born of its size
 *   alone, as every row of that plan is) with a surplus and three months or more.
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { storesMonthsOf } from '../../src/domain/facts/storesMonths.js';
import { growsMoreThanEatsOf } from '../../src/domain/facts/growsMoreThanEats.js';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';

const KEPT = ', with some to put by against a bad year.';
const LITTLE = ', though little of it is kept for a bad year.';

afterEach(() => cleanup());

const born = (seed) => {
  const row = TOWNS.find((t) => t.plan === 'C' && t.seed === seed) || { seed, config: { settType: seed.split('-')[1] } };
  const b = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  return withPublicProse(b, composePublicProse(b));
};
const economicsText = (s) => {
  const { container, unmount } = render(<EconomicsTab economicState={s.economicState} settlement={s} narrativeNote={null} />);
  const text = container.textContent || '';
  unmount();
  return text;
};

describe('S-D F1: the Economics food tail reads the stores', () => {
  /** @type {any} */ let low; /** @type {any} */ let high;
  beforeAll(async () => { await loadGenerationLawPayloads(); low = born('dp-thorp-2'); high = born('dp-town-3'); }, 180000);

  it('NOT VACUOUS: both towns grow more than they eat; one holds under three months, the other more', () => {
    expect(growsMoreThanEatsOf(low)).toBe(true);
    expect(growsMoreThanEatsOf(high)).toBe(true);
    expect(storesMonthsOf(low)).toBeLessThan(3);
    expect(storesMonthsOf(high)).toBeGreaterThanOrEqual(3);
  });

  it('under three months in store: the tail says little of it is kept', () => {
    const text = economicsText(low);
    expect(text).toContain(`${low.name} grows`);
    expect(text).toContain(LITTLE);
    expect(text).not.toContain(KEPT); // anchored: the control below prints KEPT on the other side of the same reading
  });

  it('three months or more: the tail is as before (the control)', () => {
    const text = economicsText(high);
    expect(text).toContain(KEPT);
    expect(text).not.toContain(LITTLE); // anchored: the low side above prints LITTLE
  });
});
