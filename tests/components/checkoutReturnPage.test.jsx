/**
 * @vitest-environment jsdom
 *
 * checkoutReturnPage.test.jsx: WHERE A SIGNED-IN BUYER COMES BACK TO, AND WHAT THE PAGE SAYS (sheet 7 of the second pass, rows 760
 * and 762; the addresses are create-checkout's, supabase/functions/create-checkout/index.test.ts). Paid for a saved settlement's
 * PDF: that settlement's own page, its line standing until they leave the page. Turned back: the page they started from, and a
 * word that nothing was bought. (The shell's stand-ins are appShellResilience.test.jsx's.)
 */

import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';

// vi.mock factories are hoisted above all top-level `const`s, so every value a
// factory closes over must itself be hoisted. `H` is the shared mutable ref bag
// the tests write to and the factories read from.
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
vi.mock('../../src/lib/supabase.js', () => ({
  hasStoredAuthToken: () => H.hasToken,
  isConfigured: false,
  supabase: { auth: { getUser: () => Promise.resolve({ data: { user: null } }) } },
}));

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

// the return address is read by the real reader (lib/stripe.js :: checkCheckoutResult); no balance is asked of a server
vi.mock('../../src/lib/stripe.js', async (importOriginal) => ({ ...(await importOriginal()), fetchCreditBalance: () => Promise.resolve(0),
  verifyCheckoutSession: () => Promise.resolve({ verified: true, product: 'single_dossier' }) }));
// the right this very payment wrote is there at the first question (the wait itself: paidBuyerReturn.test.jsx)
vi.mock('../../src/lib/dossierEntitlements.js', async (importOriginal) => ({ ...(await importOriginal()), fetchPaidDossierSaveId: () => Promise.resolve('save_1') }));
vi.mock('../../src/lib/creditLedger.js', () => ({ fetchCreditBalanceFromLedger: () => Promise.resolve(0) }));

// ── Lazy view stubs ────────────────────────────────────────────────────────
// The default `generate` view. Overridable per-test (e.g. to throw).
vi.mock('../../src/components/GenerateWizard.jsx', () => ({
  default: (props) => H.GenerateImpl(props),
}));

import App from '../../src/App.jsx';
import { clearPendingDossier, stashPendingDossier } from '../../src/lib/pendingDossier.js';


const PAID = 'Your dossier PDF is unlocked. You find it under GM’s Tab, then Exports.';
const CANCELLED = 'The purchase was cancelled.';
const at = (address, view, params = {}) => { window.history.replaceState(null, '', address); H.route = { view, params, legacy: false, notFound: false }; };
const seat = () => { H.storeState = makeState({ clearDossierEntitlements: vi.fn(), refreshDossierEntitlement: vi.fn(() => Promise.resolve(true)), setSettlement: vi.fn(),
  auth: { tier: 'free', displayName: 'Zq', role: 'user', user: { id: 'u1' }, loading: false } }); };

beforeEach(() => { navigate.mockClear(); clearPendingDossier(); H.GenerateImpl = () => <div data-testid="generate-view">create</div>; seat(); });
afterEach(() => { cleanup(); vi.useRealTimers(); clearPendingDossier(); at('/', 'generate'); });

describe('a signed-in buyer comes back from the checkout', () => {
  test.each([['its own page', '/settlements/save_1'], ['the front page, where a reload may have left them', '/']])('paid for a saved settlement: %s, the line standing until they leave it', async (_n, page) => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    at(`${page}?checkout=success&product=single_dossier&session_id=cs_test_1`, page === '/' ? 'generate' : 'settlements', { id: 'save_1' });
    const { rerender } = render(<App />);
    expect(await screen.findByText(PAID, {}, { timeout: 10000 })).toBeTruthy();
    expect(window.location.pathname + window.location.search, 'the page is theirs, its address clean').toBe(page);
    expect(navigate.mock.calls.filter(([view]) => view === 'dossier-success')).toEqual([]);
    await act(async () => { await vi.advanceTimersByTimeAsync(60000); });
    expect(screen.getByText(PAID), 'a minute later it still stands').toBeTruthy();
    at('/gallery', 'generate');
    rerender(<App />);
    await waitFor(() => expect(screen.queryByText(PAID)).toBeNull());
  });

  test.each([['Pricing', '/pricing', 'premium', 'pricing', {}], ["a settlement's own page", '/settlements/save_1', 'single_dossier', 'settlements', { id: 'save_1' }],
    ['Account', '/account?section=subscription', 'credits_25', 'account', {}]])('turned back, on %s: the word, and no other page', async (_n, page, product, view, params) => {
    stashPendingDossier({ name: 'Zq Old Town' }, 'o'.repeat(40)); // an old stash of a purchase without an account draws no one away
    at(`${page}${page.includes('?') ? '&' : '?'}checkout=cancelled&product=${product}`, view, params);
    render(<App />);
    expect(await screen.findByText(CANCELLED)).toBeTruthy();
    expect(window.location.pathname + window.location.search).toBe(page);
    expect(navigate.mock.calls.filter(([to]) => to === 'generate')).toEqual([]);
  });

  // PAGES 1 (A5)
  test('the purchase is confirmed: the code typed for it is forgotten', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    window.sessionStorage.setItem('sf_pending_redeem_code', 'ZQ-CODE');
    at('/pricing?checkout=success&product=credits_25&session_id=cs_test_1', 'pricing');
    render(<App />);
    expect(await screen.findByText('Confirming your purchase…')).toBeTruthy();
    for (let n = 0; n < 5; n += 1) await act(async () => { await vi.advanceTimersByTimeAsync(2750); });
    expect(await screen.findByText('Credits added.')).toBeTruthy();
    await waitFor(() => expect(window.sessionStorage.getItem('sf_pending_redeem_code')).toBeNull());
  });

  test('a buyer without an account who turned back keeps their settlement, as before', async () => {
    stashPendingDossier({ name: 'Zq Old Town' }, 'o'.repeat(40));
    at('/?checkout=cancelled', 'generate');
    render(<App />);
    expect(await screen.findByText('The purchase was cancelled. Your settlement is back.')).toBeTruthy();
    expect(screen.queryByText(CANCELLED)).toBeNull(); // anchored: the other line is read above
  });
});
