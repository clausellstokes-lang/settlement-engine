/** @vitest-environment jsdom */
/**
 * homeForgeAtOnce.test.jsx: THE HOME PAGE'S ONE PRESS (the owner, 2026-12-21: "the home page's button forges at once. One
 * press, not two."). Signed out, the home page's "Forge your first settlement" asks for the forge and opens the Forge page;
 * the Forge page takes the intent once on arrival and its hero answers by calling its own forge door, once. The intent is
 * spent by that one arrival. A spent day, a kept draft and a signed-in reader get the Forge page as it was.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
const funnel = vi.hoisted(() => ({ anonGenerationCompleted: vi.fn(), homepageView: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: new Proxy(funnel, { get: (t, k) => (k in t ? t[k] : () => {}) }),
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
const cap = vi.hoisted(() => ({ atCap: false }));
vi.mock('../../src/lib/anonGenCounter.js', async (importOriginal) => ({
  ...(await importOriginal()),
  anonAtCap: () => cap.atCap,
}));
const S = vi.hoisted(() => ({ state: null }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(S.state);
  useStore.getState = () => S.state;
  useStore.setState = () => {};
  useStore.subscribe = () => () => {};
  return { useStore };
});

import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import HomeLanding from '../../src/components/HomeLanding.jsx';
import { requestForgeAtOnce, takeForgeAtOnce } from '../../src/lib/forgeAtOnce.js';
import { REFUSAL_SURFACES } from '../../src/lib/refusalReasons.js';
import { t } from '../../src/copy/index.js';
import { tl } from '../../src/copy/landing.js';

const KEY = 'sf_pending_save_draft';

function state({ tier, user }) {
  return {
    config: { ...DEFAULT_CONFIG }, updateConfig: vi.fn(), settlement: null, wizardMode: null, setWizardMode: vi.fn(),
    setWizardStep: vi.fn(), setSelectedSettlementId: vi.fn(),
    auth: { tier, role: 'user', user, displayName: user ? 'Wanderer' : undefined },
    canSave: () => tier !== 'anon', canUseCustomContent: () => tier !== 'anon', getCustomContentCount: () => 0,
    canCustomizePreGeneration: () => tier !== 'anon', isTierAllowed: () => true, lastSeed: null, lastRefusal: null,
    clearRefusal: vi.fn(), generateSettlement: vi.fn(() => Promise.resolve({ name: 'x', tier: 'town' })),
    setRandomSliderMode: vi.fn(), setCustomSlidersExplicit: vi.fn(), randomSliderMode: false, customSlidersExplicit: false,
    campaigns: [], customContent: {}, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
    resetAllToggles: vi.fn(), clearLoadedFromSave: vi.fn(), clearNeighbour: vi.fn(), clearSettlement: vi.fn(),
    pipelineRevealActive: false, dismissPipelineReveal: vi.fn(),
  };
}
const VISITOR = { tier: 'anon', user: null };
const MEMBER = { tier: 'free', user: { id: 'u1' } };
const arrive = () => render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);

beforeEach(() => { localStorage.clear(); cap.atCap = false; funnel.anonGenerationCompleted.mockClear(); takeForgeAtOnce(); });
afterEach(() => cleanup());

describe('the intent is one-time and in memory', () => {
  test('taken once for one request, then false; false with no request', () => {
    expect(takeForgeAtOnce()).toBe(false);
    requestForgeAtOnce();
    expect(takeForgeAtOnce()).toBe(true);
    expect(takeForgeAtOnce()).toBe(false);
  });
  test('an intent never taken lapses on its own', () => {
    const now = vi.spyOn(Date, 'now');
    now.mockReturnValue(1_000_000);
    requestForgeAtOnce();
    now.mockReturnValue(1_000_000 + 60_000);
    expect(takeForgeAtOnce()).toBe(false);
    now.mockRestore();
  });
});

describe('the home page\'s press', () => {
  test('signed out: opens the Forge page and asks for the forge once', () => {
    const onNavigate = vi.fn();
    render(<HomeLanding isMobile signedIn={false} onNavigate={onNavigate} onSignIn={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Forge your first settlement' }));
    expect(onNavigate).toHaveBeenCalledWith('generate');
    expect(takeForgeAtOnce()).toBe(true);
  });
  test('signed in: opens the Forge page and asks for nothing', () => {
    const onNavigate = vi.fn();
    render(<HomeLanding isMobile signedIn onNavigate={onNavigate} onSignIn={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: tl('hero.ctaMember') }));
    expect(onNavigate).toHaveBeenCalledWith('generate');
    expect(takeForgeAtOnce()).toBe(false);
  });
});

describe('the Forge page on arrival', () => {
  test('(a) a visitor under the cap with no draft: the intent forges the town once, through the hero\'s own door', async () => {
    S.state = state(VISITOR);
    requestForgeAtOnce();
    arrive();
    await waitFor(() => expect(S.state.generateSettlement).toHaveBeenCalledTimes(1));
    expect(S.state.generateSettlement).toHaveBeenCalledWith(undefined, { at: REFUSAL_SURFACES.HOME_HERO });
    expect(S.state.updateConfig).toHaveBeenCalledWith({ settType: 'town' });
    await waitFor(() => expect(funnel.anonGenerationCompleted).toHaveBeenCalledTimes(1));
  });

  test('(f) it is the same door as the Forge page\'s own button: the same call, the same one event', async () => {
    S.state = state(VISITOR);
    arrive();
    fireEvent.click(screen.getByRole('button', { name: t('hero.v2.headline') }));
    await waitFor(() => expect(S.state.generateSettlement).toHaveBeenCalledTimes(1));
    const viaButton = S.state.generateSettlement.mock.calls[0];
    await waitFor(() => expect(funnel.anonGenerationCompleted).toHaveBeenCalledTimes(1));
    cleanup(); funnel.anonGenerationCompleted.mockClear();
    S.state = state(VISITOR);
    requestForgeAtOnce();
    arrive();
    await waitFor(() => expect(S.state.generateSettlement).toHaveBeenCalledTimes(1));
    expect(S.state.generateSettlement.mock.calls[0]).toEqual(viaButton);
    await waitFor(() => expect(funnel.anonGenerationCompleted).toHaveBeenCalledTimes(1));
  });

  test('(b) the day\'s town already forged: the Forge page says so and forges nothing', async () => {
    cap.atCap = true;
    S.state = state(VISITOR);
    requestForgeAtOnce();
    arrive();
    expect(screen.getByText(t('hero.anonCap.spent'))).toBeTruthy();
    await new Promise((r) => setTimeout(r, 20));
    expect(S.state.generateSettlement).not.toHaveBeenCalled();
    expect(takeForgeAtOnce(), 'the intent was spent by the arrival').toBe(false);
  });

  // set to the new truth on 2026-12-25: the copy of an interrupted save is its owner's alone (lib/pendingSaveDraft.js), so a visitor is not shown
  // it and it keeps nobody from forging; until then the page showed it to whoever came
  test('(c) a copy another account left: the visitor is not shown it, the town is forged, and the copy stays its owner\'s', async () => {
    const draft = JSON.stringify({ settlement: { name: 'Mossgate' }, name: 'Mossgate', tier: 'town', owner: 'u9', savedAt: Date.now() });
    localStorage.setItem(KEY, draft);
    S.state = state(VISITOR);
    requestForgeAtOnce();
    const { container } = arrive();
    expect(container.querySelector('[role="note"]')).toBeNull();
    await vi.waitFor(() => expect(S.state.generateSettlement).toHaveBeenCalledTimes(1));
    expect(localStorage.getItem(KEY)).toBe(draft);
  });

  test('(d) signed in: no intent was made, so the Forge page forges nothing', async () => {
    S.state = state(MEMBER);
    arrive();
    await new Promise((r) => setTimeout(r, 20));
    expect(S.state.generateSettlement).not.toHaveBeenCalled();
  });

  test('(d) even an intent that reaches a signed-in reader forges nothing', async () => {
    S.state = state(MEMBER);
    requestForgeAtOnce();
    arrive();
    await new Promise((r) => setTimeout(r, 20));
    expect(S.state.generateSettlement).not.toHaveBeenCalled();
  });

  test('(e) the intent is spent: arriving again (a reload, Back, the top bar) forges nothing', async () => {
    S.state = state(VISITOR);
    requestForgeAtOnce();
    arrive();
    await waitFor(() => expect(S.state.generateSettlement).toHaveBeenCalledTimes(1));
    cleanup();
    S.state = state(VISITOR);
    arrive();
    await new Promise((r) => setTimeout(r, 20));
    expect(S.state.generateSettlement).not.toHaveBeenCalled();
  });
});
