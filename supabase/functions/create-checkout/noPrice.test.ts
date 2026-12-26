/** noPrice.test.ts: a pack whose price id is not set is refused in plain words, before anybody is asked, counted, stored or sent to the payment service. */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  PURCHASES_OPEN: null, CREDITS_OPEN: null, CREDITS_TESTERS: null, TURNSTILE_SECRET_KEY: null, CLIENT_URL: 'https://settlementforge.com',
  STRIPE_SECRET_KEY: 'sk_test_dummy', SUPABASE_URL: 'https://stub.supabase.co', SUPABASE_ANON_KEY: 'anon_dummy', SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  STRIPE_PRICE_CREDITS_25: null, STRIPE_PRICE_CREDITS_60: '', STRIPE_PRICE_CREDITS_130: null,
});
const { handleCreateCheckout } = await import('./index.ts');
scopedEnv.release();

scopedEnv.test('a pack without its price id: "The checkout did not open. Try again.", a line for the staff that names the secret, and nothing else', async () => {
  const logged: string[] = [];
  const real = console.error;
  console.error = (...a: unknown[]) => { logged.push(a.join(' ')); };
  const nobody = () => { throw new Error('somebody was asked'); };
  try {
    for (const product of ['credits_25', 'credits_60', 'credits_130']) {
      const res = await handleCreateCheckout(new Request('https://edge/create-checkout', {
        method: 'POST', headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: 'Bearer jwt' }, body: JSON.stringify({ product }),
        // deno-lint-ignore no-explicit-any
      }), { adminClient: nobody, userClient: nobody, rateLimit: nobody, stripeClient: {} } as any);
      assertEquals([res.status, await res.json()], [503, { error: 'The checkout did not open. Try again.' }], product);
      assertEquals(logged.pop()!.includes(`STRIPE_PRICE_${product.toUpperCase()} is not set`), true);
    }
    assertEquals(logged, []);
  } finally { console.error = real; }
});
