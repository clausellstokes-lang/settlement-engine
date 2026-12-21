/**
 * @vitest-environment jsdom
 *
 * tests/components/routeErrorTitleContract.test.jsx — the route's error box titles the
 * tab by its own heading (P30, the sixteenth chair's site-defects lane A, 2026-12-06).
 *
 * The study's measure: on a stale deploy the route's boundary showed "This page
 * couldn’t be loaded" while the tab kept the route's own title ("Pricing ·
 * SettlementForge"), as if the page were there. The box now names itself through the
 * page-state seam (lib/seo.js setViewStateTitle), and a retry that loads the page gives
 * the route its title back. The shell harness is appShellResilience.test.jsx's: the
 * store, the route hook and the lazy view are stubbed, the boundary and the head are
 * App's own.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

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

// stripe.js is dynamically imported in a mount effect; stub it so the effect
// resolves without network.
vi.mock('../../src/lib/stripe.js', () => ({
  checkCheckoutResult: () => null,
  fetchCreditBalance: () => Promise.resolve(0),
}));

// ⚠️ THE MOCK ABOVE IS NOT LOAD-BEARING FOR THE TEARDOWN RACE, and that is why this
// leaf mock exists beside it. Mocking a module's EXPORTS does not sever its MODULE
// GRAPH: App.jsx's mount effect calls `import('./lib/stripe.js')` directly, and a
// dynamic import inside a source module does NOT resolve through a test's `vi.mock`
// factory — the real stripe.js is fetched anyway, and its line-17
// `import { fetchCreditBalanceFromLedger } from './creditLedger.js'` can land after
// jsdom is torn down, producing one unhandled `EnvironmentTeardownError` per
// `render(<App />)` and a non-zero exit while every test still passes.
//
// PREVENTIVE, not a repair: measured 2026-08-04 at HEAD 1453676b, this file was green
// on 9 of 9 solo runs. Its six shell renders are the exposure, and three sibling
// suites have already been bitten (navFlowArrows, navFletching, navDividers — the last
// red on 2 of 9 runs with 9 errors against 9 renders). Mocking the LEAF ends the race
// at its source: a factory mock is served from the registry and needs no post-teardown
// fetch at all.
//
// This voids no pin. Under the supabase stub above (`isConfigured: false`) the REAL
// `fetchCreditBalanceFromLedger` returns 0 at its first line without touching the
// network, so the mock's resolved value is what the real module already produced here,
// and nothing in this file asserts on the credit balance.
vi.mock('../../src/lib/creditLedger.js', () => ({
  fetchCreditBalanceFromLedger: () => Promise.resolve(0),
}));

// ── Lazy view stubs ────────────────────────────────────────────────────────
// The default `generate` view. Overridable per-test (e.g. to throw).
vi.mock('../../src/components/GenerateWizard.jsx', () => ({
  default: (props) => H.GenerateImpl(props),
}));

import App from '../../src/App.jsx';

beforeEach(() => {
  H.route = { view: 'generate', params: {}, legacy: false, notFound: false };
  H.hasToken = false;
  H.storeState = makeState();
  window.history.replaceState(null, '', '/create');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('the route error box titles the tab (P30)', () => {
  test('a page that could not be loaded is not titled as the page', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    H.GenerateImpl = () => { throw new Error('chunk load failed'); };
    render(<App />);
    const box = await screen.findByText(/This page could not be shown/i);
    expect(document.title).toBe(`${box.textContent.replace(/\.$/, '')} · SettlementForge`);
  });

  test('a retry that loads the page gives the route its title back', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let broken = true;
    H.GenerateImpl = () => {
      if (broken) throw new Error('chunk load failed');
      return <div data-testid="generate-view">create</div>;
    };
    render(<App />);
    await screen.findByText(/This page could not be shown/i);
    broken = false;
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    await screen.findByTestId('generate-view');
    expect(document.title).toBe('Forge a settlement · SettlementForge');
  });
});
