/** @vitest-environment jsdom */
/**
 * freeFirstNarration.test.jsx: NO ENHANCEMENT IS FREE (the owner, 2026-12-26: "There should be no free enhancement"). RE-AIMED: was MEND 2 (D), the
 * free first narration. The page asks for no mark of one; whoever has too few credits for the price that was quoted is refused in one sentence, and
 * the server is not asked; whoever has enough is let through. The line beside the press shows what the page "Enhancement" hands it.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';

const mark = { row: /** @type {any} */ (null), error: /** @type {any} */ (null), reads: /** @type {any[]} */ ([]) };
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    from: (/** @type {string} */ table) => ({ select: (/** @type {string} */ cols) => ({ eq: (/** @type {string} */ k, /** @type {any} */ v) => ({
      maybeSingle: async () => { mark.reads.push([table, cols, k, v]); return { data: mark.row, error: mark.error }; } }) }) }),
    auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), getSession: async () => ({ data: { session: null } }) },
    rpc: async () => ({ data: null, error: null }),
  },
}));
vi.mock('../../src/lib/ai.js', () => ({ generateNarrative: vi.fn(async () => { throw new Error('the transport was reached'); }) }));

import { generateNarrative } from '../../src/lib/ai.js';
import { useStore } from '../../src/store/index.js';
import { tellLine } from '../../src/store/enhanceDesk.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import { AI_MODEL_OPTIONS } from '../../src/config/pricing.js';

const FAST = AI_MODEL_OPTIONS.find((m) => m.costTier === 'fast')?.key;
const UNUSED = { free_narrative_claimed_at: null };
const USED = { free_narrative_claimed_at: '2026-12-01T00:00:00.000Z' };
const auth = (/** @type {any} */ extra = {}) => ({ ...useStore.getState().auth, user: { id: 'u-1', email: 'x@example.test' }, tier: 'free', role: 'user', modelPreference: null, ...extra });

beforeAll(() => preloadCampaignRuntimeForStore(useStore));
beforeEach(() => {
  vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
  if (!window.matchMedia) window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  Object.assign(mark, { row: UNUSED, error: null, reads: [] });
  vi.mocked(generateNarrative).mockClear();
  useStore.setState({ auth: auth(), settlement: /** @type {any} */ ({ id: 's', name: 'Quillmere' }), activeSaveId: 'save-1',
    savedSettlements: [{ id: 'save-1', name: 'Quillmere', aiData: {} }], creditBalance: 0, aiLoading: false, aiError: null, aiSettlement: null, aiDailyLife: null });
});
afterEach(() => { cleanup(); act(() => tellLine(null)); vi.unstubAllEnvs(); });

const press = () => useStore.getState().requestNarrative('save-1', { choice: 'fine', quotedCredits: 12 });
const refused = () => /^You need \d+ credits? for this\. You have \d+\.$/.test(String(useStore.getState().aiError));

describe('the page refuses whoever has too few credits, first enhancement or not', () => {
  test('too few credits: refused in one sentence, the server is not asked, and no mark of a free one is read', async () => {
    const through = [];
    for (const [why, set] of /** @type {[string, () => void][]} */ ([
      ['none was ever ordered', () => {}],
      ['one was', () => { mark.row = USED; }],
      ['the account has no row', () => { mark.row = null; }],
      ['the model is a fast one', () => { useStore.setState({ auth: auth({ modelPreference: FAST }) }); }],
      ['nobody is signed in', () => { useStore.setState({ auth: auth({ user: null }) }); }],
    ])) {
      useStore.setState({ auth: auth(), aiError: null });
      mark.row = UNUSED;
      set();
      await press();
      if (!refused() || vi.mocked(generateNarrative).mock.calls.length || mark.reads.length) through.push(why);
    }
    expect(through).toEqual([]);
  });

  test('enough credits: the mark is not asked and the press goes as today', async () => {
    useStore.setState({ creditBalance: 1000 });
    await press();
    expect(mark.reads).toHaveLength(0);
    expect(generateNarrative).toHaveBeenCalledTimes(1);
  });

  test('another settlement stands on the page before the run has begun: nothing is sent and nothing is said', async () => {
    useStore.setState({ creditBalance: 1000 });
    const run = press();
    useStore.setState({ activeSaveId: 'save-2', settlement: /** @type {any} */ ({ id: 't', name: 'Otherwhere' }) });
    await run;
    expect(generateNarrative).not.toHaveBeenCalled();
    expect(useStore.getState().aiError).toBeNull();
  });
});

describe('the line beside the press', () => {
  const line = (/** @type {any} */ handlers) => {
    const { container } = render(<DossierRail name="History" settlement={{ name: 'Quillmere' }} save={{ id: 'save-1' }} handlers={handlers}><p>page</p></DossierRail>);
    return () => /** @type {HTMLElement} */ (container.querySelector('.lk-dr__actions')).textContent || '';
  };

  // RE-AIMED (the owner's order of 2026-12-26): the page "Enhancement" hands the bookmark what it shows. The line works out no price of its own.
  test('the page\'s price beside the press, and never the word "Free"', async () => {
    const press = vi.fn();
    act(() => tellLine({ saveId: 'save-1', price: '6 credits', ready: true, press }));
    const read = line({ onPolishAi: vi.fn() });
    expect(read()).toContain('Enhance');
    expect(read()).toMatch(/6 credits/);
    expect(read()).not.toMatch(/free/i); // anchored: the same line is found to show a credit price on the line above
  });

  test('on any other page, for every kind of account: the word alone, and the mark is not asked', async () => {
    for (const extra of [{}, { modelPreference: FAST }, { role: 'developer' }]) {
      useStore.setState({ auth: auth(extra) });
      const read = line({ onPolishAi: vi.fn() });
      await act(async () => { await new Promise((r) => { setTimeout(r, 20); }); });
      expect(read(), JSON.stringify(extra)).toContain('Enhance');
      expect(read(), JSON.stringify(extra)).not.toMatch(/credits|[Ff]ree/); // anchored: the same line is found to offer the enhancement above
      expect(mark.reads).toHaveLength(0);
      cleanup();
    }
  });
});
