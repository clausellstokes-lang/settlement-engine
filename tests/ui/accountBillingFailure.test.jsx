/** @vitest-environment jsdom */
/**
 * accountBillingFailure.test.jsx (NEW WORDS 13, row 918): a billing page that did not open is said beside "Manage subscription", and the
 * press is open again. The real page and the real section; only the payment service's answer is made to fail.
 */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const portal = vi.hoisted(() => vi.fn());
vi.mock('../../src/lib/stripe.js', async (importOriginal) => ({ .../** @type {any} */ (await importOriginal()), startCustomerPortal: portal }));
vi.mock('../../src/lib/supabase.js', async (importOriginal) => {
  const answer = { data: [], error: null };
  const query = /** @type {any} */ (new Proxy(() => {}, { get: (_t, k) => (k === 'then' ? (/** @type {any} */ ok) => ok(answer) : () => query) }));
  return {
    .../** @type {any} */ (await importOriginal()), isConfigured: true,
    supabase: { from: () => query, rpc: async () => answer, functions: { invoke: async () => answer }, auth: { getSession: async () => ({ data: { session: null } }), getUser: async () => ({ data: { user: null } }) } },
  };
});

import { useStore } from '../../src/store/index.js';
import AccountPage from '../../src/components/AccountPage.jsx';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

test('the failure reaches the section, and the press can be tried again', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  portal.mockRejectedValueOnce(new Error('portal: 500'));
  useStore.setState((s) => ({ auth: { ...s.auth, user: { id: 'u1', email: 'gm@example.test' }, tier: 'premium', role: 'user', loading: false } }));
  render(<AccountPage routeSection="subscription" onNavigateAdmin={() => {}} />);
  const press = screen.getByRole('button', { name: 'Manage subscription' });
  fireEvent.click(press);
  const line = await screen.findByText('The billing page did not open. Try again, or write to Support.');
  expect(line.parentElement?.contains(press)).toBe(true);
  expect(/** @type {HTMLButtonElement} */ (screen.getByRole('button', { name: 'Manage subscription' })).disabled).toBe(false);
});
