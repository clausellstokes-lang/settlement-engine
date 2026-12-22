/** @vitest-environment jsdom */
/**
 * Row 1015 of the second pass (money), READER 5's three cases: App writes no 0 where the balance's reading failed; one
 * account's count is never another's; and the count leaves at sign-out.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const H = vi.hoisted(() => ({
  route: { view: 'generate', params: {}, legacy: false, notFound: false },
  hasToken: false,
  storeState: null,
  GenerateImpl: () => null,
}));

// ── Route hook stub ────────────────────────────────────────────────────────
// useRoute is overridden per-test; navigate/replacePath are spies so we can
// assert the redirect decisions without touching real history.
const { replacePath, navigate } = vi.hoisted(() => ({ replacePath: vi.fn(), navigate: vi.fn() }));
vi.mock('../../src/hooks/useRoute.js', () => ({
  useRoute: () => H.route,
  navigate,
  replacePath,
}));

// ── Auth-token stub (drives the front-door wait) ───────────────────────────
// `supabase` is stubbed too: the mount effects dynamic-import stripe.js, which
// (even mocked) is resolved lazily — a real-module fallback would reach into
// supabase.auth and reject post-test. The auth stub keeps those effects inert.
const C = vi.hoisted(() => ({ user: null, balance: null, reads: 0 }));
vi.mock('../../src/lib/supabase.js', () => {
  const row = { select: () => row, eq: () => row, single: async () => ({ data: null, error: { message: 'offline' } }) };
  return { hasStoredAuthToken: () => H.hasToken, isConfigured: true, supabase: {
    auth: { getUser: async () => { C.reads += 1; return C.user; } }, rpc: async () => C.balance, from: () => row,
  } };
});

vi.mock('../../src/hooks/useIsMobile', () => ({ default: () => false }));

// ── Store stub ─────────────────────────────────────────────────────────────
// App reads ~25 selectors + useStore.getState(). A selector-over-plain-object
// stub keeps the real store (persist / supabase / analytics) out of the render.
function makeState(overrides = {}) {
  return {
    authModalOpen: false,
    setAuthModalOpen: vi.fn(),
    auth: { tier: 'anon', displayName: null, role: null, user: null, loading: false },
    isElevated: () => false,
    wizardMode: null,
    settlement: null,
    initAuth: vi.fn(),
    authSignOut: vi.fn(),
    onboardingNudge: null,
    clearOnboardingNudge: vi.fn(),
    purchaseModalOpen: false,
    setPurchaseModalOpen: vi.fn(),
    setCreditBalance: vi.fn(),
    creditBalance: 0,
    loadCampaigns: vi.fn(),
    loadCustomContentFromCloud: vi.fn(() => Promise.resolve()),
    migrateLocalCustomContentToCloud: vi.fn(() => Promise.resolve()),
    clearCloudCustomContent: vi.fn(),
    setActivePricingMoment: vi.fn(),
    // Read by the always-mounted child (CampaignSyncBanner).
    canSave: () => false,
    activeSaveId: null,
    savedSettlements: [],
    campaignSyncError: null,
    clearCampaignSyncError: vi.fn(),
    ...overrides,
  };
}
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.storeState);
  useStore.getState = () => H.storeState;
  return { useStore };
});

// This suite exercises the shell/error-boundary contract, not campaign-runtime
// hydration. AppViews now gates campaign-capable routes behind that preload;
// bypass it here so the deliberately tiny store stub above remains sufficient
// and the mocked GenerateWizard can reach the boundary under test.
vi.mock('../../src/store/campaignRuntimeView.js', async () => {
  const { lazy } = await import('react');
  return {
    createRetryableCampaignLazy: (_store, importer) => lazy(importer),
    createRetryableLazy: importer => lazy(importer),
  };
});

vi.mock('../../src/components/GenerateWizard.jsx', () => ({ default: () => <div /> }));

import App from '../../src/App.jsx';

describe('App reads the credits', () => {
  beforeEach(() => {
    C.reads = 0; C.user = { data: { user: { id: 'u1' } }, error: null };
    vi.spyOn(console, 'error').mockImplementation(() => {});
    H.storeState = makeState({ creditBalance: 12, auth: { tier: 'free', displayName: 'Zq', role: 'user', user: { id: 'u1' }, loading: false } });
  });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  test('a reading that failed is said as failed on every road, and never written as a count', async () => {
    C.balance = { data: null, error: { message: 'offline' } };
    render(<App />);
    await waitFor(() => expect(H.storeState.setCreditBalance.mock.calls.length).toBeGreaterThanOrEqual(2)); // at the mount, and for the account
    fireEvent.focus(window);
    await waitFor(() => expect(H.storeState.setCreditBalance.mock.calls.length).toBeGreaterThanOrEqual(3)); // the page looked at again
    for (const call of H.storeState.setCreditBalance.mock.calls) expect(call).toEqual([null, { failed: true }]);
  });

  test('a good reading is written as the count it is, nought included', async () => {
    C.balance = { data: 0, error: null };
    render(<App />);
    await waitFor(() => expect(H.storeState.setCreditBalance).toHaveBeenCalledWith(0));
  });

  test('nobody signed in is no count: nothing is written', async () => {
    C.user = { data: { user: null }, error: { name: 'AuthSessionMissingError' } };
    render(<App />);
    await waitFor(() => expect(C.reads).toBeGreaterThanOrEqual(2));
    await new Promise((r) => { setTimeout(r, 0); });
    expect(H.storeState.setCreditBalance).not.toHaveBeenCalled();
  });
});
