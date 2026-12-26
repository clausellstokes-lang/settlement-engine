/**
 * index.test.ts — EXECUTION test of the create-checkout money gate (review B16 #2/#3).
 *
 * Deno test (runs under the `deno-tests` CI job / `deno task test:edge`, NOT vitest).
 * create-checkout is the linchpin of the webhook's documented trust model: the
 * webhook FAITHFULLY grants whatever credits/product/user_id land in
 * session.metadata, so the metadata MUST be derived server-side here. Previously
 * this was asserted only by regex over the handler source — a refactor that read
 * credits/product from the request body, or put a body-supplied user_id into the
 * metadata, would have kept those green. This RUNS the real handler with injected
 * Stripe + supabase stubs and asserts the boundary:
 *   - credits come from the server CREDIT_AMOUNTS map (not the body)
 *   - product is validated against the server PRICE_MAP (a fake product 400s)
 *   - supabase_user_id comes from getUser() (the verified JWT), never the body
 *
 * `handleCreateCheckout` is the exported handler; we inject recording stubs via
 * its `deps` seam (production passes nothing).
 *
 * NOTE: authored without a local Deno runtime — verified in CI. The env vars
 * below must be set BEFORE importing index.ts (PRICE_MAP reads them at module load).
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  PURCHASES_OPEN: 'true',
  STRIPE_SECRET_KEY: 'sk_test_dummy',
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  CLIENT_URL: 'https://settlementforge.com',
  // Configure the price ids the catalog maps to (PRICE_MAP reads env at load).
  STRIPE_PRICE_CREDITS_25: 'price_credits_25',
  STRIPE_PRICE_PREMIUM: 'price_premium',
  STRIPE_PRICE_SINGLE_DOSSIER: 'price_single_dossier',
  STRIPE_PRICE_FOUNDER_LIFETIME: 'price_founder_lifetime',
  STRIPE_PRICE_SURVEYOR: 'price_surveyor',
});

const { handleCreateCheckout: door } = await import('./index.ts');
/** The single PDF is off sale (whatIsOnSale.test.ts); the road it was sold by stands, and is held open here to be tested. */
const handleCreateCheckout: typeof door = (r, deps = {}) => door(r, { singleDossierOnSale: true, ...deps });
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

/** No purchase was paid with the token: the paid purchases' record, asked by its hash. */
const NONE = () => Promise.resolve({ data: [], error: null });

/** Recording Stripe stub: captures the params handed to checkout.sessions.create. */
function makeStripe() {
  const created: Array<Record<string, unknown>> = [];
  const customers: Array<Record<string, unknown>> = [];
  const deletedCustomers: string[] = [];
  const stripeClient = {
    customers: {
      create: (params: Record<string, unknown>) => {
        customers.push(params);
        return Promise.resolve({ id: 'cus_stub' });
      },
      del: (id: string) => {
        deletedCustomers.push(id);
        return Promise.resolve({ id, deleted: true });
      },
    },
    subscriptions: { list: () => Promise.resolve({ data: [] }) }, // no plan stands
    checkout: {
      sessions: {
        create: (params: Record<string, unknown>) => {
          created.push(params);
          return Promise.resolve({ url: 'https://stripe.test/session', id: 'cs_stub' });
        },
        list: () => Promise.resolve({ data: [] }), // and no other page is open
      },
    },
  };
  // deno-lint-ignore no-explicit-any
  return { created, customers, deletedCustomers, stripeClient: stripeClient as any };
}

/** supabase user-client stub: getUser() returns the given user (the verified JWT). */
function makeUserClient(
  user: { id: string; email?: string | null } | null,
  authError = false,
  rights: { held?: boolean; error?: { message: string }; asked?: unknown[] } = {},
) {
  // deno-lint-ignore no-explicit-any
  return (_authHeader: string): any => ({
    // MEND 1 (L1): the right the PDF is opened with (108's has_dossier_entitlement), read as the buyer
    rpc: (fn: string, args: unknown) => {
      rights.asked?.push([fn, args]);
      return Promise.resolve(rights.error ? { data: null, error: rights.error } : { data: rights.held === true, error: null });
    },
    auth: {
      getUser: () => Promise.resolve({
        data: { user: authError ? null : user },
        error: authError ? { message: 'bad jwt' } : null,
      }),
    },
  });
}

/** Admin stub: profile read returns an existing stripe_customer_id by default;
 *  rpc('founder_seats_taken') resolves the given seat count (default: plenty free). */
function makeAdminClient(
  customerId: string | null = 'cus_existing',
  seatsTaken: number | null = 0,
  inactive = false,
) {
  // deno-lint-ignore no-explicit-any
  return (): any => ({
    from: (_t: string) => ({
      select: () => ({ eq: () => ({ limit: NONE, single: () => Promise.resolve({
        data: {
          stripe_customer_id: customerId,
          banned_at: null,
          disabled_at: null,
          deleted_at: inactive ? '2026-07-24T00:00:00.000Z' : null,
        },
        error: null,
      }) }) }),
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
    rpc: (fn: string) => Promise.resolve(
      fn === 'ingest_check_rate' ? { data: true, error: null }
        : fn === 'founder_seats_taken'
        ? { data: seatsTaken, error: null }
        : { data: null, error: { message: `unexpected rpc ${fn}` } },
    ),
  });
}

const req = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://edge/create-checkout', {
    method: 'POST',
    headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

scopedEnv.test('credits are derived from CREDIT_AMOUNTS server-side, NOT from the request body', async () => {
  const stripe = makeStripe();
  // The body tries to smuggle credits=99999; the metadata must carry 25 (the
  // server CREDIT_AMOUNTS value for credits_25), never the attacker number.
  const res = await handleCreateCheckout(
    req({ product: 'credits_25', credits: 99999 }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient() },
  );
  assertEquals(res.status, 200);
  assertEquals(stripe.created.length, 1);
  const metadata = (stripe.created[0].metadata as Record<string, string>);
  assertEquals(metadata.credits, '25');     // the server value, not 99999
  assertEquals(metadata.product, 'credits_25');
});

scopedEnv.test('supabase_user_id in the metadata comes from getUser(), never the body', async () => {
  const stripe = makeStripe();
  // The body claims a different user id; the verified JWT resolves to u_real.
  const res = await handleCreateCheckout(
    req({ product: 'credits_25', supabase_user_id: 'attacker_victim_id' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u_real', email: 'u@x.com' }), adminClient: makeAdminClient() },
  );
  assertEquals(res.status, 200);
  const metadata = (stripe.created[0].metadata as Record<string, string>);
  assertEquals(metadata.supabase_user_id, 'u_real');   // from getUser(), not the body
});

scopedEnv.test('an unknown product is rejected (400) and never reaches Stripe', async () => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'free_credits_lol' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1' }), adminClient: makeAdminClient() },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.created.length, 0);     // no session created for a fake product
});

scopedEnv.test('a non-anonymous product with NO auth header is rejected (400) before Stripe', async () => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'credits_25' }),  // no Authorization header
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1' }), adminClient: makeAdminClient() },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.created.length, 0);
});

