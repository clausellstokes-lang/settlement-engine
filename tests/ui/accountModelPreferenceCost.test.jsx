/** @vitest-environment jsdom */
/**
 * accountModelPreferenceCost.test.jsx (NEW WORDS 13, row 955): each AI model the Account offers says what a narration costs on it, and the
 * figure is the price list's own: Pricing says "5 credits, or 2 on a fast model", and nothing said which those are.
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import AccountModelPreferenceField from '../../src/components/account/AccountModelPreferenceField.jsx';
import { AI_MODEL_OPTIONS, _clearLiveAiPricing, getAiCostForModel, isFastModelPreference } from '../../src/config/pricing.js';

// The list is drawn once purchases open (2026-12-25), so it is read with them open.
beforeEach(() => vi.stubEnv('VITE_PURCHASES_OPEN', 'true'));
afterEach(() => { cleanup(); _clearLiveAiPricing(); vi.unstubAllEnvs(); });

test('every choice carries its own figure, the fast ones the lower', () => {
  render(<AccountModelPreferenceField modelPreference={AI_MODEL_OPTIONS[0].key} setModelPreference={() => {}} />);
  const printed = screen.getAllByRole('option').map((o) => o.textContent);
  expect(printed).toEqual(AI_MODEL_OPTIONS.map((o) => `${o.label}: ${getAiCostForModel('narrative', o.key)} credits a narration`));
  const cost = (/** @type {boolean} */ fast) => getAiCostForModel('narrative', AI_MODEL_OPTIONS.filter((o) => isFastModelPreference(o.key) === fast)[0].key);
  expect(cost(true)).toBeLessThan(cost(false));
  expect(printed[0]).toMatch(/: 5 credits a narration$/);
});
