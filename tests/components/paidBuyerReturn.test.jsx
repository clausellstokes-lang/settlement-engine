/**
 * @vitest-environment jsdom
 *
 * paidBuyerReturn.test.jsx: THE BUYER OF A SAVED SETTLEMENT'S PDF COMES BACK TO THE LINE WRITTEN FOR THEM (MEND 1, unit (G); the
 * twenty-fifth chair's order of 23:29 UTC on 2026-12-21). create-checkout puts the no-account mark (dt) on the return address only
 * where no saved settlement was verified (supabase/functions/create-checkout/index.test.ts); the page reads that mark alone, so an
 * old stash of an earlier purchase says nothing. The no-account road is as before, for one who signed in during the payment too.
 * Unit (L2), the chair's order of 00:04 UTC on 2026-12-22: the line is said only once the server says the right is written; until then the
 * page's own waiting words, and where it never comes its own words for a payment still on its way.
 * (The shell's stand-ins are appShellResilience.test.jsx's.)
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
const P = vi.hoisted(() => ({ lands: 1, asks: [], verified: true, status: undefined, answers: true, broken: false }));
vi.mock('../../src/lib/stripe.js', async (importOriginal) => ({ ...(await importOriginal()), fetchCreditBalance: () => Promise.resolve(0),
  verifyCheckoutSession: () => (P.answers ? Promise.resolve({ verified: P.verified, status: P.status, product: 'single_dossier' }) : Promise.reject(Object.assign(new Error('down'), { transient: true }))) }));
// the right this very payment wrote (dossierEntitlements.js): it is there from the P.lands-th question on; no real wait between them
vi.mock('../../src/lib/dossierEntitlements.js', async (importOriginal) => ({ ...(await importOriginal()),
  fetchPaidDossierSaveId: (sid) => { P.asks.push(sid); return Promise.resolve(P.asks.length >= P.lands ? 's1' : null); } }));
vi.mock('../../src/lib/checkoutReconcile.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, reconcileCheckout: (r, d) => real.reconcileCheckout(r, { ...d, sleep: () => new Promise((go) => { P.go = go; }) }) };
});
vi.mock('../../src/lib/creditLedger.js', () => ({ fetchCreditBalanceFromLedger: () => Promise.resolve(0) }));

// ── Lazy view stubs ────────────────────────────────────────────────────────
// The default `generate` view. Overridable per-test (e.g. to throw).
vi.mock('../../src/components/GenerateWizard.jsx', () => ({
  default: (props) => H.GenerateImpl(props),
}));

// the wait's own file, which may not load
vi.mock('../../src/lib/awaitPaidPdf.js', async (importOriginal) => { const real = await importOriginal(); return { get awaitPaidPdf() { if (P.broken) throw new Error('not loaded'); return real.awaitPaidPdf; } }; });

import App from '../../src/App.jsx';
import { checkAgain, endPaidReturn, notePaidFor, paidReturn, paidReturnCovers } from '../../src/lib/paidReturn.js';
import { clearPendingDossier, readPendingDossierByToken, stashPendingDossier } from '../../src/lib/pendingDossier.js';


const OLD = 'o'.repeat(40);
const MINE = 'm'.repeat(40);
const LINE = 'Your dossier PDF is unlocked. You find it under GM’s Tab, then Exports.'; // RE-AIMED: sheet 7, row 760
const back = (mark) => window.history.replaceState(null, '', `/create?checkout=success&product=single_dossier&session_id=cs_test_1${mark ? `&dt=${mark}` : ''}`);
const WAITS = 'Confirming your purchase…';
const ON_ITS_WAY = 'Your purchase is not confirmed yet. Reload the page later. If nothing has changed, send your Stripe receipt through Support.';
const SUPPORT = 'This purchase could not be confirmed. If you were charged, send your Stripe receipt through Support.';
const seat = (signedIn) => {
  const clearDossierEntitlements = vi.fn();
  H.storeState = makeState({ clearDossierEntitlements, refreshDossierEntitlement: vi.fn(() => Promise.resolve(true)), auth: signedIn
    ? { tier: 'free', displayName: 'Zq', role: 'user', user: { id: 'u1' }, loading: false }
    : { tier: 'anon', displayName: null, role: null, user: null, loading: false } });
  return clearDossierEntitlements;
};

beforeEach(() => { navigate.mockClear(); Object.assign(P, { lands: 1, asks: [], verified: true, status: undefined, answers: true, broken: false, go: null }); endPaidReturn(); notePaidFor(null); clearPendingDossier(); H.GenerateImpl = () => <div data-testid="generate-view">create</div>; });
afterEach(() => { cleanup(); clearPendingDossier(); window.history.replaceState(null, '', '/'); });

const stashes = (old) => (old ? stashPendingDossier({ name: 'Zq Old Town' }, OLD) : null);
const landed = () => navigate.mock.calls.filter(([view]) => view === 'dossier-success');

/** Let the page put its next question to the server. */
const ask = async () => { await waitFor(() => expect(P.go).toBeTruthy()); const go = P.go; P.go = null; await act(async () => { go(); await Promise.resolve(); }); };