scopedEnv.test('an inactive account is rejected before any Stripe billing side effect', async () => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'credits_25' }, { Authorization: 'Bearer jwt' }),
    {
      stripeClient: stripe.stripeClient,
      userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }),
      adminClient: makeAdminClient('cus_existing', 0, true),
    },
  );
  assertEquals(res.status, 403);
  assertEquals(await res.json(), { error: 'account_inactive' });
  assertEquals(stripe.customers.length, 0);
  assertEquals(stripe.created.length, 0);
});

scopedEnv.test('single_dossier is anonymous-allowed with a valid checkout token and carries no user id', async () => {
  const stripe = makeStripe();
  const token = 'x'.repeat(40);  // 24..128 chars
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: token }),  // no auth — allowed
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(null), adminClient: makeAdminClient() },
  );
  assertEquals(res.status, 200);
  const metadata = (stripe.created[0].metadata as Record<string, string>);
  assertEquals(metadata.product, 'single_dossier');
  assertEquals(metadata.supabase_user_id, '');           // anonymous → empty
  assertEquals(metadata.checkout_token, token);
  assertEquals(metadata.anonymous, 'true');
});

scopedEnv.test('single_dossier without a valid checkout token is rejected (400)', async () => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: 'short' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(null), adminClient: makeAdminClient() },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.created.length, 0);
});

// ── Anonymous single_dossier rate limiter (backend-1) ────────────────────────
// The amplifiable path (mint Stripe sessions + write dossier_purchases with the
// public anon key) must be throttled BEFORE Stripe is reached, like every other
// anon edge fn. The `rateLimit` dep is the injection seam; production passes the
// migration-035-backed limiter with an in-memory backstop.

scopedEnv.test('anonymous single_dossier over the rate limit is rejected (429) before Stripe', async () => {
  const stripe = makeStripe();
  const token = 'x'.repeat(40);
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: token }),
    {
      stripeClient: stripe.stripeClient,
      userClient: makeUserClient(null),
      adminClient: makeAdminClient(),
      rateLimit: () => Promise.resolve(false),   // over the limit
    },
  );
  assertEquals(res.status, 429);
  assertEquals(stripe.created.length, 0);         // never reached Stripe
});

scopedEnv.test('the rate limiter gates ONLY the single_dossier path (a credits checkout is not throttled)', async () => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'credits_25' }, { Authorization: 'Bearer jwt' }),
    {
      stripeClient: stripe.stripeClient,
      userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }),
      adminClient: makeAdminClient(),
      rateLimit: () => Promise.resolve(false),   // would block if consulted
    },
  );
  // A non-anonymous product never consults the single_dossier limiter.
  assertEquals(res.status, 200);
  assertEquals(stripe.created.length, 1);
});

// ── The Founder chair is ABOLISHED, not capped (ODQ §118) ───────────────────
// These two tests used to assert that a founder checkout SUCCEEDS below the cap
// and is refused at it. A chair is given, never sold, so both are inverted: the
// request is refused with the generic 400 at EVERY seat count, and it is refused
// before any Stripe call regardless of how many chairs are held.

scopedEnv.test('founder_lifetime is refused (400) even with chairs unheld, and never reaches Stripe', async () => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'founder_lifetime' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient('cus_existing', 10) },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.created.length, 0);
});

scopedEnv.test('founder_lifetime is refused at a full Hall too (the refusal is not a seat gate)', async () => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'founder_lifetime' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient('cus_existing', 30) },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.created.length, 0);
});

// CONTROL: the harness can still create a session, so the two refusals above are
// a real verdict on the product and not a stub that refuses everything.
scopedEnv.test('CONTROL: premium still creates a checkout session on the same harness', async () => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'premium' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient('cus_existing', 10) },
  );
  assertEquals(res.status, 200);
  assertEquals(stripe.created.length, 1);
  assertEquals((stripe.created[0].metadata as Record<string, string>).product, 'premium');
});

// ── Redeem codes (migration 107) ──────────────────────────────────────────────
// reserve_redemption runs BEFORE the Stripe session exists (server-attached
// discount only — NEVER allow_promotion_codes), bind_redemption_session stamps
// the session id right after create, and every failure path degrades to a
// non-fatal redeemNotice: a bad code must never fail a paying checkout.

