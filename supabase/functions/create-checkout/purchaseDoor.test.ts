/**
 * purchaseDoor.test.ts: what create-checkout holds to before a payment page is opened. The real handler runs over a
 * small database held in memory, whose filters hold as the real one's do, and a payment service that only records.
 * Nothing here reaches a network.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  STRIPE_SECRET_KEY: 'sk_test_dummy',
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  CLIENT_URL: 'https://settlementforge.com',
  STRIPE_PRICE_CREDITS_25: 'price_credits_25',
  STRIPE_PRICE_PREMIUM: 'price_premium',
  STRIPE_PRICE_SINGLE_DOSSIER: 'price_single_dossier',
  STRIPE_PRICE_SURVEYOR: 'price_surveyor',
  TURNSTILE_SECRET_KEY: null,
});
const { handleCreateCheckout } = await import('./index.ts');
scopedEnv.release();

type Row = Record<string, unknown>;
const ME = '11111111-1111-4111-8111-111111111111';

function makeDoor(profile: Row = {}) {
  const tables: Record<string, Row[]> = {
    profiles: [{ id: ME, tier: 'free', is_founder: false, banned_at: null, disabled_at: null, deleted_at: null, stripe_customer_id: null, stripe_subscription_id: null, ...profile }],
    dossier_purchases: [],
  };
  const made: string[] = [];
  const removed: string[] = [];
  const pages: Row[] = [];
  const asked: Array<[string, Row]> = [];
  const hold: { customers?: Promise<void> } = {};
  const from = (table: string) => {
    const wants: Array<(r: Row) => boolean> = [];
    let set: Row | null = null;
    const run = () => {
      const rows = (tables[table] ??= []).filter((r) => wants.every((w) => w(r)));
      if (set) for (const r of rows) Object.assign(r, set);
      return rows.map((r) => ({ ...r }));
    };
    const one = () => Promise.resolve({ data: run()[0] ?? null, error: null });
    const q = {
      select: () => q,
      update: (vals: Row) => { set = vals; return q; },
      eq: (c: string, v: unknown) => { wants.push((r) => r[c] === v); return q; },
      is: (c: string, v: unknown) => { wants.push((r) => (r[c] ?? null) === v); return q; },
      single: one,
      maybeSingle: one,
      upsert: (row: Row, o: { onConflict: string; ignoreDuplicates?: boolean }) => {
        const stood = (tables[table] ??= []).find((r) => r[o.onConflict] === row[o.onConflict]);
        if (!stood) tables[table].push({ ...row });
        else if (!o.ignoreDuplicates) Object.assign(stood, row);
        return Promise.resolve({ data: null, error: null });
      },
      then: (done: (v: unknown) => unknown) => Promise.resolve({ data: run(), error: null }).then(done),
    };
    return q;
  };
  const rate = new Map<string, number>();
  const client = {
    from,
    rpc: (fn: string, args: Row) => {
      asked.push([fn, args]);
      if (fn === 'ingest_check_rate') {
        const n = (rate.get(args.p_key as string) ?? 0) + 1;
        rate.set(args.p_key as string, n);
        return Promise.resolve({ data: n <= (args.p_max as number), error: null });
      }
      return Promise.resolve({ data: null, error: null });
    },
  };
  const stripeClient = {
    customers: {
      create: async () => { const id = `cus_${made.length + 1}`; made.push(id); await hold.customers; return { id }; },
      del: (id: string) => { removed.push(id); return Promise.resolve({ id, deleted: true }); },
    },
    checkout: { sessions: { create: (p: Row) => { pages.push(p); return Promise.resolve({ id: `cs_${pages.length}`, url: 'https://pay.test/1' }); } } },
  };
  const press = (body: Row, signedIn = true) => handleCreateCheckout(
    new Request('https://edge/create-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(signedIn ? { Authorization: 'Bearer jwt' } : {}) }, body: JSON.stringify(body) }),
    {
      stripeClient, adminClient: () => client, rateLimit: () => Promise.resolve(true),
      userClient: () => ({ auth: { getUser: () => Promise.resolve({ data: { user: { id: ME, email: 'me@example.test' } }, error: null }) } }),
      // deno-lint-ignore no-explicit-any
    } as any,
  );
  return { tables, me: tables.profiles[0], made, removed, pages, asked, hold, client, press };
}

scopedEnv.test('one account, one customer: two pages opened at once are the same customer\'s, and the other is taken away', async () => {
  const d = makeDoor();
  let go = () => {};
  d.hold.customers = new Promise<void>((r) => { go = r; });
  const both = [d.press({ product: 'credits_25' }), d.press({ product: 'credits_25' })];
  while (d.made.length < 2) await new Promise((r) => setTimeout(r, 1));
  go();
  assertEquals((await Promise.all(both)).map((r) => r.status), [200, 200]);
  assertEquals(d.pages.map((p) => p.customer), [d.me.stripe_customer_id, d.me.stripe_customer_id]);
  assertEquals(d.removed, d.made.filter((id) => id !== d.me.stripe_customer_id));
});

scopedEnv.test('one account, one customer: an account that names one makes no other', async () => {
  const d = makeDoor({ stripe_customer_id: 'cus_mine' });
  assertEquals((await d.press({ product: 'credits_25' })).status, 200);
  assertEquals([d.made, d.me.stripe_customer_id, d.pages[0].customer], [[], 'cus_mine', 'cus_mine']);
});

scopedEnv.test('an account opens thirty payment pages an hour, whatever it buys; the next is refused and makes nothing', async () => {
  const d = makeDoor();
  const buys = [{ product: 'credits_25' }, { product: 'single_dossier', checkoutToken: 't'.repeat(40) }];
  for (let i = 0; i < 30; i++) assertEquals((await d.press(buys[i % 2])).status, 200);
  for (const buy of buys) {
    const res = await d.press(buy);
    assertEquals([res.status, (await res.json()).error], [429, 'Too many checkout attempts. Try again later.']);
  }
  assertEquals(d.pages.length, 30);
  const counted = d.asked.filter(([fn]) => fn === 'ingest_check_rate').map(([, a]) => a);
  assertEquals(new Set(counted.map((a) => JSON.stringify(a))), new Set([JSON.stringify({ p_key: `cco:u:${ME}`, p_max: 30, p_window_seconds: 3600 })]));
  // A buyer without an account is held by the address's own limit, not by an account's.
  assertEquals((await d.press(buys[1], false)).status, 200);
});

scopedEnv.test('a count that could not be read opens no page (429)', async () => {
  const d = makeDoor();
  d.client.rpc = () => Promise.resolve({ data: null, error: { message: 'no answer' } } as never);
  assertEquals((await d.press({ product: 'credits_25' })).status, 429);
  assertEquals([d.made, d.pages], [[], []]);
});

scopedEnv.test('one payment\'s token carries one settlement: the first one sent with it stands', async () => {
  const d = makeDoor();
  const buy = (name: string) => d.press({ product: 'single_dossier', checkoutToken: 't'.repeat(40), settlement: { name } }, false);
  for (const name of ['Ashford', 'Bramble', 'Coldwater']) assertEquals((await buy(name)).status, 200);
  assertEquals(d.tables.dossier_purchases.map((r) => r.settlement), [{ name: 'Ashford' }]);
  // Another purchase has a token of its own, and carries its own.
  await d.press({ product: 'single_dossier', checkoutToken: 'u'.repeat(40), settlement: { name: 'Bramble' } }, false);
  assertEquals(d.tables.dossier_purchases.length, 2);
});
