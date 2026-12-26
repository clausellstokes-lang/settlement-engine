/**
 * THE BOOKMARK'S LIST STATES NO PRICE OF AN ENHANCEMENT (NEW WORDS 6, rows 455 and 456, HELD: a price shown is the price charged). Until
 * 2026-12-26 the list quoted the price of the model chosen in the account. The price is the server's now and each settlement has its own, so the
 * list says none, whatever an account had chosen, and the page "Enhancement" hands its own to the line (tests/ui/bookmarkPriceOfModel.test.jsx).
 */
import { describe, it, expect } from 'vitest';
import { computeItems } from '../../src/components/settlement/NextActionRail.jsx';
import { AI_MODEL_OPTIONS } from '../../src/config/pricing.js';

const lines = (/** @type {any} */ over) => computeItems(/** @type {any} */ ({ phase: 'draft', eventCount: 0, simulated: false, settlement: {}, save: { id: 's' },
  handlers: { onPolishAi() {}, onRegenerateAi() {} }, ...over }));

describe('the price beside "Enhance"', () => {
  it('is not guessed by the list, whatever model an account had chosen', () => {
    expect(AI_MODEL_OPTIONS.length).toBeGreaterThan(1);
    for (const { key: model } of AI_MODEL_OPTIONS) {
      const first = lines({ narrated: false, modelPreference: model }).find((/** @type {any} */ i) => i.id === 'polish');
      const again = lines({ narrated: true, modelPreference: model }).find((/** @type {any} */ i) => i.id === 'regenerate');
      for (const line of [first, again]) {
        expect(line.label).toBe('Enhance');
        expect(line.hint ?? null).toBeNull();
      }
    }
  });
});