/** Admin stub answering the redeem lifecycle + founder counter, recording every rpc. */
function makeRedeemAdminClient(cfg: {
  reservation?: Record<string, unknown> | null;   // reserve_redemption's data payload
  reserveError?: { message: string } | null;
} = {}) {
  const rpcCalls: Array<{ fn: string; args: Record<string, unknown> }> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (_t: string) => ({
      select: () => ({ eq: () => ({ limit: NONE, single: () => Promise.resolve({ data: { stripe_customer_id: 'cus_existing' }, error: null }) }) }),
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
    rpc: (fn: string, args: Record<string, unknown> = {}) => {
      if (fn === 'ingest_check_rate') return Promise.resolve({ data: true, error: null }); // under the account's count
      rpcCalls.push({ fn, args });
      if (fn === 'founder_seats_taken') return Promise.resolve({ data: 0, error: null });
      if (fn === 'reserve_redemption') {
        return Promise.resolve({ data: cfg.reservation ?? null, error: cfg.reserveError ?? null });
      }
      if (fn === 'bind_redemption_session') return Promise.resolve({ data: { ok: true }, error: null });
      if (fn === 'revert_redemption') return Promise.resolve({ data: { ok: true, redemption_id: 'red_1' }, error: null });
      return Promise.resolve({ data: null, error: { message: `unexpected rpc ${fn}` } });
    },
  };
  return { rpcCalls, adminClient: () => client };
}

scopedEnv.test('a reserved free_month code attaches a SERVER-side discount and binds the session', async () => {
  const stripe = makeStripe();
  const admin = makeRedeemAdminClient({
    reservation: { ok: true, stripe_coupon_id: 'coupon_free_month', kind: 'free_month', credit_amount: null, applies_to: 'subscription', redemption_id: 'red_1' },
  });
  const res = await handleCreateCheckout(
    req({ product: 'premium', redeemCode: '  SFC-TESTTESTTEST  ' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);

  // The reserve used the VERIFIED user id and the trimmed code from the body.
  const reserve = admin.rpcCalls.find((c) => c.fn === 'reserve_redemption');
  assertEquals(reserve !== undefined, true);
  assertEquals(reserve!.args.p_user, 'u1');
  assertEquals(reserve!.args.p_code, 'SFC-TESTTESTTEST');
  assertEquals(reserve!.args.p_mode, 'subscription');   // the mode gate (112) sees the session mode

  // The discount is server-attached from the RPC's coupon id; the checkout
  // page is never opened to arbitrary promotion codes.
  const params = stripe.created[0];
  assertEquals((params.discounts as Array<{ coupon: string }>)[0].coupon, 'coupon_free_month');
  assertEquals('allow_promotion_codes' in params, false);

  // The reserved seat was bound to the created session for the webhook.
  const bind = admin.rpcCalls.find((c) => c.fn === 'bind_redemption_session');
  assertEquals(bind!.args.p_redemption_id, 'red_1');
  assertEquals(bind!.args.p_session_id, 'cs_stub');

  const body = await res.json();
  assertEquals(body.url, 'https://stripe.test/session');
  assertEquals(body.redeemNotice, undefined);      // applied cleanly — no notice
});

scopedEnv.test('a reserved credits-kind code attaches NO discount (the webhook grants on completion)', async () => {
  const stripe = makeStripe();
  const admin = makeRedeemAdminClient({
    reservation: { ok: true, stripe_coupon_id: null, kind: 'credits', credit_amount: 15, applies_to: 'any', redemption_id: 'red_2' },
  });
  const res = await handleCreateCheckout(
    req({ product: 'credits_25', redeemCode: 'SFC-CREDITCODE12' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals('discounts' in stripe.created[0], false);   // nothing rides the session
  // …but the seat is still bound so apply_redemption can grant the credits.
  const bind = admin.rpcCalls.find((c) => c.fn === 'bind_redemption_session');
  assertEquals(bind!.args.p_redemption_id, 'red_2');
  assertEquals(bind!.args.p_session_id, 'cs_stub');
});

scopedEnv.test('a code that fails to reserve proceeds WITHOUT a discount and returns a redeemNotice', async () => {
  const stripe = makeStripe();
  const admin = makeRedeemAdminClient({
    reservation: { ok: false, reason: 'invalid_code' },
  });
  const res = await handleCreateCheckout(
    req({ product: 'credits_25', redeemCode: 'SFC-NOTACODE0000' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);                           // the paying checkout survives
  assertEquals(stripe.created.length, 1);
  assertEquals('discounts' in stripe.created[0], false);
  assertEquals(admin.rpcCalls.some((c) => c.fn === 'bind_redemption_session'), false);
  const body = await res.json();
  assertEquals(typeof body.redeemNotice, 'string');        // the UI can say it didn't apply
  assertEquals(typeof body.url, 'string');
});

scopedEnv.test('a mode_mismatch reservation returns a notice WITHOUT reverting (no burn)', async () => {
  // A subscription-only code typed into the credit-pack (payment-mode) modal. The mode
  // gate (112) refuses it inside reserve_redemption BEFORE any once-per-user row exists,
  // so create-checkout must NOT run the revert lifecycle that used to burn the code —
  // it just surfaces the non-fatal notice and the paying checkout proceeds.
  const stripe = makeStripe();
  const admin = makeRedeemAdminClient({
    reservation: { ok: false, reason: 'mode_mismatch', applies_to: 'subscription' },
  });
  const res = await handleCreateCheckout(
    req({ product: 'credits_25', redeemCode: 'SFC-SUBONLYCODE0' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals(stripe.created.length, 1);                        // checkout proceeds at full price
  assertEquals('discounts' in stripe.created[0], false);
  const reserve = admin.rpcCalls.find((c) => c.fn === 'reserve_redemption');
  assertEquals(reserve!.args.p_mode, 'payment');                 // the payment mode was passed in
  // The gate refused before creating a row → nothing to revert or bind → NOT burned.
  assertEquals(admin.rpcCalls.some((c) => c.fn === 'revert_redemption'), false);
  assertEquals(admin.rpcCalls.some((c) => c.fn === 'bind_redemption_session'), false);
  const body = await res.json();
  assertEquals(typeof body.redeemNotice, 'string');
});

// ── The same person's older checkout still holds the code (239) ──
// One stateful world: the ledger's row as migration 239 moves it, and the payment service's sessions. Real calls in, real order kept.

/** @param older the older session's own state at the payment service; null: the row holds no session yet. */
function makeCodeWorld(older: 'open' | 'expired' | 'paid' | 'unpaid' | 'unreachable' | null, row = 'reserved') {
  const log: string[] = [];
  const created: Array<Record<string, unknown>> = [];
  const state = { row, session: older === null ? null : 'cs_older', seats: row === 'reverted' ? 0 : 1, older };
  // deno-lint-ignore no-explicit-any
  const stripeClient: any = {
    customers: { create: () => Promise.resolve({ id: 'cus_new' }), del: () => Promise.resolve({}) },
    subscriptions: { list: () => Promise.resolve({ data: [] }) }, // no plan stands
    checkout: { sessions: {
      list: () => Promise.resolve({ data: [] }), // the older page is the code's own matter here
      create: (params: Record<string, unknown>) => {
        created.push(params);
        log.push('create');
        return Promise.resolve({ url: 'https://stripe.test/session', id: `cs_new_${created.length}` });
      },
      expire: (id: string) => {
        log.push(`expire ${id}`);
        if (state.older !== 'open') return Promise.reject(new Error('only an open session can be expired'));
        state.older = 'expired';
        return Promise.resolve({ id, status: 'expired' });
      },
      retrieve: (id: string) => {
        if (state.older === 'unreachable') return Promise.reject(new Error('no answer'));
        const complete = state.older === 'paid' || state.older === 'unpaid';
        return Promise.resolve({ id, status: complete ? 'complete' : state.older, payment_status: state.older === 'paid' ? 'paid' : 'unpaid' });
      },
    } },
  };
  const answer = (fn: string, args: Record<string, unknown>) => {
    if (fn === 'ingest_check_rate') return true; // under the account's count
    log.push(fn);
    if (fn === 'reserve_redemption') {
      if (state.row === 'applied') return { ok: false, reason: 'already_used' };
      if (state.row === 'reserved') return { ok: false, reason: 'checkout_open', stripe_session_id: state.session };
      Object.assign(state, { row: 'reserved', session: null, seats: state.seats + 1 });
      return { ok: true, stripe_coupon_id: 'coupon_free_month', kind: 'free_month', credit_amount: null, applies_to: 'subscription', redemption_id: 'red_1' };
    }
    if (fn === 'revert_redemption') {
      if (state.row !== 'reserved' || state.session !== args.p_session_id) return { ok: false, reason: 'no_reserved_redemption' };
      Object.assign(state, { row: 'reverted', seats: state.seats - 1 });
      return { ok: true, redemption_id: 'red_1' };
    }
    if (fn === 'bind_redemption_session') {
      if (state.row !== 'reserved' || state.session !== null) return { ok: false, reason: 'not_found' };
      state.session = args.p_session_id as string;
      return { ok: true };
    }
    return null;
  };
  // deno-lint-ignore no-explicit-any
  const admin: any = {
    from: () => ({
      select: () => ({ eq: () => ({ limit: NONE, single: () => Promise.resolve({ data: { stripe_customer_id: 'cus_existing' }, error: null }) }) }),
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
    rpc: (fn: string, args: Record<string, unknown> = {}) => Promise.resolve({ data: answer(fn, args), error: null }),
  };
  const press = async () => {
    const res = await handleCreateCheckout(
      req({ product: 'premium', redeemCode: 'SFC-TURNEDBACK00' }, { Authorization: 'Bearer jwt' }),
      { stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: () => admin },
    );
    assertEquals(res.status, 200); // whatever the code does, the checkout opens
    return (await res.json()) as { url: string; redeemNotice?: string };
  };
  return { log, created, state, press };
}
const withCode = (w: ReturnType<typeof makeCodeWorld>) => w.created.filter((p) => 'discounts' in p).length;

scopedEnv.test('an older checkout left open is ended at the payment service FIRST, then the code rides the new one', async () => {
  const w = makeCodeWorld('open');
  assertEquals((await w.press()).redeemNotice, undefined);
  assertEquals(w.log.filter((l) => l !== 'founder_seats_taken'), [
    'reserve_redemption', 'expire cs_older', 'revert_redemption', 'reserve_redemption', 'create', 'bind_redemption_session',
  ]);
  assertEquals([withCode(w), w.state.session, w.state.seats], [1, 'cs_new_1', 1]);
});

scopedEnv.test('an older checkout already expired there is no hindrance, and a code turned back is simply taken again', async () => {
  for (const w of [makeCodeWorld('expired'), makeCodeWorld('expired', 'reverted')]) {
    assertEquals((await w.press()).redeemNotice, undefined);
    assertEquals([withCode(w), w.state.session, w.state.seats], [1, 'cs_new_1', 1]);
  }
});

scopedEnv.test('an older checkout that was in fact paid: the code is used, and rides nothing', async () => {
  const w = makeCodeWorld('paid');
  const notice = (await w.press()).redeemNotice!;
  assertEquals(notice, 'This account has used that code.');
  assertEquals([withCode(w), w.log.includes('revert_redemption'), w.state.session], [0, false, 'cs_older']);
});

scopedEnv.test('a payment still on its way, a service that does not answer, or a checkout between its two steps: nothing is taken, and the code is not called used', async () => {
  for (const older of ['unpaid', 'unreachable', null] as const) {
    const w = makeCodeWorld(older);
    const notice = (await w.press()).redeemNotice!;
    assertEquals(notice.startsWith('That code could not be applied'), true, String(older));
    assertEquals([withCode(w), w.log.includes('revert_redemption'), w.state.row], [0, false, 'reserved'], String(older));
  }
});

scopedEnv.test('two tabs at once: the code rides one checkout and no more, and one seat is held', async () => {
  for (const w of [makeCodeWorld('open'), makeCodeWorld('expired', 'reverted')]) {
    const said = await Promise.all([w.press(), w.press()]);
    assertEquals(withCode(w), 1);
    assertEquals(said.filter((b) => b.redeemNotice).length, 1);
    assertEquals([w.state.row, w.state.seats], ['reserved', 1]);
  }
});

scopedEnv.test('a code already bought with is never taken twice, from two tabs at once included', async () => {
  const w = makeCodeWorld('paid', 'applied');
  const said = await Promise.all([w.press(), w.press()]);
  assertEquals([withCode(w), w.log.some((l) => l.startsWith('expire'))], [0, false]);
  assertEquals(said.map((b) => b.redeemNotice), ['This account has used that code.', 'This account has used that code.']);
});

scopedEnv.test('an anonymous single_dossier purchase IGNORES the redeem code (never reserves)', async () => {
  const stripe = makeStripe();
  const admin = makeRedeemAdminClient();
  const token = 'x'.repeat(40);
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: token, redeemCode: 'SFC-ANONATTEMPT0' }),  // no auth
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(null), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals(admin.rpcCalls.some((c) => c.fn === 'reserve_redemption'), false);  // no seat touched
  assertEquals('discounts' in stripe.created[0], false);
  const body = await res.json();
  assertEquals(typeof body.redeemNotice, 'string');        // told why, purchase unharmed
});

// (The former "applies_to mismatch hands the reserved seat back" test is gone: the
// mode gate now lives INSIDE reserve_redemption (112), which refuses a mismatch BEFORE
// any row exists — so create-checkout never receives an ok:true wrong-mode reservation
// to revert. The "a mode_mismatch reservation returns a notice WITHOUT reverting" test
// above covers the replacement behaviour, including that no coupon rides the session.)

// Re-keyed onto `premium` (ODQ §118): the founder seat-count RPC no longer runs,
// so the fail-closed behaviour is asserted on a product that still transacts.
scopedEnv.test('an admin-lookup failure FAILS CLOSED (400, no session)', async () => {
  const stripe = makeStripe();
  // Every admin call errors: the handler must refuse rather than proceed.
  // deno-lint-ignore no-explicit-any
  const adminClient = (): any => ({
    from: () => ({
      select: () => ({ eq: () => ({ limit: NONE, single: () => Promise.resolve({ data: null, error: { message: 'profiles unavailable' } }) }) }),
      update: () => ({ eq: () => Promise.resolve({ error: { message: 'profiles unavailable' } }) }),
    }),
    rpc: () => Promise.resolve({ data: null, error: { message: 'counter unavailable' } }),
  });
  const res = await handleCreateCheckout(
    req({ product: 'premium' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.created.length, 0);
});

// ── Durable-rights save binding (migration 108) ───────────────────────────────
// A SIGNED-IN single_dossier buyer may bind the durable re-download right to one
// saved settlement. The save is verified server-side for ownership before it is
// stashed in session.metadata.save_id — a forged/foreign saveId must never bind
// rights to someone else's save (generic 400, no session created). A signed-in
// purchase WITHOUT a saveId stays valid (one-shot semantics). Anonymous ignores it.

/** Admin stub that resolves BOTH the profile read (stripe_customer_id via
 *  .single()) and the settlements ownership read (id + user_id via .maybeSingle()).
 *  `save` is the row the settlements lookup returns (null = not found). Records the
 *  settlements ids queried so a test can assert the lookup happened. */
function makeSaveAdminClient(save: { id: string; user_id: string } | null) {
  const settlementLookups: string[] = [];   // shared across every adminClient() call
  // deno-lint-ignore no-explicit-any
  const factory = (): any => ({
    from: (table: string) => ({
      select: (_cols?: string) => ({
        eq: (_col: string, val: string) => ({
          limit: NONE,
          // profiles read → stripe_customer_id via .single()
          single: () => Promise.resolve({ data: { stripe_customer_id: 'cus_existing' }, error: null }),
          // settlements read → id + user_id via .maybeSingle()
          maybeSingle: () => {
            if (table === 'settlements') {
              settlementLookups.push(val);
              return Promise.resolve({ data: save, error: null });
            }
            return Promise.resolve({ data: null, error: null });
          },
        }),
      }),
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
    rpc: (fn: string) => Promise.resolve(
      fn === 'ingest_check_rate' ? { data: true, error: null }
        : fn === 'founder_seats_taken' ? { data: 0, error: null } : { data: null, error: { message: `unexpected rpc ${fn}` } },
    ),
  });
  return { factory, settlementLookups };
}

scopedEnv.test('a signed-in single_dossier binds save_id ONLY after ownership verification', async () => {
  const stripe = makeStripe();
  const token = 'x'.repeat(40);
  const admin = makeSaveAdminClient({ id: 'save_1', user_id: 'u1' });   // owned by the buyer
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: token, saveId: 'save_1' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: admin.factory },
  );
  assertEquals(res.status, 200);
  assertEquals(stripe.created.length, 1);
  const metadata = (stripe.created[0].metadata as Record<string, string>);
  assertEquals(metadata.product, 'single_dossier');
  assertEquals(metadata.supabase_user_id, 'u1');
  assertEquals(metadata.save_id, 'save_1');            // the verified save id rode the metadata
  // MEND 1 (G): the durable right is theirs; the return carries no one-shot mark, and still names the purchase
  const back = new URL(String(stripe.created[0].success_url));
  assertEquals(back.searchParams.has('dt'), false);
  assertEquals([back.searchParams.get('checkout'), back.searchParams.get('product')], ['success', 'single_dossier']);
});

scopedEnv.test('MEND 1 (L1): a settlement whose PDF this buyer already holds is not sold again (409, its own code), no session', async () => {
  const stripe = makeStripe();
  const asked: unknown[] = [];
  const admin = makeSaveAdminClient({ id: 'save_1', user_id: 'u1' });
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: 'x'.repeat(40), saveId: 'save_1' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }, false, { held: true, asked }), adminClient: admin.factory },
  );
  assertEquals(res.status, 409);
  assertEquals(await res.json(), { error: 'already_entitled' });
  assertEquals(stripe.created.length, 0);
  assertEquals(asked, [['has_dossier_entitlement', { p_save_id: 'save_1' }]]);  // the PDF's own right, for that settlement
});

scopedEnv.test('MEND 1 (L1): where the right cannot be read nothing is sold (400), no session', async () => {
  const stripe = makeStripe();
  const admin = makeSaveAdminClient({ id: 'save_1', user_id: 'u1' });
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: 'x'.repeat(40), saveId: 'save_1' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }, false, { error: { message: 'down' } }), adminClient: admin.factory },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.created.length, 0);
});

scopedEnv.test('a FORGED saveId (a save the buyer does not own) is rejected (400), no session', async () => {
  const stripe = makeStripe();
  const token = 'x'.repeat(40);
  const admin = makeSaveAdminClient({ id: 'save_victim', user_id: 'someone_else' });  // foreign save
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: token, saveId: 'save_victim' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: admin.factory },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.created.length, 0);              // a forged binding never reaches Stripe
});

scopedEnv.test('an UNKNOWN saveId (no such save) is rejected (400), no session', async () => {
  const stripe = makeStripe();
  const token = 'x'.repeat(40);
  const admin = makeSaveAdminClient(null);             // settlements lookup misses
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: token, saveId: 'save_ghost' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: admin.factory },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.created.length, 0);
});

scopedEnv.test('a signed-in single_dossier WITHOUT a saveId stays valid (one-shot) with empty save_id', async () => {
  const stripe = makeStripe();
  const token = 'x'.repeat(40);
  const admin = makeSaveAdminClient(null);
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: token }, { Authorization: 'Bearer jwt' }),  // no saveId
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: admin.factory },
  );
  assertEquals(res.status, 200);
  const metadata = (stripe.created[0].metadata as Record<string, string>);
  assertEquals(metadata.save_id, '');                  // no binding, but the purchase proceeds
  assertEquals(new URL(String(stripe.created[0].success_url)).searchParams.get('dt'), token);  // a one-shot: its mark stands
  assertEquals(admin.settlementLookups.length, 0);     // no ownership read attempted
});

