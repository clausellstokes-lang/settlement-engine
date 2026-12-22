/**
 * noticesInAnyOrder.test.ts: the payment service's notices in any order.
 *
 * One table of cases. Every order in which the notices of one purchase can come leaves the account the same, and
 * so does the same notice twice. The real handler runs on signed requests, over a small database held in memory
 * whose filters hold as the real one's do, and a payment service that answers with the purchase's state at the
 * minute it is asked. Nothing here reaches a network.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const SECRET = 'whsec_test_secret_for_unit_tests';
const scopedEnv = installScopedTestEnv({
  STRIPE_SECRET_KEY: 'sk_test_dummy',
  STRIPE_WEBHOOK_SECRET: SECRET,
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  STRIPE_PRICE_PREMIUM: 'price_premium',
  STRIPE_PRICE_SURVEYOR: 'price_surveyor',
});
const { handleStripeWebhook } = await import('./index.ts');
scopedEnv.release();

type Row = Record<string, unknown>;
type Live = { status: string; pause_collection: unknown };
type Notice = { name: string; type: string; object: Row; live: Live };

const ME = '11111111-1111-4111-8111-111111111111';
const CUSTOMER = 'cus_me';
const SUB = 'sub_bought';

// ── The database ─────────────────────────────────────────────────────────────
const at = (row: Row, col: string): unknown => {
  const [head, key] = col.split('->>');
  return key ? (row[head] as Row | undefined)?.[key] : row[head];
};
const pattern = (p: string) =>
  new RegExp(`^${p.replace(/\\([\\%_])|([.*+?^${}()|[\]\\])|(%)|(_)/g, (_m, esc, meta, any, one) =>
    esc ? esc.replace(/[\\]/g, '\\\\') : meta ? `\\${meta}` : any ? '.*' : one ? '.' : '')}$`, 'i');

function makeWorld(profiles: Row[], opts: { surveyor?: Row[]; live?: Live; sub?: string } = {}) {
  const tables: Record<string, Row[]> = {
    profiles: profiles.map((p) => ({ is_founder: false, tier: 'free', banned_at: null, deleted_at: null, disabled_at: null,
      stripe_customer_id: null, stripe_subscription_id: null, email: null, ...p })),
    surveyor_entitlements: (opts.surveyor ?? []).map((r) => ({ ...r })),
    credit_ledger: [], money_events: [],
  };
  const auth: Record<string, unknown> = {};
  const heard = new Set<string>();
  const payment = { live: opts.live ?? { status: 'active', pause_collection: null } as Live, asked: [] as string[], sent: [] as string[] };

  const query = (table: string) => {
    const wants: Array<(r: Row) => boolean> = [];
    let set: Row | null = null;
    const run = () => {
      const rows = (tables[table] ?? []).filter((r) => wants.every((w) => w(r)));
      if (set) for (const r of rows) Object.assign(r, set);
      return rows.map((r) => ({ ...r }));
    };
    const q = {
      select: () => q,
      order: () => q,
      limit: () => q,
      update: (vals: Row) => { set = vals; return q; },
      eq: (c: string, v: unknown) => { wants.push((r) => at(r, c) === v); return q; },
      is: (c: string, v: unknown) => { wants.push((r) => (at(r, c) ?? null) === v); return q; },
      in: (c: string, v: unknown[]) => { wants.push((r) => v.includes(at(r, c))); return q; },
      ilike: (c: string, v: string) => { wants.push((r) => typeof at(r, c) === 'string' && pattern(v).test(at(r, c) as string)); return q; },
      maybeSingle: () => {
        const rows = run();
        return Promise.resolve(rows.length > 1
          ? { data: null, error: { code: 'PGRST116', message: 'more than one row' } }
          : { data: rows[0] ?? null, error: null });
      },
      then: (done: (v: unknown) => unknown, no?: (e: unknown) => unknown) => Promise.resolve({ data: run(), error: null }).then(done, no),
      upsert: (row: Row) => {
        if (!tables[table].some((r) => r.event_key === row.event_key)) tables[table].push({ status: 'paid', ...row });
        return Promise.resolve({ data: null, error: null });
      },
    };
    return q;
  };
  const person = (id: unknown) => tables.profiles.find((p) => p.id === id);
  // deno-lint-ignore no-explicit-any
  const rpcs: Record<string, (a: any) => unknown> = {
    claim_stripe_webhook_event: (a) => {
      if (heard.has(a.p_event_id)) return { claimed: false, reason: 'completed' };
      heard.add(a.p_event_id);
      return { claimed: true, lease_token: 'lease' };
    },
    complete_stripe_webhook_event: () => true,
    account_is_active: (a) => { const p = person(a.p_uid); return !!p && p.deleted_at == null && p.banned_at == null && p.disabled_at == null; },
    handle_premium_downgrade: (a) => { const p = person(a.target_user); if (p && !p.is_founder) p.tier = 'free'; return { ok: true }; },
    grant_surveyor_entitlement: (a) => {
      tables.surveyor_entitlements = tables.surveyor_entitlements.filter((r) => r.user_id !== a.p_user);
      tables.surveyor_entitlements.push({ user_id: a.p_user, status: 'active', stripe_subscription_id: a.p_subscription_id });
      return true;
    },
    revoke_surveyor_entitlement_by_subscription: (a) => {
      const hit = tables.surveyor_entitlements.filter((r) => r.status === 'active' && r.stripe_subscription_id === a.p_subscription_id);
      for (const r of hit) r.status = 'revoked';
      return hit.length > 0;
    },
    system_grant_credits: (a) => { tables.credit_ledger.push({ id: `l${tables.credit_ledger.length}`, user_id: a.target_user, amount: a.amount, source: a.source, kind: 'grant', metadata: a.metadata }); return 0; },
  };
  const client = {
    auth: { admin: { updateUserById: (id: string, a: { user_metadata: Row }) => { auth[id] = a.user_metadata.tier; return Promise.resolve({ error: null }); } } },
    from: query,
    rpc: (fn: string, args: Row) => Promise.resolve({ data: rpcs[fn] ? rpcs[fn](args) : { ok: false }, error: null }),
  };
  const stripeClient = {
    subscriptions: { retrieve: (id: string) => { payment.asked.push(id); return Promise.resolve({ id, ...payment.live }); } },
    invoices: { retrieve: (id: string) => Promise.resolve({ id, hosted_invoice_url: null, charge: null }) },
    customers: { retrieve: (id: string) => Promise.resolve({ id, email: null }) },
  };
  const standing = (id = ME) => ({
    tier: person(id)?.tier,
    subscription: person(id)?.stripe_subscription_id ?? null,
    customer: person(id)?.stripe_customer_id ?? null,
    shown: auth[id] ?? 'as it was',
    surveyor: tables.surveyor_entitlements.some((r) => r.user_id === id && r.status === 'active'),
    credits: tables.credit_ledger.filter((r) => r.user_id === id).reduce((n, r) => n + (r.amount as number), 0),
  });
  // deno-lint-ignore no-explicit-any
  return { tables, payment, standing, deps: { adminClient: () => client, stripeClient } as any };
}

// ── The delivery ─────────────────────────────────────────────────────────────
const enc = new TextEncoder();
const key = await crypto.subtle.importKey('raw', enc.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
let sent = 0;
async function deliver(world: ReturnType<typeof makeWorld>, notice: Pick<Notice, 'type' | 'object'>) {
  const body = JSON.stringify({ id: `evt_${++sent}`, type: notice.type, created: 1_800_000_000, data: { object: notice.object } });
  const ts = Math.floor(Date.now() / 1000);
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(`${ts}.${body}`));
  const v1 = Array.from(new Uint8Array(mac)).map((b) => b.toString(16).padStart(2, '0')).join('');
  const quiet = [console.log, console.warn, console.error];
  console.log = console.warn = console.error = () => {};
  try {
    const res = await handleStripeWebhook(new Request('https://edge/stripe-webhook', { method: 'POST', headers: { 'stripe-signature': `t=${ts},v1=${v1}` }, body }), world.deps);
    assertEquals(res.status, 200);
  } finally { [console.log, console.warn, console.error] = quiet; }
}
function* orders<T>(xs: T[]): Generator<T[]> {
  if (xs.length < 2) yield xs;
  else for (let i = 0; i < xs.length; i++) for (const rest of orders([...xs.slice(0, i), ...xs.slice(i + 1)])) yield [xs[i], ...rest];
}

/**
 * Every order; each with the payment service already at the purchase's end, and with it no further than the
 * newest notice sent; and each of these again with every notice sent twice, and with the whole row sent twice.
 */