describe('the right is written a little after the return', () => {
  test('it lands late: the waiting words until the server says so, then the line', async () => {
    P.lands = 3;
    seat(true); back(null);
    render(<App />);
    for (const n of [1, 2]) {
      await ask();
      await waitFor(() => expect(P.asks.length).toBe(n));
      expect(screen.getByText(WAITS)).toBeTruthy();
      expect(screen.queryByText(LINE)).toBeNull(); // anchored: the waiting words above
      expect(paidReturn(), 'the mark stands meanwhile').toMatchObject({ sessionId: 'cs_test_1', over: false, says: WAITS });
    }
    await ask();
    expect(await screen.findByText(LINE)).toBeTruthy();
    expect(P.asks).toEqual(['cs_test_1', 'cs_test_1', 'cs_test_1']);
    expect(H.storeState.refreshDossierEntitlement, 'that settlement\'s right is read from the server').toHaveBeenCalledWith('s1');
    expect(paidReturn()).toBeNull();
  });

  test('it never lands: the words for a payment still on its way, and the mark stands', async () => {
    P.lands = 99;
    seat(true); back(null);
    render(<App />);
    for (let n = 0; n < 5; n += 1) await ask();
    expect(await screen.findByText(ON_ITS_WAY)).toBeTruthy();
    expect(screen.queryByText(LINE)).toBeNull(); // anchored: the words above
    expect(P.asks.length).toBe(5);
    expect(paidReturn()).toMatchObject({ over: true, says: ON_ITS_WAY });
  });

  // PAGES 1 (A4)
  test('the server says the payment is on its way: the same words, and the mark stands', async () => {
    P.lands = 99; P.verified = false; P.status = 'processing';
    notePaidFor('s1');
    seat(true); back(null);
    render(<App />);
    for (let n = 0; n < 5; n += 1) await ask();
    expect(await screen.findByText(ON_ITS_WAY)).toBeTruthy();
    expect(paidReturnCovers('s1')).toBe(true);
  });

  test('on its way still after the second wait: a reload keeps the mark; a final no ends it', async () => {
    P.lands = 99; P.verified = false; P.status = 'processing';
    notePaidFor('s1');
    seat(true); back(null);
    render(<App />);
    for (let n = 0; n < 5; n += 1) await ask();
    expect(await screen.findByText(ON_ITS_WAY)).toBeTruthy();
    act(() => { checkAgain(); });
    for (let n = 0; n < 5; n += 1) await ask();
    expect(await screen.findByText(SUPPORT)).toBeTruthy();
    expect(JSON.parse(window.sessionStorage.getItem('sf_paid_return'))).toMatchObject({ sessionId: 'cs_test_1', saveId: 's1', runs: 2 });
    P.status = 'unpaid';
    act(() => { checkAgain(); });
    await waitFor(() => expect(paidReturn()).toBeNull());
    expect(window.sessionStorage.getItem('sf_paid_return')).toBeNull();
  });

  test('checked again, and it is there', async () => {
    P.lands = 6;
    seat(true); back(null);
    render(<App />);
    for (let n = 0; n < 5; n += 1) await ask();
    expect(await screen.findByText(ON_ITS_WAY)).toBeTruthy();
    act(() => { checkAgain(); });
    expect(await screen.findByText(WAITS)).toBeTruthy();
    await ask();
    expect(await screen.findByText(LINE)).toBeTruthy();
    expect(paidReturn()).toBeNull();
  });

  test('the reload its own words ask for keeps the mark and waits once more; then Support is the way', async () => {
    P.lands = 99; P.answers = false; // the payment service itself never says "paid"
    notePaidFor('s1');
    seat(true); back(null);
    const { unmount } = render(<App />);
    for (let n = 0; n < 5; n += 1) await ask();
    expect(await screen.findByText(ON_ITS_WAY)).toBeTruthy();
    expect([paidReturnCovers('s1'), paidReturnCovers('s2')], 'over the settlement paid for alone').toEqual([true, false]);
    expect(JSON.parse(window.sessionStorage.getItem('sf_paid_return'))).toMatchObject({ sessionId: 'cs_test_1', saveId: 's1', runs: 1 });
    unmount();
    render(<App />); // the address carries no mark any more
    expect(await screen.findByText(WAITS)).toBeTruthy();
    for (let n = 0; n < 5; n += 1) await ask();
    expect(await screen.findByText(SUPPORT)).toBeTruthy();
    expect(window.sessionStorage.getItem('sf_paid_return'), 'the next load is an ordinary one').toBeNull();
  });

  test('once "paid" was said, a later refusal of the question does not end the mark', async () => {
    P.lands = 99;
    seat(true); back(null);
    render(<App />);
    for (let n = 0; n < 5; n += 1) await ask();
    expect(await screen.findByText(ON_ITS_WAY)).toBeTruthy();
    P.verified = false;
    act(() => { checkAgain(); });
    expect(await screen.findByText(SUPPORT)).toBeTruthy();
    expect(paidReturn()).toMatchObject({ over: true, says: SUPPORT });
  });

  test('the wait\'s own file does not load: the words for a payment not yet confirmed, and Check again works once it does', async () => {
    P.broken = true;
    seat(true); back(null);
    render(<App />);
    expect(await screen.findByText(ON_ITS_WAY)).toBeTruthy();
    expect(paidReturn()).toMatchObject({ over: true, says: ON_ITS_WAY });
    P.broken = false;
    act(() => { checkAgain(); });
    await ask();
    expect(await screen.findByText(LINE)).toBeTruthy();
    expect(paidReturn()).toBeNull();
  });

  test('the server says nothing was paid: its words, and the mark ends', async () => {
    P.verified = false;
    seat(true); back(null);
    render(<App />);
    expect(await screen.findByText(SUPPORT)).toBeTruthy();
    expect(paidReturn()).toBeNull();
    expect(P.asks).toEqual([]);
  });

  test('written, but the PDF\'s own right does not say yes: the line is not said', async () => {
    seat(true); back(null);
    H.storeState.refreshDossierEntitlement = vi.fn(() => Promise.resolve(false));
    render(<App />);
    for (let n = 0; n < 5; n += 1) await ask();
    expect(await screen.findByText(ON_ITS_WAY)).toBeTruthy();
    expect(screen.queryByText(LINE)).toBeNull(); // anchored: the words above
  });
});