scopedEnv.test('an ANONYMOUS single_dossier with a saveId is refused (400): a saved settlement is its account\'s (never reads settlements)', async () => {
  const stripe = makeStripe();
  const token = 'x'.repeat(40);
  const admin = makeSaveAdminClient({ id: 'save_1', user_id: 'whoever' });
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: token, saveId: 'save_1' }),  // no auth → anonymous
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(null), adminClient: admin.factory },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.created.length, 0);              // nothing is sold
  assertEquals(admin.settlementLookups.length, 0);     // anonymous never reads settlements
});

// ── Delivery stash (dossier_purchases, migration 122) ───────────────────────
// Ported OURS-only lane: an anonymous single_dossier buyer's settlement is
// persisted server-side (keyed on checkout_token) BEFORE the Stripe session, the
// size guard is an early return (buyer sees it pre-payment), and the success URL
// echoes the delivery token (dt) so a wiped localStorage can still recover it.

/** Admin stub that records dossier_purchases upserts (the delivery stash). */
function makeStashAdmin() {
  const upserts: Array<{ row: Record<string, unknown>; opts: unknown }> = [];
  // deno-lint-ignore no-explicit-any
  const adminClient = (): any => ({
    from: (_t: string) => ({
      upsert: (row: Record<string, unknown>, opts: unknown) => {
        upserts.push({ row, opts });
        return Promise.resolve({ error: null });
      },
      select: () => ({ eq: () => ({ limit: NONE, single: () => Promise.resolve({ data: { stripe_customer_id: null }, error: null }) }) }),
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
    rpc: (_fn: string) => Promise.resolve({ data: 0, error: null }),
  });
  return { upserts, adminClient };
}

scopedEnv.test('an OVERSIZED settlement is rejected (413) BEFORE any Stripe call or persist', async () => {
  const stripe = makeStripe();
  const admin = makeStashAdmin();
  const huge = { blob: 'x'.repeat(1040 * 1024) };   // > MAX_DOSSIER_BYTES (1024KB)
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: 't'.repeat(40), settlement: huge }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(null), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 413);
  assertEquals(stripe.created.length, 0);   // rejected pre-payment
  assertEquals(admin.upserts.length, 0);    // and never persisted
});

