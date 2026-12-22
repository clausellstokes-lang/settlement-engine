/** @vitest-environment jsdom */
/**
 * bookmarkPriceOfModel.test.jsx: THE BOOKMARK QUOTES THE PRICE OF THE MODEL CHOSEN IN THE ACCOUNT, DRAWN (rows 455 and 456, HELD).
 * tests/components/narrationPriceOfModel.test.jsx reads the pure list with a price handed to it; this draws the bookmark itself
 * with a fast model chosen in the store, and reads the price on its line and in the question before a second narration.
 */
import React, { act } from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
const free = vi.hoisted(() => ({ unused: false }));
vi.mock('../../src/lib/freeNarration.js', async (importOriginal) => ({ ...(await importOriginal()), readFreeNarrationUnused: async () => free.unused }));
import { useStore } from '../../src/store/index.js';
import { AI_MODEL_OPTIONS, DEFAULT_MODEL_PREFERENCE } from '../../src/config/pricing.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';

beforeAll(() => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  window.HTMLElement.prototype.scrollIntoView = function () {};
});
afterEach(() => { cleanup(); free.unused = false; vi.unstubAllEnvs(); act(() => { useStore.setState((s) => ({ auth: { ...s.auth, modelPreference: DEFAULT_MODEL_PREFERENCE } })); }); });

const FAST = AI_MODEL_OPTIONS.find((m) => m.costTier === 'fast').key;
async function rail(model, { narrated }) {
  vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
  useStore.setState((s) => ({ auth: { ...s.auth, modelPreference: model }, phase: 'draft', eventLog: [], aiSettlement: null, aiDailyLife: null, aiLoading: false, aiRegenerating: false,
    isElevated: () => false, canExport: () => true, dossierEntitlements: {} }));
  await act(async () => { render(<DossierRail name="Hand" settlement={{ name: 'Dunham', tier: 'town', population: 2400, config: {} }} canEdit
    save={{ id: 'p-save', name: 'Dunham', aiData: narrated ? { aiSettlement: { thesis: 'x' } } : {} }} handlers={{ onRegenerateAi: vi.fn(), onPolishAi: vi.fn() }}><div className="lk-page" /></DossierRail>); });
  const line = [...document.querySelectorAll('.lk-dr .lk-dr__act')].find((li) => li.textContent.startsWith(narrated ? 'Narrate again' : 'Narrate with AI'));
  expect(line, 'the narration\'s line is drawn').toBeTruthy();
  return line;
}

describe('the price on the bookmark', () => {
  test('a fast model chosen: 2 credits on the first narration\'s line', async () => {
    expect((await rail(FAST, { narrated: false })).textContent).toContain('2 credits');
  });
  test('a fast model chosen: 2 credits on "Narrate again" and in its question', async () => {
    const line = await rail(FAST, { narrated: true });
    expect(line.textContent).toContain('2 credits');
    await act(async () => { fireEvent.click(line.querySelector('button')); });
    expect(line.querySelector('[data-question]').textContent).toContain('The narration is replaced, and this spends 2 credits. This cannot be undone.');
  });
  test('the other models: their own price on both, never the fast one\'s', async () => {
    const line = await rail(DEFAULT_MODEL_PREFERENCE, { narrated: true });
    expect(line.textContent).toContain('5 credits');
    await act(async () => { fireEvent.click(line.querySelector('button')); });
    expect(line.querySelector('[data-question]').textContent).toContain('this spends 5 credits.');
    expect(line.textContent).not.toContain('2 credits'); // anchored: the same line says its own price above
  });
  test('where the line says that this narration is free, the question names no price', async () => {
    free.unused = true;
    useStore.setState((s) => ({ auth: { ...s.auth, user: { id: 'u-free' } } }));
    const line = await rail(DEFAULT_MODEL_PREFERENCE, { narrated: true });
    expect(line.textContent).toContain('Your first narration is free.');
    await act(async () => { fireEvent.click(line.querySelector('button')); });
    const asked = line.querySelector('[data-question]').textContent;
    expect(asked).toContain('The narration is replaced. This cannot be undone.');
    expect(asked).not.toContain('credits'); // anchored: the same question's sentence stands above
  });
});
