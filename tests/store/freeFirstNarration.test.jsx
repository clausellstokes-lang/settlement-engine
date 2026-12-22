/** @vitest-environment jsdom */
/**
 * freeFirstNarration.test.jsx: THE FREE FIRST NARRATION (MEND 2 (D), HELD: money).
 *
 * The Terms promise it and the server grants it (118: once an account, on a standard model), while the page refused first
 * whoever held fewer credits than its price. The page's refusal gives way on the server's own mark alone, and the line
 * beside the press says so in the price's place. The server stays the judge.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';

const mark = { row: /** @type {any} */ (null), error: /** @type {any} */ (null), reads: /** @type {any[]} */ ([]), during: () => {} };
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    from: (/** @type {string} */ table) => ({ select: (/** @type {string} */ cols) => ({ eq: (/** @type {string} */ k, /** @type {any} */ v) => ({
      maybeSingle: async () => { mark.reads.push([table, cols, k, v]); mark.during(); return { data: mark.row, error: mark.error }; } }) }) }),
    auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), getSession: async () => ({ data: { session: null } }) },
    rpc: async () => ({ data: null, error: null }),
  },
}));
vi.mock('../../src/lib/ai.js', () => ({ generateNarrative: vi.fn(async () => { throw new Error('the transport was reached'); }) }));

import { generateNarrative } from '../../src/lib/ai.js';
import { useStore } from '../../src/store/index.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import { AI_MODEL_OPTIONS } from '../../src/config/pricing.js';

const FAST = AI_MODEL_OPTIONS.find((m) => m.costTier === 'fast')?.key;
const UNUSED = { free_narrative_claimed_at: null };
const USED = { free_narrative_claimed_at: '2026-12-01T00:00:00.000Z' };
const FREE = 'Your first narration is free.';
const auth = (/** @type {any} */ extra = {}) => ({ ...useStore.getState().auth, user: { id: 'u-1', email: 'x@example.test' }, tier: 'free', role: 'user', modelPreference: null, ...extra });

beforeAll(() => preloadCampaignRuntimeForStore(useStore));
beforeEach(() => {
  vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
  if (!window.matchMedia) window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  Object.assign(mark, { row: UNUSED, error: null, reads: [], during: () => {} });
  vi.mocked(generateNarrative).mockClear();
  useStore.setState({ auth: auth(), settlement: /** @type {any} */ ({ id: 's', name: 'Quillmere' }), activeSaveId: 'save-1',
    savedSettlements: [{ id: 'save-1', name: 'Quillmere', aiData: {} }], creditBalance: 0, aiLoading: false, aiError: null, aiSettlement: null, aiDailyLife: null });
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const press = () => useStore.getState().requestNarrative('save-1');
const refused = () => /^You need \d+ credits? for this\. You have \d+\.$/.test(String(useStore.getState().aiError));

describe('the page does not refuse what the server grants', () => {
  test('no credits, the free one unused, a standard model: the press reaches the server', async () => {
    await press();
    expect(refused()).toBe(false);
    expect(generateNarrative).toHaveBeenCalledTimes(1);
    expect(mark.reads).toEqual([['profiles', 'free_narrative_claimed_at', 'id', 'u-1']]);
  });

  for (const [why, set] of /** @type {[string, () => void][]} */ ([
    ['the free one is used', () => { mark.row = USED; }],
    ['the mark cannot be read', () => { mark.error = { message: 'no' }; mark.row = null; }],
    ['the account has no row', () => { mark.row = null; }],
    ['the model is a fast one', () => { useStore.setState({ auth: auth({ modelPreference: FAST }) }); }],
    ['nobody is signed in', () => { useStore.setState({ auth: auth({ user: null }) }); }],
  ])) {
    test(`${why}: refused as today, in today's words, and the server is not asked`, async () => {
      expect(typeof FAST).toBe('string');
      set();
      await press();
      expect(refused()).toBe(true);
      expect(generateNarrative).not.toHaveBeenCalled();
    });
  }

  test('enough credits: the mark is not asked and the press goes as today', async () => {
    useStore.setState({ creditBalance: 1000 });
    await press();
    expect(mark.reads).toHaveLength(0);
    expect(generateNarrative).toHaveBeenCalledTimes(1);
  });

  test('another settlement stands on the page once the mark is read: nothing is narrated and nothing is said', async () => {
    mark.during = () => { useStore.setState({ settlement: /** @type {any} */ ({ id: 't', name: 'Otherwhere' }) }); };
    await press();
    expect(generateNarrative).not.toHaveBeenCalled();
    expect(useStore.getState().aiError).toBeNull();
  });
});

describe('the line beside the press', () => {
  const line = (/** @type {any} */ handlers) => {
    const { container } = render(<DossierRail name="History" settlement={{ name: 'Quillmere' }} save={{ id: 'save-1' }} handlers={handlers}><p>page</p></DossierRail>);
    return () => /** @type {HTMLElement} */ (container.querySelector('.lk-dr__actions')).textContent || '';
  };

  test('the free one unused: the sentence in the price\'s place; used: the price', async () => {
    const read = line({ onPolishAi: vi.fn() });
    await waitFor(() => expect(read()).toContain(FREE));
    expect(read()).toContain('Narrate with AI');
    expect(read()).not.toMatch(/\d+ credits/); // anchored: the same line is found to offer the narration above
    cleanup();
    mark.row = USED;
    const read2 = line({ onPolishAi: vi.fn() });
    await act(async () => { await new Promise((r) => { setTimeout(r, 20); }); });
    expect(read2()).toMatch(/\d+ credits/);
    expect(read2()).not.toContain(FREE); // anchored: the same line is found to show a credit price on the line above
  });

  test('a fast model, or a staff account: the price, and the mark is not asked', async () => {
    for (const extra of [{ modelPreference: FAST }, { role: 'developer' }]) {
      useStore.setState({ auth: auth(extra) });
      const read = line({ onPolishAi: vi.fn() });
      await act(async () => { await new Promise((r) => { setTimeout(r, 20); }); });
      expect(read(), JSON.stringify(extra)).toMatch(/\d+ credits/);
      expect(mark.reads).toHaveLength(0);
      cleanup();
    }
  });
});
