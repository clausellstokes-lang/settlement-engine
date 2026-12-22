/**
 * THE PRICE OF A NARRATION IS THE PRICE OF THE MODEL CHOSEN IN THE ACCOUNT (NEW WORDS 6, rows 455 and 456, HELD): the bookmark's
 * line and its question quote what the narration is charged at, read from the one place that knows it and typed nowhere.
 */
import { describe, it, expect } from 'vitest';
import { computeItems } from '../../src/components/settlement/NextActionRail.jsx';
import { getAiCostForModel, getAiCost, AI_MODEL_OPTIONS } from '../../src/config/pricing.js';

const FAST = AI_MODEL_OPTIONS.filter((m) => m.costTier === 'fast').map((m) => m.key);

const lines = (/** @type {any} */ over) => computeItems(/** @type {any} */ ({ phase: 'draft', eventCount: 0, simulated: false, settlement: {}, save: { id: 's' },
  handlers: { onPolishAi() {}, onRegenerateAi() {} }, ...over }));

describe('the price beside "Narrate with AI" and "Narrate again"', () => {
  it('is the chosen model\'s, on both lines', () => {
    expect(FAST.length).toBeGreaterThan(0);
    for (const model of FAST) {
      const cost = getAiCostForModel('narrative', model);
      expect(cost).not.toBe(getAiCost('narrative')); // a faster model costs another price, or this case guards nothing
      const priceOf = (/** @type {string} */ f) => getAiCostForModel(f, model);
      expect(lines({ narrated: false, priceOf }).find((/** @type {any} */ i) => i.id === 'polish').hint).toBe(`${cost} credits`);
      expect(lines({ narrated: true, priceOf }).find((/** @type {any} */ i) => i.id === 'regenerate').hint).toContain(`${cost} credits`);
    }
  });
});
