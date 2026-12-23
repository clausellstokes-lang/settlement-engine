/**
 * index.test.ts — EXECUTION test of the create-customer-portal identity gate.
 *
 * Deno test (runs under the `deno-tests` CI job / `deno task test:edge`, NOT vitest).
 * The billing portal grants full control of a Stripe customer (saved payment
 * methods, subscription cancel). Previously the null-stripe_customer_id branch
 * adopted the FIRST customers.list({ email }) result — a bare email match —
 * so a caller whose account email collides with someone else's Stripe customer
 * could open the portal on the stranger's customer AND bind it to their
 * profile. This RUNS the real handler with injected Stripe + supabase stubs
 * and asserts the boundary:
 *   - an email-only match (no metadata.supabase_user_id) is NEVER adopted —
 *     a fresh customer keyed to the verified user id is created instead
 *   - an existing customer IS reused only when metadata.supabase_user_id
 *     matches the JWT-verified user
 *   - a profile with stripe_customer_id short-circuits (no list/create)
 *   - no auth → 400 before any Stripe call
 *
 * `handleCreateCustomerPortal` is the exported handler; we inject recording
 * stubs via its `deps` seam (production passes nothing).
 *
 * The env vars below must be set BEFORE importing index.ts (the Stripe client
 * reads STRIPE_SECRET_KEY at module load).
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  STRIPE_SECRET_KEY: 'sk_test_dummy',
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  CLIENT_URL: 'https://settlementforge.com',
});

const { handleCreateCustomerPortal } = await import('./index.ts');
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

type StripeCustomer = { id: string; metadata?: Record<string, string> };

/** Recording Stripe stub: seeded customers.list results + created/portal capture. */
function makeStripe(listResults: StripeCustomer[] = []) {
  const created: Array<Record<string, unknown>> = [];
  const portalSessions: Array<Record<string, unknown>> = [];
  let listCalls = 0;
  const stripeClient = {
    customers: {
      list: (_params: Record<string, unknown>) => {
        listCalls += 1;
        return Promise.resolve({ data: listResults });
      },
      create: (params: Record<string, unknown>) => {
        created.push(params);
        return Promise.resolve({ id: 'cus_fresh', metadata: params.metadata });
      },
    },
    billingPortal: {
      sessions: {
        create: (params: Record<string, unknown>) => {
          portalSessions.push(params);
          return Promise.resolve({ url: 'https://stripe.test/portal' });
        },
      },
    },
  };
  return {
    created,
    portalSessions,
    getListCalls: () => listCalls,
    // deno-lint-ignore no-explicit-any
    stripeClient: stripeClient as any,
  };
}

/** supabase user-client stub: getUser() returns the given user (the verified JWT). */
function makeUserClient(user: { id: string; email?: string | null } | null, authError = false) {
  // deno-lint-ignore no-explicit-any
  return (_authHeader: string): any => ({
    auth: {
      getUser: () => Promise.resolve({
        data: { user: authError ? null : user },
        error: authError ? { message: 'bad jwt' } : null,
      }),
    },
  });
}

/**
 * Admin stub: profile read returns the given stripe_customer_id; records updates.
 * `rate` seeds the ingest_check_rate RPC result the rate gate reads (default:
 * under rate, so the existing identity tests are unaffected).
 */
function makeAdminClient(
  customerId: string | null = null,
  rate: { data?: unknown; error?: { message: string } | null } = { data: true, error: null },
) {
  const updates: Array<Record<string, unknown>> = [];
  const rpcCalls: string[] = [];
  // deno-lint-ignore no-explicit-any
  const adminClient = (): any => ({
    from: (_t: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: { stripe_customer_id: customerId }, error: null }) }) }),
      // Written where the account names no customer, as every caller of this stub that writes has it.
      update: (values: Record<string, unknown>) => ({
        eq: () => ({
          is: () => ({
            select: () => ({
              maybeSingle: () => {
                updates.push(values);
                return Promise.resolve({ data: { ...values }, error: null });
              },
            }),
          }),
        }),
      }),
    }),
    rpc: (fn: string) => {
      rpcCalls.push(fn);
      return Promise.resolve(
        fn === 'ingest_check_rate'
          ? { data: rate.data ?? null, error: rate.error ?? null }
          : { data: null, error: null },
      );
    },
  });
  return { updates, rpcCalls, adminClient };
}

const req = (headers: Record<string, string> = {}) =>
  new Request('https://edge/create-customer-portal', {
    method: 'POST',
    headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', ...headers },
  });