scopedEnv.test('an anonymous single_dossier persists the settlement + byte_size, then creates the session with a dt token', async () => {
  const stripe = makeStripe();
  const admin = makeStashAdmin();
  const token = 't'.repeat(40);
  const settlement = { name: 'Riverbend', tier: 'village', population: 400 };
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: token, settlement }),   // no auth → anonymous
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(null), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  // The settlement was stashed on the checkout_token with its byte size.
  assertEquals(admin.upserts.length, 1);
  assertEquals(admin.upserts[0].row.checkout_token, token);
  assertEquals(admin.upserts[0].row.settlement, settlement);
  assertEquals(typeof admin.upserts[0].row.byte_size, 'number');
  // The session was created and its success URL carries the delivery token (dt).
  assertEquals(stripe.created.length, 1);
  const successUrl = String(stripe.created[0].success_url);
  assertEquals(successUrl.includes(`dt=${token}`), true);
});

scopedEnv.test('a single_dossier WITHOUT a settlement still creates the session (client stash fallback)', async () => {
  const stripe = makeStripe();
  const admin = makeStashAdmin();
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: 't'.repeat(40) }),   // no settlement
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(null), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals(admin.upserts.length, 0);    // nothing to stash server-side
  assertEquals(stripe.created.length, 1);   // checkout still proceeds
});

