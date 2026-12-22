/**
 * noticesInAnyOrder.test.ts: the payment service's notices in any order.
 *
 * One table of cases. Every order in which the notices of one purchase can come leaves the account the same, and
 * so does the same notice twice. The real handler runs on signed requests, over a small database held in memory
 * whose filters hold as the real one's do, and a payment service that answers with the purchase's state at the
 * minute it is asked. Nothing here reaches a network.
 */
import { assertEquals, assertRejects } from 'https://deno.land/std@0.224.0/assert/mod.ts';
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

function makeWorld(profiles: Row[], opts: { surveyor?: Row[]; live?: Live; attempts?: Row[]; code?: Row; customerEmail?: string;
  /** The one payment is a bill's: a plan's first, or a later one. */
  bill?: 'subscription_create' | 'subscription_cycle' } = {}) {
  const tables: Record<string, Row[]> = {
    profiles: profiles.map((p) => ({ is_founder: false, tier: 'free', banned_at: null, deleted_at: null, disabled_at: null,
      stripe_customer_id: null, stripe_subscription_id: null, email: null, ...p })),
    surveyor_entitlements: (opts.surveyor ?? []).map((r) => ({ ...r })),
    credit_ledger: [], money_events: [],
    credit_auto_reload_attempts: (opts.attempts ?? []).map((r) => ({ ...r })),
  };
  const code = opts.code ? { ...opts.code } : null;
  /** The charge of the one payment, as the payment service has it at the minute it is asked. */
  const charge = { id: 'ch_1', amount: 499, amount_refunded: 0, disputed: false, inquiry: false, receipt_url: 'https://receipt.test/1' };
  const auth: Record<string, unknown> = {};
  const heard = new Set<string>();
  const payment = { live: opts.live ?? { status: 'active', pause_collection: null } as Live, asked: [] as string[], closed: [] as string[],
    /** Runs once, between the payment service's answer and what the handler does with it. */
    meanwhile: null as null | (() => Promise<void>) };
  /** Refused once each: an rpc by its name, 'auth', and 'read' or 'write' of a table by its name. */
  const refuse = new Set<string>();
  const REFUSED = { data: null, error: { message: 'refused once' } };
  const frozen = new Set<unknown>();

  const query = (table: string) => {
    const wants: Array<(r: Row) => boolean> = [];
    let set: Row | null = null;
    const refused = () => refuse.delete(`${set ? 'write' : 'read'} ${table}`);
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
        if (refused()) return Promise.resolve(REFUSED);
        const rows = run();
        return Promise.resolve(rows.length > 1
          ? { data: null, error: { code: 'PGRST116', message: 'more than one row' } }
          : { data: rows[0] ?? null, error: null });
      },
      then: (done: (v: unknown) => unknown, no?: (e: unknown) => unknown) => Promise.resolve(refused() ? REFUSED : { data: run(), error: null }).then(done, no),
      upsert: (row: Row, o: { onConflict: string }) => {
        if (refuse.delete(`insert ${table}`)) return Promise.resolve(REFUSED);
        if (!(tables[table] ??= []).some((r) => r[o.onConflict] === row[o.onConflict])) tables[table].push(table === 'money_events' ? { status: 'paid', ...row } : { ...row });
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
    requeue_account_deletion_cleanup_for_late_billing: () => ({ ok: true }),
    account_is_active: (a) => { const p = person(a.p_uid); return !!p && p.deleted_at == null && p.banned_at == null && p.disabled_at == null; },
    handle_premium_downgrade: (a) => { const p = person(a.target_user); if (p && !p.is_founder) { p.tier = 'free'; frozen.add(p.id); } return { ok: true }; },
    restore_premium_settlements: (a) => { frozen.delete(a.target_user); return 1; },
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
    record_payment_refund_obligation: (a) => ({ status: a.p_status, payment_intent_id: a.p_payment_intent_id, purpose: a.p_purpose, amount_cents: a.p_amount_cents, reason: a.p_reason,
      user_id: a.p_user_id ?? ME, attempt_id: a.p_attempt_id ?? 'attempt_1', checkout_session_id: a.p_checkout_session_id ?? 'cs_owed' }),
    apply_redemption: (a) => {
      if (!code || code.session !== a.p_session_id || (code.status !== 'reserved' && code.status !== 'applied')) return { ok: false, reason: 'no_reserved_redemption' };
      code.status = 'applied';
      return { ok: true, redemption_id: 'red_1', kind: 'credits', user_id: ME, credit_amount: code.amount };
    },
    claim_auto_reload_payment_intent: (a) => {
      const hit = tables.credit_auto_reload_attempts.find((r) => r.id === a.p_attempt && (r.stripe_payment_intent_id ?? a.p_payment_intent) === a.p_payment_intent);
      if (!hit) return { ok: false, reason: 'not_claimed' };
      hit.stripe_payment_intent_id = a.p_payment_intent;
      return { ok: true, state: hit.state };
    },
    // As 246 has it (tests/security/creditsOfAReturnedPayment.pglite.test.js runs the function itself).
    system_clawback_credits: (a) => {
      const key = a.p_session_id;
      const given = tables.credit_ledger.filter((r) => r.kind === 'grant' && ((r.source === 'purchase' || r.source === 'redeem_code')
        ? at(r, 'metadata->>stripe_session_id') === key : r.source === 'monthly_allowance' ? at(r, 'metadata->>stripe_invoice_id') === key : r.source === 'auto_reload' && at(r, 'metadata->>stripe_payment_intent_id') === key));
      const left = given.filter((g) => !tables.credit_ledger.some((r) => r.kind === 'spend' && r.reversed === g.id));
      for (const g of left) tables.credit_ledger.push({ id: `l${tables.credit_ledger.length}`, user_id: g.user_id, amount: -(g.amount as number), source: 'purchase_clawback', kind: 'spend', reversed: g.id, metadata: {} });
      return left.length ? { ok: true } : { ok: false, reason: given.length ? 'already_clawed_back' : 'no_pack_grant' };
    },
    system_grant_credits: (a) => {
      const by = a.metadata.stripe_payment_intent_id ?? a.metadata.stripe_session_id ?? a.metadata.stripe_invoice_id;
      if (tables.credit_ledger.some((r) => r.source === a.source && Object.values(r.metadata as Row).includes(by))) return 0;
      tables.credit_ledger.push({ id: `l${tables.credit_ledger.length}`, user_id: a.target_user, amount: a.amount, source: a.source, kind: 'grant', metadata: a.metadata });
      return 0;
    },
  };
  const client = {
    auth: { admin: { updateUserById: (id: string, a: { user_metadata: Row }) => { if (refuse.delete('auth')) return Promise.resolve(REFUSED); auth[id] = a.user_metadata.tier; return Promise.resolve({ error: null }); } } },
    from: query,
    rpc: (fn: string, args: Row) => Promise.resolve(refuse.delete(fn) ? REFUSED : { data: rpcs[fn] ? rpcs[fn](args) : { ok: false }, error: null }),
  };
  const stripeClient = {
    subscriptions: { retrieve: async (id: string) => {
      payment.asked.push(id);
      const answer = { id, metadata: {}, ...payment.live };
      const { meanwhile } = payment;
      payment.meanwhile = null;
      await meanwhile?.();
      return answer;
    }, cancel: (id: string) => { payment.closed.push(id); return Promise.resolve({ id }); } },
    invoices: { retrieve: (id: string) => Promise.resolve({ id, hosted_invoice_url: null, charge: null, ...(opts.bill ? { payment_intent: 'pi_1', billing_reason: opts.bill, subscription: SUB } : {}) }) },
    customers: {
      retrieve: (id: string) => Promise.resolve({ id, email: opts.customerEmail ?? null }),
      del: (id: string) => { payment.closed.push(id); return Promise.resolve({ id }); },
    },
    refunds: { retrieve: (id: string) => Promise.resolve({ id, status: 'succeeded', amount: 599, currency: 'usd', payment_intent: 'pi_1', metadata: { refund_purpose: 'deleted_account_invoice', reason: 'owed' } }) },
    disputes: { list: () => Promise.resolve({ data: charge.disputed ? [{ id: 'dp_1', status: charge.inquiry ? 'warning_needs_response' : 'needs_response' }] : [] }) },
    charges: { retrieve: () => Promise.resolve({ ...charge, invoice: opts.bill ? 'in_1' : null, payment_intent: 'pi_1' }) },
    checkout: { sessions: { list: (q: Row) => Promise.resolve({ data: opts.attempts || (opts.bill && q.subscription !== SUB) ? [] : [{ id: 'cs_1' }] }) } },
    paymentIntents: { retrieve: (id: string) => Promise.resolve({ id, latest_charge: { ...charge } }) },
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
  return { tables, payment, charge, code, refuse, frozen, standing, deps: { adminClient: () => client, stripeClient } as any };
}

// ── The delivery ─────────────────────────────────────────────────────────────
const enc = new TextEncoder();
const key = await crypto.subtle.importKey('raw', enc.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
let sent = 0;
async function deliver(world: ReturnType<typeof makeWorld>, notice: Pick<Notice, 'type' | 'object'> & { version?: string; created?: number }, said: string[] = []) {
  const body = JSON.stringify({ id: `evt_${++sent}`, type: notice.type, created: notice.created ?? 1_800_000_000, ...(notice.version ? { api_version: notice.version } : {}), data: { object: notice.object } });
  const ts = Math.floor(Date.now() / 1000);
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(`${ts}.${body}`));
  const v1 = Array.from(new Uint8Array(mac)).map((b) => b.toString(16).padStart(2, '0')).join('');
  const quiet = [console.log, console.warn, console.error];
  console.log = console.warn = () => {};
  console.error = (line: unknown) => { said.push(String(line)); };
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

scopedEnv.test('a subscription that the account does not name, and that does not name the account, raises nothing', async () => {
  for (const [metadata, rows] of [
    [{}, [FREE, { ...FREE, stripe_subscription_id: 'sub_mine' }]],
    [{ product: 'premium' }, [FREE]],
    [{ supabase_user_id: ME, product: 'premium' }, [{ ...FREE, stripe_subscription_id: 'sub_mine' }]],
  ] as Array<[Row, Row[]]>) {
    for (const row of rows) {
      const w = makeWorld([row]);
      const before = w.standing();
      await deliver(w, { type: 'customer.subscription.updated', object: { ...subscription('premium', RUNS), metadata } });
      assertEquals(w.standing(), before);
    }
  }
});

// ── A payment returned or disputed ───────────────────────────────────────────
const ATTEMPT = '22222222-2222-4222-8222-222222222222';
const reloaded = { type: 'payment_intent.succeeded', object: { id: 'pi_1', currency: 'usd', amount: 499, amount_received: 499,
  metadata: { purpose: 'credit_auto_reload', supabase_user_id: ME, attempt_id: ATTEMPT, credits: '25' } } };
const packed = { type: 'checkout.session.completed', object: { id: 'cs_1', payment_status: 'paid', amount_total: 499, currency: 'usd', customer: CUSTOMER,
  payment_intent: 'pi_1', metadata: { supabase_user_id: ME, product: 'credits_25', credits: '25' } } };
const RETURNS = {
  returned: { type: 'charge.refunded', object: { id: 'ch_1', invoice: null, payment_intent: 'pi_1', amount: 499, amount_refunded: 499 }, stands: { amount_refunded: 499 }, row: 'refunded' },
  'returned in part': { type: 'charge.refunded', object: { id: 'ch_1', invoice: null, payment_intent: 'pi_1', amount: 499, amount_refunded: 100 }, stands: { amount_refunded: 100 }, row: 'refunded' },
  disputed: { type: 'charge.dispute.created', object: { id: 'dp_1', charge: 'ch_1' }, stands: { disputed: true }, row: 'disputed' },
};
const reload = () => makeWorld([FREE], { attempts: [{ id: ATTEMPT, user_id: ME, state: 'pending', credits_delta: 25, amount_cents: 499, stripe_payment_intent_id: null }] });
const pack = () => makeWorld([FREE], { code: { session: 'cs_1', status: 'reserved', amount: 10 } });
const PAYMENTS = [['an automatic reload', reload, reloaded, 25], ['a pack with a redeem code', pack, packed, 35]] as const;

for (const [what, world, paid, credits] of PAYMENTS) {
  for (const [name, back] of Object.entries(RETURNS)) {
    scopedEnv.test(`${what}, ${name}: every credit it gave goes back, once, and its row says so`, async () => {
      const w = world();
      await deliver(w, paid);
      assertEquals([w.standing().credits, w.tables.money_events.map((e) => e.status)], [credits, ['paid']]);
      Object.assign(w.charge, back.stands);
      for (let i = 0; i < 2; i++) {
        await deliver(w, back);
        assertEquals([w.standing().credits, w.tables.money_events.map((e) => e.status)], [0, [back.row]]);
      }
    });
  }
}

// ── Whose notice it is ───────────────────────────────────────────────────────
const THEM = '33333333-3333-4333-8333-333333333333';
const SHARED = 'shared@example.test';
const THEIRS = { id: THEM, email: SHARED, tier: 'premium', stripe_customer_id: 'cus_theirs', stripe_subscription_id: 'sub_theirs' };
const NEW = 'cus_new';
/** One notice of each kind that is matched to an account, from a customer that no account names. */
const strangers = (metadata: Row) => ({
  bill: { type: 'invoice.paid', object: { id: 'in_new', customer: NEW, customer_email: SHARED, subscription: 'sub_new', subscription_details: { metadata }, billing_reason: 'subscription_cycle',
    amount_paid: 599, currency: 'usd', period_end: 1_893_456_000, lines: { data: [{ price: { id: 'price_premium' } }] } } },
  pause: { type: 'customer.subscription.updated', object: { ...subscription('premium', PAUSED, 'sub_new'), customer: NEW, metadata } },
  end: { type: 'customer.subscription.deleted', object: { ...subscription('premium', OVER, 'sub_new'), customer: NEW, metadata } },
});

scopedEnv.test('a notice goes to the account its subscription names, and an account of the same address keeps its own', async () => {
  for (const mine of [{ id: ME }, { id: ME, stripe_customer_id: 'cus_mine' }]) {
    const w = makeWorld([mine, THEIRS], { customerEmail: SHARED, live: PAUSED });
    const theirs = w.standing(THEM);
    const of = strangers({ supabase_user_id: ME, product: 'premium' });
    await deliver(w, of.bill);
    assertEquals([w.standing().credits, w.standing().customer], [30, mine.stripe_customer_id ?? NEW]);
    await deliver(w, of.pause);
    await deliver(w, of.end);
    assertEquals(w.standing(THEM), theirs);
  }
});

scopedEnv.test('a notice that names no account moves nothing on an account that names another customer, whatever its address', async () => {
  const w = makeWorld([{ id: ME }, THEIRS], { customerEmail: SHARED, live: PAUSED });
  const stood = [w.standing(), w.standing(THEM)];
  const of = strangers({});
  await deliver(w, of.pause);
  await deliver(w, of.end);
  await assertRejects(() => deliver(w, of.bill), Error, 'no matching profile');
  // An account it names, and that is not there, is not looked for by address either, though another has it and names no customer.
  await assertRejects(() => deliver(w, strangers({ supabase_user_id: '44444444-4444-4444-8444-444444444444' }).bill), Error, 'no matching profile');
  assertEquals([w.standing(), w.standing(THEM)], stood);
  const free = makeWorld([{ ...THEIRS, stripe_customer_id: null, stripe_subscription_id: null }], { customerEmail: SHARED, live: PAUSED });
  const before = free.standing(THEM);
  const gone = strangers({ supabase_user_id: '44444444-4444-4444-8444-444444444444' });
  await deliver(free, gone.pause);
  await deliver(free, gone.end);
  await assertRejects(() => deliver(free, gone.bill), Error, 'no matching profile');
  assertEquals(free.standing(THEM), before);
});

scopedEnv.test('an account of the address that names no customer is still found by it, and keeps the customer', async () => {
  const w = makeWorld([{ ...THEIRS, stripe_customer_id: null, stripe_subscription_id: null }], { customerEmail: SHARED });
  await deliver(w, strangers({}).bill);
  assertEquals([w.standing(THEM).customer, w.standing(THEM).credits], [NEW, 30]);
});

for (const [what, world, paid] of PAYMENTS) {
  for (const [name, back] of Object.entries(RETURNS)) {
    scopedEnv.test(`${what}, ${name}: every order of the two notices leaves the same, none of its credits and one row that says so`, async () => {
      for (const order of orders<{ type: string; object: Row }>([paid, back])) {
        for (const row of [order, order.flatMap((n) => [n, n]), [...order, ...order]]) {
          for (const already of [true, false]) {
            const w = world();
            if (already) Object.assign(w.charge, back.stands);
            for (const n of row) {
              if (n === back) Object.assign(w.charge, back.stands);
              await deliver(w, n);
            }
            assertEquals([w.standing().credits, w.tables.money_events.map((e) => e.status)], [0, [back.row]]);
            // Given and taken back, each once: the account's own list tells the same in every order.
            assertEquals(w.tables.credit_ledger.map((r) => [r.kind, r.source]).sort(), (world === pack
              ? [['grant', 'purchase'], ['grant', 'redeem_code'], ['spend', 'purchase_clawback'], ['spend', 'purchase_clawback']]
              : [['grant', 'auto_reload'], ['spend', 'purchase_clawback']]));
          }
        }
      }
    });
  }
}

scopedEnv.test('how a payment stands could not be read: the notice is not taken for heard, and the next one does the whole', async () => {
  for (const [, world, paid] of PAYMENTS) {
    const w = world();
    const answer = w.deps.stripeClient.paymentIntents.retrieve;
    w.deps.stripeClient.paymentIntents.retrieve = () => Promise.reject(new Error('no answer'));
    await assertRejects(() => deliver(w, paid), Error, 'no answer');
    w.deps.stripeClient.paymentIntents.retrieve = answer;
    w.charge.amount_refunded = 499;
    await deliver(w, paid);
    assertEquals([w.standing().credits, w.tables.money_events.map((e) => e.status)], [0, ['refunded']]);
  }
});

// ── A write or a read that is refused, and the same notice again ─────────────
const PAUSED_ACCOUNT = { ...FREE, stripe_subscription_id: SUB };
const shownAs = (w: ReturnType<typeof makeWorld>) => ({ ...w.standing(), frozen: w.frozen.has(ME) });

scopedEnv.test('a resumption whose write is refused once is done whole when its notice comes again', async () => {
  for (const write of ['restore_premium_settlements', 'auth', 'write profiles']) {
    const w = makeWorld([PAUSED_ACCOUNT]);
    w.frozen.add(ME);
    w.refuse.add(write);
    await assertRejects(() => deliver(w, p.resumed), Error, 'refused once');
    await deliver(w, p.resumed);
    assertEquals(shownAs(w), { ...none, tier: 'premium', subscription: SUB, shown: 'premium', frozen: false }, write);
  }
});

scopedEnv.test('the id kept by a paused plan goes when the plan is over; a refusal is loud, and the notice again does it', async () => {
  const w = makeWorld([PAUSED_ACCOUNT], { live: OVER });
  w.refuse.add('write profiles');
  await assertRejects(() => deliver(w, p.over), Error, 'refused once');
  assertEquals(w.standing().subscription, SUB);
  await deliver(w, p.over);
  assertEquals(w.standing().subscription, null);
});

scopedEnv.test('an account found by the name on the subscription, that records another one, is left as it is', async () => {
  for (const tier of ['premium', 'free']) {
    for (const notice of [p.paused, p.resumed, p.over]) {
      const w = makeWorld([{ id: ME, tier, stripe_customer_id: 'cus_other', stripe_subscription_id: 'sub_mine' }], { live: notice.live });
      const before = w.standing();
      await deliver(w, notice);
      assertEquals(w.standing(), before, `${tier}, ${notice.name}`);
    }
  }
});

// ── Two notices handled at the same moment ───────────────────────────────────
for (const [name, row, first, second, want] of [
  ['paused, and resumed meanwhile', { ...PAUSED_ACCOUNT, tier: 'premium' }, p.paused, p.resumed, { tier: 'premium', subscription: SUB, frozen: false }],
  ['resumed, and paused meanwhile', PAUSED_ACCOUNT, p.resumed, p.paused, { tier: 'free', subscription: SUB, frozen: true }],
  ['resumed, and over meanwhile', PAUSED_ACCOUNT, p.resumed, p.over, { tier: 'free', subscription: null, frozen: true }],
  ['bought, and paused meanwhile', FREE, p.bought, p.paused, { tier: 'free', subscription: SUB, frozen: true }],
  ['bought, and over meanwhile', FREE, p.bought, p.over, { tier: 'free', subscription: null, frozen: true }],
  ['bought while paused, and resumed meanwhile', FREE, { ...p.bought, live: PAUSED }, p.resumed, { tier: 'premium', subscription: SUB, frozen: false }],
] as Array<[string, Row, Notice, Notice, Row]>) {
  scopedEnv.test(`at the same moment: ${name}: the account ends as the subscription stands`, async () => {
    const w = makeWorld([row], { live: first.live });
    w.payment.meanwhile = async () => { w.payment.live = second.live; await deliver(w, second); };
    await deliver(w, first);
    const { tier, subscription, shown, frozen } = shownAs(w);
    assertEquals({ tier, subscription, frozen }, want);
    assertEquals(shown, tier);
    const asked = w.payment.asked.length;
    // Asked once more after a write, and no more than that: nothing goes round.
    assertEquals(asked <= 4, true, `asked ${asked} times`);
  });
}

scopedEnv.test('asked once more, and no answer: the notice is not taken for heard, and the next one does the whole', async () => {
  const w = makeWorld([{ ...PAUSED_ACCOUNT, tier: 'premium' }], { live: PAUSED });
  const answer = w.deps.stripeClient.subscriptions.retrieve;
  let asked = 0;
  w.deps.stripeClient.subscriptions.retrieve = (id: string) => ++asked === 2 ? Promise.reject(new Error('no answer')) : answer(id);
  await assertRejects(() => deliver(w, p.paused), Error, 'no answer');
  w.payment.live = RUNS;
  await deliver(w, p.paused);
  assertEquals([w.standing().tier, w.frozen.has(ME)], ['premium', false]);
});

// ── A question that failed is not an answer ──────────────────────────────────
scopedEnv.test('an account that could not be looked for is not taken for none: loud, nothing moves, and the notice again does it all', async () => {
  const w = makeWorld([{ id: ME, tier: 'premium', stripe_customer_id: NEW, stripe_subscription_id: 'sub_new' }, { ...THEIRS, stripe_customer_id: null, stripe_subscription_id: null }], { customerEmail: SHARED });
  const stood = [w.standing(), w.standing(THEM)];
  const of = strangers({});
  w.refuse.add('read profiles');
  await assertRejects(() => deliver(w, of.bill), Error, 'refused once');
  assertEquals([w.standing(), w.standing(THEM)], stood);
  await deliver(w, of.bill);
  assertEquals([w.standing().credits, w.standing(THEM)], [30, stood[1]]);
});

scopedEnv.test('a customer that could not be written on its account is loud, and one that is written stays', async () => {
  const w = makeWorld([{ id: ME }]);
  const named = strangers({ supabase_user_id: ME }).bill;
  w.refuse.add('write profiles');
  await assertRejects(() => deliver(w, named), Error, 'refused once');
  assertEquals(w.standing().credits, 0);
  await deliver(w, named);
  assertEquals([w.standing().customer, w.standing().credits], [NEW, 30]);
});

scopedEnv.test('an account that came to name a customer meanwhile keeps it', async () => {
  const w = makeWorld([{ id: ME }]);
  const row = w.tables.profiles[0];
  // Another request writes one between the read of the account and the write on it.
  const { from } = w.deps.adminClient();
  w.deps.adminClient().from = (table: string) => {
    const q = from(table);
    const update = q.update;
    q.update = (vals: Row) => { if (vals.stripe_customer_id) row.stripe_customer_id = 'cus_first'; return update(vals); };
    return q;
  };
  await deliver(w, strangers({ supabase_user_id: ME }).bill);
  assertEquals(w.standing().customer, 'cus_first');
});

scopedEnv.test('whether credits were already given could not be read: loud, and the notice again gives them once', async () => {
  for (const [world, notice, credits] of [[() => makeWorld([CARTOGRAPHER]), p.billed, 30], [pack, packed, 35]] as const) {
    const w = world();
    if (w.code) w.code.status = 'applied';
    w.refuse.add('read credit_ledger');
    await assertRejects(() => deliver(w, notice), Error, 'refused once');
    assertEquals(w.standing().credits, 0);
    await deliver(w, notice);
    assertEquals(w.standing().credits, credits);
  }
});

scopedEnv.test('a redeem code whose credits could not be given, or looked for, is loud; the notice again gives them, once', async () => {
  for (const refused of ['read credit_ledger', 'system_grant_credits']) {
    const w = pack();
    w.refuse.add(refused);
    await assertRejects(() => deliver(w, packed), Error, 'refused once', refused);
    for (let i = 0; i < 2; i++) await deliver(w, packed);
    assertEquals(w.standing().credits, 35, refused);
  }
});

// ── A bill returned or disputed ──────────────────────────────────────────────
const billed = (reason: string, product: 'premium' | 'surveyor' = 'premium') => ({ ...of(product).billed, object: { ...of(product).billed.object, billing_reason: reason, payment_intent: 'pi_1' } });
const withCode = (bill: 'subscription_create' | 'subscription_cycle') => () => makeWorld([{ ...FREE, tier: 'premium', stripe_subscription_id: SUB }], { bill, code: { session: 'cs_1', status: 'reserved', amount: 10 } });

for (const [name, back] of Object.entries(RETURNS)) {
  const returned = { ...back, object: { ...back.object, ...(back.type === 'charge.refunded' ? { invoice: 'in_1' } : {}) } };
  const alike = async (world: () => ReturnType<typeof makeWorld>, notices: Array<{ type: string; object: Row }>, credits: number, rows: string[]) => {
    for (const order of orders(notices)) {
      for (const row of [order, [...order, ...order]]) {
        for (const already of [true, false]) {
          const w = world();
          if (already) Object.assign(w.charge, back.stands);
          for (const n of row) {
            if (n === returned) Object.assign(w.charge, back.stands);
            await deliver(w, n);
          }
          assertEquals([w.standing().credits, w.standing().tier, w.tables.money_events.map((e) => e.status)], [credits, 'premium', rows]);
        }
      }
    }
  };
  scopedEnv.test(`a plan's first bill, ${name}: in every order its month and the code of its checkout go back, once`, () =>
    alike(withCode('subscription_create'), [p.bought, billed('subscription_create'), returned], 0, [back.row]));
  scopedEnv.test(`a plan's later bill, ${name}: in every order its own month goes back, and what the first checkout gave stays`, async () => {
    await alike(() => {
      const w = withCode('subscription_cycle')();
      w.tables.credit_ledger.push({ id: 'code', user_id: ME, amount: 10, source: 'redeem_code', kind: 'grant', metadata: { stripe_session_id: 'cs_1' } },
        { id: 'first', user_id: ME, amount: 30, source: 'monthly_allowance', kind: 'grant', metadata: { stripe_invoice_id: 'in_0' } });
      return w;
    }, [billed('subscription_cycle'), returned], 40, [back.row]);
  });
}

scopedEnv.test('a plan that ends keeps the credits its months gave', async () => {
  const w = withCode('subscription_create')();
  for (const n of [p.bought, billed('subscription_create')]) await deliver(w, n);
  w.payment.live = OVER;
  await deliver(w, p.over);
  assertEquals([w.standing().tier, w.standing().credits], ['free', 40]);
});

// ── The version a notice is written in ───────────────────────────────────────
scopedEnv.test('a notice in another version than the calls\' own is said once in the log; one in ours, or that names none, is not', async () => {
  for (const [version, times] of [['2025-03-31.basil', 1], ['2023-10-16', 0], [undefined, 0]] as const) {
    const said: string[] = [];
    const w = makeWorld([CARTOGRAPHER]);
    await deliver(w, { ...p.billed, version }, said);
    assertEquals(said.filter((line) => line.includes('"stage":"api_version"')).length, times, String(version));
    assertEquals(w.standing().credits, 30);
  }
});

// ── An account that is switched off while a notice comes ─────────────────────
scopedEnv.test('an account switched off, whose plan and customer are ended there, names neither any more, and is without the plan', async () => {
  const free = { amount_total: 0, amount_paid: 0 };
  const notices = [p.runs, { ...p.billed, object: { ...p.billed.object, ...free, subscription_details: { metadata: { supabase_user_id: ME } } } }, { ...p.bought, object: { ...p.bought.object, ...free } }, p.over];
  for (const notice of notices) {
    for (const mark of ['banned_at', 'disabled_at']) {
      const w = makeWorld([{ ...FREE, tier: 'premium', stripe_subscription_id: SUB, [mark]: '2026-07-24T00:00:00Z' }]);
      for (let i = 0; i < 2; i++) await deliver(w, notice);
      assertEquals([w.standing().tier, w.standing().subscription, w.standing().customer], ['free', null, null], `${notice.name} ${mark}`);
      assertEquals(w.payment.closed.includes(CUSTOMER), true);
    }
  }
  // A Founder keeps the chair, a premium that no subscription gave stays, and a deleted account is its own clean-up's.
  const off = { banned_at: '2026-07-24T00:00:00Z' };
  for (const [row, tier, subscription, customer] of [
    [{ ...FOUNDER, ...off, stripe_subscription_id: SUB }, 'premium', null, null],
    [{ ...EARLY_CARTOGRAPHER, ...off }, 'premium', null, null],
    [{ ...CARTOGRAPHER, ...off, stripe_customer_id: 'cus_other' }, 'premium', 'sub_mine', 'cus_other'],
    [{ ...FREE, tier: 'premium', stripe_subscription_id: SUB, deleted_at: '2026-07-24T00:00:00Z' }, 'premium', SUB, CUSTOMER],
  ] as Array<[Row, string, string | null, string | null]>) {
    const w = makeWorld([row]);
    await deliver(w, p.runs);
    assertEquals([w.standing().tier, w.standing().subscription, w.standing().customer], [tier, subscription, customer]);
  }
});

// ── A reload that the bank wants the person's word for ───────────────────────
scopedEnv.test('a reload whose bank wants the person\'s word keeps waiting for it; one that is declined has failed', async () => {
  const refusedPi = (code: string) => ({ type: 'payment_intent.payment_failed', object: { ...reloaded.object, last_payment_error: { code } } });
  for (const [state, code, want] of [
    ['pending', 'authentication_required', 'requires_action'],
    ['requires_action', 'authentication_required', 'requires_action'],
    ['failed', 'authentication_required', 'failed'],
    ['pending', 'card_declined', 'failed'],
    ['requires_action', 'card_declined', 'failed'],
  ]) {
    const w = reload();
    const attempt = w.tables.credit_auto_reload_attempts[0];
    attempt.state = state;
    for (let i = 0; i < 2; i++) await deliver(w, refusedPi(code));
    assertEquals([attempt.state, attempt.failure_reason], [want, code], `${state}, ${code}`);
    assertEquals(attempt.resolved_at == null, want === 'requires_action');
    // The word given, the payment comes and gives its credits, from either.
    await deliver(w, reloaded);
    assertEquals([attempt.state, w.standing().credits], ['succeeded', 25]);
  }
});

// ── The row in the purchase list ─────────────────────────────────────────────
scopedEnv.test('a purchase without an account has its row, and the row names nobody', async () => {
  const w = makeWorld([FREE]);
  await deliver(w, { type: 'checkout.session.completed', object: { id: 'cs_1', payment_status: 'paid', amount_total: 299, currency: 'usd', payment_intent: 'pi_1',
    metadata: { supabase_user_id: '', product: 'single_dossier', credits: '0', anonymous: 'true', checkout_token: 't'.repeat(40), save_id: '' } } });
  assertEquals(w.tables.money_events.map((e) => [e.kind, e.user_id, e.amount_cents]), [['single_dossier', null, 299]]);
});

scopedEnv.test('a refund that is settled later has its row, and the row names the account it is owed to', async () => {
  const w = makeWorld([FREE]);
  await deliver(w, { type: 'refund.updated', object: { id: 're_1', metadata: { purpose: 'settlementforge_unfulfilled_payment' } } });
  assertEquals(w.tables.money_events.map((e) => [e.kind, e.status, e.user_id, e.stripe_session_id, (e.metadata as Row).attempt_id]), [['refund_note', 'refunded', ME, 'cs_owed', 'attempt_1']]);
});

scopedEnv.test('a row tells the day of the payment, whenever its notice is heard', async () => {
  const day = (seconds: number) => new Date(seconds * 1000).toISOString();
  const first = withCode('subscription_create')();
  await deliver(first, { ...p.bought, created: 1_700_000_000 });
  const later = withCode('subscription_cycle')();
  const bill = billed('subscription_cycle');
  await deliver(later, { ...bill, object: { ...bill.object, status_transitions: { paid_at: 1_700_000_100 } } });
  const ofItself = reload();
  await deliver(ofItself, { ...reloaded, object: { ...reloaded.object, created: 1_700_000_200 } });
  assertEquals([first, later, ofItself].map((w) => w.tables.money_events.map((e) => e.occurred_at)), [[day(1_700_000_000)], [day(1_700_000_100)], [day(1_700_000_200)]]);
});

scopedEnv.test('a bill of no plan, to somebody who has no account here, is heard and moves nothing; a plan\'s bill without its account is loud', async () => {
  const w = makeWorld([FREE]);
  const bill = { type: 'invoice.paid', object: { id: 'in_out', customer: 'cus_outside', customer_email: 'outside@example.test', subscription: null, billing_reason: 'manual', amount_paid: 5000, currency: 'usd', payment_intent: 'pi_1', lines: { data: [] } } };
  await deliver(w, bill);
  assertEquals([w.standing().credits, w.tables.money_events, w.payment.asked], [0, [], []]);
  await assertRejects(() => deliver(w, { ...bill, object: { ...bill.object, subscription: 'sub_x' } }), Error, 'no matching profile');
});

scopedEnv.test('a referral\'s reward to an account that is closed makes nothing at the payment service; the other\'s stands', async () => {
  const w = makeWorld([{ ...CARTOGRAPHER, is_founder: true }, { id: THEM, banned_at: '2026-07-24T00:00:00Z' }]);
  const client = w.deps.adminClient();
  const { rpc } = client;
  client.rpc = (fn: string, args: Row) => fn === 'grant_referral' ? Promise.resolve({ data: { ok: true, referral_id: 'r1', referrer_user_id: THEM }, error: null })
    : fn === 'record_referral_grant_detail' ? Promise.resolve({ data: { ok: true }, error: null }) : rpc(fn, args);
  client.auth.admin.getUserById = () => Promise.resolve({ data: { user: { email: 'them@example.test' } }, error: null });
  const made: unknown[] = [];
  Object.assign(w.deps.stripeClient, { coupons: { create: () => Promise.resolve({}) } });
  Object.assign(w.deps.stripeClient.customers, { create: (c: unknown) => { made.push(c); return Promise.resolve({ id: 'cus_made' }); }, update: () => Promise.resolve({}) });
  w.deps.referralEmailDispatch = () => Promise.resolve({ ok: true });
  await deliver(w, p.billed);
  assertEquals([made, w.standing(THEM).customer], [[], null]);
  assertEquals(w.tables.credit_ledger.filter((r) => r.source === 'referral_reward').map((r) => r.user_id), [ME]);
});

// ── The mark of a token that was paid with ───────────────────────────────────
scopedEnv.test('a paid purchase of a PDF leaves its mark on its token, whether or not a settlement was sent with it', async () => {
  const token = 't'.repeat(40);
  const buy = (over: Row) => ({ type: 'checkout.session.completed', object: { id: 'cs_1', payment_status: 'paid', amount_total: 299, currency: 'usd', payment_intent: 'pi_1',
    metadata: { supabase_user_id: '', product: 'single_dossier', credits: '0', anonymous: 'true', checkout_token: token, save_id: '', ...over } } });
  for (const over of [{}, { supabase_user_id: ME, anonymous: 'false' }, { supabase_user_id: ME, anonymous: 'false', save_id: 'save_1' }]) {
    for (const sent of [[{ checkout_token: token, settlement: { name: 'Ashford' }, stripe_session_id: null }], []]) {
      const w = makeWorld([FREE]);
      w.tables.dossier_purchases = sent.map((r) => ({ ...r }));
      const { rpc } = w.deps.adminClient();
      w.deps.adminClient().rpc = (fn: string, args: Row) => fn === 'grant_dossier_entitlement' ? Promise.resolve({ data: { ok: true }, error: null }) : rpc(fn, args);
      // A mark that could not be written is loud, and the notice again writes it.
      for (const write of ['write dossier_purchases', ...(sent.length ? [] : ['insert dossier_purchases'])]) {
        w.refuse.add(write);
        await assertRejects(() => deliver(w, buy(over)), Error, 'refused once');
      }
      for (let i = 0; i < 2; i++) await deliver(w, buy(over));
      assertEquals(w.tables.dossier_purchases, [{ checkout_token: token, settlement: sent.length ? { name: 'Ashford' } : null, stripe_session_id: 'cs_1' }]);
    }
  }
});

// ── The reads on the referral's road ─────────────────────────────────────────
/** One granted referral; THEM is its referrer. */
function referral(them: Row, me: Row = {}) {
  const w = makeWorld([{ ...CARTOGRAPHER, ...me }, { id: THEM, ...them }]);
  const client = w.deps.adminClient();
  const { rpc } = client;
  const answers: Record<string, unknown> = {
    grant_referral: { ok: true, referral_id: 'r1', referrer_user_id: THEM },
    record_referral_grant_detail: { ok: true },
    clawback_referral: { ok: true, referral_id: 'r1', referrer_user_id: THEM, referee_user_id: ME, referrer_reward: 'free_month', referrer_coupon_applied: 'referral_free_month', referee_reward: null, referee_coupon_applied: null },
  };
  client.rpc = (fn: string, args: Row) => fn in answers ? Promise.resolve({ data: answers[fn], error: null }) : rpc(fn, args);
  client.auth.admin.getUserById = () => Promise.resolve({ data: { user: { email: 'them@example.test' } }, error: null });
  const at = { given: [] as string[], taken: [] as string[], beforeCustomer: () => {} };
  Object.assign(w.deps.stripeClient, { coupons: { create: () => Promise.resolve({}) } });
  Object.assign(w.deps.stripeClient.customers, {
    create: () => { at.beforeCustomer(); return Promise.resolve({ id: 'cus_made' }); },
    update: (id: string) => { at.given.push(id); return Promise.resolve({}); },
    retrieve: (id: string) => Promise.resolve({ id, discount: { coupon: { id: 'referral_free_month' } } }),
    deleteDiscount: (id: string) => { at.taken.push(id); return Promise.resolve({}); },
  });
  w.deps.referralEmailDispatch = () => Promise.resolve({ ok: true });
  return { w, at };
}

scopedEnv.test('a reward whose earlier grant could not be read for is given: its referral was claimed once, and the log says it', async () => {
  const { w } = referral({ is_founder: true, stripe_customer_id: 'cus_them' }, { is_founder: true });
  const said: string[] = [];
  const { rpc } = w.deps.adminClient();
  // The first read of the ledger after the claim is the referral's own.
  w.deps.adminClient().rpc = (fn: string, args: Row) => { if (fn === 'grant_referral') w.refuse.add('read credit_ledger'); return rpc(fn, args); };
  await deliver(w, p.billed, said);
  assertEquals(w.tables.credit_ledger.filter((r) => r.source === 'referral_reward').map((r) => [r.user_id, r.amount]), [[ME, 10], [THEM, 10]]);
  assertEquals(said.filter((line) => line.includes('"stage":"earlier_grant_lookup"')).length, 1);
});

scopedEnv.test('a referrer whose standing customer could not be read is given nothing on another one, and the log says it', async () => {
  const { w, at } = referral({ stripe_customer_id: null });
  const said: string[] = [];
  // Another request writes a customer meanwhile, and then the row cannot be read.
  at.beforeCustomer = () => { w.tables.profiles[1].stripe_customer_id = 'cus_first'; w.refuse.add('read profiles after a write'); };
  const { from } = w.deps.adminClient();
  w.deps.adminClient().from = (table: string) => {
    const q = from(table);
    const { update } = q;
    q.update = (vals: Row) => { const u = update(vals); const one = u.maybeSingle; u.maybeSingle = () => { if (vals.stripe_customer_id && w.refuse.delete('read profiles after a write')) w.refuse.add('read profiles'); return one(); }; return u; };
    return q;
  };
  await deliver(w, p.billed, said);
  assertEquals(at.given.includes('cus_made'), false);
  assertEquals(said.filter((line) => line.includes('Referral customer lookup failed')).length, 1);
});

scopedEnv.test('a discount whose customer could not be read is not taken for gone: the log says it', async () => {
  const { w, at } = referral({ stripe_customer_id: 'cus_them' });
  const said: string[] = [];
  w.refuse.add('read profiles');
  await deliver(w, { type: 'invoice.payment_failed', object: { id: 'in_1' } }, said);
  assertEquals([at.taken, said.filter((line) => line.includes('Referral customer lookup failed')).length], [[], 1]);
});

scopedEnv.test('a plan bought by an account whose record named one that is not known any more: the record is right after the notice', async () => {
  for (const tier of ['premium', 'free']) {
    const w = makeWorld([{ ...FREE, tier, stripe_subscription_id: 'sub_unknown' }]);
    for (const n of [p.bought, p.billed, p.runs]) await deliver(w, n);
    const { shown: _shown, ...stands } = w.standing();
    assertEquals(stands, { ...none, tier: 'premium', subscription: SUB, credits: 30 });
  }
});

// ── What came between, and what is refused then ──────────────────────────────
/** Runs once the payment service is asked for the second time: the question that follows a write. */
function atTheSecondAsk(w: ReturnType<typeof makeWorld>, then: (row: Row) => void) {
  const answer = w.deps.stripeClient.subscriptions.retrieve;
  let asked = 0;
  w.deps.stripeClient.subscriptions.retrieve = (id: string) => {
    if (++asked === 2) then(w.tables.profiles[0]);
    return answer(id);
  };
}

scopedEnv.test('asked once more: an account that came to record another subscription, or to hold a Founder\'s chair, is left as it is', async () => {
  for (const came of [{ stripe_subscription_id: 'sub_newer' }, { is_founder: true }]) {
    const w = makeWorld([PAUSED_ACCOUNT]);
    atTheSecondAsk(w, (row) => { w.payment.live = OVER; Object.assign(row, came); });
    await deliver(w, p.resumed);
    assertEquals([w.standing().tier, w.standing().subscription, w.frozen.has(ME)], ['premium', came.stripe_subscription_id ?? SUB, false]);
  }
});

scopedEnv.test('asked once more: an account that could not be read, or whose ended id could not be cleared, is loud', async () => {
  for (const refused of ['read profiles', 'write profiles']) {
    const w = makeWorld([PAUSED_ACCOUNT]);
    atTheSecondAsk(w, () => { w.payment.live = OVER; w.refuse.add(refused); });
    await assertRejects(() => deliver(w, p.resumed), Error, 'refused once', refused);
    await deliver(w, p.over);
    assertEquals([w.standing().tier, w.standing().subscription], ['free', null], refused);
  }
});

scopedEnv.test('a paused plan whose id could not be recorded is loud, and moves nothing until it is', async () => {
  const w = makeWorld([EARLY_CARTOGRAPHER], { live: PAUSED });
  w.refuse.add('write profiles');
  await assertRejects(() => deliver(w, p.paused), Error, 'refused once');
  assertEquals([w.standing().tier, w.standing().subscription], ['premium', null]);
  await deliver(w, p.paused);
  assertEquals([w.standing().tier, w.standing().subscription], ['free', SUB]);
});

scopedEnv.test('an address that could not be looked for is loud; one that two accounts have names neither', async () => {
  const nameless = { ...THEIRS, stripe_customer_id: null, stripe_subscription_id: null };
  const w = makeWorld([nameless], { customerEmail: SHARED, live: PAUSED });
  const client = w.deps.adminClient();
  const { from } = client;
  client.from = (table: string) => { const q = from(table); const { ilike } = q; q.ilike = (c: string, v: string) => { w.refuse.add('read profiles'); return ilike(c, v); }; return q; };
  await assertRejects(() => deliver(w, strangers({}).pause), Error, 'refused once');
  assertEquals(w.standing(THEM).tier, 'premium');

  const two = makeWorld([nameless, { ...nameless, id: ME }], { customerEmail: SHARED, live: PAUSED });
  const stood = [two.standing(), two.standing(THEM)];
  await deliver(two, strangers({}).pause);
  await assertRejects(() => deliver(two, strangers({}).bill), Error, 'no matching profile');
  assertEquals([two.standing(), two.standing(THEM)], stood);
});

scopedEnv.test('a gift made once to an account, whose earlier one could not be read for, is loud; the notice again gives it once', async () => {
  const w = makeWorld([FREE]);
  const chair = { type: 'checkout.session.completed', object: { id: 'cs_1', payment_status: 'paid', amount_total: 0, currency: 'usd', customer: CUSTOMER, metadata: { supabase_user_id: ME, product: 'founder_lifetime' } } };
  w.refuse.add('read credit_ledger');
  await assertRejects(() => deliver(w, chair), Error, 'refused once');
  assertEquals(w.standing().credits, 0);
  for (let i = 0; i < 2; i++) await deliver(w, chair);
  assertEquals(w.standing().credits, 30);
});

scopedEnv.test('an account switched off whose ended billing could not be read or forgotten is loud, and the notice again forgets it', async () => {
  for (const refused of ['read profiles', 'write profiles']) {
    const w = makeWorld([{ ...FREE, tier: 'premium', stripe_subscription_id: SUB, banned_at: '2026-07-24T00:00:00Z' }]);
    const { del } = w.deps.stripeClient.customers;
    let taken = 0;
    // The customer is taken away just before the account is asked for what it names.
    w.deps.stripeClient.customers.del = (id: string) => { if (++taken === 1) w.refuse.add(refused); return del(id); };
    await assertRejects(() => deliver(w, p.runs), Error, 'refused once', refused);
    await deliver(w, p.runs);
    assertEquals([w.standing().tier, w.standing().subscription, w.standing().customer], ['free', null, null], refused);
  }
});

// ── Whose hand staff's correction is ─────────────────────────────────────────
scopedEnv.test('a correction after a return is written in the name of staff whose account stands; where none is left it is said', async () => {
  const HAND = '55555555-5555-4555-8555-555555555555';
  const gone = ['banned_at', 'disabled_at', 'deleted_at'].map((mark, i) => ({ id: `staff_${i}`, role: 'admin', [mark]: '2026-07-24T00:00:00Z' }));
  const roads = {
    founder: { row: { ...FOUNDER }, event: { type: 'charge.refunded', object: { id: 'ch_1', invoice: null, payment_intent: 'pi_1', amount: 9900, amount_refunded: 9900 } },
      ledger: [{ id: 'l0', user_id: ME, amount: 30, source: 'founder_grant', kind: 'grant', metadata: { stripe_session_id: 'cs_1' } }], stage: 'founder_clawback_credits' },
    referral: { row: { ...CARTOGRAPHER }, event: { type: 'invoice.payment_failed', object: { id: 'in_1' } }, ledger: [], stage: 'referral_clawback' },
  };
  for (const { row, event, ledger, stage } of Object.values(roads)) {
    for (const standing of [true, false]) {
      const w = makeWorld([row, ...gone, ...(standing ? [{ id: HAND, role: 'developer' }] : [])]);
      w.tables.credit_ledger = ledger.map((r) => ({ ...r }));
      const client = w.deps.adminClient();
      const { rpc } = client;
      const hands: unknown[] = [];
      client.rpc = (fn: string, args: Row) => {
        if (fn === 'service_adjust_credits') { hands.push(args.actor_user); return Promise.resolve({ data: {}, error: null }); }
        return fn === 'clawback_referral' && stage === 'referral_clawback'
          ? Promise.resolve({ data: { ok: true, referral_id: 'r1', referrer_user_id: THEM, referee_user_id: ME, referee_reward: 'credits_10' }, error: null }) : rpc(fn, args);
      };
      const said: string[] = [];
      await deliver(w, event, said);
      assertEquals(hands, standing ? [HAND] : [], stage);
      assertEquals(said.filter((line) => line.includes(`"stage":"${stage}"`)).length, standing ? 0 : 1, stage);
    }
  }
});

scopedEnv.test('a plan bought again that is paused already when its purchase is heard: its settlements have their whole new window', async () => {
  const w = makeWorld([{ ...FREE, premium_downgraded_at: 'long ago' }], { live: PAUSED });
  w.frozen.add(ME);
  const client = w.deps.adminClient();
  const { rpc } = client;
  const done: string[] = [];
  client.rpc = (fn: string, args: Row) => { if (fn === 'restore_premium_settlements' || fn === 'handle_premium_downgrade') done.push(fn); return rpc(fn, args); };
  await deliver(w, p.bought);
  // Given back, then frozen as by any pause: the older window is gone, and the new one runs from here.
  assertEquals(done, ['restore_premium_settlements', 'handle_premium_downgrade']);
  assertEquals(shownAs(w), { ...none, subscription: SUB, shown: 'free', frozen: true });
});

scopedEnv.test('a question of a bank that moved no money takes nothing, before the payment\'s own notice or after it', async () => {
  for (const status of ['warning_needs_response', 'warning_under_review', 'warning_closed']) {
    for (const [, world, paid, credits] of PAYMENTS) {
      const asked = { type: 'charge.dispute.created', object: { id: 'dp_1', charge: 'ch_1', status } };
      for (const order of [[paid, asked], [asked, paid]]) {
        const w = world();
        Object.assign(w.charge, { disputed: true, inquiry: true });
        for (const n of order) await deliver(w, n);
        assertEquals([w.standing().credits, w.tables.money_events.map((e) => e.status)], [credits, ['paid']], status);
      }
    }
  }
});

scopedEnv.test('an older pause heard while the resumed plan is past due takes nothing', async () => {
  const PAST_DUE: Live = { status: 'past_due', pause_collection: null };
  const w = makeWorld([{ ...PAUSED_ACCOUNT, tier: 'premium' }], { live: PAST_DUE });
  await deliver(w, p.paused);
  assertEquals([w.standing().tier, w.frozen.has(ME)], ['premium', false]);
  // And a pause that stands is one, whatever the plan's bills are at.
  w.payment.live = { ...PAST_DUE, pause_collection: { behavior: 'void' } };
  await deliver(w, p.paused);
  assertEquals([w.standing().tier, w.standing().subscription], ['free', SUB]);
});

scopedEnv.test('the voucher of a PDF bought without an account that could not be written is loud, and the notice again writes it once', async () => {
  const w = makeWorld([FREE]);
  const bought = { type: 'checkout.session.completed', object: { id: 'cs_1', payment_status: 'paid', amount_total: 299, currency: 'usd', payment_intent: 'pi_1', customer_details: { email: 'Buyer@Example.test' },
    metadata: { supabase_user_id: '', product: 'single_dossier', credits: '0', anonymous: 'true', checkout_token: 't'.repeat(40), save_id: '' } } };
  w.refuse.add('insert single_dossier_purchases');
  await assertRejects(() => deliver(w, bought), Error, 'refused once');
  for (let i = 0; i < 2; i++) await deliver(w, bought);
  assertEquals(w.tables.single_dossier_purchases.map((r) => [r.stripe_session_id, r.buyer_email_lower]), [['cs_1', 'buyer@example.test']]);
});

// ── A checkout whose own notice never came ───────────────────────────────────
scopedEnv.test('a plan whose purchase was never heard is taken up when a bill of it is paid, by the account it names, and not before', async () => {
  const names = (product: string) => ({ supabase_user_id: ME, product });
  const bill = (product: 'premium' | 'surveyor') => ({ ...of(product).billed, object: { ...of(product).billed.object, subscription_details: { metadata: names(product) } } });
  for (const notice of [bill('premium')]) {
    for (const row of [FREE, { id: ME }]) {
      const w = makeWorld([row]);
      w.frozen.add(ME);
      // That it runs is no word that it is paid: the plan and the settlements stay as they are.
      const plan = () => { const { tier, subscription, shown, frozen } = shownAs(w); return { tier, subscription, shown, frozen }; };
      const before = plan();
      for (const live of [w.payment.live, { status: 'past_due', pause_collection: null }, PAUSED] as Live[]) {
        const now = w.payment.live;
        w.payment.live = live;
        await deliver(w, p.runs);
        assertEquals(plan(), before, `runs, ${live.status}`);
        w.payment.live = now;
      }
      for (let i = 0; i < 2; i++) await deliver(w, notice);
      const { tier, subscription, customer, shown, frozen } = shownAs(w);
      assertEquals({ tier, subscription, customer, shown, frozen }, { tier: 'premium', subscription: SUB, customer: CUSTOMER, shown: 'premium', frozen: false }, notice.type);
    }
    // Paused by then, it is taken up as paused; over, or not paid yet, not at all.
    for (const [live, subscription] of [[PAUSED, SUB], [OVER, null], [{ status: 'incomplete', pause_collection: null }, null]] as Array<[Live, string | null]>) {
      const w = makeWorld([FREE], { live });
      await deliver(w, notice);
      assertEquals([w.standing().tier, w.standing().subscription], ['free', subscription], `${notice.type}, ${live.status}`);
    }
  }
  // The Surveyor is no such plan, and an account that records one, or a Founder's, takes up nothing.
  for (const [row, notice] of [[FREE, s.runs], [FREE, bill('surveyor')], [CARTOGRAPHER, bill('premium')], [{ ...FREE, stripe_subscription_id: 'sub_mine' }, bill('premium')], [{ ...FOUNDER }, p.runs]] as Array<[Row, Notice]>) {
    const w = makeWorld([row]);
    const { tier, subscription } = w.standing();
    await deliver(w, notice);
    assertEquals([w.standing().tier, w.standing().subscription], [tier, notice.type === 'invoice.paid' || row !== FOUNDER ? subscription : null]);
  }
});

scopedEnv.test('a question of a bank that becomes a dispute: the money taken is heard under its own name, and each credit goes back once', async () => {
  const says = (type: string, status: string) => ({ type, object: { id: 'dp_1', charge: 'ch_1', status } });
  const asked = says('charge.dispute.created', 'warning_needs_response');
  const askedToo = says('charge.dispute.funds_withdrawn', 'warning_needs_response');
  const opened = says('charge.dispute.created', 'needs_response');
  const taken = says('charge.dispute.funds_withdrawn', 'needs_response');
  for (const [what, world, paid, credits] of PAYMENTS) {
    const stands = (w: ReturnType<typeof makeWorld>) => [w.standing().credits, w.tables.money_events.map((e) => e.status)];
    const w = world();
    await deliver(w, paid);
    Object.assign(w.charge, { disputed: true, inquiry: true });
    for (const n of [asked, askedToo]) {
      await deliver(w, n);
      assertEquals(stands(w), [credits, ['paid']], what);
    }
    w.charge.inquiry = false;
    for (let i = 0; i < 2; i++) {
      await deliver(w, taken);
      assertEquals(stands(w), [0, ['disputed']], what);
    }
    for (const order of [[paid, opened, taken], [paid, taken, opened], [taken, paid, opened], [opened, taken, paid]]) {
      const both = world();
      for (const n of order) {
        if (n !== paid) both.charge.disputed = true;
        await deliver(both, n);
      }
      assertEquals(stands(both), [0, ['disputed']], `${what}: ${order.map((n) => n.type).join(', ')}`);
    }
  }
});