scopedEnv.test('a bare email match without matching supabase_user_id metadata is NEVER adopted', async () => {
  // A stranger's customer shares the caller's email (no identity metadata).
  const stripe = makeStripe([{ id: 'cus_stranger', metadata: {} }]);
  const admin = makeAdminClient(null);
  const res = await handleCreateCustomerPortal(
    req({ Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'shared@x.com' }), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  // A fresh customer keyed to the verified user id was created instead.
  assertEquals(stripe.created.length, 1);
  assertEquals((stripe.created[0].metadata as Record<string, string>).supabase_user_id, 'u1');
  // The portal session and the profile bind to the fresh customer, never cus_stranger.
  assertEquals(stripe.portalSessions[0].customer, 'cus_fresh');
  assertEquals(admin.updates[0].stripe_customer_id, 'cus_fresh');
});

scopedEnv.test('an existing customer with metadata.supabase_user_id === user.id IS reused (no duplicate)', async () => {
  const stripe = makeStripe([
    { id: 'cus_other_user', metadata: { supabase_user_id: 'someone_else' } },
    { id: 'cus_mine', metadata: { supabase_user_id: 'u1' } },
  ]);
  const admin = makeAdminClient(null);
  const res = await handleCreateCustomerPortal(
    req({ Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'me@x.com' }), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals(stripe.created.length, 0);                        // reused, not duplicated
  assertEquals(stripe.portalSessions[0].customer, 'cus_mine');   // the identity match, not data[0]
  assertEquals(admin.updates[0].stripe_customer_id, 'cus_mine');
});

scopedEnv.test('a profile with stripe_customer_id short-circuits — no list, no create', async () => {
  const stripe = makeStripe([{ id: 'cus_stranger', metadata: {} }]);
  const admin = makeAdminClient('cus_profile');
  const res = await handleCreateCustomerPortal(
    req({ Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'me@x.com' }), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals(stripe.getListCalls(), 0);
  assertEquals(stripe.created.length, 0);
  assertEquals(stripe.portalSessions[0].customer, 'cus_profile');
});

scopedEnv.test('no Authorization header is rejected (400) before any Stripe call', async () => {
  const stripe = makeStripe();
  const admin = makeAdminClient(null);
  const res = await handleCreateCustomerPortal(
    req(),  // no Authorization header
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1' }), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.getListCalls(), 0);
  assertEquals(stripe.created.length, 0);
  assertEquals(stripe.portalSessions.length, 0);
});

scopedEnv.test('over the per-user rate limit returns 429 BEFORE any Stripe call', async () => {
  const stripe = makeStripe([{ id: 'cus_x', metadata: {} }]);
  // ingest_check_rate reports OVER rate (data:false) → the gate fails closed.
  const admin = makeAdminClient(null, { data: false, error: null });
  const res = await handleCreateCustomerPortal(
    req({ Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'me@x.com' }), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 429);
  assertEquals((await res.json()).error.includes('Too many'), true);
  // The Stripe customer/portal APIs were never touched.
  assertEquals(stripe.getListCalls(), 0);
  assertEquals(stripe.created.length, 0);
  assertEquals(stripe.portalSessions.length, 0);
  // The rate gate actually consulted ingest_check_rate.
  assertEquals(admin.rpcCalls.includes('ingest_check_rate'), true);
});

scopedEnv.test('an ingest_check_rate RPC error fails CLOSED (429), not open', async () => {
  const stripe = makeStripe();
  const admin = makeAdminClient(null, { error: { message: 'rpc exploded' } });
  const res = await handleCreateCustomerPortal(
    req({ Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'me@x.com' }), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 429);
  assertEquals(stripe.portalSessions.length, 0);
});

scopedEnv.test('a user without an email cannot mint a customer (400, no Stripe calls)', async () => {
  const stripe = makeStripe();
  const admin = makeAdminClient(null);
  const res = await handleCreateCustomerPortal(
    req({ Authorization: 'Bearer jwt' }),
    { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: null }), adminClient: admin.adminClient },
  );
  assertEquals(res.status, 400);
  assertEquals(stripe.getListCalls(), 0);
  assertEquals(stripe.created.length, 0);
});

// ── One account, one customer ────────────────────────────────────────────────
/** One profile row; an update reaches it only where every filter matches, as the database's would. */
function makeRowClient(row: Record<string, unknown>, readError: { message: string } | null = null) {
  // deno-lint-ignore no-explicit-any
  return (): any => ({
    from: (_t: string) => {
      const wants: Array<[string, unknown]> = [];
      let set: Record<string, unknown> | null = null;
      const run = () => {
        const hit = wants.every(([c, v]) => (row[c] ?? null) === v);
        if (hit && set) Object.assign(row, set);
        return hit ? { ...row } : null;
      };
      // deno-lint-ignore no-explicit-any
      const q: any = {
        select: () => q,
        update: (vals: Record<string, unknown>) => { set = vals; return q; },
        eq: (c: string, v: unknown) => { wants.push([c, v]); return q; },
        is: (c: string, v: unknown) => { wants.push([c, v]); return q; },
        maybeSingle: () => Promise.resolve(readError ? { data: null, error: readError } : { data: run(), error: null }),
        then: (done: (v: unknown) => unknown) => Promise.resolve({ data: run(), error: null }).then(done),
      };
      return q;
    },
    rpc: (fn: string) => Promise.resolve({ data: fn === 'ingest_check_rate' ? true : null, error: null }),
  });
}
const open = (row: Record<string, unknown>, stripeClient: unknown, readError: { message: string } | null = null) => handleCreateCustomerPortal(
  req({ Authorization: 'Bearer jwt' }),
  // deno-lint-ignore no-explicit-any
  { stripeClient: stripeClient as any, userClient: makeUserClient({ id: 'u1', email: 'me@x.com' }), adminClient: makeRowClient(row, readError) },
);

scopedEnv.test('a customer that the account came to name meanwhile is the one that is opened, and the new one is taken away', async () => {
  const stripe = makeStripe();
  const row: Record<string, unknown> = { id: 'u1', stripe_customer_id: null };
  const deleted: string[] = [];
  const make = stripe.stripeClient.customers.create;
  stripe.stripeClient.customers.create = (p: Record<string, unknown>) => { row.stripe_customer_id = 'cus_first'; return make(p); };
  stripe.stripeClient.customers.del = (id: string) => { deleted.push(id); return Promise.resolve({ id, deleted: true }); };
  assertEquals((await open(row, stripe.stripeClient)).status, 200);
  assertEquals([stripe.portalSessions[0].customer, row.stripe_customer_id, deleted], ['cus_first', 'cus_first', ['cus_fresh']]);
});

scopedEnv.test('an account that could not be read makes no customer (400)', async () => {
  const stripe = makeStripe();
  assertEquals((await open({ id: 'u1', stripe_customer_id: 'cus_mine' }, stripe.stripeClient, { message: 'read refused' })).status, 400);
  assertEquals([stripe.created.length, stripe.portalSessions.length], [0, 0]);
});

scopedEnv.test('a closed, banned or disabled account that names no customer is refused (403), and none is looked for or made', async () => {
  for (const mark of ['banned_at', 'disabled_at', 'deleted_at']) {
    const stripe = makeStripe([{ id: 'cus_u1', metadata: { supabase_user_id: 'u1' } }]);
    const row: Record<string, unknown> = { id: 'u1', stripe_customer_id: null, [mark]: '2026-07-24T00:00:00.000Z' };
    const res = await open(row, stripe.stripeClient);
    assertEquals([res.status, await res.json()], [403, { error: 'account_inactive' }], mark);
    assertEquals([stripe.getListCalls(), stripe.created.length, stripe.portalSessions.length, row.stripe_customer_id], [0, 0, 0, null], mark);
    // One that names a customer still reaches its own page, where a plan is ended.
    row.stripe_customer_id = 'cus_mine';
    assertEquals((await open(row, stripe.stripeClient)).status, 200, mark);
    assertEquals([stripe.created.length, stripe.portalSessions[0].customer], [0, 'cus_mine'], mark);
  }
});

scopedEnv.test('a customer whose writing had no answer is taken away only where the account, asked, names another or none', async () => {
  for (const [names, readable, status, opened, gone] of [
    ['cus_fresh', true, 200, 'cus_fresh', []], ['cus_first', true, 200, 'cus_first', ['cus_fresh']], [null, true, 400, undefined, ['cus_fresh']], ['cus_fresh', false, 400, undefined, []],
  ] as Array<[string | null, boolean, number, string | undefined, string[]]>) {
    const stripe = makeStripe();
    const deleted: string[] = [];
    stripe.stripeClient.customers.del = (id: string) => { deleted.push(id); return Promise.resolve({ id }); };
    let reads = 0;
    // deno-lint-ignore no-explicit-any
    const client: any = { rpc: () => Promise.resolve({ data: true, error: null }), from: () => {
      let write = false;
      // deno-lint-ignore no-explicit-any
      const q: any = { select: () => q, eq: () => q, is: () => q, update: () => { write = true; return q; },
        maybeSingle: () => Promise.resolve(write ? { data: null, error: { message: 'no answer' } }
          : ++reads === 1 ? { data: { stripe_customer_id: null }, error: null } : readable ? { data: { stripe_customer_id: names }, error: null } : { data: null, error: { message: 'no answer' } }) };
      return q;
    } };
    const res = await handleCreateCustomerPortal(req({ Authorization: 'Bearer jwt' }), { stripeClient: stripe.stripeClient, userClient: makeUserClient({ id: 'u1', email: 'me@x.com' }), adminClient: () => client });
    assertEquals([res.status, stripe.portalSessions[0]?.customer, deleted], [status, opened, gone]);
  }
});
