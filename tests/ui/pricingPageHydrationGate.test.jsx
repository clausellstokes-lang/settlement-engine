/**
 * @vitest-environment jsdom
 *
 * tests/ui/pricingPageHydrationGate.test.jsx — LD-6 item 2, second half: THE
 * ANTI-DOUBLE-SUBSCRIBE HYDRATION GATE on the pricing page.
 *
 * THE DEFECT THIS PINS SHUT. Every subscribe-vs-manage decision on PricingPage
 * derives from the LOCAL store tier, which reads 'anon'/'free' until the session
 * resolves. An already-paying Cartographer who lands here mid-hydration — or
 * whose upgrade webhook has not landed yet — was shown the raw Subscribe CTA and
 * could buy a SECOND subscription against the same account.
 *
 * WHY THIS FILE AND NOT pricingPageBands/pricingPageVariant. Both of those
 * harnesses mock `isConfigured: false`, which makes TierCard's own
 * `notConfigured` arm disable every priced CTA unconditionally — the gate would
 * be unobservable there, and an assertion that cannot distinguish the two causes
 * is a vacuous green. This harness configures payments so "disabled" means the
 * hydration gate and nothing else, which the last case proves by driving the
 * SAME button to enabled with the only change being auth.loading.
 *
 * THE BLOCK IS NARROWED TO THE PURCHASE ACTION, deliberately:
 *   - the 'navigate' CTAs (Wanderer, Founder) stay live — they reach no checkout;
 *   - the 'manage' CTA is untouched — a subscriber must ALWAYS be able to reach
 *     billing, and it is already correct-by-default because it renders only for
 *     a KNOWN premium tier;
 *   - nothing about the HYDRATED behaviour moves.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, fireEvent, render, cleanup, screen } from '@testing-library/react';

beforeEach(() => { window.localStorage.clear(); window.history.replaceState({}, '', '/'); });

// Stripe / supabase / founder-seats are network — stub them. Unlike the sibling
// pricing harnesses this one reports payments as CONFIGURED, for the reason in
// the header.
vi.mock('../../src/lib/stripe.js', () => ({ startCheckout: vi.fn(), startCustomerPortal: vi.fn() }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  withTimeout: (p) => p,
  supabase: {
    auth: {
      getSession: () => Promise.resolve({ data: { session: null } }),
      getUser: () => Promise.resolve({ data: { user: null } }),
    },
    functions: { invoke: () => Promise.resolve({ data: null, error: null }) },
    rpc: () => Promise.resolve({ data: null, error: null }),
  },
}));
vi.mock('../../src/lib/founderSeats.js', () => ({ FOUNDER_SEAT_CAP: 30, fetchFounderSeatsRemaining: vi.fn(async () => 17) }));
// THE LAUNCH GATE is OPEN for this file: it pins the purchase controls' live
// behaviour, which is what launch restores. The closed state is pinned in
// tests/components/launchLock.pricing.test.jsx.
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true, launchControlsShown: () => true }));

const HYDRATED_FREE = { tier: 'free', isFounder: false, displayName: '', loading: false };
const storeState = {
  auth: { ...HYDRATED_FREE },
  savedSettlements: [],
  lifetimeNarrateCount: 0,
  isElevated: () => false,
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  storeState.auth = { ...HYDRATED_FREE };
});

import { startCheckout, startCustomerPortal } from '../../src/lib/stripe.js';
import PricingPage from '../../src/components/PricingPage.jsx';

/** Render the page with one auth shape, leaving every other prop alone. */
function renderWithAuth(auth) {
  storeState.auth = { ...HYDRATED_FREE, ...auth };
  return render(<PricingPage onNavigate={() => {}} />);
}

const SUBSCRIBE = /^Subscribe$/;
const MANAGE = /^Manage subscription$/;

