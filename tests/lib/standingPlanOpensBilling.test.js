// @vitest-environment jsdom
/**
 * standingPlanOpensBilling.test.js: a plan that already stands is refused by create-checkout (409 already_subscribed),
 * and the buyer is led to the billing page, where that plan is resumed, paid or ended, by the one call Pricing and
 * Account share. Any other refusal stays an error for the page to tell.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const invoke = vi.fn();
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }) }, functions: { invoke: (...a) => invoke(...a) } },
}));
vi.mock('../../src/lib/launchGate.js', async (original) => ({ ...(await original()), purchasesOpen: () => true }));
const { startCheckout } = await import('../../src/lib/stripe.js');

const refusal = (error, status) => ({ data: null, error: { message: 'non-2xx', context: new Response(JSON.stringify({ error }), { status }) } });
const answers = (map) => invoke.mockImplementation(async (fn) => map[fn]);
const PORTAL = { data: { url: '#billing' }, error: null };
const called = () => invoke.mock.calls.map(([fn]) => fn);

beforeEach(() => { invoke.mockReset(); window.location.hash = ''; });

describe('a checkout for a plan that stands', () => {
  it('opens the billing page in place of an error', async () => {
    answers({ 'create-checkout': refusal('already_subscribed', 409), 'create-customer-portal': PORTAL });
    expect(await startCheckout('premium')).toEqual({ redeemNotice: null });
    expect(called()).toEqual(['create-checkout', 'create-customer-portal']);
    expect(window.location.hash).toBe('#billing');
  });

  it('any other refusal is an error, and opens nothing', async () => {
    for (const [word, status] of [['already_entitled', 409], ['account_inactive', 403], ['Checkout could not be started', 400]]) {
      invoke.mockReset();
      answers({ 'create-checkout': refusal(word, status), 'create-customer-portal': PORTAL });
      await expect(startCheckout('premium')).rejects.toThrow(word);
      expect(called()).toEqual(['create-checkout']);
    }
    expect(window.location.hash).toBe('');
  });

  it('a billing page that does not open is an error for the page to tell', async () => {
    answers({ 'create-checkout': refusal('already_subscribed', 409), 'create-customer-portal': { data: null, error: { message: 'no answer' } } });
    await expect(startCheckout('premium')).rejects.toThrow('no answer');
  });
});