// ── Auto-reload consent: savePaymentMethod → setup_future_usage (M-3b, §4.2) ────
// A signed-in credit-pack buyer may opt to save the card off-session. Gated
// server-side on payment mode + signed-in + credit-pack; never trusts the flag
// alone to bypass those conditions.

scopedEnv.test('savePaymentMethod on a signed-in credit pack sets payment_intent_data.setup_future_usage=off_session', async () => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'credits_25', savePaymentMethod: true }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient() },
  );
  assertEquals(res.status, 200);
  const params = stripe.created[0];
  assertEquals((params.payment_intent_data as Record<string, unknown>)?.setup_future_usage, 'off_session');
});

scopedEnv.test('a credit pack WITHOUT savePaymentMethod carries no payment_intent_data', async () => {
  const stripe = makeStripe();
  await handleCreateCheckout(
    req({ product: 'credits_25' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient() },
  );
  assertEquals('payment_intent_data' in stripe.created[0], false);
});

scopedEnv.test('savePaymentMethod is ignored on a SUBSCRIPTION product (payment_intent_data invalid in subscription mode)', async () => {
  const stripe = makeStripe();
  await handleCreateCheckout(
    req({ product: 'premium', savePaymentMethod: true }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient() },
  );
  assertEquals(stripe.created[0].mode, 'subscription');
  assertEquals('payment_intent_data' in stripe.created[0], false);
  assertEquals(
    stripe.created[0].subscription_data,
    { metadata: { supabase_user_id: 'u1', product: 'premium' } },
  );
});

scopedEnv.test('savePaymentMethod is ignored for an ANONYMOUS buyer (no signed-in user)', async () => {
  const stripe = makeStripe();
  await handleCreateCheckout(
    req({ product: 'single_dossier', savePaymentMethod: true, checkoutToken: 'a'.repeat(40) }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(null), adminClient: makeAdminClient(null) },
  );
  assertEquals('payment_intent_data' in stripe.created[0], false);
});

// Re-keyed onto `single_dossier` (ODQ §118): founder_lifetime is refused before
// any session exists, so it can no longer witness a session-shape claim.
scopedEnv.test('savePaymentMethod is ignored on a non-credit-pack payment product (single_dossier)', async () => {
  const stripe = makeStripe();
  await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: 'tok_'.padEnd(32, 'a'), savePaymentMethod: true }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(null), adminClient: makeAdminClient(null) },
  );
  assertEquals('payment_intent_data' in stripe.created[0], false);
});

