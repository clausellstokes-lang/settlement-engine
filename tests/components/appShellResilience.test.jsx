/**
 * @vitest-environment jsdom
 *
 * tests/components/appShellResilience.test.jsx — the app-shell hardening fixes.
 *
 * Reproducing tests for three app-shell findings:
 *   (1) A lazy chunk-load (or synchronous render) failure inside the routed
 *       Suspense must degrade to a recoverable in-place card (Reload / Try
 *       again), NOT propagate to the root and white-screen the whole app.
 *   (2) The bare root '/' must canonicalize to /home regardless of redirect
 *       effect declaration order — the canonical-URL upgrade must NOT race the
 *       front door by rewriting '/' to the default /create.
 *   (3) Dismissing the onboarding-nudge toast (role="button") via Space must
 *       call preventDefault so the page doesn't scroll on activation.
 *
 * App.jsx is a pure layout shell over the Zustand store + path router. We stub
 * the store (selector-over-plain-object), the route hook, and the lazy view
 * modules so the render exercises only the shell logic under test.
 */

import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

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
  replacePath.mockClear();
  navigate.mockClear();
  H.GenerateImpl = () => <div data-testid="generate-view">create</div>;
  H.storeState = makeState();
  window.history.replaceState(null, '', '/create');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('(1) routed Suspense is wrapped in a recoverable error boundary', () => {
  test('a view that throws degrades to a recoverable card, not a propagated throw', async () => {
    // Silence the expected boundary console.error noise.
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    H.GenerateImpl = () => { throw new Error('chunk load failed'); };

    // Before the fix there is no boundary around the routed Suspense, so the
    // throw escapes to the root (which lives outside App) — here that surfaces
    // as the recoverable card NEVER appearing. The boundary added in the fix
    // catches the throw and renders the fallback instead. The lazy view resolves
    // a microtask after the initial render, so we await the boundary's card.
    expect(() => render(<App />)).not.toThrow();
    expect(await screen.findByText(/This page could not be shown/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /reload/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /try again/i })).toBeTruthy();
    // The broken view's content is absent — only the fallback shows.
    expect(screen.queryByTestId('generate-view')).toBeNull();

    errSpy.mockRestore();
  });
});

describe('(2) bare root is owned by the front door, order-independent', () => {
  test("'/' canonicalizes to /home and is never rewritten to /create", () => {
    // At the bare root, resolveLocation yields the DEFAULT_VIEW (generate) with
    // no legacy/notFound. The front door must claim '/'; the canonical-upgrade
    // effect must NOT race it by rewriting '/' to viewToPath('generate')=/create.
    window.history.replaceState(null, '', '/');
    H.route = { view: 'generate', params: {}, legacy: false, notFound: false };

    render(<App />);

    const targets = replacePath.mock.calls.map((c) => c[0]);
    expect(targets).toContain('/home');
    // The pre-fix canonical-upgrade effect rewrote the bare root to /create.
    expect(targets).not.toContain('/create'); // anchored: the same calls are found to hold '/home' above
  });

  test("a returning signed-in member at '/' lands on /home, as everyone does", () => {
    // RE-AIMED (NOT FOUND 1, unit (n3)), by the owner's word of 2026-12-16 ("Oh and can you make it do that [the
    // site's bare address] redirects to /home"): it pinned decision 7's member redirect to /create, which the
    // owner's word replaces. With a restored session (token present, auth resolved), the bare root goes to /home.
    window.history.replaceState(null, '', '/');
    H.route = { view: 'generate', params: {}, legacy: false, notFound: false };
    H.hasToken = true;
    H.storeState = makeState({ auth: { tier: 'premium', displayName: 'Returning Member', role: null, user: { id: 'u1' }, loading: false } });

    render(<App />);

    const targets = replacePath.mock.calls.map((c) => c[0]);
    expect(targets).toContain('/home');
    expect(targets).not.toContain('/create'); // anchored: the same calls are found to hold '/home' on the line above
  });

  test("a member whose session is still restoring at '/' goes to /home at once, with no wait", () => {
    window.history.replaceState(null, '', '/');
    H.route = { view: 'generate', params: {}, legacy: false, notFound: false };
    H.storeState = makeState({ auth: { tier: 'anon', displayName: null, role: null, user: null, loading: true } });
    try { localStorage.setItem('sb-test-auth-token', '{}'); } catch { /* none */ }

    render(<App />);

    try { localStorage.removeItem('sb-test-auth-token'); } catch { /* none */ }
    expect(replacePath.mock.calls.map((c) => c[0])).toContain('/home');
  });

  test("CONTROL: a checkout's return at '/' is still not redirected while it is in flight", () => {
    window.history.replaceState(null, '', '/?checkout=success&session_id=cs_test');
    H.route = { view: 'generate', params: {}, legacy: false, notFound: false };
    H.storeState = makeState({ auth: { tier: 'premium', displayName: 'Buyer', role: null, user: { id: 'u1' }, loading: false } });

    render(<App />);

    expect(screen.getByTestId('generate-view')).toBeTruthy();
    expect(replacePath.mock.calls.map((c) => c[0])).not.toContain('/home'); // anchored: the generate view is found drawn above, so App mounted and its effects ran; no call at all is a pass
  });

  test('legacy paths still upgrade to their canonical path (an unknown path keeps its own: block (5))', () => {
    // The canonical-upgrade effect must still fire for non-root legacy URLs.
    window.history.replaceState(null, '', '/settlements?view=settlements');
    H.route = { view: 'settlements', params: {}, legacy: true, notFound: false };
    H.storeState = makeState({ auth: { tier: 'premium', displayName: 'X', role: null, user: { id: 'u1' }, loading: false } });

    render(<App />);

    const targets = replacePath.mock.calls.map((c) => c[0]);
    // ?view= is stripped to the canonical /settlements.
    expect(targets).toContain('/settlements');
  });
});