describe('PricingPage — the anti-double-subscribe hydration gate (LD-6 item 2)', () => {
  it('HYDRATING: the Cartographer checkout CTA is blocked, under its OWN label', () => {
    renderWithAuth({ tier: 'free', loading: true });
    const cta = screen.getByRole('button', { name: SUBSCRIBE });
    expect(cta.disabled, 'a tier-unknown visitor can still start a subscription checkout').toBe(true);
    // The label must NOT be swapped to the in-flight-checkout wording: nothing is
    // opening checkout, and a lying label is its own defect.
    expect(screen.queryByText(/Opening checkout/i)).toBeNull();
  });

  it('HYDRATING: "Manage subscription" is never shown to a reader not yet known to be paid', () => {
    renderWithAuth({ tier: 'free', loading: true });
    expect(screen.queryByRole('button', { name: MANAGE })).toBeNull();
  });

  it('HYDRATING: the gate does NOT reach the navigate-only CTAs', () => {
    renderWithAuth({ tier: 'free', loading: true });
    // Wanderer's CTA only routes to the generator; blocking it would buy nothing
    // and cost a reader their first click.
    // Since the strict pass (unit B, row 27) a reader's own plan is a state, not a control: the gate has
    // no button of Wanderer's to reach, and the state prints whole.
    expect(screen.getByText(/^Current plan$/).tagName).toBe('P');
    expect(screen.queryByRole('button', { name: /Current plan/ })).toBeNull();
  });

  it('HYDRATED + free: the Subscribe CTA is live (unchanged)', () => {
    renderWithAuth({ tier: 'free', loading: false });
    const cta = screen.getByRole('button', { name: SUBSCRIBE });
    expect(cta.disabled).toBe(false);
  });

  it('HYDRATED + premium: the CTA is Manage subscription and is live (unchanged)', () => {
    renderWithAuth({ tier: 'premium', loading: false });
    const manage = screen.getByRole('button', { name: MANAGE });
    expect(manage.disabled).toBe(false);
    expect(screen.queryByRole('button', { name: SUBSCRIBE })).toBeNull();
  });

  // Sheet 7, rows 712, 713, 733, 734: the plan's own state, the wait and the failure of its billing page.
  it('a Cartographer reads "Current plan" above the button; the wait and the failure speak of billing', async () => {
    let fail;
    startCustomerPortal.mockImplementationOnce(() => new Promise((_ok, no) => { fail = no; }));
    renderWithAuth({ tier: 'premium' });
    const manage = screen.getByRole('button', { name: MANAGE });
    expect(manage.previousElementSibling.textContent).toBe('Current plan');
    fireEvent.click(manage);
    const wait = await screen.findByRole('button', { name: 'Opening billing…' });
    expect(wait.disabled).toBe(true);
    await act(async () => { fail(new Error('raw words')); });
    expect(screen.getByRole('alert').textContent).toBe('The billing page did not open.Try again');
    expect(screen.getByRole('button', { name: MANAGE }).disabled).toBe(false);
  });

  it('a Founder reads that the chair includes the plan, and meets no billing button', () => {
    renderWithAuth({ tier: 'premium', isFounder: true });
    expect(screen.getByText('Your chair includes this plan’s features, but not its monthly credits.').tagName).toBe('P');
    expect(screen.queryByRole('button', { name: MANAGE })).toBeNull();
    expect(screen.queryByRole('button', { name: SUBSCRIBE })).toBeNull();
  });

  // Sheet 7, rows 722, 723, 730, 743.
  it('a visitor who presses Subscribe or a pack meets the sign-in, at Create account, and no error', () => {
    const setAuthModalOpen = vi.fn();
    storeState.setAuthModalOpen = setAuthModalOpen;
    startCheckout.mockClear();
    renderWithAuth({ tier: 'anon' });
    fireEvent.click(screen.getByRole('button', { name: SUBSCRIBE }));
    fireEvent.click(screen.getAllByRole('button', { name: /^Buy \d+ credits/ })[0]);
    expect(setAuthModalOpen.mock.calls).toEqual([[true, 'signup'], [true, 'signup']]);
    expect(startCheckout).not.toHaveBeenCalled(); // anchored: the two presses are counted on the line above
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('a pack: its price in a column of its own, "Buy" on its button, the wait and the failure beside that button', async () => {
    let fail;
    startCheckout.mockImplementationOnce(() => new Promise((_ok, no) => { fail = no; }));
    renderWithAuth({ tier: 'free' });
    const button = screen.getAllByRole('button', { name: /^Buy \d+ credits/ })[1];
    const row = button.closest('tr');
    expect([...row.children].map((c) => c.textContent)).toEqual(['60 credits', '$9.99', '$0.17', 'Buy']);
    expect([...row.closest('table').querySelectorAll('thead th')].map((c) => c.textContent)).toEqual(['Pack', 'Price', 'Per credit', 'Buy']);
    fireEvent.click(button);
    expect((await screen.findByRole('button', { name: 'Opening checkout…' })).closest('tr')).toBe(row);
    await act(async () => { fail(new Error('raw words')); });
    expect(screen.getAllByRole('alert').map((a) => [a.textContent, a.closest('tr') === row])).toEqual([['Checkout could not start. Try again.', true]]);
  });

  it('HYDRATING: a pack\'s button waits for the account too', () => {
    renderWithAuth({ tier: 'anon', loading: true });
    expect(screen.getAllByRole('button', { name: /^Buy \d+ credits/ }).map((b) => b.disabled)).toEqual([true, true, true]);
  });

  it('after the prices, the way to the terms on refunds (row 729)', () => {
    renderWithAuth({ tier: 'free' });
    const link = screen.getByRole('link', { name: 'Refunds and cancellation' });
    expect(link.getAttribute('href')).toBe('/refunds');
    expect(link.parentElement.textContent).toBe('The price on this page is the price at checkout, before tax. Prices are in US dollars. Refunds and cancellation');
  });

  it('NON-VACUITY: auth.loading is the ONLY difference between blocked and live', () => {
    // The same button, the same tier, the same harness — driven both ways. If
    // some other arm (notConfigured, an in-flight loading key) were doing the
    // disabling, both readings would agree and this case would red.
    const blocked = renderWithAuth({ tier: 'free', loading: true });
    expect(screen.getByRole('button', { name: SUBSCRIBE }).disabled).toBe(true);
    blocked.unmount();
    renderWithAuth({ tier: 'free', loading: false });
    expect(screen.getByRole('button', { name: SUBSCRIBE }).disabled).toBe(false);
  });
});

describe('PricingPage: a plan that did not load (NEW WORDS 13, row 950)', () => {
  const LINE = 'Your plan did not load. Reload the page.';
  it('no plan is marked as the reader\'s, none can be subscribed to, and one line stands above the plans', () => {
    renderWithAuth({ tier: 'free', planUnread: true });
    const line = screen.getByText(LINE);
    expect(line.compareDocumentPosition(document.querySelector('table')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole('button', { name: SUBSCRIBE }).disabled).toBe(true);
    expect(screen.queryByText('Current plan')).toBeNull(); // anchored: the same plan is marked in the next case
  });
  it('a plan that loaded is marked, and carries no such line', () => {
    renderWithAuth({ tier: 'free' });
    expect(screen.getByText('Current plan')).toBeTruthy();
    expect(screen.queryByText(LINE)).toBeNull();
  });
});