// ── Surveyor product (#16, M-4b): subscription mode, signed-in only ───────────

scopedEnv.test('surveyor creates a SUBSCRIPTION-mode checkout session for a signed-in user', async () => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'surveyor' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient() },
  );
  assertEquals(res.status, 200);
  assertEquals(stripe.created.length, 1);
  assertEquals(stripe.created[0].mode, 'subscription');
  assertEquals((stripe.created[0].metadata as Record<string, string>).product, 'surveyor');
  assertEquals((stripe.created[0].metadata as Record<string, string>).credits, '0');
  assertEquals(
    stripe.created[0].subscription_data,
    { metadata: { supabase_user_id: 'u1', product: 'surveyor' } },
  );
  // subscription mode never attaches payment_intent_data (savePaymentMethod ignored).
  assertEquals('payment_intent_data' in stripe.created[0], false);
});

scopedEnv.test('surveyor requires authentication (an anonymous request is rejected)', async () => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'surveyor' }),   // no Authorization header
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(null), adminClient: makeAdminClient() },
  );
  assertEquals(res.status >= 400, true);
  assertEquals(stripe.created.length, 0);   // never reached Stripe
});

// ── Wave-D human verification (Turnstile) ─────────────────────────────────────
// verifyTurnstile gates the session-creation door BEFORE any Stripe call. It is
// INERT (a no-op, ok:true) until TURNSTILE_SECRET_KEY is set — so the money path
// is byte-identical while unconfigured — and FAILS CLOSED (403) when active: a
// missing/failed token shows the house-register error and never reaches Stripe.
// verifyTurnstile itself is pinned in _shared/verifyTurnstile.test.ts; these pin
// the create-checkout WIRING (inert byte-path, fail-closed, active happy path).

/** Stub globalThis.fetch so a secret-configured verifyTurnstile resolves a known
 *  siteverify verdict without touching the network. Returns a restore fn. */
function stubFetch(success: boolean): () => void {
  const original = globalThis.fetch;
  // deno-lint-ignore no-explicit-any
  globalThis.fetch = (() => Promise.resolve(new Response(JSON.stringify({ success }), { status: 200 }))) as any;
  return () => { globalThis.fetch = original; };
}

scopedEnv.test('INERT: a captchaToken in the body does not change the flow while unconfigured (byte-identical)', async () => {
  Deno.env.delete('TURNSTILE_SECRET_KEY');
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req({ product: 'credits_25', captchaToken: 'anything' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient() },
  );
  assertEquals(res.status, 200);            // inert → the token is a no-op
  assertEquals(stripe.created.length, 1);   // checkout proceeds exactly as before
});

scopedEnv.test('ACTIVE + a MISSING token FAILS CLOSED (403) before any Stripe call', async () => {
  Deno.env.set('TURNSTILE_SECRET_KEY', 'sk_test');
  try {
    const stripe = makeStripe();
    const res = await handleCreateCheckout(
      req({ product: 'credits_25' }, { Authorization: 'Bearer jwt' }),   // no captchaToken
      { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient() },
    );
    assertEquals(res.status, 403);
    assertEquals(stripe.created.length, 0);   // the door never opened
  } finally {
    Deno.env.delete('TURNSTILE_SECRET_KEY');
  }
});

scopedEnv.test('ACTIVE + a VALID token proceeds (200) to Stripe', async () => {
  Deno.env.set('TURNSTILE_SECRET_KEY', 'sk_test');
  const restore = stubFetch(true);
  try {
    const stripe = makeStripe();
    const res = await handleCreateCheckout(
      req({ product: 'credits_25', captchaToken: 'good-token' }, { Authorization: 'Bearer jwt' }),
      { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient() },
    );
    assertEquals(res.status, 200);
    assertEquals(stripe.created.length, 1);
  } finally {
    restore();
    Deno.env.delete('TURNSTILE_SECRET_KEY');
  }
});

scopedEnv.test('ACTIVE + a FAILED token is rejected (403) before Stripe', async () => {
  Deno.env.set('TURNSTILE_SECRET_KEY', 'sk_test');
  const restore = stubFetch(false);
  try {
    const stripe = makeStripe();
    const res = await handleCreateCheckout(
      req({ product: 'credits_25', captchaToken: 'bad-token' }, { Authorization: 'Bearer jwt' }),
      { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient() },
    );
    assertEquals(res.status, 403);
    assertEquals(stripe.created.length, 0);
  } finally {
    restore();
    Deno.env.delete('TURNSTILE_SECRET_KEY');
  }
});

// SHEET 7, ROWS 760 AND 762: a signed-in buyer comes back to the page the checkout was opened from; the one-shot buyer's road stands.
const backOf = (created: Record<string, unknown>, which: string) => {
  const u = new URL(String(created[which]));
  return [u.pathname, u.searchParams.get('checkout'), u.searchParams.get('product'), u.searchParams.has('dt'), u.searchParams.get('section')];
};