async function everyOrder(notices: Notice[], world: () => ReturnType<typeof makeWorld>, want: Row) {
  const wrong = new Map<string, string>();
  for (const order of orders(notices)) {
    for (const [again, row] of [['once', order], ['each twice', order.flatMap((n) => [n, n])], ['the row twice', [...order, ...order]]] as const) {
      for (const pace of ['at its end', 'with the notices'] as const) {
        const w = world();
        let newest = pace === 'at its end' ? notices.length - 1 : 0;
        for (const n of row) {
          newest = Math.max(newest, notices.indexOf(n));
          w.payment.live = notices[newest].live;
          await deliver(w, n);
        }
        const { shown, ...stands } = w.standing();
        const got = JSON.stringify(shown === 'as it was' || shown === stands.tier ? stands : { ...stands, shown });
        if (got !== JSON.stringify(want)) wrong.set(got, `${order.map((n) => n.name).join(', ')} (${again}, the service ${pace})`);
      }
    }
  }
  assertEquals(Object.fromEntries(wrong), {}, 'orders that leave the account otherwise');
}

// ── The notices of one purchase, in the order they happen ────────────────────
const RUNS: Live = { status: 'active', pause_collection: null };
const PAUSED: Live = { status: 'active', pause_collection: { behavior: 'void' } };
const OVER: Live = { status: 'canceled', pause_collection: null };
const subscription = (product: string, live: Live, id = SUB): Row => ({
  id, customer: CUSTOMER, ...live, metadata: { supabase_user_id: ME, product }, items: { data: [{ price: { id: `price_${product}` } }] },
});
const of = (product: 'premium' | 'surveyor') => ({
  bought: { name: 'bought', type: 'checkout.session.completed', live: RUNS, object: { id: 'cs_1', payment_status: 'paid', amount_total: 599, currency: 'usd',
    customer: CUSTOMER, subscription: SUB, invoice: 'in_1', metadata: { supabase_user_id: ME, product } } },
  billed: { name: 'billed', type: 'invoice.paid', live: RUNS, object: { id: 'in_1', customer: CUSTOMER, subscription: SUB, billing_reason: 'subscription_create', amount_paid: 599,
    currency: 'usd', period_end: 1_893_456_000, lines: { data: [{ price: { id: `price_${product}` } }] } } },
  runs: { name: 'runs', type: 'customer.subscription.updated', live: RUNS, object: subscription(product, RUNS) },
  paused: { name: 'paused', type: 'customer.subscription.updated', live: PAUSED, object: subscription(product, PAUSED) },
  resumed: { name: 'resumed', type: 'customer.subscription.updated', live: RUNS, object: subscription(product, RUNS) },
  over: { name: 'over', type: 'customer.subscription.deleted', live: OVER, object: subscription(product, OVER) },
} satisfies Record<string, Notice>);

