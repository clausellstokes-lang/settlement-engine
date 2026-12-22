/**
 * @vitest-environment jsdom
 *
 * pressesAfterTheCheckout.test.jsx (PAGES 1): the presses of the pages a person buys on, once the checkout has answered or was left.
 * The real pages, over a stand-in for lib/stripe.js whose calls resolve as they do while the browser leaves for the payment page.
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const M = vi.hoisted(() => ({ refusal: null, state: {
  auth: { user: { id: 'u1', email: 'me@example.test' }, session: {}, loading: false, tier: 'free', role: 'user', displayName: 'Zq', avatarUrl: '', emailNotifications: true, modelPreference: null, isFounder: false },
  creditBalance: 0, isElevated: () => false, isDeveloper: () => false, savedSettlements: [], campaigns: [], maxSaves: () => 3, canSave: () => true,
  lifetimeNarrateCount: 0, productPrefs: {}, dossierEntitlements: { s1: false }, initAuth: null,
} }));
vi.mock('../../src/lib/supabase.js', () => {
  const none = Promise.resolve({ data: null, error: null });
  const q = new Proxy(() => q, { get: (_t, k) => (k === 'then' ? none.then.bind(none) : q) });
  return { isConfigured: true, withTimeout: (p) => p, hasStoredAuthToken: () => true, supabase: {
    rpc: () => none, from: () => q, channel: () => q, removeChannel: () => {},
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }), getUser: async () => ({ data: { user: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    functions: { invoke: () => none },
  } };
});
vi.mock('../../src/lib/stripe.js', async (importOriginal) => ({ ...(await importOriginal()),
  startCheckout: vi.fn(async () => { if (M.refusal) throw new Error(M.refusal); return { redeemNotice: null }; }),
  startCustomerPortal: vi.fn(async () => {}),
}));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true, launchControlsShown: () => true }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(M.state);
  useStore.subscribe = () => () => {};
  useStore.getState = () => M.state;
  return { useStore };
});

import AccountPage from '../../src/components/AccountPage.jsx';
import PricingPage from '../../src/components/PricingPage.jsx';
import ExportUnlockDialog from '../../src/components/dossier/ExportUnlockDialog.jsx';
import { startCheckout, startCustomerPortal } from '../../src/lib/stripe.js';

beforeEach(() => { vi.clearAllMocks(); M.refusal = null; M.state.auth.tier = 'free'; M.state.initAuth = vi.fn(); window.sessionStorage.clear(); });
afterEach(cleanup);

// A2
test('a plan that stands already: the page says so, with "Manage subscription" alone, and the account is read again', async () => {
  M.refusal = 'already_subscribed';
  render(<PricingPage onNavigate={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: 'Subscribe' }));
  const said = await screen.findByRole('alert');
  expect(said.querySelector('p').textContent).toBe('This account already has a plan.');
  expect([...said.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Manage subscription']);
  expect(M.state.initAuth).toHaveBeenCalledTimes(1);
  fireEvent.click(said.querySelector('button'));
  await waitFor(() => expect(startCustomerPortal).toHaveBeenCalledTimes(1));
});

test('an account that is not active: each press says so, and offers no second try', async () => {
  const words = 'This account is not active. Write to Support.';
  M.refusal = 'account_inactive';
  render(<PricingPage onNavigate={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: 'Subscribe' }));
  const said = await screen.findByRole('alert');
  expect(said.querySelector('p').textContent).toBe(words);
  expect(said.querySelectorAll('button')).toHaveLength(0);
  cleanup();
  M.state.auth.tier = 'premium';
  startCustomerPortal.mockRejectedValueOnce(new Error('account_inactive'));
  render(<AccountPage routeSection="subscription" onNavigateAdmin={() => {}} />);
  fireEvent.click(await screen.findByRole('button', { name: 'Manage subscription' }));
  expect((await screen.findByRole('alert')).textContent).toBe(words);
});

// A3
const shownAgain = () => fireEvent(window, Object.assign(new Event('pageshow'), { persisted: true }));
const LEFT = [
  ['a purchase on Pricing', 'free', () => <PricingPage onNavigate={() => {}} />, 'Subscribe', startCheckout],
  ['the billing press on Pricing', 'premium', () => <PricingPage onNavigate={() => {}} />, 'Manage subscription', startCustomerPortal],
  ['the billing press in Account', 'premium', () => <AccountPage routeSection="subscription" onNavigateAdmin={() => {}} />, 'Manage subscription', startCustomerPortal],
  ['the PDF\'s question', 'free', () => <ExportUnlockDialog open saveId="s1" onClose={() => {}} />, 'Continue to checkout', startCheckout],
];
test('shown again by the browser\'s Back: each press of the checkout and of the billing page is live', async () => {
  for (const [what, tier, page, name, call] of LEFT) {
    vi.clearAllMocks();
    M.state.auth.tier = tier;
    render(page());
    fireEvent.click(await screen.findByRole('button', { name }));
    await waitFor(() => expect(call, what).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole('button', { name }), what).toBeNull(); // anchored: the press above
    shownAgain();
    fireEvent.click(screen.getByRole('button', { name }));
    await waitFor(() => expect(call, what).toHaveBeenCalledTimes(2));
    cleanup();
  }
});

// A5
test('a typed code stands after the payment page has opened', async () => {
  window.sessionStorage.setItem('sf_pending_redeem_code', 'ZQ-CODE');
  render(<PricingPage onNavigate={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: 'Subscribe' }));
  await waitFor(() => expect(startCheckout).toHaveBeenCalledWith('premium', { redeemCode: 'ZQ-CODE' }));
  await new Promise((r) => setTimeout(r, 0));
  expect(window.sessionStorage.getItem('sf_pending_redeem_code')).toBe('ZQ-CODE');
});