// RE-AIMED (POP-UPS 6, unit (7), S1): the shell drew the nudge as a fixed, pressable slip (Space and Enter dismissed it and
// prevented the page's scroll). The save's slip is said under its control (tests/components/saveToLibrarySlip.test.jsx);
// the shell draws no slip, so no key press on one can scroll the page, and it still clears the sentence after eight seconds.
describe('(3) the shell draws no slip for the nudge, and still clears it', () => {
  test('a sentence in the nudge channel is drawn by no layer of the shell; the shell clears it after eight seconds', () => {
    vi.useFakeTimers();
    try {
      const clearOnboardingNudge = vi.fn();
      H.storeState = makeState({ onboardingNudge: 'Saved as Westhollow', clearOnboardingNudge });

      const { container } = render(<App />);

      expect(container.querySelector('main#main-content')).not.toBeNull(); // presence control: the shell is drawn
      expect(screen.queryByText('Saved as Westhollow')).toBeNull();
      expect(clearOnboardingNudge).not.toHaveBeenCalled();
      act(() => { vi.advanceTimersByTime(8000); });
      expect(clearOnboardingNudge).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('(4) the route reserve keeps the page floor and the in-flow footer below the first viewport', () => {
  test('the route main wires the shell floor and its CSS has vh + svh floors off the painted header length', () => {
    // The header is the owner's arrow painting (2026-09-16), whose band height scales with
    // the page; ArrowHeader writes it as --sf-header-h, so one floor serves every width and
    // the 72px / 56px literals (and the mobile class that switched them) are retired.
    const { container } = render(<App />);
    const main = container.querySelector('main#main-content');
    expect(main?.classList.contains('app-route-main')).toBe(true);
    expect([...main.classList]).toEqual(['app-route-main']);

    const css = readFileSync(join(process.cwd(), 'src/index.css'), 'utf8');
    expect(css).toMatch(
      /\.app-route-main\s*\{[^}]*min-height:\s*calc\(100vh\s*-\s*var\(--sf-header-h,\s*0px\)\)/s,
    );
    expect(css).toMatch(
      /@supports\s*\(height:\s*100svh\)[\s\S]*?\.app-route-main\s*\{[^}]*min-height:\s*calc\(100svh\s*-\s*var\(--sf-header-h,\s*0px\)\)/s,
    );
    // The retired per-layout reserve is gone from the sheet, anchored on the live floor.
    const selectors = css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[.#]?[\w-]+(?=\s*\{)/g) ?? [];
    expectAbsentWithAnchor(selectors, '.app-route-main--mobile', '.app-route-main', 'the mobile reserve class retired');
  });
});

describe('(5) the page not found keeps its address and is a page of its own (NOT FOUND 1, unit (n1))', () => {
  test('an unknown address is not rewritten to /create, shows the page, and lights no place', async () => {
    window.history.replaceState(null, '', '/this-page-does-not-exist');
    H.route = { view: 'generate', params: {}, legacy: false, notFound: true };

    const { container } = render(<App />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeTruthy();
    expect(replacePath.mock.calls.map((c) => c[0])).not.toContain('/create'); // anchored: the not-found page is found drawn above, so App mounted and its effects ran; no call at all is a pass
    expect(window.location.pathname).toBe('/this-page-does-not-exist');
    // Create is not drawn under it, and neither the header nor the bar lights a place.
    expect(screen.queryByTestId('generate-view')).toBeNull();
    expect(container.querySelector('[aria-current="page"]')).toBeNull();
    // About's painting and paper outline at the one width; the site's own title.
    const wrapper = container.querySelector('.parchment-bg');
    expect([wrapper.getAttribute('data-wash'), wrapper.getAttribute('data-sheet')]).toEqual(['about', 'working']); // one paper for every page (the owner, 2026-12-25)
    expect(document.title).toBe('Page not found · SettlementForge');
  });

  test('CONTROL: a known address draws its own view', async () => {
    H.route = { view: 'generate', params: {}, legacy: false, notFound: false };
    render(<App />);
    expect(await screen.findByTestId('generate-view')).toBeTruthy();
    expect(screen.queryByRole('heading', { level: 1, name: 'Page not found' })).toBeNull();
  });
});