scopedEnv.test('rows 760, 762: a saved settlement\'s buyer returns to that settlement\'s own page, paid or turned back', async () => {
  const stripe = makeStripe();
  const admin = makeSaveAdminClient({ id: 'save_1', user_id: 'u1' });
  const res = await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: 'x'.repeat(40), saveId: 'save_1' }, { Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: admin.factory },
  );
  assertEquals(res.status, 200);
  assertEquals(backOf(stripe.created[0], 'success_url'), ['/settlements/save_1', 'success', 'single_dossier', false, null]);
  assertEquals(String(stripe.created[0].success_url).includes('session_id={CHECKOUT_SESSION_ID}'), true);
  assertEquals(backOf(stripe.created[0], 'cancel_url'), ['/settlements/save_1', 'cancelled', 'single_dossier', false, null]);
});

scopedEnv.test('row 762: a pack or a plan turned back returns to Pricing, or to Account where it was opened there; never elsewhere', async () => {
  const roads: [Record<string, unknown>, string, string | null][] = [
    [{ product: 'credits_25' }, '/pricing', null],
    [{ product: 'premium' }, '/pricing', null],
    [{ product: 'credits_25', startedFrom: 'account' }, '/account', 'subscription'],
    [{ product: 'credits_25', startedFrom: 'https://elsewhere.test/' }, '/pricing', null],
  ];
  for (const [body, path, section] of roads) {
    const stripe = makeStripe();
    const res = await handleCreateCheckout(
      req(body, { Authorization: 'Bearer jwt' }),
      { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeAdminClient() },
    );
    assertEquals(res.status, 200);
    assertEquals(backOf(stripe.created[0], 'cancel_url'), [path, 'cancelled', String(body.product), false, section]);
    assertEquals(new URL(String(stripe.created[0].success_url)).pathname, '/');  // where a paid pack lands is as it was
  }
});

const checkoutFrom = async (body: Record<string, unknown>, signedIn = true) => {
  const stripe = makeStripe();
  const res = await handleCreateCheckout(
    req(body, signedIn ? { Authorization: 'Bearer jwt' } : {}),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(signedIn ? { id: 'u1', email: 'u1@x.com' } : null), adminClient: makeAdminClient() },
  );
  assertEquals(res.status, 200);
  return stripe.created[0] as Record<string, string>;
};

scopedEnv.test('returnTo: a pack opened from a page that names itself comes back to it, paid or turned back, its own query and fragment kept', async () => {
  const site = new URL((await checkoutFrom({ product: 'credits_25' })).cancel_url).origin;
  for (const [returnTo, before, after] of [
    ['/settlements/save_1', '/settlements/save_1?', ''],
    ['/settlements/save_1?page=enhancement', '/settlements/save_1?page=enhancement&', ''],
    ['/settlements/save_1?page=enhancement#choices', '/settlements/save_1?page=enhancement&', '#choices'],
    ['/', '/?', ''],
  ]) {
    const made = await checkoutFrom({ product: 'credits_25', returnTo, startedFrom: 'account' });
    assertEquals(made.success_url, `${site}${before}checkout=success&product=credits_25&session_id={CHECKOUT_SESSION_ID}${after}`);
    assertEquals(made.cancel_url, `${site}${before}checkout=cancelled&product=credits_25${after}`);
  }
});

scopedEnv.test('returnTo: anything that is no path of this site is ignored, and the buyer comes back where they did before', async () => {
  const before = await checkoutFrom({ product: 'credits_25' });
  for (const returnTo of [
    'https://elsewhere.test/', '//elsewhere.test', '/\\elsewhere.test', '\\\\elsewhere.test', 'settlements/x', '', ' /pricing', 'javascript:alert(1)', '/a//b', '/a?next=https://elsewhere.test',
    '/a\nb', '/a b', '/\tx', '/a{CHECKOUT_SESSION_ID}', '/a?checkout=success', '/a?x=1&session_id=cs_1', '/a?product=credits_150', '/a?%63heckout=success', `/${'a'.repeat(300)}`, 7, null, ['/a'], { a: 1 },
  ]) {
    const made = await checkoutFrom({ product: 'credits_25', returnTo });
    assertEquals([made.success_url, made.cancel_url], [before.success_url, before.cancel_url], JSON.stringify(returnTo));
  }
});

scopedEnv.test('returnTo: is for credit packs alone; a plan keeps its own way back', async () => {
  const [plain, asked] = [await checkoutFrom({ product: 'premium' }), await checkoutFrom({ product: 'premium', returnTo: '/settlements/save_1' })];
  assertEquals([asked.success_url, asked.cancel_url], [plain.success_url, plain.cancel_url]);
});

scopedEnv.test('row 762: a buyer without an account keeps today\'s two addresses', async () => {
  const stripe = makeStripe();
  await handleCreateCheckout(
    req({ product: 'single_dossier', checkoutToken: 'x'.repeat(40) }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient(null), adminClient: makeAdminClient() },
  );
  assertEquals(backOf(stripe.created[0], 'success_url'), ['/', 'success', 'single_dossier', true, null]);
  assertEquals(backOf(stripe.created[0], 'cancel_url'), ['/', 'cancelled', null, false, null]);
});

// SHEET 7, ROW 726: what a code that brought nothing is told, letter for letter; the purchase goes on either way.
const CODE_ANSWERS: [string, Record<string, unknown> | null, { message: string } | null, string][] = [
  ['used by this account', { ok: false, reason: 'already_used' }, null, 'This account has used that code.'],
  ['not valid', { ok: false, reason: 'invalid_code' }, null, 'That code is not valid. Check it and try again.'],
  ['a reservation that could not be read', null, { message: 'down' }, 'The code was not checked. Try again.'],
];
for (const [name, reservation, reserveError, notice] of CODE_ANSWERS) {
  scopedEnv.test(`row 726: ${name}`, async () => {
    const stripe = makeStripe();
    const res = await handleCreateCheckout(
      req({ product: 'credits_25', redeemCode: 'SFC-ONE' }, { Authorization: 'Bearer jwt' }),
      { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'u1@x.com' }), adminClient: makeRedeemAdminClient({ reservation, reserveError }).adminClient },
    );
    assertEquals(res.status, 200);
    assertEquals(stripe.created.length, 1);
    assertEquals((await res.json()).redeemNotice, notice);
  });
}
