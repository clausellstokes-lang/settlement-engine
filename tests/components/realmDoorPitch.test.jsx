/** @vitest-environment jsdom */
/**
 * realmDoorPitch.test.jsx — the free member's Realm pitch (`map_clicked`, src/App.jsx
 * handleNavClick) does not fire while the Realm's door stands (src/lib/underDevelopment.js,
 * the owner's order of 2026-12-06). Opened by the registry's module double, it fires as before.
 * The shell's mocks are tests/components/appShellResilience.test.jsx's, verbatim.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const H = vi.hoisted(() => ({
  route: { view: 'generate', params: {}, legacy: false, notFound: false },
  hasToken: false,
  storeState: null,
  GenerateImpl: () => null,
  open: null,
}));

// THE ONE WAY A TEST OPENS A DOOR (tests/helpers/openDoors.js): a module double.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/components/WorldMap.jsx', () => ({ default: () => <div data-testid="world-map" /> }));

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
    // Read by the always-mounted children (PostGenCoach, CampaignSyncBanner).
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

const FREE = { tier: 'free', displayName: 'Wren', role: null, user: { id: 'u-free' }, loading: false };

beforeEach(() => {
  H.route = { view: 'generate', params: {}, legacy: false, notFound: false };
  H.open = null;
  H.GenerateImpl = () => <div data-testid="generate-view">create</div>;
  H.storeState = makeState({ auth: FREE });
  try { localStorage.clear(); } catch { /* jsdom */ }
  window.history.replaceState(null, '', '/create');
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

async function clickRealm() {
  render(<App />);
  await screen.findByTestId('generate-view');
  const realm = screen.getAllByRole('button').find((b) => /^\s*Realm\s*$/.test(b.textContent || ''))
    || screen.getAllByRole('link').find((b) => /^\s*Realm\s*$/.test(b.textContent || ''));
  expect(realm, 'the Realm tab stays in the bar').toBeTruthy();
  fireEvent.click(realm);
}

describe('the Realm pitch behind the door', () => {
  test('door closed: a free member clicking Realm is NOT pitched (map_clicked not triggered)', async () => {
    await clickRealm();
    expect(navigate).toHaveBeenCalled();
    // Give the dynamic import the time the open-door arm below needs.
    await new Promise((r) => setTimeout(r, 200));
    expect(H.storeState.setActivePricingMoment).not.toHaveBeenCalled();
  });

  test('door opened by the double: the pitch fires as before', async () => {
    H.open = ['realm'];
    await clickRealm();
    await waitFor(() => expect(H.storeState.setActivePricingMoment).toHaveBeenCalled(), { timeout: 3000 });
    expect(H.storeState.setActivePricingMoment.mock.calls[0][0].reason).toBe('map_clicked');
  });
});
