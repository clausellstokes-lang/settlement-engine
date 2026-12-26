/**
 * whatIsOnSale.test.ts: which purchase create-checkout starts, in the four states of the two switches and for a named account, and
 * what the tax switch puts on a payment page. The real handler, a payment service that only records.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const packs = [5, 10, 15, 25, 40, 50, 60, 132, 150].map((n) => `credits_${n}`);
const products = [...packs, 'premium', 'surveyor', 'single_dossier'];
const scopedEnv = installScopedTestEnv({
  PURCHASES_OPEN: null, CREDITS_OPEN: null, CREDITS_TESTERS: null, STRIPE_AUTOMATIC_TAX: null, TURNSTILE_SECRET_KEY: null,
  STRIPE_SECRET_KEY: 'sk_test_dummy', SUPABASE_URL: 'https://stub.supabase.co', SUPABASE_ANON_KEY: 'anon_dummy', SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  CLIENT_URL: 'https://settlementforge.com',
  ...Object.fromEntries(products.map((product) => [`STRIPE_PRICE_${product.toUpperCase()}`, `price_${product}`])),
});
const { handleCreateCheckout } = await import('./index.ts');
scopedEnv.release();

type Row = Record<string, unknown>;
const ME = '11111111-1111-4111-8111-111111111111';
const SOMEBODY = '22222222-2222-4222-8222-222222222222';

function shop(customer: string | null = 'cus_mine') {
  const pages: Row[] = [];
  const touched: string[] = [];
  const answer = (data: unknown) => Promise.resolve({ data, error: null });
  const query: Row = {};
  const profile = { stripe_customer_id: customer, is_founder: false, banned_at: null, disabled_at: null, deleted_at: null };
  Object.assign(query, {
    select: () => query, eq: () => query, is: () => query, update: () => query, limit: () => answer([]), upsert: () => { touched.push('stored'); return answer(null); },
    single: () => answer(profile), maybeSingle: () => answer({ stripe_customer_id: 'cus_1' }),
  });
  const deps = {
    adminClient: () => ({ from: () => query, rpc: (fn: string) => { touched.push(fn); return answer(fn === 'ingest_check_rate' ? true : null); } }),
    userClient: () => ({ auth: { getUser: () => answer({ user: { id: ME, email: null } }) }, rpc: () => answer(false) }),
    rateLimit: () => { touched.push('counted'); return Promise.resolve(true); },
    stripeClient: {
      customers: { create: () => { touched.push('customer'); return Promise.resolve({ id: 'cus_1' }); } },
      subscriptions: { list: () => Promise.resolve({ data: [] }) },
      checkout: { sessions: {
        create: (p: Row) => { pages.push(p); return Promise.resolve({ id: 'cs_1', url: 'https://pay.test/1', created: 1 }); },
        list: () => Promise.resolve({ data: [] }),
      } },
    },
  };
  const buy = async (body: Row, signedIn = true) => {
    const res = await handleCreateCheckout(new Request('https://edge/create-checkout', {
      method: 'POST', headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', ...(signedIn ? { Authorization: 'Bearer jwt' } : {}) },
      body: JSON.stringify(body),
      // deno-lint-ignore no-explicit-any
    }), deps as any);
    return `${res.status} ${(await res.json()).error ?? 'page'}`;
  };
  return { buy, pages, touched };
}

async function withEnv(values: Record<string, string>, run: () => Promise<void>) {
  for (const [name, value] of Object.entries(values)) Deno.env.set(name, value);
  try { await run(); } finally { for (const name of Object.keys(values)) Deno.env.delete(name); }
}
/** What a press of each product answers, with the PDF bought as it was, by its token. */
async function answers() {
  const out: Record<string, string> = {};
  for (const product of products) out[product] = await shop().buy({ product, ...(product === 'single_dossier' ? { checkoutToken: 't'.repeat(40) } : {}) });
  return out;
}
const all = (word: string) => Object.fromEntries(products.map((product) => [product, word]));
const CLOSED = '403 purchases_not_open';
const NOT_SOLD = '403 not_on_sale';
const past = Object.fromEntries(packs.filter((k) => !['credits_25', 'credits_60', 'credits_132'].includes(k)).map((k) => [k, NOT_SOLD]));
const PACKS_ALONE = { ...all(CLOSED), credits_25: '200 page', credits_60: '200 page', credits_132: '200 page', ...past };

