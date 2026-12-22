/**
 * @vitest-environment jsdom
 *
 * checkoutStartedFrom.test.jsx: A PACK OPENED FROM ACCOUNT SAYS SO (sheet 7 of the second pass, row 762), so that a checkout turned
 * back returns there. The press on Pricing through the real lib/stripe.js, read in the request the server gets; what the server
 * does with it: supabase/functions/create-checkout/index.test.ts. Pricing says nothing: it is the server's own default.
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const M = vi.hoisted(() => ({ asked: [], state: {
  auth: { user: { id: 'u1', email: 'me@example.test' }, session: {}, loading: false, tier: 'free', role: 'user', displayName: 'Zq', avatarUrl: '', emailNotifications: true, modelPreference: null, isFounder: false },
  creditBalance: 0, isElevated: () => false, isDeveloper: () => false, savedSettlements: [], campaigns: [], maxSaves: () => 3, canSave: () => true,
  lifetimeNarrateCount: 0, productPrefs: {},
} }));
vi.mock('../../src/lib/supabase.js', () => {
  const none = Promise.resolve({ data: null, error: null });
  const q = new Proxy(() => q, { get: (_t, k) => (k === 'then' ? none.then.bind(none) : q) });
  return { isConfigured: true, withTimeout: (p) => p, hasStoredAuthToken: () => true, supabase: {
    rpc: () => none, from: () => q, channel: () => q, removeChannel: () => {},
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }), getUser: async () => ({ data: { user: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    functions: { invoke: async (name, { body }) => { if (name === 'create-checkout') M.asked.push([name, body]); return { data: null, error: new Error('stopped here') }; } },
  } };
});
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
import { startCheckout } from '../../src/lib/stripe.js';

beforeEach(() => { M.asked.length = 0; });
afterEach(cleanup);

// RE-AIMED (PAGES 1, where NEW WORDS 9 meets NEW WORDS 13): row 968 took the packs off the Account page, so its press leads to
// Pricing; a purchase that names Account is asked of lib/stripe.js itself.
test('a pack started from Account says "account"; the same pack on Pricing says nothing', async () => {
  render(<AccountPage routeSection="subscription" onNavigateAdmin={() => {}} />);
  expect(screen.getByRole('button', { name: 'See credit packs' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /^25\s*credits/ })).toBeNull(); // anchored: the press above
  cleanup();
  await expect(startCheckout('credits_25', { startedFrom: 'account' })).rejects.toThrow('stopped here');
  expect(M.asked).toEqual([['create-checkout', { product: 'credits_25', startedFrom: 'account' }]]);
  render(<PricingPage onNavigate={() => {}} />);
  fireEvent.click(await screen.findByRole('button', { name: /^Buy 25 credits/ }));
  await waitFor(() => expect(M.asked.length).toBe(2));
  expect(M.asked[1]).toEqual(['create-checkout', { product: 'credits_25' }]);
});
