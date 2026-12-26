/** @vitest-environment jsdom */
/**
 * bookmarkPriceOfModel.test.jsx: THE BOOKMARK QUOTES THE PRICE OF WHAT IS CHOSEN, DRAWN (rows 455 and 456, HELD). The choice stands on the
 * page "Enhancement" since the owner's order of 2026-12-26: while that page is open the line says the price that the page shows and opens the
 * same order; on every other page it says no price and leads to the page. It asks no question of its own any more: the order does.
 */
import React, { act } from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { useStore } from '../../src/store/index.js';
import { tellLine } from '../../src/store/enhanceDesk.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';

beforeAll(() => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  window.HTMLElement.prototype.scrollIntoView = function () {};
});
afterEach(() => { cleanup(); act(() => tellLine(null)); vi.unstubAllEnvs(); });

const handlers = { onRegenerateAi: vi.fn(), onPolishAi: vi.fn() };
async function rail({ narrated, told = null, open = true }) {
  vi.stubEnv('VITE_PURCHASES_OPEN', open ? 'true' : '');
  handlers.onRegenerateAi.mockClear(); handlers.onPolishAi.mockClear();
  useStore.setState({ phase: 'draft', eventLog: [], aiSettlement: null, aiDailyLife: null, aiLoading: false, aiRegenerating: false,
    isElevated: () => false, canExport: () => true, dossierEntitlements: {} });
  act(() => tellLine(told));
  await act(async () => { render(<DossierRail name="Hand" settlement={{ name: 'Dunham', tier: 'town', population: 2400, config: {} }} canEdit
    save={{ id: 'p-save', name: 'Dunham', aiData: narrated ? { aiSettlement: { thesis: 'x' } } : {} }} handlers={handlers}><div className="lk-page" /></DossierRail>); });
  return [...document.querySelectorAll('.lk-dr .lk-dr__act')].find((li) => li.textContent.startsWith('Enhance'));
}

describe('the price on the bookmark', () => {
  for (const narrated of [false, true]) {
    test(`${narrated ? 'an enhanced settlement' : 'the first enhancement'}, on any other page: no price, and the press leads to the page`, async () => {
      const line = await rail({ narrated });
      expect(line.textContent).toBe('Enhance');
      await act(async () => { fireEvent.click(line.querySelector('button')); });
      expect(narrated ? handlers.onRegenerateAi : handlers.onPolishAi).toHaveBeenCalledTimes(1);
      expect(line.querySelector('[data-question]')).toBeNull();
    });
    test(`${narrated ? 'an enhanced settlement' : 'the first enhancement'}, on the page itself: the price that the page shows, and the press is the page's own`, async () => {
      const press = vi.fn();
      const line = await rail({ narrated, told: { saveId: 'p-save', price: '12 credits', ready: true, press } });
      expect(line.textContent).toContain('12 credits');
      await act(async () => { fireEvent.click(line.querySelector('button')); });
      expect(press).toHaveBeenCalledTimes(1);
      expect(handlers.onRegenerateAi).not.toHaveBeenCalled();
      expect(handlers.onPolishAi).not.toHaveBeenCalled();
    });
  }
  test('where the enhancement is free, the line says so and names no credits', async () => {
    const line = await rail({ narrated: false, told: { saveId: 'p-save', price: 'Free', ready: true, press: vi.fn() } });
    expect(line.textContent).toContain('Free');
    expect(line.textContent).not.toContain('credits'); // anchored: the same line's own word stands above
  });
  test('another settlement\'s price is never shown, and a price not here yet leaves the line at rest', async () => {
    expect((await rail({ narrated: false, told: { saveId: 'other', price: '12 credits', ready: true, press: vi.fn() } })).textContent).toBe('Enhance');
    cleanup();
    const line = await rail({ narrated: false, told: { saveId: 'p-save', price: null, ready: false, press: vi.fn() } });
    expect(line.querySelector('button').getAttribute('aria-disabled') === 'true' || line.querySelector('button').disabled).toBe(true);
  });
  test('while purchases are closed the line is hidden, on an enhanced settlement too', async () => {
    for (const narrated of [false, true]) { expect(await rail({ narrated, open: false })).toBeUndefined(); cleanup(); }
  });
});