scopedEnv.test('neither switch: nothing is sold', async () => {
  assertEquals(await answers(), all(CLOSED));
});
scopedEnv.test('CREDITS_OPEN alone: the three packs are sold, and nothing else', async () => {
  await withEnv({ CREDITS_OPEN: 'true' }, async () => assertEquals(await answers(), PACKS_ALONE));
});
scopedEnv.test('PURCHASES_OPEN, with CREDITS_OPEN or without it: everything on sale; the past packs and the single PDF are not', async () => {
  const open = { ...all('200 page'), ...past, single_dossier: NOT_SOLD };
  await withEnv({ PURCHASES_OPEN: 'true' }, async () => assertEquals(await answers(), open));
  await withEnv({ PURCHASES_OPEN: 'true', CREDITS_OPEN: 'true' }, async () => assertEquals(await answers(), open));
});
scopedEnv.test('a named account buys a pack before anybody else, and nothing besides; every other account finds it closed', async () => {
  await withEnv({ CREDITS_TESTERS: ` ${SOMEBODY}, ${ME} ,` }, async () => assertEquals(await answers(), PACKS_ALONE));
  await withEnv({ CREDITS_TESTERS: SOMEBODY }, async () => {
    const d = shop(null);
    assertEquals(await d.buy({ product: 'credits_25' }), CLOSED);
    assertEquals([d.pages, d.touched.filter((t) => t !== 'is_session_superseded' && !/session/.test(t))], [[], []]); // nobody counted, stored or sent to the payment service
    assertEquals(await shop().buy({ product: 'credits_25' }, false), '400 Checkout could not be started'); // nobody is named without a sign-in
  });
  for (const value of ['', ',', ' ']) await withEnv({ CREDITS_TESTERS: value }, async () => assertEquals(await shop().buy({ product: 'credits_25' }), CLOSED));
});
scopedEnv.test('a switch that is not exactly true is closed', async () => {
  for (const value of ['', 'True', '1', 'yes', ' true']) {
    await withEnv({ CREDITS_OPEN: value }, async () => assertEquals(await shop().buy({ product: 'credits_25' }), CLOSED, value));
  }
});
scopedEnv.test('no card is kept for automatic reloading while only the packs are open', async () => {
  const kept = async () => { const d = shop(); await d.buy({ product: 'credits_25', savePaymentMethod: true }); return d.pages[0].payment_intent_data ?? null; };
  await withEnv({ CREDITS_OPEN: 'true' }, async () => assertEquals(await kept(), null));
  await withEnv({ PURCHASES_OPEN: 'true' }, async () => assertEquals(await kept(), { setup_future_usage: 'off_session' }));
});
scopedEnv.test('the tax: worked out by the payment service where the switch says so, with the address asked for; not a word of it otherwise', async () => {
  const taxed = async () => {
    const d = shop();
    await d.buy({ product: 'credits_25' });
    const { automatic_tax, billing_address_collection, customer_update } = d.pages[0];
    return { automatic_tax, billing_address_collection, customer_update };
  };
  const none = { automatic_tax: undefined, billing_address_collection: undefined, customer_update: undefined };
  await withEnv({ CREDITS_OPEN: 'true' }, async () => assertEquals(await taxed(), none));
  await withEnv({ CREDITS_OPEN: 'true', STRIPE_AUTOMATIC_TAX: 'yes' }, async () => assertEquals(await taxed(), none));
  await withEnv({ CREDITS_OPEN: 'true', STRIPE_AUTOMATIC_TAX: 'true' }, async () => assertEquals(await taxed(), {
    automatic_tax: { enabled: true }, billing_address_collection: 'required', customer_update: { address: 'auto' },
  }));
});
