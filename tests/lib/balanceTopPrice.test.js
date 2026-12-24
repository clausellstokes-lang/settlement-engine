// @vitest-environment node
/**
 * THE HIGHEST PRICE OF A SETTLEMENT, by its code: one for every step a price can stand at, and "less" where every price is below the usual.
 */
import { expect, test, vi } from 'vitest';

const at = vi.hoisted(() => ({ steps: /** @type {string[]} */ ([]) }));
vi.mock('../../src/domain/display/priceShown.js', async (importOriginal) => ({ ...(await importOriginal()), pricesShownOf: () => (/** @type {any} */ row) => row.step }));
vi.mock('../../src/domain/display/townOffers.js', async (importOriginal) => ({ ...(await importOriginal()), servicesShownOf: () => ({ any: at.steps.map((step) => ({ step })) }) }));
vi.mock('../../src/domain/fortune/fortuneLaw.js', async (importOriginal) => ({ ...(await importOriginal()), hasGoodsAccount: () => true }));

import { balanceOf } from '../../src/lib/balanceCodes.js';

test.each([
  [['half'], 'less'], [['half', 'quarter_less'], 'less'], [['half', 'usual'], 'usual'], [['usual', 'quarter_more'], 'quarter_more'],
  [['half_more', 'quarter_less'], 'half_more'], [['double'], 'double'], [['triple', 'half'], 'triple'],
])('prices at %j: %s', (steps, code) => {
  at.steps = steps;
  expect(balanceOf({})?.top_price).toBe(code);
});