describe('the return from paying for one dossier', () => {
  test.each([['no old stash', false], ['an old stash of an earlier purchase', true]])('a saved settlement\'s buyer, %s: the line written for them, no landing page', async (_n, old) => {
    stashes(old);
    const cleared = seat(true);
    back(null);
    render(<App />);
    expect(await screen.findByText(WAITS)).toBeTruthy();
    await ask();
    expect(await screen.findByText(LINE)).toBeTruthy();
    expect(cleared, 'the right is asked for again').toHaveBeenCalled();
    expect(landed()).toEqual([]);
    if (old) expect(readPendingDossierByToken(OLD)?.sessionId, 'the old stash is not bound to this payment').toBeNull();
  });

  test.each([['signed out, no old stash', false, false], ['signed out, an old stash', false, true],
    ['signed in during the payment, no old stash', true, false], ['signed in during the payment, an old stash', true, true]])(
    'a buyer without an account, %s: the landing page of that very purchase', async (_n, signedIn, old) => {
      stashes(old);
      stashPendingDossier({ name: 'Zq Mine' }, MINE);
      seat(signedIn);
      back(MINE);
      render(<App />);
      await waitFor(() => expect(landed().length).toBe(1));
      expect(landed()[0]).toEqual(['dossier-success', { replace: true, search: `?session_id=cs_test_1&dt=${MINE}` }]);
      expect(readPendingDossierByToken(MINE)?.sessionId).toBe('cs_test_1');
      expect(screen.queryByText(LINE)).toBeNull(); // anchored: the landing is counted above
      if (old) expect(readPendingDossierByToken(OLD)?.sessionId).toBeNull();
    });
});

describe('a real reload (last: it reads every module anew)', () => {
  test('the payment service said "paid": the mark outlives the second wait and a real reload, and Check again still finds the right', async () => {
    P.lands = 11;
    notePaidFor('s1');
    seat(true); back(null);
    const { unmount } = render(<App />);
    for (let n = 0; n < 5; n += 1) await ask();
    expect(await screen.findByText(ON_ITS_WAY)).toBeTruthy();
    act(() => { checkAgain(); });
    for (let n = 0; n < 5; n += 1) await ask();
    expect(await screen.findByText(SUPPORT)).toBeTruthy();
    expect(paidReturn()).toMatchObject({ over: true, says: SUPPORT });
    unmount();
    // a real reload: every module read anew, the tab's storage alone kept
    vi.doUnmock('../../src/lib/awaitPaidPdf.js'); // its stand-in would keep the old memory
    vi.resetModules();
    const fresh = await import('../../src/lib/paidReturn.js');
    expect(fresh.paidReturn).not.toBe(paidReturn);
    expect(fresh.paidReturn(), 'read back from the tab').toMatchObject({ sessionId: 'cs_test_1', saveId: 's1', over: true, says: SUPPORT });
    expect([fresh.paidReturnCovers('s1'), fresh.paidReturnCovers('s2')]).toEqual([true, false]);
    const { default: FreshApp } = await import('../../src/App.jsx');
    render(<FreshApp />);
    await ask();
    expect(await screen.findByText(LINE)).toBeTruthy();
    expect(fresh.paidReturn()).toBeNull();
    expect(window.sessionStorage.getItem('sf_paid_return')).toBeNull();
  }, 60000);
});