const p = of('premium');
const s = of('surveyor');
const FREE = { id: ME, stripe_customer_id: CUSTOMER };
const CARTOGRAPHER = { ...FREE, tier: 'premium', stripe_subscription_id: 'sub_mine' };
const EARLY_CARTOGRAPHER = { ...FREE, tier: 'premium' };
const FOUNDER = { ...FREE, tier: 'premium', is_founder: true };
const none = { tier: 'free', subscription: null, customer: CUSTOMER, surveyor: false, credits: 0 };

for (const [name, notices, want] of [
  ['bought', [p.bought, p.billed, p.runs], { ...none, tier: 'premium', subscription: SUB, credits: 30 }],
  ['bought, and over', [p.bought, p.billed, p.runs, p.over], { ...none, credits: 30 }],
  ['bought, and paused', [p.bought, p.billed, p.runs, p.paused], { ...none, subscription: SUB, credits: 30 }],
  ['bought, paused, and resumed', [p.bought, p.billed, p.paused, p.resumed], { ...none, tier: 'premium', subscription: SUB, credits: 30 }],
  ['bought, paused, and over', [p.bought, p.billed, p.runs, p.paused, p.over], { ...none, credits: 30 }],
] as Array<[string, Notice[], Row]>) {
  scopedEnv.test(`Cartographer, ${name}: every order leaves the account the same`, () => everyOrder(notices, () => makeWorld([FREE]), want));
}

for (const [who, row] of Object.entries({ FREE, CARTOGRAPHER, EARLY_CARTOGRAPHER, FOUNDER }) as Array<[string, Row]>) {
  const before = { ...none, tier: row.tier ?? 'free', subscription: row.stripe_subscription_id ?? null };
  for (const [name, notices, surveyor] of [
    ['bought', [s.bought, s.billed, s.runs], true],
    ['bought, and over', [s.bought, s.billed, s.runs, s.over], false],
    ['bought, paused, and over', [s.bought, s.billed, s.paused, s.over], false],
  ] as Array<[string, Notice[], boolean]>) {
    scopedEnv.test(`Surveyor, ${name}, ${who}: every order leaves the account the same`, () => everyOrder(notices, () => makeWorld([row]), { ...before, surveyor }));
  }
}

scopedEnv.test('an early Cartographer whose id was never written: paused, its id is written, and it comes back when it is resumed', async () => {
  const w = makeWorld([EARLY_CARTOGRAPHER], { live: PAUSED });
  const own = (live: Live) => ({ ...subscription('premium', live), metadata: {} });
  await deliver(w, { type: 'customer.subscription.updated', object: own(PAUSED) });
  assertEquals([w.standing().tier, w.standing().subscription], ['free', SUB]);
  w.payment.live = RUNS;
  await deliver(w, { type: 'customer.subscription.updated', object: own(RUNS) });
  assertEquals([w.standing().tier, w.standing().subscription], ['premium', SUB]);
});

scopedEnv.test('a subscription that the account does not name raises nothing, whatever it says of itself', async () => {
  for (const metadata of [{}, { supabase_user_id: ME, product: 'premium' }]) {
    for (const row of [FREE, { ...FREE, stripe_customer_id: null }, { ...FREE, stripe_subscription_id: 'sub_mine' }]) {
      const w = makeWorld([row]);
      const before = w.standing();
      await deliver(w, { type: 'customer.subscription.updated', object: { ...subscription('premium', RUNS), metadata } });
      assertEquals(w.standing(), before);
    }
  }
});
