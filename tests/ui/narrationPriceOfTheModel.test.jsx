/** @vitest-environment jsdom */
/**
 * narrationPriceOfTheModel.test.jsx: THE PRICE SHOWN IS THE PRICE CHARGED (MEND 2 (E), HELD: money).
 * The narration's two lines in the bookmark printed the standard model's price whatever model the account uses; the charge
 * reads the account's own (store/aiSlice.js: getAiCostForModel). Every model the account can choose is read here.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { useStore } from '../../src/store/index.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { AI_MODEL_OPTIONS, getAiCostForModel } from '../../src/config/pricing.js';

beforeEach(() => {
  vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
  if (!window.matchMedia) window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const lineOf = (/** @type {string|null} */ modelPreference, /** @type {any} */ handlers, /** @type {any} */ aiData = {}) => {
  useStore.setState({ auth: { ...useStore.getState().auth, user: null, tier: 'free', modelPreference }, aiSettlement: null, aiDailyLife: null, aiLoading: false });
  const { container } = render(<DossierRail name="History" settlement={{ name: 'Quillmere' }} save={{ id: 's1', aiData }} handlers={handlers}><p>page</p></DossierRail>);
  const text = /** @type {HTMLElement} */ (container.querySelector('.lk-dr__actions')).textContent || '';
  cleanup();
  return text;
};

describe('the narration\'s price in the bookmark', () => {
  test('the options really do differ in price (the case is not vacuous)', () => {
    expect(new Set(AI_MODEL_OPTIONS.map((m) => getAiCostForModel('narrative', m.key))).size).toBeGreaterThan(1);
  });
  test('"Narrate with AI" and "Narrate again" print the price the charge reads, for every model and for none chosen', () => {
    for (const key of [null, ...AI_MODEL_OPTIONS.map((m) => m.key)]) {
      const price = `${getAiCostForModel('narrative', key)} credits`;
      const first = lineOf(key, { onPolishAi: vi.fn() });
      expect(first, String(key)).toContain('Narrate with AI');
      expect(first, String(key)).toContain(price);
      const again = lineOf(key, { onRegenerateAi: vi.fn() }, { aiSettlement: { name: 'Quillmere' } });
      expect(again, String(key)).toContain('Narrate again');
      expect(again, String(key)).toContain(price);
    }
  });
});
