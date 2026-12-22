/**
 * index.test.ts — EXECUTION test of the stripe-webhook trust boundary (A+ tests-tooling.2).
 *
 * Deno test (runs under the `deno-tests` CI job / `deno task test:edge`, NOT vitest).
 * The webhook is the highest-dollar attacker surface — anyone can POST to its public
 * URL — and was previously asserted only by regex over the handler source. This RUNS
 * the real handler with forged vs. correctly-signed requests and asserts the boundary:
 * no metadata is read and no DB write happens until the Stripe signature verifies.
 *
 * `handleStripeWebhook` is the exported handler; we inject a recording supabase stub
 * via its `deps.adminClient` seam (production passes nothing).
 *
 * NOTE: authored without a local Deno runtime — verified in CI, not on the author's
 * machine. The unsigned/bad-signature cases need no crypto and are the core boundary
 * proof; the signed cases use a SubtleCrypto HMAC signer matching Stripe's v1 scheme.
 */
import { assertEquals, assertRejects } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const SECRET = 'whsec_test_secret_for_unit_tests';
const AUTO_RELOAD_ATTEMPT_ID = '11111111-1111-4111-8111-111111111111';
const scopedEnv = installScopedTestEnv({
  STRIPE_SECRET_KEY: 'sk_test_dummy',
  STRIPE_WEBHOOK_SECRET: SECRET,
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  // Resend config so the referral tests exercise the notification step through
  // the injected dispatch seam (no real network — dispatch is always stubbed).
  RESEND_API_KEY: 're_test_dummy',
  RESEND_FROM_EMAIL: 'SettlementForge <hello@test.invalid>',
});

const { handleStripeWebhook, classifyChargeReversal } = await import('./index.ts');
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

/** processed_webhook_events stub, shared by every admin-client stub below.
 *  The handler claims each event id here (INSERT, PK = event_id) before running
 *  any handler, and releases the claim on a handler failure so Stripe's
 *  redelivery re-runs. Two modes:
 *    'track'  — real claim semantics: a replayed event id reads the PK conflict.
 *    'absent' — the table is not migrated yet: every claim errors (42P01) and
 *               the handler must fail OPEN into the per-grant guards.
 */
function makeClaimTable(mode: 'track' | 'absent' = 'track') {
  const claimed = new Set<string>();
  const inserts: string[] = [];
  const releases: string[] = [];
  const builder = () => ({
    insert: (row: { event_id: string; event_type: string }) => ({
      select: () => ({
        maybeSingle: () => {
          inserts.push(row.event_id);
          if (mode === 'absent') {
            return Promise.resolve({ data: null, error: { code: '42P01', message: 'relation "processed_webhook_events" does not exist' } });
          }
          if (claimed.has(row.event_id)) {
            return Promise.resolve({ data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "processed_webhook_events_pkey"' } });
          }
          claimed.add(row.event_id);
          return Promise.resolve({ data: { event_id: row.event_id }, error: null });
        },
      }),
    }),
    delete: () => ({
      eq: (_col: string, val: string) => { releases.push(val); claimed.delete(val); return Promise.resolve({ error: null }); },
    }),
  });
  return { claimed, inserts, releases, builder };
}

/** A recording stub of the service-role admin client. Captures every RPC/auth/table
 *  write so a test can assert what the handler did (or, for forgeries, did NOT do). */
function makeStub(
  claimMode: 'track' | 'absent' = 'track',
  opts: {
    profile?: Record<string, unknown> | null;
    rpcData?: Record<string, unknown>;
    rpcErrors?: Record<string, { message: string }>;
    autoReloadAttempt?: Record<string, unknown> | null;
    autoReloadUpdateError?: { message: string } | null;
    autoReloadReadBarrier?: boolean;
    accountActive?: boolean | null;
  } = {},
) {
  const claims = makeClaimTable(claimMode);
  const calls: { rpc: Array<{ fn: string; args: unknown }>; authUpdates: unknown[]; profileUpdates: unknown[] } = {
    rpc: [], authUpdates: [], profileUpdates: [],
  };
  // money_events model (156): upsert dedupes on event_key (ignoreDuplicates → a
  // replayed webhook re-inserts nothing); update().in() is the status flip.
  const moneyEvents: Array<Record<string, unknown>> = [];
  // credit_auto_reload_attempts model (158): one mutable attempt, including the
  // event-before-trigger-stamp case (stripe_payment_intent_id starts null).
  const autoReloadAttempt: Record<string, unknown> | null = opts.autoReloadAttempt === undefined
    ? {
      id: AUTO_RELOAD_ATTEMPT_ID,
      user_id: 'u1',
      state: 'pending',
      credits_delta: 23,
      amount_cents: 459,
      stripe_payment_intent_id: null,
    }
    : (opts.autoReloadAttempt ? { ...opts.autoReloadAttempt } : null);
  const autoReloadUpdates: Array<{
    vals: Record<string, unknown>;
    filters: Record<string, unknown>;
    states: string[];
  }> = [];
  const autoReloadBindings: string[] = [];
  let barrierReads = 0;
  let releaseReadBarrier: (() => void) | null = null;
  const readBarrier = new Promise<void>((resolve) => {
    releaseReadBarrier = resolve;
  });
  const client = {
    auth: { admin: { updateUserById: (_id: string, attrs: unknown) => { calls.authUpdates.push(attrs); return Promise.resolve({ error: null }); } } },
    from: (table: string) => {
      if (table === 'processed_webhook_events') return claims.builder();
      if (table === 'money_events') {
        return {
          upsert: (row: Record<string, unknown>, _o?: { onConflict?: string; ignoreDuplicates?: boolean }) => {
            const key = row.event_key as string;
            // Model the table's `status` default ('paid') the webhook relies on.
            if (!moneyEvents.some((r) => r.event_key === key)) moneyEvents.push({ status: 'paid', ...row });
            return Promise.resolve({ data: null, error: null });
          },
          update: (vals: Record<string, unknown>) => ({
            in: (_col: string, keys: string[]) => {
              for (const r of moneyEvents) if (keys.includes(r.event_key as string)) Object.assign(r, vals);
              return Promise.resolve({ data: null, error: null });
            },
            eq: (_col: string, key: string) => {
              for (const r of moneyEvents) if (r.event_key === key) Object.assign(r, vals);
              return Promise.resolve({ data: null, error: null });
            },
          }),
        };
      }
      if (table === 'credit_auto_reload_attempts') {
        const chain = (
          action: 'select' | 'update',
          vals: Record<string, unknown> = {},
        ) => {
          const filters: Record<string, unknown> = {};
          let states: string[] = [];
          const matches = () => {
            if (!autoReloadAttempt) return false;
            if (Object.entries(filters).some(([column, value]) => autoReloadAttempt?.[column] !== value)) return false;
            return states.length === 0 || states.includes(autoReloadAttempt.state as string);
          };
          const execute = async (): Promise<{
            data: Record<string, unknown> | null;
            error: { message: string } | null;
          }> => {
            if (action === 'update' && opts.autoReloadUpdateError) {
              return Promise.resolve({ data: null, error: opts.autoReloadUpdateError });
            }
            if (!matches()) return Promise.resolve({ data: null, error: null });
            if (action === 'select' && opts.autoReloadReadBarrier && barrierReads < 2
              && autoReloadAttempt?.stripe_payment_intent_id == null) {
              // Force two concurrent webhook handlers to observe the same
              // pre-claim null binding. Their following RPC calls then exercise
              // the atomic null-or-same winner/loser behavior.
              const snapshot = { ...autoReloadAttempt };
              barrierReads += 1;
              if (barrierReads === 2) releaseReadBarrier?.();
              await readBarrier;
              return { data: snapshot, error: null };
            }
            if (action === 'update') {
              Object.assign(autoReloadAttempt!, vals);
              autoReloadUpdates.push({ vals, filters: { ...filters }, states: [...states] });
            }
            return Promise.resolve({ data: { ...autoReloadAttempt! }, error: null });
          };
          const builder = {
            eq: (column: string, value: unknown) => {
              filters[column] = value;
              return builder;
            },
            in: (_column: string, values: string[]) => {
              states = [...values];
              return builder;
            },
            select: (_columns?: string) => ({ maybeSingle: execute }),
            maybeSingle: execute,
            then: (
              resolve: (value: { data: Record<string, unknown> | null; error: { message: string } | null }) => unknown,
              reject?: (reason: unknown) => unknown,
            ) => execute().then(resolve, reject),
          };
          return builder;
        };
        return {
          select: (_columns?: string) => chain('select'),
          update: (vals: Record<string, unknown>) => chain('update', vals),
        };
      }
      // profiles lookups may be seeded (findUserIdForStripeCustomer / the invoice
      // renewal path); every other table's select defaults to empty. The update
      // chain returns a thenable that also carries .eq()/.is() so both
      // `.update().eq()` (awaited) and `.update().eq().is()` (the sub back-fill)
      // resolve without a TypeError.
      const seeded = table === 'profiles' ? (opts.profile ?? null) : null;
      const upd = (vals: unknown) => {
        calls.profileUpdates.push(vals);
        const chain: Record<string, unknown> = {
          eq: () => chain, is: () => Promise.resolve({ error: null }),
          select: () => Promise.resolve({ data: [{}], error: null }),
          then: (res: (v: { error: null }) => unknown) => res({ error: null }),
        };
        return chain;
      };
      return {
        update: upd,
        // No-op upsert for incidental tables (e.g. single_dossier_purchases on the
        // anonymous dossier path) so those writes don't TypeError under this stub.
        upsert: () => Promise.resolve({ data: null, error: null }),
        // Chainable select builder: supports any number of .eq()/.ilike()/.is()
        // before .maybeSingle() (the checkout dedup chains .eq('source',…)…).
        select: () => {
          const builder = { eq: () => builder, ilike: () => builder, is: () => builder, limit: () => builder, maybeSingle: () => Promise.resolve({ data: seeded, error: null }) };
          return builder;
        },
      };
    },
    rpc: (fn: string, args: unknown) => {
      calls.rpc.push({ fn, args });
      if (opts.rpcErrors?.[fn]) {
        return Promise.resolve({ data: null, error: opts.rpcErrors[fn] });
      }
      if (fn === 'account_is_active') {
        return Promise.resolve({
          data: opts.accountActive === undefined ? true : opts.accountActive,
          error: null,
        });
      }
      if (fn === 'requeue_account_deletion_cleanup_for_late_billing') {
        return Promise.resolve({
          data: { ok: true, late_billing_revision: 1 },
          error: null,
        });
      }
      if (fn === 'record_payment_refund_obligation') {
        const values = args as Record<string, unknown>;
        return Promise.resolve({
          data: {
            status: values.p_status,
            payment_intent_id: String(values.p_payment_intent_id ?? '').trim(),
            purpose: String(values.p_purpose ?? '').trim().toLowerCase(),
            amount_cents: values.p_amount_cents,
            reason: String(values.p_reason ?? '').trim(),
          },
          error: null,
        });
      }
      if (fn === 'claim_auto_reload_payment_intent') {
        const values = args as Record<string, unknown>;
        const piId = values.p_payment_intent as string;
        const matches = autoReloadAttempt != null
          && autoReloadAttempt.id === values.p_attempt
          && autoReloadAttempt.user_id === values.p_user
          && autoReloadAttempt.amount_cents === values.p_amount_cents
          && autoReloadAttempt.credits_delta === values.p_credits_delta
          && ['pending', 'requires_action', 'failed', 'canceled'].includes(autoReloadAttempt.state as string)
          && (autoReloadAttempt.stripe_payment_intent_id == null
            || autoReloadAttempt.stripe_payment_intent_id === piId);
        if (!matches) {
          return Promise.resolve({ data: { ok: false, reason: 'not_claimed' }, error: null });
        }
        autoReloadAttempt!.stripe_payment_intent_id = piId;
        autoReloadBindings.push(piId);
        return Promise.resolve({
          data: { ok: true, state: autoReloadAttempt!.state },
          error: null,
        });
      }
      return Promise.resolve({
        data: opts.rpcData ? (opts.rpcData[fn] ?? null) : null,
        error: null,
      });
    },
  };
  return {
    calls,
    claims,
    moneyEvents,
    autoReloadUpdates,
    autoReloadBindings,
    autoReloadAttempt: () => autoReloadAttempt ? { ...autoReloadAttempt } : null,
    adminClient: () => client,
  };
}

/** Stripe v1 signature header: t=<ts>,v1=HMAC_SHA256(secret, `${ts}.${payload}`). */
async function sign(payload: string, secret: string, ts = Math.floor(Date.now() / 1000)): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(`${ts}.${payload}`));
  const hex = Array.from(new Uint8Array(mac)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return `t=${ts},v1=${hex}`;
}

const req = (body: string, headers: Record<string, string> = {}) =>
  new Request('https://edge/stripe-webhook', { method: 'POST', headers, body });

const checkoutEvent = (metadata: Record<string, string>, extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    id: 'evt_1', type: 'checkout.session.completed',
    data: { object: { id: 'cs_1', metadata, ...extra } },
  });

scopedEnv.test('rejects a request with NO signature (400) before any DB write', async () => {
  const stub = makeStub();
  const res = await handleStripeWebhook(req(checkoutEvent({ supabase_user_id: 'u1', product: 'premium' })), stub);
  assertEquals(res.status, 400);
  assertEquals(await res.text(), 'Missing signature');
  assertEquals(stub.calls.rpc.length, 0);
  assertEquals(stub.calls.authUpdates.length, 0);
  assertEquals(stub.claims.inserts.length, 0);   // no event claim before verification
});

scopedEnv.test('rejects a request with a BAD signature (400) before any DB write', async () => {
  const stub = makeStub();
  const body = checkoutEvent({ supabase_user_id: 'u1', product: 'premium' });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': 't=1,v1=deadbeef' }), stub);
  assertEquals(res.status, 400);
  assertEquals(await res.text(), 'Invalid signature');
  assertEquals(stub.calls.rpc.length, 0);
  assertEquals(stub.calls.authUpdates.length, 0);
  assertEquals(stub.claims.inserts.length, 0);   // a forgery cannot squat on an event id
});

scopedEnv.test('a correctly-signed premium checkout upgrades the user', async () => {
  const stub = makeStub();
  const body = checkoutEvent({ supabase_user_id: 'u1', product: 'premium' });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.calls.authUpdates.length, 1);                          // tier upgrade ran
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'restore_premium_settlements'), true);
});

scopedEnv.test('credit grant trusts ONLY session.metadata.credits, not smuggled body fields', async () => {
  const stub = makeStub();
  // metadata.credits=10 is the trusted field; a top-level body credits=99999 is noise.
  const body = checkoutEvent({ supabase_user_id: 'u1', credits: '10' }, { credits: 99999 });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  const grant = stub.calls.rpc.find((c) => c.fn === 'system_grant_credits');
  assertEquals(grant !== undefined, true);
  assertEquals((grant!.args as { amount: number }).amount, 10);            // the metadata value, not 99999
});

// ── Async payment methods (payment_status guard) ─────────────────────────────
// Delayed-notification methods (ACH debit, some wallets) fire
// checkout.session.completed with payment_status='unpaid' BEFORE the money
// settles — fulfillment must wait for checkout.session.async_payment_succeeded.

scopedEnv.test('an UNPAID checkout.session.completed does NOT fulfil (no grant, no upgrade)', async () => {
  const stub = makeStub();
  const body = checkoutEvent({ supabase_user_id: 'u1', credits: '60' }, { payment_status: 'unpaid' });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);                                           // ack — Stripe should NOT retry
  assertEquals(
    stub.calls.rpc.filter((call) =>
      call.fn !== 'claim_stripe_webhook_event'
    ).length,
    0,
  );                                                                        // no business RPC / credit grant
  assertEquals(stub.calls.authUpdates.length, 0);                          // no tier change
  assertEquals(stub.calls.profileUpdates.length, 0);
});

scopedEnv.test('an UNPAID premium checkout does NOT upgrade the user', async () => {
  const stub = makeStub();
  const body = checkoutEvent({ supabase_user_id: 'u1', product: 'premium' }, { payment_status: 'unpaid' });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.calls.authUpdates.length, 0);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'restore_premium_settlements'), false);
});

scopedEnv.test('checkout.session.async_payment_succeeded fulfils once the async payment settles', async () => {
  const stub = makeStub();
  const body = JSON.stringify({
    id: 'evt_async_1', type: 'checkout.session.async_payment_succeeded',
    data: { object: { id: 'cs_async_1', payment_status: 'paid', metadata: { supabase_user_id: 'u1', credits: '60' } } },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  const grant = stub.calls.rpc.find((c) => c.fn === 'system_grant_credits');
  assertEquals(grant !== undefined, true);
  assertEquals((grant!.args as { amount: number }).amount, 60);
});

scopedEnv.test('checkout.session.async_payment_failed releases reserved checkout state without fulfilment', async () => {
  const stub = makeStub('track', {
    rpcData: {
      revert_redemption: { ok: true, redemption_id: 'red_async' },
      transfer_case_regress_awaiting_payment: { ok: true, case_id: 'case_async' },
    },
  });
  const body = JSON.stringify({
    id: 'evt_async_failed_1',
    type: 'checkout.session.async_payment_failed',
    data: {
      object: {
        id: 'cs_async_failed_1',
        payment_status: 'unpaid',
        metadata: { supabase_user_id: 'u1', credits: '60' },
      },
    },
  });
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    stub,
  );
  assertEquals(res.status, 200);
  const revert = stub.calls.rpc.find((c) => c.fn === 'revert_redemption');
  const regress = stub.calls.rpc.find((c) => c.fn === 'transfer_case_regress_awaiting_payment');
  assertEquals(revert?.args, { p_session_id: 'cs_async_failed_1' });
  assertEquals(regress?.args, { p_session: 'cs_async_failed_1' });
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits'), false);
  assertEquals(stub.calls.authUpdates.length, 0);
  assertEquals(stub.calls.profileUpdates.length, 0);
  assertEquals(stub.moneyEvents.length, 0);
});

scopedEnv.test('checkout.session.async_payment_failed DB errors release the event claim for retry', async () => {
  const stub = makeStub('track', {
    rpcErrors: { transfer_case_regress_awaiting_payment: { message: 'transient regression failure' } },
  });
  const body = JSON.stringify({
    id: 'evt_async_failed_retry',
    type: 'checkout.session.async_payment_failed',
    data: { object: { id: 'cs_async_failed_retry', payment_status: 'unpaid', metadata: {} } },
  });
  let threw = false;
  try {
    await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  } catch {
    threw = true;
  }
  assertEquals(threw, true);
  assertEquals(stub.claims.releases, ['evt_async_failed_retry']);
});

scopedEnv.test('a PAID checkout.session.completed still fulfils (guard only blocks unpaid)', async () => {
  const stub = makeStub();
  const body = checkoutEvent({ supabase_user_id: 'u1', product: 'premium' }, { payment_status: 'paid' });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.calls.authUpdates.length, 1);
});

// ── Monthly allowance (invoice.paid / invoice.payment_succeeded) ──────────────
// Subscription renewals grant 30 expiring credits/month. Stripe delivers
// at-least-once AND fires invoice.paid + invoice.payment_succeeded for the same
// invoice — so the path must grant EXACTLY ONCE per invoice id. (review B16 #10)

/** Richer stub for the invoice path: profile lookup by stripe_customer_id resolves
 *  a user, and the credit_ledger dedup reports an invoice as already-granted once
 *  the test records it. `granted` is the set of invoice ids the handler has granted. */
function makeInvoiceStub(claimMode: 'track' | 'absent' = 'track') {
  const claims = makeClaimTable(claimMode);
  const granted = new Set<string>();
  const rpc: Array<{ fn: string; args: unknown }> = [];
  const client = {
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    from: (table: string) => table === 'processed_webhook_events' ? claims.builder() : ({
      select: (_cols?: string) => {
        // chainable .eq() that ends in .maybeSingle()
        const chain: Record<string, string> = {};
        const builder = {
          eq: (col: string, val: string) => { chain[col] = val; return builder; },
          ilike: () => builder,
          maybeSingle: () => {
            if (table === 'profiles') {
              return Promise.resolve({ data: { id: 'sub_user', is_founder: false }, error: null });
            }
            if (table === 'credit_ledger') {
              // dedup: report existing only when this invoice was already granted.
              const invoiceId = chain['metadata->>stripe_invoice_id'];
              return Promise.resolve({ data: granted.has(invoiceId) ? { id: 'existing' } : null, error: null });
            }
            return Promise.resolve({ data: null, error: null });
          },
        };
        return builder;
      },
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
    rpc: (fn: string, args: unknown) => {
      rpc.push({ fn, args });
      if (fn === 'system_grant_credits') {
        const meta = (args as { metadata?: { stripe_invoice_id?: string } }).metadata;
        if (meta?.stripe_invoice_id) granted.add(meta.stripe_invoice_id);
      }
      return Promise.resolve({ error: null });
    },
  };
  return { rpc, granted, claims, adminClient: () => client };
}

const invoiceEvent = (type: string, invoiceId: string, billingReason = 'subscription_cycle') =>
  JSON.stringify({
    id: `evt_${invoiceId}_${type}`,
    type,
    data: { object: { id: invoiceId, customer: 'cus_sub', customer_email: 'sub@x.com', billing_reason: billingReason, period_end: 1893456000, lines: { data: [{ period: { end: 1893456000 } }] } } },
  });

scopedEnv.test('a signed invoice.paid grants exactly 30 monthly credits with a computed expiry', async () => {
  const stub = makeInvoiceStub();
  const body = invoiceEvent('invoice.paid', 'in_1');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  const grants = stub.rpc.filter((c) => c.fn === 'system_grant_credits');
  assertEquals(grants.length, 1);
  const args = grants[0].args as { amount: number; source: string; expires_at: string | null };
  assertEquals(args.amount, 30);
  assertEquals(args.source, 'monthly_allowance');
  assertEquals(typeof args.expires_at, 'string');   // expiry derived from the period end
});

scopedEnv.test('a NON-subscription invoice (billing_reason=manual) does NOT grant the monthly allowance', async () => {
  const stub = makeInvoiceStub();
  const body = invoiceEvent('invoice.paid', 'in_manual', 'manual');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  // Only subscription_create / subscription_cycle invoices carry the allowance.
  assertEquals(stub.rpc.some((c) => c.fn === 'system_grant_credits'), false);
});

scopedEnv.test('a replayed invoice.paid under a new event id does NOT double-grant', async () => {
  // Dashboard resend can wrap the same invoice in a new event id, bypassing the
  // outer event lease. The inner invoice ledger key remains authoritative.
  const stub = makeInvoiceStub();
  const body = invoiceEvent('invoice.paid', 'in_dup');
  const resend = body.replace(
    '"id":"evt_in_dup_invoice.paid"',
    '"id":"evt_in_dup_invoice.paid_resend"',
  );
  await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  await handleStripeWebhook(req(resend, { 'stripe-signature': await sign(resend, SECRET) }), stub);
  const grants = stub.rpc.filter((c) => c.fn === 'system_grant_credits');
  assertEquals(grants.length, 1);   // the second delivery is a no-op
});

scopedEnv.test('invoice.paid + invoice.payment_succeeded for the SAME invoice grant only once', async () => {
  const stub = makeInvoiceStub();
  const paid = invoiceEvent('invoice.paid', 'in_double_fire');
  const succeeded = invoiceEvent('invoice.payment_succeeded', 'in_double_fire');
  await handleStripeWebhook(req(paid, { 'stripe-signature': await sign(paid, SECRET) }), stub);
  await handleStripeWebhook(req(succeeded, { 'stripe-signature': await sign(succeeded, SECRET) }), stub);
  const grants = stub.rpc.filter((c) => c.fn === 'system_grant_credits');
  assertEquals(grants.length, 1);   // Stripe's double-fire is collapsed to one grant
});

// ── Checkout one-shot grants (credit packs / founder bonus) ───────────────────
// checkout.session.completed is ALSO delivered at-least-once; a redelivered
// purchase must NOT double-grant real money. grantCreditsForSessionOnce dedups
// on the (source, stripe_session_id) credit_ledger row, mirroring the invoice
// path. (holistic-review money-path risk #4)

/** Stub whose credit_ledger dedup keys on stripe_session_id and whose
 *  system_grant_credits records the granted session ids. */
function makeCheckoutStub(claimMode: 'track' | 'absent' = 'track') {
  const claims = makeClaimTable(claimMode);
  const granted = new Set<string>();
  const rpc: Array<{ fn: string; args: unknown }> = [];
  const client = {
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    from: (table: string) => table === 'processed_webhook_events' ? claims.builder() : ({
      select: (_cols?: string) => {
        const chain: Record<string, string> = {};
        const builder = {
          eq: (col: string, val: string) => { chain[col] = val; return builder; },
          maybeSingle: () => {
            if (table === 'credit_ledger') {
              const sid = chain['metadata->>stripe_session_id'];
              return Promise.resolve({ data: granted.has(sid) ? { id: 'existing' } : null, error: null });
            }
            return Promise.resolve({ data: null, error: null });
          },
        };
        return builder;
      },
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
    rpc: (fn: string, args: unknown) => {
      rpc.push({ fn, args });
      if (fn === 'account_is_active') {
        return Promise.resolve({ data: true, error: null });
      }
      if (fn === 'system_grant_credits') {
        const meta = (args as { metadata?: { stripe_session_id?: string } }).metadata;
        if (meta?.stripe_session_id) granted.add(meta.stripe_session_id);
      }
      return Promise.resolve({ error: null });
    },
  };
  return { rpc, granted, claims, adminClient: () => client };
}

scopedEnv.test('a signed credit-pack checkout grants the metadata credits exactly once', async () => {
  const stub = makeCheckoutStub();
  const body = checkoutEvent({ supabase_user_id: 'u1', credits: '60' });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  const grants = stub.rpc.filter((c) => c.fn === 'system_grant_credits');
  assertEquals(grants.length, 1);
  assertEquals((grants[0].args as { amount: number; source: string }).amount, 60);
  assertEquals((grants[0].args as { source: string }).source, 'purchase');
});

scopedEnv.test('a replayed credit-pack session under a new event id does NOT double-grant', async () => {
  const stub = makeCheckoutStub();
  const body = checkoutEvent({ supabase_user_id: 'u1', credits: '60' });
  const resend = body.replace('"id":"evt_1"', '"id":"evt_2"');
  await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  await handleStripeWebhook(req(resend, { 'stripe-signature': await sign(resend, SECRET) }), stub);
  const grants = stub.rpc.filter((c) => c.fn === 'system_grant_credits');
  assertEquals(grants.length, 1);   // the redelivery is a no-op (idempotent on session id)
});

// ── Event-level idempotency (processed_webhook_events, migration 107) ────────
// The claims above are per-GRANT. Stripe also redelivers whole EVENTS
// (at-least-once), so the handler leases each event id right after signature
// verification: completed duplicates read 200 '[duplicate]', a live concurrent
// lease reads 409, stale work is reclaimable, and failures release the lease.
// The legacy insert path exists only for a rolling deploy before migration 181.

scopedEnv.test('a replayed EVENT id runs handlers exactly once and reads [duplicate]', async () => {
  const stub = makeCheckoutStub();
  const body = checkoutEvent({ supabase_user_id: 'u1', credits: '60' });
  const first = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  const second = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(first.status, 200);
  assertEquals(await first.text(), JSON.stringify({ received: true }));   // first delivery fulfils
  assertEquals(second.status, 200);                                       // ack — Stripe stops redelivering
  assertEquals(await second.text(), '[duplicate]');
  assertEquals(stub.claims.inserts.length, 2);                            // both deliveries attempted the claim
  assertEquals(stub.rpc.filter((c) => c.fn === 'system_grant_credits').length, 1);  // handler ran ONCE
});

scopedEnv.test('the event claim is TYPE-AGNOSTIC: even an unhandled event type is claimed and deduped', async () => {
  const stub = makeStub();
  const body = JSON.stringify({ id: 'evt_unhandled_1', type: 'charge.refund.updated', data: { object: {} } });
  const first = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  const second = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(first.status, 200);
  assertEquals(await second.text(), '[duplicate]');
  assertEquals(stub.claims.claimed.has('evt_unhandled_1'), true);         // claim persists (success path)
});

scopedEnv.test('a missing event-claim table fails closed before fulfillment', async () => {
  const stub = makeCheckoutStub('absent');                                // table not migrated yet
  const body = checkoutEvent({ supabase_user_id: 'u1', credits: '60' });
  let threw = false;
  try {
    await handleStripeWebhook(
      req(body, { 'stripe-signature': await sign(body, SECRET) }),
      stub,
    );
  } catch {
    threw = true;
  }
  assertEquals(threw, true);
  assertEquals(stub.rpc.filter((c) => c.fn === 'system_grant_credits').length, 0);
});

scopedEnv.test('a handler failure RELEASES the event claim so a redelivery re-runs (retry-safe)', async () => {
  // system_grant_credits fails once (transient), then succeeds — the classic
  // case the file-wide "throw → non-2xx → Stripe redelivers" design exists for.
  // The event claim must not convert that redelivery into a dropped grant.
  const claims = makeClaimTable();
  const granted = new Set<string>();
  let grantAttempts = 0;
  const client = {
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    from: (table: string) => table === 'processed_webhook_events' ? claims.builder() : ({
      select: (_cols?: string) => {
        const chain: Record<string, string> = {};
        const builder = {
          eq: (col: string, val: string) => { chain[col] = val; return builder; },
          maybeSingle: () => {
            if (table === 'credit_ledger') {
              const sid = chain['metadata->>stripe_session_id'];
              return Promise.resolve({ data: granted.has(sid) ? { id: 'existing' } : null, error: null });
            }
            return Promise.resolve({ data: null, error: null });
          },
        };
        return builder;
      },
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
    rpc: (fn: string, args: unknown) => {
      if (fn === 'account_is_active') {
        return Promise.resolve({ data: true, error: null });
      }
      if (fn === 'system_grant_credits') {
        grantAttempts += 1;
        if (grantAttempts === 1) return Promise.resolve({ error: { message: 'transient network failure' } });
        const meta = (args as { metadata?: { stripe_session_id?: string } }).metadata;
        if (meta?.stripe_session_id) granted.add(meta.stripe_session_id);
      }
      return Promise.resolve({ error: null });
    },
  };
  const deps = { adminClient: () => client };
  const body = checkoutEvent({ supabase_user_id: 'u1', credits: '60' });

  // First delivery: the grant RPC fails → the handler throws (serve turns that
  // into a non-2xx → Stripe will redeliver). The claim must be released.
  let firstThrew = false;
  try {
    await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), deps);
  } catch { firstThrew = true; }
  assertEquals(firstThrew, true);
  assertEquals(claims.releases, ['evt_1']);              // claim released on failure
  assertEquals(claims.claimed.has('evt_1'), false);

  // Redelivery: re-claims, re-runs, and this time the grant lands.
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), deps);
  assertEquals(res.status, 200);
  assertEquals(await res.text(), JSON.stringify({ received: true }));
  assertEquals(grantAttempts, 2);                        // handler genuinely re-ran
  assertEquals(granted.size, 1);                         // and the money moved exactly once
});

// ── Out-of-order delivery: .deleted BEFORE .completed (premium branch) ───────
// Stripe does not guarantee order. If subscription.deleted for sub A lands while
// checkout.session.completed for sub A is in retry backoff, the deleted handler
// no-ops (tier not yet premium); the late completed must then NOT grant premium
// against the already-dead subscription — nothing would ever downgrade it.

/** Stripe stub whose subscriptions.retrieve reports the given live status. */
function makeStripeStatusStub(status: string) {
  const retrieved: string[] = [];
  return {
    retrieved,
    // deno-lint-ignore no-explicit-any
    stripeClient: { subscriptions: { retrieve: (id: string) => { retrieved.push(id); return Promise.resolve({ id, status }); } } } as any,
  };
}

scopedEnv.test('a late premium checkout for an ALREADY-CANCELED subscription does NOT upgrade', async () => {
  const stub = makeStub();
  const stripeStub = makeStripeStatusStub('canceled');
  const body = checkoutEvent({ supabase_user_id: 'u1', product: 'premium' }, { subscription: 'sub_dead' });
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: stripeStub.stripeClient },
  );
  assertEquals(res.status, 200);                                           // ack — retrying won't revive it
  assertEquals(stripeStub.retrieved, ['sub_dead']);                        // live status was consulted
  assertEquals(stub.calls.authUpdates.length, 0);                          // NOT upgraded
  assertEquals(stub.calls.profileUpdates.length, 0);                       // dead sub id never recorded
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'restore_premium_settlements'), false);
});

scopedEnv.test('a premium checkout for a LIVE subscription upgrades and records the sub id', async () => {
  const stub = makeStub();
  const stripeStub = makeStripeStatusStub('active');
  const body = checkoutEvent({ supabase_user_id: 'u1', product: 'premium' }, { subscription: 'sub_live' });
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: stripeStub.stripeClient },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.calls.authUpdates.length, 1);                          // upgraded
  assertEquals(
    (stub.calls.profileUpdates[0] as Record<string, unknown>).stripe_subscription_id,
    'sub_live',
  );
});

// ── customer.subscription.deleted: stale-delete guard (migration 087) ────────
// Stripe redelivers + reorders webhooks. A .deleted for an OLD subscription must
// not downgrade a user who has since re-subscribed and is currently premium.
function makeSubDeletedStub(recordedSubId: string | null, tier = 'premium') {
  const claims = makeClaimTable();
  const rpc: Array<{ fn: string; args: unknown }> = [];
  const profileUpdates: Array<Record<string, unknown>> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    from: (table: string) => table === 'processed_webhook_events' ? claims.builder() : ({
      select: () => {
        const builder = {
          eq: () => builder,
          ilike: () => builder,
          maybeSingle: () => table === 'profiles'
            ? Promise.resolve({ data: { id: 'sub_user', is_founder: false, stripe_subscription_id: recordedSubId, tier }, error: null })
            : Promise.resolve({ data: null, error: null }),
        };
        return builder;
      },
      // chainable + awaitable so the clear's .update().eq().eq() then-await works
      update: (vals: Record<string, unknown>) => {
        profileUpdates.push(vals);
        const b: any = { eq: () => b, then: (res: (v: unknown) => unknown) => Promise.resolve({ error: null }).then(res) };
        return b;
      },
    }),
    rpc: (fn: string, args: unknown) => { rpc.push({ fn, args }); return Promise.resolve({ error: null }); },
  };
  return { rpc, profileUpdates, adminClient: () => client };
}

const subscriptionDeletedEvent = (subId: string) =>
  JSON.stringify({
    id: `evt_del_${subId}`,
    type: 'customer.subscription.deleted',
    data: { object: { id: subId, customer: 'cus_sub' } },
  });

scopedEnv.test('a STALE subscription.deleted (old sub) does NOT downgrade a re-subscribed user', async () => {
  const stub = makeSubDeletedStub('sub_NEW');            // user's CURRENT subscription
  const body = subscriptionDeletedEvent('sub_OLD');      // redelivered delete of the OLD one
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.some((c) => c.fn === 'handle_premium_downgrade'), false);  // NOT downgraded
});

scopedEnv.test('a MATCHING subscription.deleted downgrades and clears the recorded subscription', async () => {
  const stub = makeSubDeletedStub('sub_X');
  const body = subscriptionDeletedEvent('sub_X');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.some((c) => c.fn === 'handle_premium_downgrade'), true);   // downgraded
  assertEquals(stub.profileUpdates.some((u) => u.stripe_subscription_id === null), true);  // cleared
});

scopedEnv.test('a legacy premium user with NO recorded subscription still downgrades on delete (fallback)', async () => {
  const stub = makeSubDeletedStub(null);                 // pre-column premium user
  const body = subscriptionDeletedEvent('sub_legacy');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.some((c) => c.fn === 'handle_premium_downgrade'), true);   // fallback downgrade
});

scopedEnv.test('a REDELIVERED delete on an already-free user is a no-op (no retention re-stamp)', async () => {
  const stub = makeSubDeletedStub(null, 'free');         // already downgraded
  const body = subscriptionDeletedEvent('sub_old');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.some((c) => c.fn === 'handle_premium_downgrade'), false);  // idempotent — not re-downgraded
});

// ── A Founder whose own subscription ends: the id goes, premium stays ────────
/** One profile row; an update reaches it only where every filter matches, as the database's would. */
function makeFounderRowStub(recorded: string, updateError: { message: string } | null = null) {
  const claims = makeClaimTable();
  const row: Record<string, unknown> = { id: 'founder_u', is_founder: true, stripe_customer_id: 'cus_sub', stripe_subscription_id: recorded, tier: 'premium' };
  const rpc: string[] = [];
  const authUpdates: unknown[] = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    auth: { admin: { updateUserById: (_id: string, attrs: unknown) => { authUpdates.push(attrs); return Promise.resolve({ error: null }); } } },
    from: (table: string) => table === 'processed_webhook_events' ? claims.builder() : ({
      select: () => {
        const b = { eq: () => b, ilike: () => b, maybeSingle: () => Promise.resolve({ data: table === 'profiles' ? { ...row } : null, error: null }) };
        return b;
      },
      update: (vals: Record<string, unknown>) => {
        const wants: Array<[string, unknown]> = [];
        // deno-lint-ignore no-explicit-any
        const b: any = {
          eq: (col: string, v: unknown) => { wants.push([col, v]); return b; },
          then: (done: (v: unknown) => unknown) => {
            if (!updateError && wants.every(([col, v]) => row[col] === v)) Object.assign(row, vals);
            return Promise.resolve({ error: updateError }).then(done);
          },
        };
        return b;
      },
    }),
    rpc: (fn: string) => { rpc.push(fn); return Promise.resolve({ error: null }); },
  };
  return { row, rpc, authUpdates, claims, adminClient: () => client };
}
const ended = async (stub: ReturnType<typeof makeFounderRowStub>, subId: string) => {
  const body = subscriptionDeletedEvent(subId);
  return await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
};

scopedEnv.test('a FOUNDER whose subscription ends: its id goes, and premium stays', async () => {
  const stub = makeFounderRowStub('sub_F');
  assertEquals((await ended(stub, 'sub_F')).status, 200);
  assertEquals(stub.row, { id: 'founder_u', is_founder: true, stripe_customer_id: 'cus_sub', stripe_subscription_id: null, tier: 'premium' });
  assertEquals([stub.rpc.includes('handle_premium_downgrade'), stub.authUpdates.length], [false, 0]);
});

scopedEnv.test("a FOUNDER's older subscription reported late: nothing changes", async () => {
  const stub = makeFounderRowStub('sub_NEW');
  const before = { ...stub.row };
  assertEquals((await ended(stub, 'sub_OLD')).status, 200);
  assertEquals(stub.row, before);
  assertEquals([stub.rpc.includes('handle_premium_downgrade'), stub.authUpdates.length], [false, 0]);
});

scopedEnv.test("a FOUNDER's id that could not be cleared fails loud, so that the notice comes again", async () => {
  const stub = makeFounderRowStub('sub_F', { message: 'write refused' });
  // It is thrown out of the handler (the platform answers 500), and the event's claim is given back for the next delivery.
  let said = '';
  await ended(stub, 'sub_F').catch((e) => { said = String(e.message); });
  assertEquals(said, "Clearing a Founder's subscription id failed: write refused");
  assertEquals(stub.claims.releases, ['evt_del_sub_F']);
  assertEquals(stub.row.stripe_subscription_id, 'sub_F');
});

// ── customer.subscription.updated: pause / resume (downgrade audit + addendum) ─
// Stripe's portal "pause" sets pause_collection WITHOUT a .deleted — so a paused
// Cartographer sub must downgrade (it no longer pays), and resumption must restore.
// Discriminate surveyor subs (they live only in surveyor_entitlements); honor the
// founder + stale-sub guards; idempotent both directions.
// deno-lint-ignore no-explicit-any
function makePauseStub(cfg: { isSurveyor?: boolean; profile: Record<string, unknown> | null; live?: Record<string, unknown> }) {
  // The subscription as the payment service has it at the minute it is asked: the tier moves by that answer.
  // deno-lint-ignore no-explicit-any
  const stripeClient = { subscriptions: { retrieve: (id: string) => Promise.resolve({ id, ...cfg.live }) } } as any;
  const claims = makeClaimTable();
  const rpc: Array<{ fn: string; args: unknown }> = [];
  const authUpdates: Array<Record<string, unknown>> = [];
  const profileUpdates: Array<Record<string, unknown>> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    auth: { admin: { updateUserById: (_id: string, attrs: Record<string, unknown>) => { authUpdates.push(attrs); return Promise.resolve({ error: null }); } } },
    from: (table: string) => {
      if (table === 'processed_webhook_events') return claims.builder();
      if (table === 'surveyor_entitlements') {
        // deno-lint-ignore no-explicit-any
        const b: any = { select: () => b, eq: () => b, maybeSingle: () => Promise.resolve({ data: cfg.isSurveyor ? { user_id: 'surv_u' } : null, error: null }) };
        return b;
      }
      // deno-lint-ignore no-explicit-any
      const sel: any = { select: () => sel, eq: () => sel, ilike: () => sel, maybeSingle: () => Promise.resolve({ data: cfg.profile, error: null }) };
      return {
        select: () => sel,
        update: (vals: Record<string, unknown>) => {
          profileUpdates.push(vals);
          // deno-lint-ignore no-explicit-any
          const u: any = { eq: () => u, then: (res: (v: unknown) => unknown) => Promise.resolve({ error: null }).then(res) };
          return u;
        },
      };
    },
    rpc: (fn: string, args: unknown) => { rpc.push({ fn, args }); return Promise.resolve({ error: null }); },
  };
  return { rpc, authUpdates, profileUpdates, adminClient: () => client, stripeClient };
}

const subUpdatedEvent = (subId: string, opts: { customer?: string; pause?: unknown; status?: string } = {}) =>
  JSON.stringify({
    id: `evt_upd_${subId}_${opts.pause ? 'p' : 'a'}`,
    type: 'customer.subscription.updated',
    data: { object: { id: subId, customer: opts.customer ?? 'cus_pause', pause_collection: opts.pause ?? null, status: opts.status ?? 'active' } },
  });

scopedEnv.test('a PAUSED Cartographer subscription downgrades the user to free (no silent premium retention)', async () => {
  const stub = makePauseStub({ profile: { id: 'u1', is_founder: false, stripe_subscription_id: 'sub_x', tier: 'premium' }, live: { status: 'active', pause_collection: { behavior: 'void' } } });
  const body = subUpdatedEvent('sub_x', { pause: { behavior: 'void' } });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.some((c) => c.fn === 'handle_premium_downgrade'), true);
  assertEquals(stub.authUpdates.some((a) => JSON.stringify(a) === JSON.stringify({ user_metadata: { tier: 'free' } })), true);
});

scopedEnv.test('a RESUMED subscription restores premium for a previously-paused (non-premium) user', async () => {
  const stub = makePauseStub({ profile: { id: 'u1', is_founder: false, stripe_subscription_id: 'sub_x', tier: 'free' }, live: { status: 'active', pause_collection: null } });
  const body = subUpdatedEvent('sub_x', { pause: null, status: 'active' });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.some((c) => c.fn === 'restore_premium_settlements'), true);
  assertEquals(stub.authUpdates.some((a) => JSON.stringify(a) === JSON.stringify({ user_metadata: { tier: 'premium' } })), true);
  assertEquals(stub.profileUpdates.some((u) => u.tier === 'premium' && u.premium_downgraded_at === null), true);
});

scopedEnv.test('a paused SURVEYOR subscription never touches Cartographer premium', async () => {
  const stub = makePauseStub({ isSurveyor: true, profile: { id: 'u1', is_founder: false, stripe_subscription_id: 'sub_x', tier: 'premium' } });
  const body = subUpdatedEvent('sub_surv', { pause: { behavior: 'void' } });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.some((c) => c.fn === 'handle_premium_downgrade'), false);
});

scopedEnv.test('a paused subscription for a FOUNDER never downgrades (premium is lifetime)', async () => {
  const stub = makePauseStub({ profile: { id: 'u1', is_founder: true, stripe_subscription_id: 'sub_x', tier: 'premium' } });
  const body = subUpdatedEvent('sub_x', { pause: { behavior: 'void' } });
  await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(stub.rpc.some((c) => c.fn === 'handle_premium_downgrade'), false);
});

scopedEnv.test('a pause on a STALE (non-current) subscription id does not downgrade', async () => {
  const stub = makePauseStub({ profile: { id: 'u1', is_founder: false, stripe_subscription_id: 'sub_NEW', tier: 'premium' } });
  const body = subUpdatedEvent('sub_OLD', { pause: { behavior: 'void' } });
  await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(stub.rpc.some((c) => c.fn === 'handle_premium_downgrade'), false);
});

scopedEnv.test('a routine active .updated on an already-premium user is a no-op (no tier thrash)', async () => {
  const stub = makePauseStub({ profile: { id: 'u1', is_founder: false, stripe_subscription_id: 'sub_x', tier: 'premium' } });
  const body = subUpdatedEvent('sub_x', { pause: null, status: 'active' });
  await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(stub.rpc.some((c) => c.fn === 'restore_premium_settlements'), false);
  assertEquals(stub.authUpdates.length, 0);
});

scopedEnv.test('a pause on an already-non-premium user is a no-op (idempotent)', async () => {
  const stub = makePauseStub({ profile: { id: 'u1', is_founder: false, stripe_subscription_id: 'sub_x', tier: 'free' } });
  const body = subUpdatedEvent('sub_x', { pause: { behavior: 'void' } });
  await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(stub.rpc.some((c) => c.fn === 'handle_premium_downgrade'), false);
});

// ── Email-fallback profile binding: ILIKE must be EXACT, never a pattern ─────
// findUserIdForStripeCustomer falls back to email matching when no profile has
// the Stripe customer id. ILIKE treats %/_/\ as wildcards, so an unescaped
// email could bind a money event to the WRONG profile. The handler must escape
// the metacharacters (and route `*`, PostgREST's unescapable wildcard, to eq).

/** Stub where the customer-id lookup MISSES and the email fallback resolves,
 *  recording every email filter (ilike pattern / eq value) the handler issues. */
function makeEmailFallbackStub() {
  const claims = makeClaimTable();
  const emailFilters: Array<{ op: string; value: string }> = [];
  const rpc: Array<{ fn: string; args: unknown }> = [];
  const client = {
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    from: (table: string) => table === 'processed_webhook_events' ? claims.builder() : ({
      select: (_cols?: string) => {
        let matchedEmail = false;
        const builder = {
          eq: (col: string, val: string) => {
            if (table === 'profiles' && col === 'email') { emailFilters.push({ op: 'eq', value: val }); matchedEmail = true; }
            return builder;
          },
          ilike: (col: string, pattern: string) => {
            if (table === 'profiles' && col === 'email') { emailFilters.push({ op: 'ilike', value: pattern }); matchedEmail = true; }
            return builder;
          },
          maybeSingle: () => {
            // The stripe_customer_id lookup misses; only the email match resolves.
            if (table === 'profiles' && matchedEmail) {
              return Promise.resolve({ data: { id: 'email_user', is_founder: false, stripe_subscription_id: 'sub_1', tier: 'premium' }, error: null });
            }
            return Promise.resolve({ data: null, error: null });
          },
        };
        return builder;
      },
      update: () => {
        // chainable + awaitable, matching makeSubDeletedStub's update builder
        // deno-lint-ignore no-explicit-any
        const b: any = { eq: () => b, is: () => b, then: (res: (v: unknown) => unknown) => Promise.resolve({ error: null }).then(res) };
        return b;
      },
    }),
    rpc: (fn: string, args: unknown) => { rpc.push({ fn, args }); return Promise.resolve({ error: null }); },
  };
  // The subscription, asked, names no account.
  // deno-lint-ignore no-explicit-any
  const stripeClient = { subscriptions: { retrieve: (id: string) => Promise.resolve({ id, status: 'active', metadata: {} }) } } as any;
  return { emailFilters, rpc, adminClient: () => client, stripeClient };
}

const invoiceEventForEmail = (email: string) =>
  JSON.stringify({
    id: 'evt_email_fallback', type: 'invoice.paid',
    data: { object: { id: 'in_email', customer: 'cus_unbound', customer_email: email, billing_reason: 'subscription_cycle', subscription: 'sub_1', period_end: 1893456000, lines: { data: [{ period: { end: 1893456000 } }] } } },
  });

scopedEnv.test('email fallback ESCAPES ILIKE metacharacters (%, _, \\) — exact match, not a pattern', async () => {
  const stub = makeEmailFallbackStub();
  const body = invoiceEventForEmail('a_b%c@x.com');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  const ilikes = stub.emailFilters.filter((f) => f.op === 'ilike');
  assertEquals(ilikes.length, 1);
  assertEquals(ilikes[0].value, 'a\\_b\\%c@x.com');      // wildcards neutralized
  assertEquals(stub.rpc.some((c) => c.fn === 'system_grant_credits'), true);  // still binds + grants
});

scopedEnv.test('an email containing * (PostgREST wildcard, unescapable in ilike) falls back to exact eq', async () => {
  const stub = makeEmailFallbackStub();
  const body = invoiceEventForEmail('star*man@x.com');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.emailFilters.some((f) => f.op === 'ilike'), false);       // never a pattern
  const eqs = stub.emailFilters.filter((f) => f.op === 'eq');
  assertEquals(eqs.length, 1);
  assertEquals(eqs[0].value, 'star*man@x.com');
});

// ── Referral money path (migration 107) ──────────────────────────────────────
// grant_referral claims pending → granted ONCE per referee (zero-dollar-gated),
// then the webhook rewards BOTH parties: founders get 10 credits, everyone else
// a 1-month 100%-off coupon at the Stripe customer level. Refund / dispute /
// payment_failed events claw the reward back. Emails are fire-and-forget.

/** One configurable world for the referral tests: a supabase stub with a
 *  pending referral + per-user profiles, and a recording Stripe stub. */
function makeReferralWorld(cfg: {
  claimMode?: 'track' | 'absent';
  profiles?: Record<string, Record<string, unknown>>;
  customerToProfile?: string;
  pendingReferral?: { referralId: string; referrerUserId: string } | null;
  grantedClawback?: {
    invoiceId: string;
    referralId: string;
    referrer: { userId: string; reward: string | null; coupon: string | null };
    referee: { userId: string; reward: string | null; coupon: string | null };
  } | null;
  emails?: Record<string, string>;
  customerDiscounts?: Record<string, string | null>;
} = {}) {
  const claims = makeClaimTable(cfg.claimMode ?? 'track');
  const profiles = cfg.profiles ?? {};
  const rpc: Array<{ fn: string; args: Record<string, unknown> }> = [];
  const profileUpdates: Array<Record<string, unknown>> = [];
  const grantedInvoices = new Set<string>();
  const grantedPartyKeys = new Set<string>();
  let pending = cfg.pendingReferral ?? null;
  let clawable = cfg.grantedClawback ?? null;

  const client = {
    auth: {
      admin: {
        updateUserById: () => Promise.resolve({ error: null }),
        getUserById: (id: string) =>
          Promise.resolve({ data: { user: { email: cfg.emails?.[id] ?? null } }, error: null }),
      },
    },
    from: (table: string) => {
      if (table === 'processed_webhook_events') return claims.builder();
      return {
        select: (_cols?: string) => {
          const chain: Record<string, unknown> = {};
          const builder = {
            eq: (col: string, val: string) => { chain[col] = val; return builder; },
            ilike: () => builder,
            in: (col: string, vals: string[]) => { chain[`in:${col}`] = vals; return builder; },
            is: () => builder,
            order: () => builder,
            limit: () => builder,
            maybeSingle: () => {
              if (table === 'profiles') {
                if (chain['in:role']) {
                  return Promise.resolve({ data: { id: 'admin_u' }, error: null });
                }
                if (chain['stripe_customer_id']) {
                  const target = cfg.customerToProfile ? profiles[cfg.customerToProfile] : null;
                  return Promise.resolve({ data: target ?? null, error: null });
                }
                if (chain['id']) {
                  return Promise.resolve({ data: profiles[chain['id'] as string] ?? null, error: null });
                }
              }
              if (table === 'credit_ledger') {
                if (chain['source'] === 'monthly_allowance') {
                  const inv = chain['metadata->>stripe_invoice_id'] as string;
                  return Promise.resolve({ data: grantedInvoices.has(inv) ? { id: 'existing' } : null, error: null });
                }
                if (chain['source'] === 'referral_reward') {
                  const key = chain['metadata->>referral_party_key'] as string;
                  return Promise.resolve({ data: grantedPartyKeys.has(key) ? { id: 'existing' } : null, error: null });
                }
                return Promise.resolve({ data: null, error: null });
              }
              return Promise.resolve({ data: null, error: null });
            },
          };
          return builder;
        },
        update: (vals: Record<string, unknown>) => {
          profileUpdates.push(vals);
          // deno-lint-ignore no-explicit-any
          const b: any = {
            eq: () => b,
            is: () => b,
            select: () => ({ maybeSingle: () => Promise.resolve({ data: vals, error: null }) }),
            then: (res: (v: unknown) => unknown) => Promise.resolve({ error: null }).then(res),
          };
          return b;
        },
      };
    },
    rpc: (fn: string, args: Record<string, unknown>) => {
      rpc.push({ fn, args });
      if (fn === 'account_is_active') {
        return Promise.resolve({ data: true, error: null });
      }
      if (fn === 'system_grant_credits') {
        const meta = (args.metadata ?? {}) as Record<string, string>;
        if (meta.stripe_invoice_id) grantedInvoices.add(meta.stripe_invoice_id);
        if (meta.referral_party_key) grantedPartyKeys.add(meta.referral_party_key);
        return Promise.resolve({ data: 40, error: null });
      }
      if (fn === 'grant_referral') {
        const cents = args.p_amount_paid_cents as number;
        if (!cents || cents <= 0) {
          return Promise.resolve({ data: { ok: false, reason: 'non_positive_amount' }, error: null });
        }
        if (pending) {
          const claimed = pending;
          pending = null;                       // claim-once: pending → granted
          return Promise.resolve({
            data: { ok: true, referral_id: claimed.referralId, referrer_user_id: claimed.referrerUserId },
            error: null,
          });
        }
        return Promise.resolve({ data: { ok: false, reason: 'no_pending_referral' }, error: null });
      }
      if (fn === 'record_referral_grant_detail') {
        return Promise.resolve({ data: { ok: true }, error: null });
      }
      if (fn === 'clawback_referral') {
        if (clawable && args.p_invoice_id === clawable.invoiceId) {
          const row = clawable;
          clawable = null;                      // claim-once: granted → clawed_back
          return Promise.resolve({
            data: {
              ok: true,
              referral_id: row.referralId,
              referrer_user_id: row.referrer.userId,
              referee_user_id: row.referee.userId,
              referrer_reward: row.referrer.reward,
              referee_reward: row.referee.reward,
              referrer_coupon_applied: row.referrer.coupon,
              referee_coupon_applied: row.referee.coupon,
            },
            error: null,
          });
        }
        return Promise.resolve({ data: { ok: false, reason: 'no_granted_referral' }, error: null });
      }
      if (fn === 'service_adjust_credits') {
        return Promise.resolve({ data: { prev: 10, next: 0, delta: -10 }, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    },
  };

  // Recording Stripe stub for the coupon/customer/clawback surface.
  const couponCreates: Array<Record<string, unknown>> = [];
  const customerUpdates: Array<{ id: string; params: Record<string, unknown>; options?: Record<string, unknown> }> = [];
  const customerCreates: Array<Record<string, unknown>> = [];
  const deletedDiscounts: string[] = [];
  const stripeClient = {
    coupons: {
      create: (params: Record<string, unknown>) => { couponCreates.push(params); return Promise.resolve(params); },
    },
    customers: {
      create: (params: Record<string, unknown>) => { customerCreates.push(params); return Promise.resolve({ id: 'cus_created_1' }); },
      update: (id: string, params: Record<string, unknown>, options?: Record<string, unknown>) => {
        customerUpdates.push({ id, params, options });
        return Promise.resolve({ id });
      },
      retrieve: (id: string) => {
        const coupon = cfg.customerDiscounts?.[id] ?? null;
        return Promise.resolve({ id, deleted: false, discount: coupon ? { coupon: { id: coupon } } : null });
      },
      deleteDiscount: (id: string) => { deletedDiscounts.push(id); return Promise.resolve({ id }); },
    },
    invoices: { retrieve: (id: string) => Promise.resolve({ id, billing_reason: 'subscription_create', subscription: 'sub_1' }) },
    checkout: { sessions: { list: () => Promise.resolve({ data: [] }) } },
    charges: { retrieve: (id: string) => Promise.resolve({ id, invoice: null, payment_intent: null }) },
    subscriptions: { retrieve: (id: string) => Promise.resolve({ id, status: 'active' }) },
    // deno-lint-ignore no-explicit-any
  } as any;

  return {
    rpc, profileUpdates, couponCreates, customerUpdates, customerCreates, deletedDiscounts,
    claims,
    adminClient: () => client,
    stripeClient,
  };
}

const REFERRAL_PROFILES: Record<string, Record<string, unknown>> = {
  referee_u: { id: 'referee_u', is_founder: false, stripe_customer_id: 'cus_sub', stripe_subscription_id: 'sub_1', tier: 'premium' },
  referrer_u: { id: 'referrer_u', is_founder: false, stripe_customer_id: 'cus_referrer', stripe_subscription_id: null, tier: 'free' },
};

const referralInvoiceEvent = (type: string, invoiceId: string, amountPaid: number) =>
  JSON.stringify({
    id: `evt_${invoiceId}_${type}_${amountPaid}`,
    type,
    data: {
      object: {
        id: invoiceId, customer: 'cus_sub', customer_email: 'referee@x.com',
        billing_reason: 'subscription_create', subscription: 'sub_1',
        amount_paid: amountPaid,
        period_end: 1893456000, lines: { data: [{ period: { end: 1893456000 } }] },
      },
    },
  });

scopedEnv.test('the referee FIRST paid invoice grants BOTH parties the referral reward', async () => {
  const emailsSent: Array<{ to: string; subject: string }> = [];
  const world = makeReferralWorld({
    profiles: REFERRAL_PROFILES,
    customerToProfile: 'referee_u',
    pendingReferral: { referralId: 'ref_1', referrerUserId: 'referrer_u' },
    emails: { referee_u: 'referee@x.com', referrer_u: 'referrer@x.com' },
  });
  const body = referralInvoiceEvent('invoice.paid', 'in_first', 599);
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), {
    adminClient: world.adminClient,
    stripeClient: world.stripeClient,
    referralEmailDispatch: (opts) => { emailsSent.push({ to: opts.to, subject: opts.subject }); return Promise.resolve({ id: 'em_1' }); },
  });
  assertEquals(res.status, 200);

  // grant_referral saw the real invoice + amount.
  const grant = world.rpc.find((c) => c.fn === 'grant_referral');
  assertEquals(grant !== undefined, true);
  assertEquals(grant!.args.p_referee, 'referee_u');
  assertEquals(grant!.args.p_invoice_id, 'in_first');
  assertEquals(grant!.args.p_amount_paid_cents, 599);

  // Both (non-founder) parties got the customer-level coupon…
  assertEquals(world.customerUpdates.length, 2);
  assertEquals(world.customerUpdates.map((u) => u.id).sort(), ['cus_referrer', 'cus_sub']);
  for (const u of world.customerUpdates) {
    assertEquals(u.params.coupon, 'referral_free_month');
    assertEquals(typeof (u.options as { idempotencyKey?: string })?.idempotencyKey, 'string');
  }
  // …and both were recorded for clawback.
  const details = world.rpc.filter((c) => c.fn === 'record_referral_grant_detail');
  assertEquals(details.length, 2);
  assertEquals(details.every((d) => d.args.p_reward === 'free_month' && d.args.p_coupon_id === 'referral_free_month'), true);

  // The monthly allowance still granted alongside (same invoice).
  assertEquals(world.rpc.some((c) => c.fn === 'system_grant_credits' && (c.args as { source?: string }).source === 'monthly_allowance'), true);

  // Both parties were notified.
  assertEquals(emailsSent.length, 2);
  assertEquals(emailsSent.map((e) => e.to).sort(), ['referee@x.com', 'referrer@x.com']);
});

scopedEnv.test('a REPLAYED qualifying invoice does not double-grant the referral', async () => {
  const world = makeReferralWorld({
    profiles: REFERRAL_PROFILES,
    customerToProfile: 'referee_u',
    pendingReferral: { referralId: 'ref_1', referrerUserId: 'referrer_u' },
    emails: { referee_u: 'referee@x.com', referrer_u: 'referrer@x.com' },
  });
  const deps = {
    adminClient: world.adminClient,
    stripeClient: world.stripeClient,
    referralEmailDispatch: () => Promise.resolve({ id: 'em' }),
  };
  // Stripe fires invoice.paid AND invoice.payment_succeeded for the same
  // invoice — different event ids, so the event claim does not dedupe them;
  // grant_referral's claim-once must.
  const paid = referralInvoiceEvent('invoice.paid', 'in_first', 599);
  const succeeded = referralInvoiceEvent('invoice.payment_succeeded', 'in_first', 599);
  await handleStripeWebhook(req(paid, { 'stripe-signature': await sign(paid, SECRET) }), deps);
  await handleStripeWebhook(req(succeeded, { 'stripe-signature': await sign(succeeded, SECRET) }), deps);

  assertEquals(world.rpc.filter((c) => c.fn === 'grant_referral').length, 2);          // both asked
  assertEquals(world.customerUpdates.length, 2);                                       // one coupon per party, once
  assertEquals(world.rpc.filter((c) => c.fn === 'record_referral_grant_detail').length, 2);
});

scopedEnv.test('a zero-dollar first payment NEVER grants a referral (invoice AND founder)', async () => {
  const world = makeReferralWorld({
    profiles: REFERRAL_PROFILES,
    customerToProfile: 'referee_u',
    pendingReferral: { referralId: 'ref_1', referrerUserId: 'referrer_u' },
  });
  const deps = { adminClient: world.adminClient, stripeClient: world.stripeClient };

  // 100%-discounted / trialing first invoice: amount_paid = 0.
  const freeInvoice = referralInvoiceEvent('invoice.paid', 'in_free', 0);
  await handleStripeWebhook(req(freeInvoice, { 'stripe-signature': await sign(freeInvoice, SECRET) }), deps);

  // Fully-discounted founder checkout: amount_total = 0.
  const freeFounder = JSON.stringify({
    id: 'evt_founder_free', type: 'checkout.session.completed',
    data: { object: { id: 'cs_free', payment_status: 'paid', amount_total: 0, metadata: { supabase_user_id: 'referee_u', product: 'founder_lifetime' } } },
  });
  await handleStripeWebhook(req(freeFounder, { 'stripe-signature': await sign(freeFounder, SECRET) }), deps);

  assertEquals(world.rpc.some((c) => c.fn === 'grant_referral'), false);   // gate held at the webhook layer
  assertEquals(world.customerUpdates.length, 0);
  assertEquals(world.deletedDiscounts.length, 0);
});

scopedEnv.test('a FOUNDER referee gets 10 credits, not a coupon (paid founder checkout qualifies)', async () => {
  const world = makeReferralWorld({
    profiles: {
      // Post-upgrade state: the founder branch flips is_founder before the
      // reward step reads the profile.
      referee_u: { id: 'referee_u', is_founder: true, stripe_customer_id: 'cus_founder' },
      referrer_u: REFERRAL_PROFILES.referrer_u,
    },
    pendingReferral: { referralId: 'ref_1', referrerUserId: 'referrer_u' },
    emails: { referee_u: 'referee@x.com', referrer_u: 'referrer@x.com' },
  });
  const body = JSON.stringify({
    id: 'evt_founder_paid', type: 'checkout.session.completed',
    data: { object: { id: 'cs_founder', payment_status: 'paid', amount_total: 9900, customer: 'cus_founder', metadata: { supabase_user_id: 'referee_u', product: 'founder_lifetime' } } },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), {
    adminClient: world.adminClient,
    stripeClient: world.stripeClient,
    referralEmailDispatch: () => Promise.resolve({ id: 'em' }),
  });
  assertEquals(res.status, 200);

  // The session id doubled as the invoice-id claim key.
  const grant = world.rpc.find((c) => c.fn === 'grant_referral');
  assertEquals(grant!.args.p_invoice_id, 'cs_founder');
  assertEquals(grant!.args.p_amount_paid_cents, 9900);

  // Referee (founder): 10 credits through the ledger, keyed per party.
  const reward = world.rpc.find((c) => c.fn === 'system_grant_credits' && (c.args as { source?: string }).source === 'referral_reward');
  assertEquals(reward !== undefined, true);
  assertEquals((reward!.args as { amount: number }).amount, 10);
  assertEquals(((reward!.args as { metadata: { referral_party_key: string } }).metadata).referral_party_key, 'ref_1:referee');

  // Referrer (non-founder): the coupon — and ONLY the referrer.
  assertEquals(world.customerUpdates.length, 1);
  assertEquals(world.customerUpdates[0].id, 'cus_referrer');

  // Bookkeeping: credits_10 for the referee, free_month for the referrer.
  const details = world.rpc.filter((c) => c.fn === 'record_referral_grant_detail');
  assertEquals(details.length, 2);
  assertEquals(details.find((d) => d.args.p_party === 'referee')!.args.p_reward, 'credits_10');
  assertEquals(details.find((d) => d.args.p_party === 'referrer')!.args.p_reward, 'free_month');
});

scopedEnv.test('charge.refunded claws the referral back and removes unconsumed discounts', async () => {
  const world = makeReferralWorld({
    profiles: REFERRAL_PROFILES,
    grantedClawback: {
      invoiceId: 'in_first', referralId: 'ref_1',
      referrer: { userId: 'referrer_u', reward: 'free_month', coupon: 'referral_free_month' },
      referee: { userId: 'referee_u', reward: 'free_month', coupon: 'referral_free_month' },
    },
    // The referrer's coupon still sits unconsumed; the referee already burned
    // theirs (duration 'once'), so no discount remains on their customer.
    customerDiscounts: { cus_referrer: 'referral_free_month', cus_sub: null },
  });
  const body = JSON.stringify({
    id: 'evt_refund_1', type: 'charge.refunded',
    data: { object: { id: 'ch_1', invoice: 'in_first', payment_intent: 'pi_1' } },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), {
    adminClient: world.adminClient, stripeClient: world.stripeClient,
  });
  assertEquals(res.status, 200);
  const claw = world.rpc.find((c) => c.fn === 'clawback_referral');
  assertEquals(claw!.args.p_invoice_id, 'in_first');
  // Only the UNCONSUMED discount is removed; the consumed one has nothing left.
  assertEquals(world.deletedDiscounts, ['cus_referrer']);

  // A redelivered refund (new event id, same charge) finds no granted referral
  // and reverses nothing again.
  const redelivery = JSON.stringify({
    id: 'evt_refund_2', type: 'charge.refunded',
    data: { object: { id: 'ch_1', invoice: 'in_first', payment_intent: 'pi_1' } },
  });
  await handleStripeWebhook(req(redelivery, { 'stripe-signature': await sign(redelivery, SECRET) }), {
    adminClient: world.adminClient, stripeClient: world.stripeClient,
  });
  assertEquals(world.deletedDiscounts, ['cus_referrer']);   // unchanged
  assertEquals(world.rpc.filter((c) => c.fn === 'clawback_referral').length, 2);
});

scopedEnv.test('invoice.payment_failed claws back and deducts a credits_10 reward via service_adjust_credits', async () => {
  const world = makeReferralWorld({
    profiles: REFERRAL_PROFILES,
    grantedClawback: {
      invoiceId: 'in_first', referralId: 'ref_1',
      referrer: { userId: 'referrer_u', reward: 'free_month', coupon: 'referral_free_month' },
      referee: { userId: 'referee_u', reward: 'credits_10', coupon: null },
    },
    customerDiscounts: { cus_referrer: 'referral_free_month' },
  });
  const body = JSON.stringify({
    id: 'evt_pf_1', type: 'invoice.payment_failed',
    data: { object: { id: 'in_first', customer: 'cus_sub' } },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), {
    adminClient: world.adminClient, stripeClient: world.stripeClient,
  });
  assertEquals(res.status, 200);

  // Coupon party: discount removed. Credit party: atomic −10 via 103's RPC,
  // attributed to the resolved elevated actor with the referral in the reason.
  assertEquals(world.deletedDiscounts, ['cus_referrer']);
  const adjust = world.rpc.find((c) => c.fn === 'service_adjust_credits');
  assertEquals(adjust !== undefined, true);
  assertEquals(adjust!.args.actor_user, 'admin_u');
  assertEquals(adjust!.args.target_user, 'referee_u');
  assertEquals(adjust!.args.delta, -10);
  assertEquals(String(adjust!.args.reason).includes('ref_1'), true);
});

scopedEnv.test('a THROWING email dispatch never fails the money path (rewards still land, 200)', async () => {
  const world = makeReferralWorld({
    profiles: REFERRAL_PROFILES,
    customerToProfile: 'referee_u',
    pendingReferral: { referralId: 'ref_1', referrerUserId: 'referrer_u' },
    emails: { referee_u: 'referee@x.com', referrer_u: 'referrer@x.com' },
  });
  const body = referralInvoiceEvent('invoice.paid', 'in_first', 599);
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), {
    adminClient: world.adminClient,
    stripeClient: world.stripeClient,
    referralEmailDispatch: () => { throw new Error('resend is down'); },
  });
  assertEquals(res.status, 200);                            // handler unaffected
  assertEquals(world.customerUpdates.length, 2);            // both rewards applied
  assertEquals(world.rpc.filter((c) => c.fn === 'record_referral_grant_detail').length, 2);
});

// ── Redeem codes (migration 107) ──────────────────────────────────────────────
// create-checkout reserved the seat and bound the session id. On a PAID
// completion the webhook flips it via apply_redemption (the AUTHORITATIVE
// claim-once — system_grant_credits takes no atomic claim for source
// 'redeem_code') and grants credits-kind codes; checkout.session.expired hands
// the seat back via revert_redemption. free_month codes need no DB action:
// the coupon already rode the session.

/** Stub with one reservable redemption (claim-once across apply/revert) and a
 *  credit_ledger dedup keyed on (source, session) so the redeem grant and the
 *  pack/founder grant for the SAME session never cross-dedup. */
function makeRedeemStub(cfg: {
  redemption?: { redemptionId: string; userId: string; kind: string; creditAmount: number | null; sessionId: string } | null;
} = {}) {
  const claims = makeClaimTable();
  const granted = new Set<string>();               // `${source}:${session}` + `${source}:user:${user}`
  const rpc: Array<{ fn: string; args: Record<string, unknown> }> = [];
  let reserved = cfg.redemption ?? null;
  const client = {
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    from: (table: string) => table === 'processed_webhook_events' ? claims.builder() : ({
      select: (_cols?: string) => {
        const chain: Record<string, string> = {};
        const builder = {
          eq: (col: string, val: string) => { chain[col] = val; return builder; },
          limit: () => builder,
          maybeSingle: () => {
            if (table === 'credit_ledger') {
              // The founder once-per-account pre-check keys on (source, user_id);
              // the session dedup keys on (source, stripe_session_id).
              if (chain['user_id']) {
                const prior = granted.has(`${chain['source']}:user:${chain['user_id']}`);
                return Promise.resolve({ data: prior ? { id: 'existing' } : null, error: null });
              }
              const key = `${chain['source']}:${chain['metadata->>stripe_session_id']}`;
              return Promise.resolve({ data: granted.has(key) ? { id: 'existing' } : null, error: null });
            }
            return Promise.resolve({ data: null, error: null });
          },
        };
        return builder;
      },
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
    rpc: (fn: string, args: Record<string, unknown>) => {
      rpc.push({ fn, args });
      if (fn === 'account_is_active') {
        return Promise.resolve({ data: true, error: null });
      }
      if (fn === 'system_grant_credits') {
        const src = args.source as string;
        const meta = (args.metadata ?? {}) as { stripe_session_id?: string };
        if (meta.stripe_session_id) granted.add(`${src}:${meta.stripe_session_id}`);
        granted.add(`${src}:user:${args.target_user}`);
        return Promise.resolve({ data: 40, error: null });
      }
      if (fn === 'apply_redemption') {
        if (reserved && args.p_session_id === reserved.sessionId) {
          const row = reserved;
          reserved = null;                          // claim-once: reserved → applied
          return Promise.resolve({
            data: { ok: true, redemption_id: row.redemptionId, code: 'SFC-STUBCODE0000', user_id: row.userId, kind: row.kind, credit_amount: row.creditAmount },
            error: null,
          });
        }
        return Promise.resolve({ data: { ok: false, reason: 'no_reserved_redemption' }, error: null });
      }
      if (fn === 'revert_redemption') {
        if (reserved && args.p_session_id === reserved.sessionId) {
          const row = reserved;
          reserved = null;                          // claim-once: reserved → reverted
          return Promise.resolve({ data: { ok: true, redemption_id: row.redemptionId }, error: null });
        }
        return Promise.resolve({ data: { ok: false, reason: 'no_reserved_redemption' }, error: null });
      }
      if (fn === 'grant_referral') {
        return Promise.resolve({ data: { ok: false, reason: 'no_pending_referral' }, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    },
  };
  return { rpc, granted, claims, adminClient: () => client };
}

const redeemCheckoutEvent = (eventId: string, sessionId: string, metadata: Record<string, string>, extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    id: eventId, type: 'checkout.session.completed',
    data: { object: { id: sessionId, payment_status: 'paid', metadata, ...extra } },
  });

scopedEnv.test('a paid checkout with a bound credits-kind redemption grants the code credits exactly once (replay-safe)', async () => {
  const stub = makeRedeemStub({
    redemption: { redemptionId: 'red_1', userId: 'u1', kind: 'credits', creditAmount: 15, sessionId: 'cs_r1' },
  });
  const first = redeemCheckoutEvent('evt_redeem_1', 'cs_r1', { supabase_user_id: 'u1', credits: '25' });
  // Stripe redelivery arrives under a NEW event id, so the event claim cannot
  // dedupe it — apply_redemption's claim-once (plus the ledger dedup) must.
  const second = redeemCheckoutEvent('evt_redeem_2', 'cs_r1', { supabase_user_id: 'u1', credits: '25' });
  const res1 = await handleStripeWebhook(req(first, { 'stripe-signature': await sign(first, SECRET) }), stub);
  const res2 = await handleStripeWebhook(req(second, { 'stripe-signature': await sign(second, SECRET) }), stub);
  assertEquals(res1.status, 200);
  assertEquals(res2.status, 200);

  const applies = stub.rpc.filter((c) => c.fn === 'apply_redemption');
  assertEquals(applies.length, 2);                          // both deliveries asked
  assertEquals(applies[0].args.p_session_id, 'cs_r1');

  // The code's 15 credits granted ONCE, session-scoped, source 'redeem_code'.
  const redeemGrants = stub.rpc.filter((c) => c.fn === 'system_grant_credits' && c.args.source === 'redeem_code');
  assertEquals(redeemGrants.length, 1);
  assertEquals(redeemGrants[0].args.amount, 15);
  assertEquals(redeemGrants[0].args.target_user, 'u1');
  assertEquals((redeemGrants[0].args.metadata as { stripe_session_id: string }).stripe_session_id, 'cs_r1');

  // The pack purchase itself still granted once alongside — no cross-dedup.
  const packGrants = stub.rpc.filter((c) => c.fn === 'system_grant_credits' && c.args.source === 'purchase');
  assertEquals(packGrants.length, 1);
  assertEquals(packGrants[0].args.amount, 25);
});

scopedEnv.test('a free_month redemption applies WITHOUT any credit grant (the coupon rode the session)', async () => {
  const stub = makeRedeemStub({
    redemption: { redemptionId: 'red_2', userId: 'u1', kind: 'free_month', creditAmount: null, sessionId: 'cs_r2' },
  });
  const body = redeemCheckoutEvent('evt_redeem_fm', 'cs_r2', { supabase_user_id: 'u1', product: 'premium' });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.filter((c) => c.fn === 'apply_redemption').length, 1);
  assertEquals(stub.rpc.some((c) => c.fn === 'system_grant_credits' && c.args.source === 'redeem_code'), false);
  // The premium fulfilment itself still ran.
  assertEquals(stub.rpc.some((c) => c.fn === 'restore_premium_settlements'), true);
});

scopedEnv.test('an UNPAID completed session does NOT consume the redemption (waits for settlement)', async () => {
  const stub = makeRedeemStub({
    redemption: { redemptionId: 'red_u', userId: 'u1', kind: 'credits', creditAmount: 15, sessionId: 'cs_u1' },
  });
  const body = redeemCheckoutEvent('evt_redeem_unpaid', 'cs_u1', { supabase_user_id: 'u1', credits: '25' }, { payment_status: 'unpaid' });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.some((c) => c.fn === 'apply_redemption'), false);   // seat still reserved
  assertEquals(stub.rpc.some((c) => c.fn === 'system_grant_credits'), false);
});

scopedEnv.test('checkout.session.expired reverts the reservation; a replayed expiry no-ops (200)', async () => {
  const stub = makeRedeemStub({
    redemption: { redemptionId: 'red_e', userId: 'u1', kind: 'credits', creditAmount: 15, sessionId: 'cs_exp' },
  });
  const expiredEvent = (eventId: string) => JSON.stringify({
    id: eventId, type: 'checkout.session.expired',
    data: { object: { id: 'cs_exp' } },
  });
  const first = expiredEvent('evt_exp_1');
  const second = expiredEvent('evt_exp_2');   // redelivery under a new event id
  const res1 = await handleStripeWebhook(req(first, { 'stripe-signature': await sign(first, SECRET) }), stub);
  const res2 = await handleStripeWebhook(req(second, { 'stripe-signature': await sign(second, SECRET) }), stub);
  assertEquals(res1.status, 200);
  assertEquals(res2.status, 200);                           // no_reserved_redemption is a clean ack
  const reverts = stub.rpc.filter((c) => c.fn === 'revert_redemption');
  assertEquals(reverts.length, 2);
  assertEquals(reverts[0].args.p_session_id, 'cs_exp');
  assertEquals(stub.rpc.some((c) => c.fn === 'system_grant_credits'), false);  // nothing ever granted
});

scopedEnv.test('RED-TEAM: a $0 session carrying a redeem discount fulfils the redemption but NEVER mints a referral', async () => {
  // A free_month code zeroed this founder checkout (amount_total = 0,
  // payment_status 'no_payment_required'). The purchase itself fulfils — the
  // customer paid with the code — but the referral qualifying gate requires
  // real money moved, so grant_referral must never even be asked.
  const stub = makeRedeemStub({
    redemption: { redemptionId: 'red_z', userId: 'u1', kind: 'free_month', creditAmount: null, sessionId: 'cs_zero' },
  });
  const body = JSON.stringify({
    id: 'evt_zero_redeem', type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_zero', payment_status: 'no_payment_required', amount_total: 0,
        metadata: { supabase_user_id: 'u1', product: 'founder_lifetime' },
      },
    },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);

  // The redemption was consumed — the discount was legitimate spend of the code…
  assertEquals(stub.rpc.filter((c) => c.fn === 'apply_redemption').length, 1);
  // …and the founder fulfilment ran (seat + one-time bonus)…
  assertEquals(stub.rpc.some((c) => c.fn === 'restore_premium_settlements'), true);
  assertEquals(stub.rpc.some((c) => c.fn === 'system_grant_credits' && c.args.source === 'founder_grant'), true);
  // …but the zero-dollar gate held: no referral reward can ride a $0 invoice.
  assertEquals(stub.rpc.some((c) => c.fn === 'grant_referral'), false);
});

scopedEnv.test('a free-tier referrer with NO Stripe customer gets one created and the coupon waits on it', async () => {
  const world = makeReferralWorld({
    profiles: {
      referee_u: REFERRAL_PROFILES.referee_u,
      referrer_u: { id: 'referrer_u', is_founder: false, stripe_customer_id: null },
    },
    customerToProfile: 'referee_u',
    pendingReferral: { referralId: 'ref_1', referrerUserId: 'referrer_u' },
    emails: { referee_u: 'referee@x.com', referrer_u: 'referrer@x.com' },
  });
  const body = referralInvoiceEvent('invoice.paid', 'in_first', 599);
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), {
    adminClient: world.adminClient,
    stripeClient: world.stripeClient,
    referralEmailDispatch: () => Promise.resolve({ id: 'em' }),
  });
  assertEquals(res.status, 200);
  // Customer created from the auth email, then the coupon attached to it.
  assertEquals(world.customerCreates.length, 1);
  assertEquals((world.customerCreates[0] as { email: string }).email, 'referrer@x.com');
  assertEquals(world.customerUpdates.some((u) => u.id === 'cus_created_1' && u.params.coupon === 'referral_free_month'), true);
  // And the binding was persisted to the profile.
  assertEquals(world.profileUpdates.some((u) => u.stripe_customer_id === 'cus_created_1'), true);
});

// ── Durable single-dossier export rights (migration 108) ──────────────────────
// The paid single_dossier branch now feeds the export-rights ladder ON TOP of the
// unchanged one-shot download:
//   * SIGNED-IN + save_id metadata → grant_dossier_entitlement (claim-once); a
//     grant failure must NOT break fulfilment.
//   * ANONYMOUS → record single_dossier_purchases (token hashed = the claim proof;
//     email lowercased = audit-only; amount_cents), idempotent on the session id; a
//     missing checkout token SKIPS the record (nothing to claim against), a missing
//     email still records (empty audit value). Neither ever fails fulfilment.
//   * REFUND / dispute of the single_dossier charge → clawback_dossier_entitlement
//     (reverses the right + poisons the voucher), keyed by the checkout session id.

/** sha256 hex mirror of the handler's helper, so a test can assert the STORED
 *  token hash equals sha256(rawToken) — proving the raw token never lands. */
async function sha256hexTest(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Recording stub for the dossier paths: an in-memory single_dossier_purchases
 *  table keyed on session id (upsert ignoreDuplicates = the real PK semantics),
 *  plus the grant/clawback RPCs. `grantResult` / `grantError` drive the grant
 *  outcome; `clawResult` drives the clawback outcome. */
function makeDossierStub(cfg: {
  grantResult?: Record<string, unknown> | null;
  grantError?: { message: string } | null;
  grantThrows?: boolean;                    // the road itself breaks
  redemption?: Record<string, unknown>;     // a code bound to the session: applied once, as the database does (107)
  clawResult?: Record<string, unknown>;
} = {}) {
  const claims = makeClaimTable('track');
  const rpc: Array<{ fn: string; args: Record<string, unknown> }> = [];
  const purchases = new Map<string, Record<string, unknown>>();   // session_id → row
  const upserts: Array<{ row: Record<string, unknown>; ignoreDuplicates: boolean }> = [];
  // Delivery-stash (122) session binds: dossier_purchases.stripe_session_id set by
  // checkout_token. Records each bind so a test can assert the backfill.
  const binds: Array<{ vals: Record<string, unknown>; token: string }> = [];
  const rights = new Set<string>();                                // one right for each payment (108)
  const money = new Map<string, Record<string, unknown>>();        // money_events, one row for each event_key
  const client = {
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    from: (table: string) => {
      if (table === 'processed_webhook_events') return claims.builder();
      if (table === 'money_events') {
        return {
          upsert: (row: Record<string, unknown>) => {
            if (!money.has(row.event_key as string)) money.set(row.event_key as string, row);
            return Promise.resolve({ error: null });
          },
        };
      }
      if (table === 'dossier_purchases') {
        return {
          update: (vals: Record<string, unknown>) => ({
            eq: (_col: string, val: string) => {
              binds.push({ vals, token: val });
              return { select: () => Promise.resolve({ data: [{ checkout_token: val }], error: null }) }; // the row it was bound on
            },
          }),
        };
      }
      if (table === 'single_dossier_purchases') {
        return {
          upsert: (row: Record<string, unknown>, opts?: { onConflict?: string; ignoreDuplicates?: boolean }) => {
            upserts.push({ row, ignoreDuplicates: opts?.ignoreDuplicates === true });
            const key = row.stripe_session_id as string;
            // ON CONFLICT DO NOTHING: never overwrite an existing row (PK dedup).
            if (!purchases.has(key)) purchases.set(key, row);
            return Promise.resolve({ error: null });
          },
        };
      }
      // credit_ledger / profiles generic reads used by other branches.
      return {
        select: () => {
          const b = { eq: () => b, ilike: () => b, maybeSingle: () => Promise.resolve({ data: null, error: null }) };
          return b;
        },
        update: () => ({ eq: () => Promise.resolve({ error: null }) }),
      };
    },
    rpc: (fn: string, args: Record<string, unknown>) => {
      rpc.push({ fn, args });
      if (fn === 'grant_dossier_entitlement') {
        if (cfg.grantThrows) return Promise.reject(new Error('connection lost'));
        if (cfg.grantError) return Promise.resolve({ data: null, error: cfg.grantError });
        if (cfg.grantResult === undefined || cfg.grantResult?.ok) rights.add(args.p_session_id as string);
        return Promise.resolve({ data: cfg.grantResult === undefined ? { ok: true, already_existed: false, entitlement_id: 'ent_1' } : cfg.grantResult, error: null });
      }
      if (fn === 'apply_redemption' && cfg.redemption) {
        const once = cfg.redemption;
        cfg.redemption = { ok: false, reason: 'no_reserved_redemption' };
        return Promise.resolve({ data: once, error: null });
      }
      if (fn === 'clawback_dossier_entitlement') {
        // Poison the voucher (mirrors the RPC) so an idempotency assertion holds.
        const sid = args.p_session_id as string;
        const row = purchases.get(sid);
        if (row) row.status = 'refunded';
        return Promise.resolve({ data: cfg.clawResult ?? { ok: true, entitlement_id: 'ent_1' }, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    },
  };
  return { rpc, purchases, upserts, binds, claims, rights, money, adminClient: () => client };
}

const dossierCheckoutEvent = (id: string, metadata: Record<string, string>, extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    id: `evt_${id}`, type: 'checkout.session.completed',
    data: { object: { id, payment_status: 'paid', metadata: { product: 'single_dossier', ...metadata }, ...extra } },
  });

scopedEnv.test('a signed-in single_dossier with save_id metadata grants the durable entitlement', async () => {
  const stub = makeDossierStub();
  const body = dossierCheckoutEvent('cs_dossier_signed', { supabase_user_id: 'u1', save_id: 'save_1', anonymous: 'false' });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  const grant = stub.rpc.find((c) => c.fn === 'grant_dossier_entitlement');
  assertEquals(grant !== undefined, true);
  assertEquals(grant!.args.p_user, 'u1');
  assertEquals(grant!.args.p_save_id, 'save_1');
  assertEquals(grant!.args.p_session_id, 'cs_dossier_signed');
  assertEquals(grant!.args.p_source, 'purchase');
  // A signed-in grant does NOT write the anonymous retro-claim voucher.
  assertEquals(stub.upserts.length, 0);
});

scopedEnv.test('a REPLAYED signed-in dossier session does NOT double-grant (event-level dedup)', async () => {
  const stub = makeDossierStub();
  const body = dossierCheckoutEvent('cs_dossier_dup', { supabase_user_id: 'u1', save_id: 'save_1' });
  const first = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  const second = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(first.status, 200);
  assertEquals(second.status, 200);
  assertEquals(await second.text(), '[duplicate]');   // the redelivery ran no handler
  assertEquals(stub.rpc.filter((c) => c.fn === 'grant_dossier_entitlement').length, 1);
});

// MEND 1 (P): a payment is never taken for a right that was not written. A failure of the road is thrown on, so the payment
// service sends the same event again; a refusal by the rule is logged and answered.
for (const [how, broken] of [
  ['answers an error', { grantError: { message: 'transient rpc failure' } }], ['throws', { grantThrows: true }], ['answers nothing', { grantResult: null }],
] as Array<[string, Record<string, unknown>]>) {
  scopedEnv.test(`a right whose write ${how} is tried again: then one right, and one of everything else`, async () => {
    // deno-lint-ignore no-explicit-any
    const cfg: any = { ...broken, redemption: { ok: true, redemption_id: 'r1', kind: 'credits', user_id: 'u1', credit_amount: 5 } };
    const stub = makeDossierStub(cfg);
    const body = dossierCheckoutEvent('cs_dossier_again', { supabase_user_id: 'u1', save_id: 'save_1', checkout_token: 't'.repeat(40) }, { amount_total: 299 });
    const send = async () => handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
    await assertRejects(send);                                             // no 200: the payment service keeps it
    assertEquals([stub.rights.size, stub.money.size, stub.binds.length], [0, 0, 0]);
    Object.assign(cfg, { grantError: null, grantThrows: false, grantResult: undefined });
    assertEquals((await send()).status, 200);
    assertEquals(await (await send()).text(), '[duplicate]');              // and once written, never again
    assertEquals([...stub.rights], ['cs_dossier_again']);
    assertEquals([...stub.money.keys()], ['sess:cs_dossier_again']);
    assertEquals(stub.binds.length, 1);
    assertEquals(stub.rpc.filter((c) => c.fn === 'system_grant_credits').length, 1);
  });
}

for (const reason of ['save_not_found', 'already_entitled', 'refunded']) {
  scopedEnv.test(`a right refused by the rule (${reason}) is logged and answered, not tried again`, async () => {
    const stub = makeDossierStub({ grantResult: { ok: false, reason } });
    const body = dossierCheckoutEvent('cs_dossier_refused', { supabase_user_id: 'u1', save_id: 'save_1' });
    const send = async () => handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
    const logged: string[] = [];
    const real = console.error;
    console.error = (...a: unknown[]) => { logged.push(a.map(String).join(' ')); };
    try { assertEquals((await send()).status, 200); } finally { console.error = real; }
    assertEquals(logged.filter((l) => l.includes(reason) && l.includes('cs_dossier_refused')).length, 1);
    assertEquals(await (await send()).text(), '[duplicate]');
    assertEquals(stub.rpc.filter((c) => c.fn === 'grant_dossier_entitlement').length, 1);
  });
}

scopedEnv.test('an ANONYMOUS single_dossier records the purchase (email lowercased, token hashed, amount)', async () => {
  const stub = makeDossierStub();
  const rawToken = 'tok_' + 'z'.repeat(40);
  const body = dossierCheckoutEvent(
    'cs_dossier_anon',
    { anonymous: 'true', checkout_token: rawToken },
    { amount_total: 299, customer_details: { email: '  Buyer@Example.COM  ' } },
  );
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.upserts.length, 1);
  const row = stub.upserts[0].row;
  assertEquals(stub.upserts[0].ignoreDuplicates, true);            // idempotent on the PK
  assertEquals(row.stripe_session_id, 'cs_dossier_anon');
  assertEquals(row.buyer_email_lower, 'buyer@example.com');        // trimmed + lowercased
  assertEquals(row.checkout_token_hash, await sha256hexTest(rawToken));  // the HASH, never the token
  assertEquals(row.checkout_token_hash !== rawToken, true);
  assertEquals(row.amount_cents, 299);
  // No durable entitlement is minted for an anonymous purchase.
  assertEquals(stub.rpc.some((c) => c.fn === 'grant_dossier_entitlement'), false);
});

scopedEnv.test('a REPLAYED anonymous dossier session records the voucher only once (PK dedup)', async () => {
  const stub = makeDossierStub();
  const rawToken = 'tok_' + 'y'.repeat(40);
  const body = dossierCheckoutEvent(
    'cs_dossier_anon_dup',
    { anonymous: 'true', checkout_token: rawToken },
    { amount_total: 299, customer_details: { email: 'dup@example.com' } },
  );
  await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  // A DIFFERENT event id for the SAME session (Stripe redelivery via a resend):
  const body2 = body.replace('evt_cs_dossier_anon_dup', 'evt_cs_dossier_anon_dup_resend');
  await handleStripeWebhook(req(body2, { 'stripe-signature': await sign(body2, SECRET) }), stub);
  assertEquals(stub.purchases.size, 1);                // exactly one voucher row survives
});

scopedEnv.test('an anonymous dossier session with NO customer email still RECORDS (email is audit-only)', async () => {
  // Same-device model: the checkout token is the claim proof; buyer_email_lower is
  // audit/support-only. Stripe returning no email must NOT block the claim voucher.
  const stub = makeDossierStub();
  const rawToken = 'tok_' + 'w'.repeat(40);
  const body = dossierCheckoutEvent(
    'cs_dossier_noemail',
    { anonymous: 'true', checkout_token: rawToken },
    { amount_total: 299, customer_details: { email: null } },
  );
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(await res.text(), JSON.stringify({ received: true }));
  assertEquals(stub.upserts.length, 1);                            // the token-claim voucher is recorded
  const row = stub.upserts[0].row;
  assertEquals(row.buyer_email_lower, '');                         // empty audit value, satisfies NOT NULL
  assertEquals(row.checkout_token_hash, await sha256hexTest(rawToken));   // the claim proof still lands
});

scopedEnv.test('an anonymous dossier session with NO checkout token SKIPS the record (nothing to claim, still 200)', async () => {
  // No token → the same-device claim has no proof to verify against, so there is
  // nothing to record. The one-shot download still worked; fulfilment never blocks.
  const stub = makeDossierStub();
  const body = dossierCheckoutEvent(
    'cs_dossier_notoken',
    { anonymous: 'true' },   // no checkout_token in metadata
    { amount_total: 299, customer_details: { email: 'buyer@example.com' } },
  );
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(await res.text(), JSON.stringify({ received: true }));
  assertEquals(stub.upserts.length, 0);                // no voucher row written
});

scopedEnv.test('a refund of a single_dossier charge claws back the entitlement AND poisons the voucher', async () => {
  const stub = makeDossierStub();
  // Seed a voucher for the session so the poison is observable.
  const rawToken = 'tok_' + 'r'.repeat(40);
  const paid = dossierCheckoutEvent(
    'cs_dossier_refund',
    { anonymous: 'true', checkout_token: rawToken },
    { amount_total: 299, customer_details: { email: 'refundme@example.com' } },
  );
  await handleStripeWebhook(req(paid, { 'stripe-signature': await sign(paid, SECRET) }), stub);
  assertEquals(stub.purchases.get('cs_dossier_refund')!.status, undefined);   // unclaimed (no status set on insert)

  // A charge.refunded whose charge has no invoice → resolveChargeClawbackKeys
  // resolves the checkout session id via payment_intent. Stub that Stripe surface.
  const refundBody = JSON.stringify({
    id: 'evt_dossier_refund', type: 'charge.refunded',
    data: { object: { id: 'ch_1', invoice: null, payment_intent: 'pi_1' } },
  });
  // deno-lint-ignore no-explicit-any
  const stripeClient = {
    charges: { retrieve: (id: string) => Promise.resolve({ id, invoice: null, payment_intent: 'pi_1' }) },
    checkout: { sessions: { list: () => Promise.resolve({ data: [{ id: 'cs_dossier_refund' }] }) } },
  } as any;
  const res = await handleStripeWebhook(
    req(refundBody, { 'stripe-signature': await sign(refundBody, SECRET) }),
    { adminClient: stub.adminClient, stripeClient },
  );
  assertEquals(res.status, 200);
  const claw = stub.rpc.find((c) => c.fn === 'clawback_dossier_entitlement');
  assertEquals(claw !== undefined, true);
  assertEquals(claw!.args.p_session_id, 'cs_dossier_refund');
  assertEquals(stub.purchases.get('cs_dossier_refund')!.status, 'refunded');  // voucher poisoned
});

// ── Founder Lifetime refund/chargeback reversal ───────────────────────────────
// A refunded/disputed founder_lifetime charge must reverse the grant: free the
// is_founder seat (founder_seats_taken counts it), downgrade premium, and claw the
// 30-credit bonus — none of which happened before. The refunded charge's checkout
// SESSION id is matched against the buyer via its founder_grant ledger row.
function makeFounderStub(
  founderSessionId = 'cs_founder',
  // W-R2-TRUST backend-functions-1: inject a transient failure into a POST-CLAIM
  // step. Defaults are null (all steps succeed) so existing callers are unchanged.
  inject: { downgrade?: { message: string } | null; auth?: { message: string } | null; adjust?: { message: string } | null } = {},
  // FP-4 (§6.7): a LIVE transfer case for the clawed-back holder's seat. null (default)
  // = no live case → the abort path no-ops, so every existing caller is unchanged. When
  // present, the founder_transfer_cases live-state lookup resolves it until it is aborted.
  liveCase: Record<string, unknown> | null = null,
) {
  const state = { isFounder: true };
  const caseState = { aborted: false };
  const rpc: Array<{ fn: string; args: Record<string, unknown> }> = [];
  const authUpdates: Array<{ id: string; attrs: Record<string, unknown> }> = [];
  const claim = makeClaimTable('track');
  // deno-lint-ignore no-explicit-any
  const from = (table: string): any => {
    if (table === 'processed_webhook_events') return claim.builder();
    // deno-lint-ignore no-explicit-any
    const q: any = {
      _table: table, _isUpdate: false, _payload: null as Record<string, unknown> | null,
      _filters: {} as Record<string, unknown>,
      select() { return q; },
      update(p: Record<string, unknown>) { q._isUpdate = true; q._payload = p; return q; },
      eq(col: string, val: unknown) { q._filters[col] = val; return q; },
      in() { return q; },
      is() { return q; },
      order() { return q; },
      limit() { return q; },
      maybeSingle() {
        if (table === 'credit_ledger') {
          const isFounderGrant = q._filters['source'] === 'founder_grant'
            && q._filters['metadata->>stripe_session_id'] === founderSessionId;
          return Promise.resolve({ data: isFounderGrant ? { user_id: 'founder_u' } : null, error: null });
        }
        // profiles: the elevated-actor lookup for the credit clawback.
        if (table === 'profiles') return Promise.resolve({ data: { id: 'admin_u' }, error: null });
        // FP-4: the live-case lookup (from_user + state in the live set). Models the DB
        // partial-unique + the live-state filter — once aborted, no live case remains.
        if (table === 'founder_transfer_cases') return Promise.resolve({ data: caseState.aborted ? null : liveCase, error: null });
        return Promise.resolve({ data: null, error: null });
      },
      // Awaitable terminal: profiles.update({is_founder:false}).eq().eq().select('id').
      // deno-lint-ignore no-explicit-any
      then(resolve: any, reject: any) {
        let result: { data: unknown; error: null };
        if (table === 'profiles' && q._isUpdate
          && q._payload?.is_founder === false && q._filters['is_founder'] === true && state.isFounder) {
          state.isFounder = false;                       // claim-once: flips exactly once
          result = { data: [{ id: 'founder_u' }], error: null };
        } else {
          result = { data: [], error: null };
        }
        return Promise.resolve(result).then(resolve, reject);
      },
    };
    return q;
  };
  const client = {
    auth: { admin: { updateUserById: (id: string, attrs: Record<string, unknown>) => { authUpdates.push({ id, attrs }); return Promise.resolve({ error: inject.auth ?? null }); } } },
    from,
    rpc: (fn: string, args: Record<string, unknown>) => {
      rpc.push({ fn, args });
      if (fn === 'clawback_referral') return Promise.resolve({ data: { ok: false, reason: 'no_granted_referral' }, error: null });
      if (fn === 'clawback_dossier_entitlement') return Promise.resolve({ data: { entitlement_id: null }, error: null });
      if (fn === 'handle_premium_downgrade') return Promise.resolve({ data: inject.downgrade ? null : { ok: true }, error: inject.downgrade ?? null });
      if (fn === 'service_adjust_credits') return Promise.resolve({ data: inject.adjust ? null : { prev: 30, next: 0, delta: -30 }, error: inject.adjust ?? null });
      // FP-4: aborting the live case flips it out of the live set (claim-once) and reports
      // was_paid + the payment session so the webhook can refund the nominee's $99.
      if (fn === 'transfer_case_abort') {
        caseState.aborted = true;
        return Promise.resolve({ data: { ok: true, was_paid: liveCase?.state === 'cooling', payment_session: liveCase?.stripe_session_id ?? null }, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    },
  };
  return { state, rpc, authUpdates, adminClient: () => client };
}
/** Founder-clawback stripe stub that ALSO records the FP-4 nominee refund. */
// deno-lint-ignore no-explicit-any
function founderStripeWithRefunds(sessionId = 'cs_founder') {
  const refunds: Array<{ params: unknown; opts: unknown }> = [];
  return {
    refunds,
    // deno-lint-ignore no-explicit-any
    client: {
      charges: { retrieve: (id: string) => Promise.resolve({ id, invoice: null, payment_intent: 'pi_f' }) },
      checkout: { sessions: { list: () => Promise.resolve({ data: [{ id: sessionId }] }), retrieve: (_id: string) => Promise.resolve({ payment_intent: 'pi_transfer' }) } },
      refunds: { create: (params: unknown, opts: unknown) => { refunds.push({ params, opts }); return Promise.resolve({ id: 're_f' }); } },
    } as any,
  };
}

const founderRefund = (eventId: string) => JSON.stringify({
  id: eventId, type: 'charge.refunded',
  data: { object: { id: 'ch_f', invoice: null, payment_intent: 'pi_f' } },
});
// deno-lint-ignore no-explicit-any
const founderStripe = (sessionId = 'cs_founder'): any => ({
  charges: { retrieve: (id: string) => Promise.resolve({ id, invoice: null, payment_intent: 'pi_f' }) },
  checkout: { sessions: { list: () => Promise.resolve({ data: [{ id: sessionId }] }) } },
});

scopedEnv.test('a refunded founder_lifetime charge reverses is_founder, premium, and the 30-credit bonus', async () => {
  const stub = makeFounderStub();
  const body = founderRefund('evt_founder_refund_1');
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: founderStripe() },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.state.isFounder, false);                                  // seat freed
  assertEquals(stub.rpc.some((c) => c.fn === 'handle_premium_downgrade'), true); // tier downgraded
  const adj = stub.rpc.find((c) => c.fn === 'service_adjust_credits');
  assertEquals(adj!.args.delta, -30);                                         // bonus reversed
  assertEquals(adj!.args.reason, 'founder_clawback:cs_founder');
  assertEquals(stub.authUpdates.length, 1);
  assertEquals(stub.authUpdates[0].attrs, { user_metadata: { tier: 'free', is_founder: false } });
});

// W-R2-TRUST (backend-functions-1): POST-CLAIM failure posture. Once is_founder
// is claimed (flipped true→false), a thrown error would release the Stripe event
// claim, but the redelivery finds is_founder already false and no-ops — so a
// throwing downgrade/auth/credit step would permanently strand a refunded founder
// at tier=premium with the bonus intact. Each post-claim step must therefore LOG,
// not throw, and must not abort the steps after it.
scopedEnv.test('founder clawback: a transient DOWNGRADE failure is logged, not thrown — the auth + credit steps still run', async () => {
  const stub = makeFounderStub('cs_founder', { downgrade: { message: 'transient downgrade boom' } });
  const body = founderRefund('evt_founder_refund_downgrade_fail');
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: founderStripe() },
  );
  // The webhook COMPLETES (200) — the claim is not released into a futile redelivery.
  assertEquals(res.status, 200);
  assertEquals(stub.state.isFounder, false);                                     // seat still freed (the claim)
  assertEquals(stub.rpc.filter((c) => c.fn === 'handle_premium_downgrade').length, 1); // attempted (failed transiently)
  assertEquals(stub.authUpdates.length, 1);                                      // auth STILL ran after the downgrade failure
  assertEquals(stub.rpc.some((c) => c.fn === 'service_adjust_credits'), true);   // credit reversal STILL ran
});

scopedEnv.test('founder clawback: a transient AUTH failure is logged, not thrown — the credit reversal still runs', async () => {
  const stub = makeFounderStub('cs_founder', { auth: { message: 'transient auth boom' } });
  const body = founderRefund('evt_founder_refund_auth_fail');
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: founderStripe() },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.authUpdates.length, 1);
  assertEquals(stub.rpc.some((c) => c.fn === 'service_adjust_credits'), true);   // credit reversal ran after the auth failure
});

scopedEnv.test('founder clawback: a transient CREDIT-reversal failure is logged, not thrown — the webhook completes', async () => {
  const stub = makeFounderStub('cs_founder', { adjust: { message: 'transient adjust boom' } });
  const body = founderRefund('evt_founder_refund_adjust_fail');
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: founderStripe() },
  );
  assertEquals(res.status, 200);                                                 // resolves despite the adjust error
  assertEquals(stub.rpc.filter((c) => c.fn === 'service_adjust_credits').length, 1);
});

scopedEnv.test('a redelivered founder refund is idempotent: no second downgrade or credit clawback', async () => {
  const stub = makeFounderStub();
  const first = founderRefund('evt_founder_refund_a');
  await handleStripeWebhook(req(first, { 'stripe-signature': await sign(first, SECRET) }), { adminClient: stub.adminClient, stripeClient: founderStripe() });
  const second = founderRefund('evt_founder_refund_b');   // new event id, same charge/session
  await handleStripeWebhook(req(second, { 'stripe-signature': await sign(second, SECRET) }), { adminClient: stub.adminClient, stripeClient: founderStripe() });
  // The is_founder claim flipped once, so the downgrade + clawback ran exactly once.
  assertEquals(stub.rpc.filter((c) => c.fn === 'handle_premium_downgrade').length, 1);
  assertEquals(stub.rpc.filter((c) => c.fn === 'service_adjust_credits').length, 1);
});

scopedEnv.test('a refund of a NON-founder charge leaves founder state untouched', async () => {
  // The refunded session has no founder_grant ledger row (the stub only matches
  // 'cs_founder'); resolveChargeClawbackKeys yields a different session id.
  const stub = makeFounderStub('cs_founder');
  const body = founderRefund('evt_nonfounder_refund');
  await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: founderStripe('cs_creditpack') },  // not the founder session
  );
  assertEquals(stub.state.isFounder, true);                                   // untouched
  assertEquals(stub.rpc.some((c) => c.fn === 'handle_premium_downgrade'), false);
  assertEquals(stub.rpc.some((c) => c.fn === 'service_adjust_credits'), false);
});

// ── Seat REGISTER clawback release (137/§6.1, M-5c) ──────────────────────────
// The founder clawback now ALSO releases the durable seat back to the unclaimed
// pool (release_founder_seat_on_clawback) — the mirror of the founder_lifetime
// claim. It is a POST-CLAIM step (after the is_founder flip), so a redelivered
// refund that finds is_founder already false never re-runs it (no double release).
scopedEnv.test('founder clawback releases the seat AFTER the is_founder flip + downgrade (ordering)', async () => {
  const stub = makeFounderStub();
  const body = founderRefund('evt_founder_seat_release_1');
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: founderStripe() },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.state.isFounder, false);                                   // the flip (the claim) ran
  const release = stub.rpc.find((c) => c.fn === 'release_founder_seat_on_clawback');
  assertEquals(release !== undefined, true);
  assertEquals((release!.args as { p_user: string }).p_user, 'founder_u');
  // Ordering: the release runs AFTER the downgrade (a post-claim step, not before the flip).
  const downgradeIdx = stub.rpc.findIndex((c) => c.fn === 'handle_premium_downgrade');
  const releaseIdx = stub.rpc.findIndex((c) => c.fn === 'release_founder_seat_on_clawback');
  assertEquals(downgradeIdx >= 0 && releaseIdx > downgradeIdx, true);
});

scopedEnv.test('a redelivered founder refund releases the seat exactly once (idempotent)', async () => {
  const stub = makeFounderStub();
  const first = founderRefund('evt_seat_release_a');
  await handleStripeWebhook(req(first, { 'stripe-signature': await sign(first, SECRET) }), { adminClient: stub.adminClient, stripeClient: founderStripe() });
  const second = founderRefund('evt_seat_release_b');   // new event id, same charge/session
  await handleStripeWebhook(req(second, { 'stripe-signature': await sign(second, SECRET) }), { adminClient: stub.adminClient, stripeClient: founderStripe() });
  // The is_founder flip is the claim; the redelivery no-ops before the release step.
  assertEquals(stub.rpc.filter((c) => c.fn === 'release_founder_seat_on_clawback').length, 1);
});

scopedEnv.test('a refund of a NON-founder charge never releases a seat', async () => {
  const stub = makeFounderStub('cs_founder');
  const body = founderRefund('evt_nonfounder_no_release');
  await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: founderStripe('cs_creditpack') },  // not the founder session
  );
  assertEquals(stub.rpc.some((c) => c.fn === 'release_founder_seat_on_clawback'), false);
});

// ── FP-4 (fraud-fix, §6.7 family 2): CLAWBACK ABORTS THE LIVE CASE FIRST ──────
// A goodwill refund of the ORIGINAL $99 for a seat CURRENTLY in a live transfer case must
// FIRST abort that case (refunding the nominee's $99 if paid) and THEN release the seat.
// Before the fix, clawbackFounderForSession only released the seat — the cooling case
// still finalized, moving the just-unwound seat to the nominee AND scheduling a $49.50
// payout to the refunded holder (double recovery). Aborting first drives the case out of
// 'cooling' so the due-runner's transfer_case_finalize refuses (wrong_state).
scopedEnv.test('FP-4: a goodwill refund during a LIVE cooling case ABORTS+refunds it BEFORE the seat release (§6.7)', async () => {
  const stub = makeFounderStub('cs_founder', {}, { id: 'case-live', state: 'cooling', stripe_session_id: 'cs_transfer_99' });
  const st = founderStripeWithRefunds();
  const body = founderRefund('evt_fp4_goodwill');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: st.client });
  assertEquals(res.status, 200);
  // The live case was aborted as 'admin' …
  const abort = stub.rpc.find((c) => c.fn === 'transfer_case_abort');
  assertEquals(abort !== undefined, true);
  assertEquals((abort!.args as { p_actor: string }).p_actor, 'admin');
  // … the nominee's paid $99 was refunded, keyed abort-refund-<case> (dedups with the edge path) …
  assertEquals(st.refunds.length, 1);
  assertEquals((st.refunds[0].opts as { idempotencyKey: string }).idempotencyKey, 'abort-refund-case-live');
  assertEquals((st.refunds[0].params as { payment_intent: string }).payment_intent, 'pi_transfer');
  // … and the abort ran BEFORE the seat release (ordering that makes finalize refuse).
  const abortIdx = stub.rpc.findIndex((c) => c.fn === 'transfer_case_abort');
  const releaseIdx = stub.rpc.findIndex((c) => c.fn === 'release_founder_seat_on_clawback');
  assertEquals(abortIdx >= 0 && releaseIdx > abortIdx, true);
  // The seat is still released (the clawback still frees the seat back to the pool).
  assertEquals(stub.state.isFounder, false);
});

scopedEnv.test('FP-4: a live INITIATED (unpaid) case is aborted but no refund fires (nothing was paid)', async () => {
  const stub = makeFounderStub('cs_founder', {}, { id: 'case-unpaid', state: 'initiated', stripe_session_id: null });
  const st = founderStripeWithRefunds();
  const body = founderRefund('evt_fp4_unpaid');
  await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: st.client });
  assertEquals(stub.rpc.some((c) => c.fn === 'transfer_case_abort'), true);
  assertEquals(st.refunds.length, 0);   // an unpaid case never entered cooling → nothing to refund
});

scopedEnv.test('FP-4: a goodwill refund with NO live case never aborts (unchanged clawback)', async () => {
  const stub = makeFounderStub();   // no live case injected
  const st = founderStripeWithRefunds();
  const body = founderRefund('evt_fp4_nocase');
  await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: st.client });
  assertEquals(stub.rpc.some((c) => c.fn === 'transfer_case_abort'), false);
  assertEquals(st.refunds.length, 0);
});

scopedEnv.test('FP-4: a redelivered goodwill refund aborts the case exactly once (live-state filter)', async () => {
  const stub = makeFounderStub('cs_founder', {}, { id: 'case-live', state: 'cooling', stripe_session_id: 'cs_transfer_99' });
  const st = founderStripeWithRefunds();
  const first = founderRefund('evt_fp4_redeliver_a');
  await handleStripeWebhook(req(first, { 'stripe-signature': await sign(first, SECRET) }), { adminClient: stub.adminClient, stripeClient: st.client });
  const second = founderRefund('evt_fp4_redeliver_b');   // new event id, same charge/session
  await handleStripeWebhook(req(second, { 'stripe-signature': await sign(second, SECRET) }), { adminClient: stub.adminClient, stripeClient: st.client });
  // The first abort drove the case out of the live set; the redelivery finds none.
  assertEquals(stub.rpc.filter((c) => c.fn === 'transfer_case_abort').length, 1);
  assertEquals(st.refunds.length, 1);   // idempotency key would dedup anyway, but no 2nd attempt is even made
});

scopedEnv.test('a founder_lifetime checkout claims the durable seat (137 hook is now wired)', async () => {
  const stub = makeStub();
  const body = JSON.stringify({
    id: 'evt_founder_seat_claim', type: 'checkout.session.completed',
    data: { object: { id: 'cs_founder_claim', payment_status: 'paid', amount_total: 9900, currency: 'usd', payment_intent: 'pi_fc',
      metadata: { supabase_user_id: 'uf', product: 'founder_lifetime' } } },
  });
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: moneyStripe() },
  );
  assertEquals(res.status, 200);
  const claim = stub.calls.rpc.find((c) => c.fn === 'claim_next_founder_seat');
  assertEquals(claim !== undefined, true);
  assertEquals((claim!.args as { p_user: string }).p_user, 'uf');
  // The seat claim is never-throw: fulfilment (the credit bonus) still ran.
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits'), true);
});

// ── Founder seat TRANSFER money crossing (§6.6/§6.7, M-7) ────────────────────
scopedEnv.test('a founder_seat_transfer payment marks the case paid (cooling) + mirrors seat_transfer_payment', async () => {
  const stub = makeStub('track', { rpcData: { transfer_case_mark_paid: { ok: true } } });
  const body = JSON.stringify({
    id: 'evt_transfer_paid', type: 'checkout.session.completed',
    data: { object: { id: 'cs_transfer_1', payment_status: 'paid', amount_total: 9900, currency: 'usd', payment_intent: 'pi_t',
      metadata: { purpose: 'founder_seat_transfer', transfer_case_id: 'case-1', supabase_user_id: 'u_in' } } },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: moneyStripe() });
  assertEquals(res.status, 200);
  const mark = stub.calls.rpc.find((c) => c.fn === 'transfer_case_mark_paid');
  assertEquals(mark !== undefined, true);
  assertEquals((mark!.args as { p_case: string; p_price_cents: number }).p_case, 'case-1');
  assertEquals((mark!.args as { p_price_cents: number }).p_price_cents, 9900);
  assertEquals(stub.moneyEvents.length, 1);
  assertEquals(stub.moneyEvents[0].kind, 'seat_transfer_payment');
});

scopedEnv.test('an expired founder_seat_transfer session regresses the case (never-throw)', async () => {
  const stub = makeStub('track', { rpcData: { transfer_case_regress_awaiting_payment: { ok: true } } });
  const body = JSON.stringify({ id: 'evt_transfer_expired', type: 'checkout.session.expired', data: { object: { id: 'cs_transfer_exp' } } });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'transfer_case_regress_awaiting_payment'), true);
});

// ── FP-2 (fraud-fix, §6.8 family 8): THE ORPHAN CHARGE REFUND ────────────────
// A $99 transfer checkout can COMPLETE for a case that is no longer awaiting_payment
// (aborted/expired between session creation and payment, or a stale nominee session
// superseded by a re-minted one). transfer_case_mark_paid no-ops (wrong_state), the seat
// never moved for THIS session, and the charge is orphaned — it MUST be refunded once,
// with a refund_note mirrored — EXCEPT a redelivery of the session that LEGITIMATELY paid
// the case (that money bought the cooling seat; refunding it would strip a paid transfer).
// deno-lint-ignore no-explicit-any
function makeOrphanStub(caseRow: Record<string, unknown> | null, markPaid: Record<string, unknown>) {
  const claims = makeClaimTable();
  const rpc: Array<{ fn: string; args: unknown }> = [];
  const moneyEvents: Array<Record<string, unknown>> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (table: string) => {
      if (table === 'processed_webhook_events') return claims.builder();
      if (table === 'founder_transfer_cases') {
        // deno-lint-ignore no-explicit-any
        const b: any = { select: () => b, eq: () => b, maybeSingle: () => Promise.resolve({ data: caseRow, error: null }) };
        return b;
      }
      if (table === 'money_events') {
        return { upsert: (row: Record<string, unknown>) => { if (!moneyEvents.some((r) => r.event_key === row.event_key)) moneyEvents.push({ status: 'paid', ...row }); return Promise.resolve({ error: null }); } };
      }
      // deno-lint-ignore no-explicit-any
      const b: any = { select: () => b, eq: () => b, in: () => b, maybeSingle: () => Promise.resolve({ data: null, error: null }), update: () => ({ eq: () => Promise.resolve({ error: null }) }) };
      return b;
    },
    rpc: (fn: string, args: unknown) => {
      rpc.push({ fn, args });
      if (fn === 'account_is_active') {
        return Promise.resolve({ data: true, error: null });
      }
      if (fn === 'transfer_case_mark_paid') return Promise.resolve({ data: markPaid, error: null });
      return Promise.resolve({ data: null, error: null });
    },
  };
  return { rpc, moneyEvents, adminClient: () => client };
}
/** A stripe stub recording refunds.create + resolving the session's payment_intent. */
// deno-lint-ignore no-explicit-any
function orphanStripe(): any {
  const refunds: Array<{ params: unknown; opts: unknown }> = [];
  return {
    refunds,
    stripeClient: {
      refunds: { create: (params: unknown, opts: unknown) => { refunds.push({ params, opts }); return Promise.resolve({ id: 're_orphan' }); } },
      checkout: { sessions: { retrieve: (_id: string) => Promise.resolve({ payment_intent: 'pi_orphan' }) } },
    },
  };
}
const transferCompleted = (sessionId: string, caseId: string) => JSON.stringify({
  id: `evt_${sessionId}`, type: 'checkout.session.completed',
  data: { object: { id: sessionId, payment_status: 'paid', amount_total: 9900, currency: 'usd',
    metadata: { purpose: 'founder_seat_transfer', transfer_case_id: caseId, supabase_user_id: 'u_nominee' } } },
});

scopedEnv.test('FP-2: a $99 completed for an ABORTED transfer case refunds exactly once + mirrors a refund_note', async () => {
  // The case was aborted/expired: mark_paid no-ops (wrong_state); paid_at is null.
  const stub = makeOrphanStub({ paid_at: null, stripe_session_id: null }, { ok: false, reason: 'wrong_state' });
  const stripe = orphanStripe();
  const body = transferCompleted('cs_orphan_99', 'case-aborted');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe.stripeClient });
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.filter((c) => c.fn === 'transfer_case_mark_paid').length, 1);
  // The orphaned charge is refunded, idempotency-keyed on the session id.
  assertEquals(stripe.refunds.length, 1);
  assertEquals((stripe.refunds[0].opts as { idempotencyKey: string }).idempotencyKey, 'transfer-orphan-refund-cs_orphan_99');
  assertEquals((stripe.refunds[0].params as { payment_intent: string }).payment_intent, 'pi_orphan');
  // A refund_note is mirrored into the money ledger.
  assertEquals(stub.moneyEvents.length, 1);
  assertEquals(stub.moneyEvents[0].kind, 'refund_note');
  assertEquals(stub.moneyEvents[0].status, 'refunded');
});

scopedEnv.test('FP-2: a REPLAY of the session that LEGITIMATELY paid the case never refunds', async () => {
  // The paying session moved the seat (paid_at set, stripe_session_id === this session);
  // its redelivery finds the case cooling → mark_paid wrong_state, but must NOT refund.
  const stub = makeOrphanStub({ paid_at: '2026-01-01T00:00:00Z', stripe_session_id: 'cs_paid_99' }, { ok: false, reason: 'wrong_state' });
  const stripe = orphanStripe();
  const body = transferCompleted('cs_paid_99', 'case-live');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe.stripeClient });
  assertEquals(res.status, 200);
  assertEquals(stripe.refunds.length, 0);          // the paying session's money is NOT clawed back
  assertEquals(stub.moneyEvents.length, 0);
});

scopedEnv.test('FP-2: a STALE nominee session (a DIFFERENT session paid the case) IS refunded', async () => {
  // The case was paid by a re-minted session; this older session is orphaned → refund it.
  const stub = makeOrphanStub({ paid_at: '2026-01-01T00:00:00Z', stripe_session_id: 'cs_new_99' }, { ok: false, reason: 'wrong_state' });
  const stripe = orphanStripe();
  const body = transferCompleted('cs_old_99', 'case-live');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe.stripeClient });
  assertEquals(res.status, 200);
  assertEquals(stripe.refunds.length, 1);
  assertEquals((stripe.refunds[0].opts as { idempotencyKey: string }).idempotencyKey, 'transfer-orphan-refund-cs_old_99');
});

/** Stub for the transfer chargeback matrix: founder_transfer_cases resolves the
 *  given case by stripe_session_id; records seat flag updates + rpc calls. */
// deno-lint-ignore no-explicit-any
function makeTransferClawbackStub(caseRow: Record<string, unknown> | null) {
  const claims = makeClaimTable();
  const rpc: Array<{ fn: string; args: unknown }> = [];
  const seatUpdates: Array<Record<string, unknown>> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    from: (table: string) => {
      if (table === 'processed_webhook_events') return claims.builder();
      if (table === 'founder_transfer_cases') {
        // deno-lint-ignore no-explicit-any
        const b: any = { select: () => b, eq: () => b, maybeSingle: () => Promise.resolve({ data: caseRow, error: null }) };
        return b;
      }
      if (table === 'founder_seats') {
        return { update: (vals: Record<string, unknown>) => { seatUpdates.push(vals); return { eq: () => Promise.resolve({ error: null }) }; } };
      }
      if (table === 'money_events') {
        return { update: () => ({ in: () => Promise.resolve({ error: null }) }), upsert: () => Promise.resolve({ error: null }) };
      }
      // deno-lint-ignore no-explicit-any
      const sel: any = { select: () => sel, eq: () => sel, maybeSingle: () => Promise.resolve({ data: null, error: null }) };
      return { select: () => sel, update: () => ({ eq: () => Promise.resolve({ error: null }) }) };
    },
    rpc: (fn: string, args: unknown) => {
      rpc.push({ fn, args });
      if (fn === 'claim_stripe_webhook_event') {
        return Promise.resolve({ data: null, error: null });
      }
      if (fn === 'clawback_referral') return Promise.resolve({ data: { ok: false }, error: null });
      if (fn === 'clawback_dossier_entitlement') return Promise.resolve({ data: { entitlement_id: null }, error: null });
      return Promise.resolve({ data: { ok: true }, error: null });
    },
  };
  return { rpc, seatUpdates, adminClient: () => client };
}
// deno-lint-ignore no-explicit-any
const transferStripe = (): any => ({
  charges: { retrieve: (id: string) => Promise.resolve({ id, invoice: null, payment_intent: 'pi_t' }) },
  checkout: { sessions: { list: () => Promise.resolve({ data: [{ id: 'cs_transfer_1' }] }) } },
});
const transferRefund = (evt: string) => JSON.stringify({ id: evt, type: 'charge.refunded', data: { object: { id: 'ch_t', invoice: null, payment_intent: 'pi_t' } } });

scopedEnv.test('chargeback of a COOLING transfer aborts the case (no seat moved)', async () => {
  const stub = makeTransferClawbackStub({ id: 'case-1', state: 'cooling', payout_status: 'none', seat_id: 3 });
  const res = await handleStripeWebhook(req(transferRefund('evt_t_cooling'), { 'stripe-signature': await sign(transferRefund('evt_t_cooling'), SECRET) }), { adminClient: stub.adminClient, stripeClient: transferStripe() });
  assertEquals(res.status, 200);
  const ab = stub.rpc.find((c) => c.fn === 'transfer_case_abort');
  assertEquals(ab !== undefined, true);
  assertEquals((ab!.args as { p_actor: string }).p_actor, 'chargeback');
});

scopedEnv.test('chargeback of a FINALIZED transfer (payout not released) reverses the case (seat moves back)', async () => {
  const stub = makeTransferClawbackStub({ id: 'case-2', state: 'finalized', payout_status: 'scheduled', seat_id: 4 });
  const res = await handleStripeWebhook(req(transferRefund('evt_t_final'), { 'stripe-signature': await sign(transferRefund('evt_t_final'), SECRET) }), { adminClient: stub.adminClient, stripeClient: transferStripe() });
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.some((c) => c.fn === 'transfer_case_reverse'), true);
});

scopedEnv.test('chargeback of a FINALIZED transfer AFTER payout released flags the seat (accepted residual)', async () => {
  const stub = makeTransferClawbackStub({ id: 'case-3', state: 'finalized', payout_status: 'released', seat_id: 5 });
  const res = await handleStripeWebhook(req(transferRefund('evt_t_paid_out'), { 'stripe-signature': await sign(transferRefund('evt_t_paid_out'), SECRET) }), { adminClient: stub.adminClient, stripeClient: transferStripe() });
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.some((c) => c.fn === 'transfer_case_reverse'), false); // NOT reversed
  assertEquals(stub.seatUpdates.some((u) => u.security_status === 'flagged'), true);
});

// ── Delivery-stash session bind (dossier_purchases, migration 122) ──────────
// Ported OURS-only lane: the paid single_dossier branch backfills
// dossier_purchases.stripe_session_id keyed on the checkout_token, so
// verify-single-dossier can read the stashed settlement back by session. Additive
// to the durable-entitlement (108) / anonymous-voucher paths asserted above.

scopedEnv.test('a single_dossier checkout backfills dossier_purchases.stripe_session_id from the checkout_token', async () => {
  const stub = makeDossierStub();
  const token = 't'.repeat(40);
  const body = dossierCheckoutEvent('cs_bind_1', { anonymous: 'true', checkout_token: token });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.binds.length, 1);
  assertEquals(stub.binds[0].token, token);                       // keyed on checkout_token
  assertEquals(stub.binds[0].vals.stripe_session_id, 'cs_bind_1'); // bound to the paid session
});

scopedEnv.test('the single_dossier session bind is idempotent on replay (same session id, no throw)', async () => {
  const stub = makeDossierStub();
  const token = 't'.repeat(40);
  const body = dossierCheckoutEvent('cs_bind_replay', { anonymous: 'true', checkout_token: token });
  const res1 = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  // A Stripe RESEND: same session, NEW event id (bypasses event-level dedup) → the
  // bind runs again and must write the same session id without throwing.
  const body2 = body.replace('evt_cs_bind_replay', 'evt_cs_bind_replay_resend');
  const res2 = await handleStripeWebhook(req(body2, { 'stripe-signature': await sign(body2, SECRET) }), stub);
  assertEquals(res1.status, 200);
  assertEquals(res2.status, 200);
  assertEquals(stub.binds.length, 2);
  assertEquals(stub.binds[0].vals.stripe_session_id, 'cs_bind_replay');
  assertEquals(stub.binds[1].vals.stripe_session_id, 'cs_bind_replay');   // same id, idempotent
});

scopedEnv.test('a single_dossier WITHOUT a checkout_token is a no-op bind (not an error, still 200)', async () => {
  const stub = makeDossierStub();
  // Signed-in dossier with a save_id but no checkout_token → grant runs, bind skips.
  const body = dossierCheckoutEvent('cs_bind_nocheckout', { supabase_user_id: 'u1', save_id: 'save_1', anonymous: 'false' });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.binds.length, 0);
});

// ── Money spine (156/157 money_events, DESIGN_MONEY_WAVE §2, slice M-1) ───────
// The webhook mirrors every successful money movement into money_events. These
// EXECUTE the mirror through the real handler and assert the row (kind, amount,
// receipt, event_key redelivery shield, and the refund/dispute status flip).

function moneyStripe(opts: {
  receiptUrl?: string;
  chargeId?: string;
  hostedInvoiceUrl?: string;
  sessionForPI?: string | null;
  refundFailures?: number;
  refundStatus?: 'pending' | 'requires_action' | 'succeeded' | 'failed' | 'canceled';
  refundFailureReason?: string | null;
  invoicePaymentIntent?: string | null;
} = {}) {
  const refundCalls: Array<{ params: unknown; request: unknown }> = [];
  const canceledSubscriptions: string[] = [];
  const deletedCustomers: string[] = [];
  let refundFailures = opts.refundFailures ?? 0;
  let latestRefund: Record<string, unknown> | null = null;
  return {
    refundCalls,
    canceledSubscriptions,
    deletedCustomers,
    setRefundStatus: (
      status: 'pending' | 'requires_action' | 'succeeded' | 'failed' | 'canceled',
      failureReason: string | null = null,
    ) => {
      if (latestRefund) {
        latestRefund.status = status;
        latestRefund.failure_reason = failureReason;
      }
    },
    refunds: {
      create: (params: unknown, request: unknown) => {
        refundCalls.push({ params, request });
        if (refundFailures > 0) {
          refundFailures -= 1;
          return Promise.reject(new Error('transient refund failure'));
        }
        const input = params as {
          payment_intent: string;
          metadata?: Record<string, string>;
        };
        latestRefund = {
          id: 're_auto_reload',
          payment_intent: input.payment_intent,
          amount: 459,
          currency: 'usd',
          status: opts.refundStatus ?? 'succeeded',
          failure_reason: opts.refundFailureReason ?? null,
          metadata: input.metadata ?? {},
        };
        return Promise.resolve(latestRefund);
      },
      retrieve: (_id: string) => Promise.resolve(latestRefund),
      list: (_params: unknown) => Promise.resolve({
        data: latestRefund ? [latestRefund] : [],
        has_more: false,
      }),
    },
    paymentIntents: {
      retrieve: (_id: string, _p?: unknown) => Promise.resolve({
        latest_charge: { id: opts.chargeId ?? 'ch_x', receipt_url: opts.receiptUrl ?? 'https://stripe.test/receipt' },
      }),
    },
    invoices: {
      retrieve: (_id: string) => Promise.resolve({
        hosted_invoice_url: opts.hostedInvoiceUrl ?? 'https://stripe.test/inv',
        charge: 'ch_inv',
        amount_paid: 900,
        currency: 'usd',
        payment_intent: opts.invoicePaymentIntent ?? 'pi_invoice',
      }),
    },
    // charge→session resolution for refund/dispute clawback keys.
    charges: { retrieve: (_id: string) => Promise.resolve({ id: 'ch_x', invoice: null, payment_intent: 'pi_ref' }) },
    checkout: { sessions: { list: (_p: { payment_intent: string }) => Promise.resolve({ data: opts.sessionForPI === null ? [] : [{ id: opts.sessionForPI ?? 'cs_default' }] }) } },
    customers: {
      del: (id: string) => {
        deletedCustomers.push(id);
        return Promise.resolve({ id, deleted: true });
      },
    },
    subscriptions: {
      retrieve: (_id: string) => Promise.resolve({ status: 'active' }),
      cancel: (id: string) => {
        canceledSubscriptions.push(id);
        return Promise.resolve({ id, status: 'canceled' });
      },
    },
  };
}

scopedEnv.test('deleted-account Checkout is canceled, customer-deleted, and refunded without restoring access', async () => {
  const stub = makeStub('track', { accountActive: false });
  const stripe = moneyStripe();
  const body = JSON.stringify({
    id: 'evt_deleted_checkout',
    type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_deleted_checkout',
        payment_status: 'paid',
        amount_total: 900,
        currency: 'usd',
        payment_intent: 'pi_deleted_checkout',
        subscription: 'sub_deleted_checkout',
        customer: 'cus_deleted_checkout',
        metadata: { supabase_user_id: 'u1', product: 'premium' },
      },
    },
  });
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: stripe },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.calls.authUpdates.length, 0);
  assertEquals(stub.calls.profileUpdates.length, 0);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'restore_premium_settlements'), false);
  const requeue = stub.calls.rpc.find((c) =>
    c.fn === 'requeue_account_deletion_cleanup_for_late_billing'
  );
  assertEquals(requeue?.args, {
    p_user: 'u1',
    p_subscription_id: 'sub_deleted_checkout',
    p_customer_id: 'cus_deleted_checkout',
    p_reason: 'checkout_completed_after_account_deletion',
  });
  assertEquals(stripe.canceledSubscriptions, ['sub_deleted_checkout']);
  assertEquals(stripe.deletedCustomers, ['cus_deleted_checkout']);
  assertEquals(
    (stripe.refundCalls[0].params as { payment_intent: string }).payment_intent,
    'pi_deleted_checkout',
  );
  const refundRecords = stub.calls.rpc.filter((c) =>
    c.fn === 'record_payment_refund_obligation'
  );
  assertEquals(
    (refundRecords[0].args as Record<string, unknown>).p_status,
    'pending',
  );
  assertEquals(
    (refundRecords[1].args as Record<string, unknown>).p_status,
    'succeeded',
  );
  assertEquals(stub.moneyEvents[0].event_key, 'refund:unfulfilled:pi_deleted_checkout');
  assertEquals(stub.moneyEvents[0].amount_cents, 900);
});

scopedEnv.test('inactive subscription start uses one refund identity in both Checkout/invoice delivery orders', async () => {
  const checkout = JSON.stringify({
    id: 'evt_inactive_sub_checkout',
    type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_inactive_sub',
        payment_status: 'paid',
        amount_total: 900,
        currency: 'usd',
        payment_intent: 'pi_inactive_sub',
        subscription: 'sub_inactive_sub',
        customer: 'cus_inactive_sub',
        metadata: { supabase_user_id: 'u1', product: 'premium' },
      },
    },
  });
  const invoice = JSON.stringify({
    id: 'evt_inactive_sub_invoice',
    type: 'invoice.paid',
    data: {
      object: {
        id: 'in_inactive_sub',
        customer: 'cus_inactive_sub',
        customer_email: 'deleted@example.invalid',
        subscription: 'sub_inactive_sub',
        billing_reason: 'subscription_create',
        amount_paid: 900,
        currency: 'usd',
        payment_intent: 'pi_inactive_sub',
        lines: { data: [] },
      },
    },
  });
  const deletedProfile = {
    id: 'u1',
    is_founder: false,
    stripe_subscription_id: 'sub_inactive_sub',
    tier: 'free',
    banned_at: null,
    disabled_at: null,
    deleted_at: '2026-07-24T00:00:00Z',
  };

  for (const deliveries of [[checkout, invoice], [invoice, checkout]]) {
    const stub = makeStub('track', {
      accountActive: false,
      profile: deletedProfile,
    });
    const stripe = moneyStripe();
    for (const body of deliveries) {
      const res = await handleStripeWebhook(
        req(body, { 'stripe-signature': await sign(body, SECRET) }),
        { adminClient: stub.adminClient, stripeClient: stripe },
      );
      assertEquals(res.status, 200);
    }

    const records = stub.calls.rpc.filter((call) =>
      call.fn === 'record_payment_refund_obligation'
    );
    assertEquals(
      [...new Set(records.map((call) =>
        (call.args as Record<string, unknown>).p_purpose
      ))],
      ['deleted_account_checkout'],
    );
    assertEquals(
      [...new Set(stripe.refundCalls.map((call) =>
        (call.request as { idempotencyKey: string }).idempotencyKey
      ))],
      ['deleted-account-checkout-refund-pi_inactive_sub'],
    );
    const immutableParams = {
      payment_intent: 'pi_inactive_sub',
      metadata: {
        purpose: 'settlementforge_unfulfilled_payment',
        refund_purpose: 'deleted_account_checkout',
        payment_intent_id: 'pi_inactive_sub',
        obligation_amount_cents: '900',
        reason: 'account_inactive_before_checkout_fulfillment',
      },
    };
    assertEquals(
      stripe.refundCalls.map((call) => call.params),
      [immutableParams, immutableParams],
    );
  }
});

scopedEnv.test('pending unfulfilled refund is durable and lifecycle events settle or reverse its ledger note', async () => {
  const stub = makeStub('track', {
    autoReloadAttempt: {
      id: AUTO_RELOAD_ATTEMPT_ID,
      user_id: 'u1',
      state: 'succeeded',
      credits_delta: 23,
      amount_cents: 459,
      stripe_payment_intent_id: 'pi_ar_winner',
    },
  });
  const stripe = moneyStripe({ refundStatus: 'pending' });
  const payment = autoReloadPI('evt_pending_refund_payment', { id: 'pi_ar_loser' });
  await handleStripeWebhook(
    req(payment, { 'stripe-signature': await sign(payment, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: stripe },
  );
  assertEquals(stub.moneyEvents.length, 0);
  const initialRecords = stub.calls.rpc.filter((c) =>
    c.fn === 'record_payment_refund_obligation'
  );
  assertEquals(initialRecords.length, 2);
  assertEquals(
    (initialRecords[0].args as Record<string, unknown>).p_stripe_refund_id,
    null,
  );

  stripe.setRefundStatus('succeeded');
  const succeeded = JSON.stringify({
    id: 'evt_refund_succeeded',
    created: 1784894400,
    type: 'refund.updated',
    data: {
      object: {
        id: 're_auto_reload',
        metadata: { purpose: 'settlementforge_unfulfilled_payment' },
      },
    },
  });
  await handleStripeWebhook(
    req(succeeded, { 'stripe-signature': await sign(succeeded, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: stripe },
  );
  assertEquals(stub.moneyEvents.length, 1);
  assertEquals(stub.moneyEvents[0].status, 'refunded');

  stripe.setRefundStatus('failed', 'declined');
  const failed = JSON.stringify({
    id: 'evt_refund_failed',
    created: 1784894460,
    type: 'refund.failed',
    data: {
      object: {
        id: 're_auto_reload',
        metadata: { purpose: 'settlementforge_unfulfilled_payment' },
      },
    },
  });
  await handleStripeWebhook(
    req(failed, { 'stripe-signature': await sign(failed, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: stripe },
  );
  assertEquals(stub.moneyEvents[0].status, 'reversed');
  const lifecycleRecords = stub.calls.rpc.filter((c) =>
    c.fn === 'record_payment_refund_obligation'
  );
  assertEquals(
    (lifecycleRecords.at(-1)!.args as Record<string, unknown>).p_failure_reason,
    'declined',
  );
});

scopedEnv.test('money spine: a paid credit-pack checkout mirrors exactly ONE money_events row, replay-safe', async () => {
  const stub = makeStub();
  const stripe = moneyStripe({ receiptUrl: 'https://stripe.test/r1', chargeId: 'ch_1' });
  const mk = (evtId: string) => JSON.stringify({
    id: evtId, type: 'checkout.session.completed',
    data: { object: { id: 'cs_cp', payment_status: 'paid', amount_total: 500, currency: 'usd', payment_intent: 'pi_cp',
      metadata: { supabase_user_id: 'u1', product: 'credits_25', credits: '25' } } },
  });
  const b1 = mk('evt_cp_1');
  const res = await handleStripeWebhook(req(b1, { 'stripe-signature': await sign(b1, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(res.status, 200);
  assertEquals(stub.moneyEvents.length, 1);
  const row = stub.moneyEvents[0];
  assertEquals(row.kind, 'credit_pack');
  assertEquals(row.event_key, 'sess:cs_cp');
  assertEquals(row.user_id, 'u1');
  assertEquals(row.amount_cents, 500);
  assertEquals(row.currency, 'usd');
  assertEquals(row.receipt_url, 'https://stripe.test/r1');
  assertEquals(row.stripe_charge_id, 'ch_1');
  assertEquals(row.status, 'paid');
  // Redelivery under a NEW event id (same session) — the event_key upsert shield
  // holds it at exactly one row.
  const b2 = mk('evt_cp_2');
  await handleStripeWebhook(req(b2, { 'stripe-signature': await sign(b2, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(stub.moneyEvents.length, 1);
});

scopedEnv.test('money spine: a founder_lifetime checkout mirrors a founder_seat row with its receipt', async () => {
  const stub = makeStub();
  const stripe = moneyStripe({ receiptUrl: 'https://stripe.test/rf', chargeId: 'ch_f' });
  const body = JSON.stringify({
    id: 'evt_f', type: 'checkout.session.completed',
    data: { object: { id: 'cs_f', payment_status: 'paid', amount_total: 9900, currency: 'usd', payment_intent: 'pi_f',
      metadata: { supabase_user_id: 'uf', product: 'founder_lifetime' } } },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(res.status, 200);
  assertEquals(stub.moneyEvents.length, 1);
  assertEquals(stub.moneyEvents[0].kind, 'founder_seat');
  assertEquals(stub.moneyEvents[0].amount_cents, 9900);
  assertEquals(stub.moneyEvents[0].receipt_url, 'https://stripe.test/rf');
});

scopedEnv.test('money spine: an anonymous single_dossier mirrors a row with user_id NULL (LAW 9)', async () => {
  const stub = makeStub();
  const stripe = moneyStripe({ receiptUrl: 'https://stripe.test/rd', chargeId: 'ch_d' });
  const body = JSON.stringify({
    id: 'evt_d', type: 'checkout.session.completed',
    data: { object: { id: 'cs_d', payment_status: 'paid', amount_total: 299, currency: 'usd', payment_intent: 'pi_d',
      customer_details: { email: 'buyer@x.com' },
      metadata: { product: 'single_dossier', anonymous: 'true', checkout_token: 'tok_abc' } } },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(res.status, 200);
  assertEquals(stub.moneyEvents.length, 1);
  assertEquals(stub.moneyEvents[0].kind, 'single_dossier');
  assertEquals(stub.moneyEvents[0].user_id, null);
  assertEquals(stub.moneyEvents[0].amount_cents, 299);
});

scopedEnv.test('money spine: a premium checkout mirrors subscription_start with the hosted invoice receipt', async () => {
  const stub = makeStub();
  const stripe = moneyStripe({ hostedInvoiceUrl: 'https://stripe.test/hosted' });
  const body = JSON.stringify({
    id: 'evt_p', type: 'checkout.session.completed',
    data: { object: { id: 'cs_p', payment_status: 'paid', amount_total: 900, currency: 'usd',
      subscription: 'sub_p', invoice: 'in_p', customer: 'cus_p',
      metadata: { supabase_user_id: 'up', product: 'premium' } } },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(res.status, 200);
  assertEquals(stub.moneyEvents.length, 1);
  assertEquals(stub.moneyEvents[0].kind, 'subscription_start');
  assertEquals(stub.moneyEvents[0].receipt_url, 'https://stripe.test/hosted');
  assertEquals(stub.moneyEvents[0].stripe_invoice_id, 'in_p');
});

scopedEnv.test('money spine: a refund flips the mirrored row status to refunded', async () => {
  const stub = makeStub();
  const stripe = moneyStripe({ receiptUrl: 'https://stripe.test/r2', chargeId: 'ch_2', sessionForPI: 'cs_ref' });
  const paid = JSON.stringify({
    id: 'evt_seed_r', type: 'checkout.session.completed',
    data: { object: { id: 'cs_ref', payment_status: 'paid', amount_total: 500, currency: 'usd', payment_intent: 'pi_ref',
      metadata: { supabase_user_id: 'u1', product: 'credits_25', credits: '25' } } },
  });
  await handleStripeWebhook(req(paid, { 'stripe-signature': await sign(paid, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(stub.moneyEvents.length, 1);
  assertEquals(stub.moneyEvents[0].status, 'paid');
  const refund = JSON.stringify({
    id: 'evt_ref', type: 'charge.refunded',
    data: { object: { id: 'ch_2', invoice: null, payment_intent: 'pi_ref' } },
  });
  const res = await handleStripeWebhook(req(refund, { 'stripe-signature': await sign(refund, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(res.status, 200);
  assertEquals(stub.moneyEvents[0].status, 'refunded');
});

scopedEnv.test('money spine: a dispute flips the mirrored row status to disputed', async () => {
  const stub = makeStub();
  const stripe = moneyStripe({ receiptUrl: 'https://stripe.test/r3', chargeId: 'ch_3', sessionForPI: 'cs_dis' });
  const paid = JSON.stringify({
    id: 'evt_seed_d', type: 'checkout.session.completed',
    data: { object: { id: 'cs_dis', payment_status: 'paid', amount_total: 500, currency: 'usd', payment_intent: 'pi_ref',
      metadata: { supabase_user_id: 'u1', product: 'credits_25', credits: '25' } } },
  });
  await handleStripeWebhook(req(paid, { 'stripe-signature': await sign(paid, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(stub.moneyEvents[0].status, 'paid');
  const dispute = JSON.stringify({
    id: 'evt_dis', type: 'charge.dispute.created',
    data: { object: { id: 'dp_1', charge: 'ch_3' } },
  });
  const res = await handleStripeWebhook(req(dispute, { 'stripe-signature': await sign(dispute, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(res.status, 200);
  assertEquals(stub.moneyEvents[0].status, 'disputed');
});

scopedEnv.test('money spine: a subscription RENEWAL invoice mirrors one row; a subscription_create invoice does NOT (no double-count)', async () => {
  // subscription_cycle (renewal) → one subscription_renewal row.
  const cycleStub = makeStub('track', { profile: { id: 'u_sub', is_founder: false, stripe_subscription_id: 'sub_x', tier: 'premium' } });
  const cycle = JSON.stringify({
    id: 'evt_cycle', type: 'invoice.paid',
    data: { object: { id: 'in_cycle', customer: 'cus_x', billing_reason: 'subscription_cycle',
      subscription: 'sub_x', amount_paid: 900, currency: 'usd', period_end: 1893456000,
      hosted_invoice_url: 'https://stripe.test/renewal' } },
  });
  const res1 = await handleStripeWebhook(req(cycle, { 'stripe-signature': await sign(cycle, SECRET) }), { adminClient: cycleStub.adminClient, stripeClient: moneyStripe() });
  assertEquals(res1.status, 200);
  assertEquals(cycleStub.moneyEvents.length, 1);
  assertEquals(cycleStub.moneyEvents[0].kind, 'subscription_renewal');
  assertEquals(cycleStub.moneyEvents[0].event_key, 'inv:in_cycle');
  assertEquals(cycleStub.moneyEvents[0].receipt_url, 'https://stripe.test/renewal');

  // subscription_create → the *_start row comes from the checkout session, so the
  // invoice writes NO money_events row (a Checkout-created sub fires both events).
  const createStub = makeStub('track', { profile: { id: 'u_sub', is_founder: false, stripe_subscription_id: 'sub_x', tier: 'premium' } });
  const create = JSON.stringify({
    id: 'evt_create', type: 'invoice.paid',
    data: { object: { id: 'in_create', customer: 'cus_x', billing_reason: 'subscription_create',
      subscription: 'sub_x', amount_paid: 900, currency: 'usd', period_end: 1893456000,
      hosted_invoice_url: 'https://stripe.test/create' } },
  });
  const res2 = await handleStripeWebhook(req(create, { 'stripe-signature': await sign(create, SECRET) }), { adminClient: createStub.adminClient, stripeClient: moneyStripe() });
  assertEquals(res2.status, 200);
  assertEquals(createStub.moneyEvents.length, 0);
});

// ── Auto-reload confirmation (158, §4.5, slice M-3d) ─────────────────────────
// payment_intent.succeeded (purpose credit_auto_reload) is the authoritative
// grant: credits granted (per-PI idempotency key), attempt succeeded, money_events
// mirrored. A non-auto-reload PI is ignored.

const autoReloadPI = (evtId: string, over: Record<string, unknown> = {}) => JSON.stringify({
  id: evtId, type: 'payment_intent.succeeded',
  data: { object: {
    id: 'pi_ar', amount: 459, amount_received: 459, currency: 'usd',
    metadata: {
      purpose: 'credit_auto_reload',
      supabase_user_id: 'u1',
      attempt_id: AUTO_RELOAD_ATTEMPT_ID,
      credits: '23',
    },
    ...over,
  } },
});

scopedEnv.test('auto-reload: succeeded event before PI-id stamp binds by attempt_id, grants, and completes', async () => {
  const stub = makeStub();
  assertEquals(stub.autoReloadAttempt()?.stripe_payment_intent_id, null);
  const stripe = moneyStripe({ receiptUrl: 'https://stripe.test/ar', chargeId: 'ch_ar' });
  const body = autoReloadPI('evt_ar_1');
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(res.status, 200);
  const grant = stub.calls.rpc.find((c) => c.fn === 'system_grant_credits');
  assertEquals((grant!.args as Record<string, unknown>).source, 'auto_reload');
  assertEquals((grant!.args as Record<string, unknown>).amount, 23);
  assertEquals(((grant!.args as Record<string, unknown>).metadata as Record<string, string>).stripe_payment_intent_id, 'pi_ar');
  // The migration-176 RPC claims identity atomically; only then does the handler
  // complete that exact attempt+PI row.
  assertEquals(stub.autoReloadBindings, ['pi_ar']);
  const bind = stub.calls.rpc.find((c) => c.fn === 'claim_auto_reload_payment_intent');
  assertEquals((bind!.args as Record<string, unknown>).p_attempt, AUTO_RELOAD_ATTEMPT_ID);
  assertEquals((bind!.args as Record<string, unknown>).p_payment_intent, 'pi_ar');
  assertEquals(stub.autoReloadUpdates[0].vals.state, 'succeeded');
  assertEquals(stub.autoReloadUpdates[0].filters.id, AUTO_RELOAD_ATTEMPT_ID);
  assertEquals(stub.autoReloadUpdates[0].filters.stripe_payment_intent_id, 'pi_ar');
  assertEquals(stub.autoReloadUpdates[0].states, ['pending', 'requires_action', 'failed', 'canceled']);
  assertEquals(stub.autoReloadAttempt()?.state, 'succeeded');
  assertEquals(stub.autoReloadAttempt()?.stripe_payment_intent_id, 'pi_ar');
  // money_events row (pi: key, kind auto_reload)
  assertEquals(stub.moneyEvents.length, 1);
  assertEquals(stub.moneyEvents[0].kind, 'auto_reload');
  assertEquals(stub.moneyEvents[0].event_key, 'pi:pi_ar');
  assertEquals(stub.moneyEvents[0].receipt_url, 'https://stripe.test/ar');
});

scopedEnv.test('auto-reload: a redelivery under a NEW event id keeps exactly ONE money_events row (per-PI dedup key)', async () => {
  const stub = makeStub();
  const stripe = moneyStripe({ receiptUrl: 'https://stripe.test/ar', chargeId: 'ch_ar' });
  const b1 = autoReloadPI('evt_ar_a');
  await handleStripeWebhook(req(b1, { 'stripe-signature': await sign(b1, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  const b2 = autoReloadPI('evt_ar_b'); // same PI, new event id (belt 1 does not dedup this)
  await handleStripeWebhook(req(b2, { 'stripe-signature': await sign(b2, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(stub.moneyEvents.length, 1); // event_key pi:pi_ar shield holds it
  // Both grants carry the SAME PI idempotency key, so system_grant_credits dedups.
  const grants = stub.calls.rpc.filter((c) => c.fn === 'system_grant_credits');
  assertEquals(grants.length, 2);
  for (const g of grants) {
    assertEquals(((g.args as Record<string, unknown>).metadata as Record<string, string>).stripe_payment_intent_id, 'pi_ar');
  }
});

scopedEnv.test('auto-reload: succeeded PI overrides an earlier trigger-side failed resolution', async () => {
  const stub = makeStub('track', {
    autoReloadAttempt: {
      id: AUTO_RELOAD_ATTEMPT_ID,
      user_id: 'u1',
      state: 'failed',
      credits_delta: 23,
      amount_cents: 459,
      stripe_payment_intent_id: null,
    },
  });
  const body = autoReloadPI('evt_ar_late_success');
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: moneyStripe() },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits'), true);
  assertEquals(stub.autoReloadAttempt()?.state, 'succeeded');
  assertEquals(stub.autoReloadAttempt()?.stripe_payment_intent_id, 'pi_ar');
});

scopedEnv.test('auto-reload: concurrent distinct succeeded PIs race — only the atomically claimed PI grants', async () => {
  const stub = makeStub('track', { autoReloadReadBarrier: true });
  const stripe = moneyStripe();
  const bodyA = autoReloadPI('evt_ar_race_a', { id: 'pi_ar_a' });
  const bodyB = autoReloadPI('evt_ar_race_b', { id: 'pi_ar_b' });
  const [sigA, sigB] = await Promise.all([sign(bodyA, SECRET), sign(bodyB, SECRET)]);
  const [resA, resB] = await Promise.all([
    handleStripeWebhook(
      req(bodyA, { 'stripe-signature': sigA }),
      { adminClient: stub.adminClient, stripeClient: stripe },
    ),
    handleStripeWebhook(
      req(bodyB, { 'stripe-signature': sigB }),
      { adminClient: stub.adminClient, stripeClient: stripe },
    ),
  ]);
  assertEquals(resA.status, 200);
  assertEquals(resB.status, 200);
  assertEquals(stub.autoReloadBindings.length, 1);
  const winner = stub.autoReloadBindings[0];
  assertEquals(['pi_ar_a', 'pi_ar_b'].includes(winner), true);
  assertEquals(stub.autoReloadAttempt()?.stripe_payment_intent_id, winner);
  const grants = stub.calls.rpc.filter((c) => c.fn === 'system_grant_credits');
  assertEquals(grants.length, 1);
  assertEquals(
    ((grants[0].args as Record<string, unknown>).metadata as Record<string, string>)
      .stripe_payment_intent_id,
    winner,
  );
  const loser = winner === 'pi_ar_a' ? 'pi_ar_b' : 'pi_ar_a';
  assertEquals(stripe.refundCalls.length, 1);
  assertEquals(
    (stripe.refundCalls[0].params as { payment_intent: string }).payment_intent,
    loser,
  );
  assertEquals(
    stripe.refundCalls[0].request,
    { idempotencyKey: `auto-reload-unfulfilled-refund-${loser}` },
  );
  assertEquals(stub.moneyEvents.length, 2);
  const purchase = stub.moneyEvents.find((row) => row.kind === 'auto_reload');
  const refund = stub.moneyEvents.find((row) => row.kind === 'refund_note');
  assertEquals(purchase?.stripe_payment_intent_id, winner);
  assertEquals(refund?.stripe_payment_intent_id, loser);
  assertEquals(refund?.event_key, `refund:auto-reload:${loser}`);
  assertEquals(refund?.status, 'refunded');
});

scopedEnv.test('auto-reload: a delayed distinct PI after the winner is refunded without granting', async () => {
  const stub = makeStub('track', {
    autoReloadAttempt: {
      id: AUTO_RELOAD_ATTEMPT_ID,
      user_id: 'u1',
      state: 'succeeded',
      credits_delta: 23,
      amount_cents: 459,
      stripe_payment_intent_id: 'pi_ar_winner',
    },
  });
  const stripe = moneyStripe();
  const body = autoReloadPI('evt_ar_delayed_loser', { id: 'pi_ar_loser' });
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: stripe },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits'), false);
  assertEquals(stripe.refundCalls.length, 1);
  assertEquals(
    (stripe.refundCalls[0].params as { payment_intent: string }).payment_intent,
    'pi_ar_loser',
  );
  assertEquals(stub.moneyEvents.length, 1);
  assertEquals(stub.moneyEvents[0].kind, 'refund_note');
  assertEquals(stub.moneyEvents[0].metadata, {
    reason: 'payment_intent_identity_conflict',
    attempt_id: AUTO_RELOAD_ATTEMPT_ID,
    refund_purpose: 'auto_reload_unfulfilled',
  });
});

scopedEnv.test('auto-reload: deletion after charging refunds instead of granting unusable credits', async () => {
  const stub = makeStub('track', { accountActive: false });
  const stripe = moneyStripe();
  const body = autoReloadPI('evt_ar_deleted_after_charge');
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: stripe },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits'), false);
  assertEquals(stub.autoReloadAttempt()?.state, 'pending');
  assertEquals(stripe.refundCalls.length, 1);
  assertEquals(
    (stripe.refundCalls[0].params as { payment_intent: string }).payment_intent,
    'pi_ar',
  );
  assertEquals(stub.moneyEvents[0].metadata, {
    reason: 'account_inactive',
    attempt_id: AUTO_RELOAD_ATTEMPT_ID,
    refund_purpose: 'auto_reload_unfulfilled',
  });
});

scopedEnv.test('auto-reload: a refund failure releases the claim and redelivery retries idempotently', async () => {
  const stub = makeStub('track', {
    autoReloadAttempt: {
      id: AUTO_RELOAD_ATTEMPT_ID,
      user_id: 'u1',
      state: 'succeeded',
      credits_delta: 23,
      amount_cents: 459,
      stripe_payment_intent_id: 'pi_ar_winner',
    },
  });
  const stripe = moneyStripe({ refundFailures: 1 });
  const body = autoReloadPI('evt_ar_refund_retry', { id: 'pi_ar_loser' });
  const signature = await sign(body, SECRET);
  let threw = false;
  try {
    await handleStripeWebhook(
      req(body, { 'stripe-signature': signature }),
      { adminClient: stub.adminClient, stripeClient: stripe },
    );
  } catch {
    threw = true;
  }
  assertEquals(threw, true);
  assertEquals(stub.claims.releases, ['evt_ar_refund_retry']);
  const retry = await handleStripeWebhook(
    req(body, { 'stripe-signature': signature }),
    { adminClient: stub.adminClient, stripeClient: stripe },
  );
  assertEquals(retry.status, 200);
  assertEquals(stripe.refundCalls.length, 2);
  for (const call of stripe.refundCalls) {
    assertEquals(call.request, {
      idempotencyKey: 'auto-reload-unfulfilled-refund-pi_ar_loser',
    });
  }
  assertEquals(stub.moneyEvents.length, 1);
  assertEquals(stub.moneyEvents[0].event_key, 'refund:auto-reload:pi_ar_loser');
});

scopedEnv.test('auto-reload: a NON-auto-reload payment_intent.succeeded is ignored', async () => {
  const stub = makeStub();
  const body = JSON.stringify({
    id: 'evt_other', type: 'payment_intent.succeeded',
    data: { object: { id: 'pi_other', amount: 500, currency: 'usd', metadata: { purpose: 'something_else' } } },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(
    stub.calls.rpc.filter((call) =>
      call.fn !== 'claim_stripe_webhook_event'
    ).length,
    0,
  );
  assertEquals(stub.moneyEvents.length, 0);
  assertEquals(stub.autoReloadUpdates.length, 0);
});

scopedEnv.test('auto-reload: mismatched user/credits metadata cannot grant or mutate the attempt', async () => {
  const stub = makeStub();
  const stripe = moneyStripe();
  const body = autoReloadPI('evt_ar_mismatch', {
    metadata: {
      purpose: 'credit_auto_reload',
      supabase_user_id: 'u2',
      attempt_id: AUTO_RELOAD_ATTEMPT_ID,
      credits: '999',
    },
  });
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: stripe },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits'), false);
  assertEquals(stub.autoReloadUpdates.length, 0);
  assertEquals(stub.autoReloadAttempt()?.state, 'pending');
  assertEquals(stripe.refundCalls.length, 1);
  assertEquals(stub.moneyEvents[0].kind, 'refund_note');
});

scopedEnv.test('auto-reload: a non-USD succeeded PI cannot grant, bind, or complete the attempt', async () => {
  const stub = makeStub();
  const stripe = moneyStripe();
  const body = autoReloadPI('evt_ar_currency_mismatch', { currency: 'eur' });
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: stripe },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits'), false);
  assertEquals(stub.autoReloadUpdates.length, 0);
  assertEquals(stub.autoReloadAttempt()?.state, 'pending');
  assertEquals(stripe.refundCalls.length, 1);
  assertEquals(stub.moneyEvents[0].status, 'refunded');
});

scopedEnv.test('auto-reload: a short collection cannot grant, bind, or complete the attempt', async () => {
  const stub = makeStub();
  const stripe = moneyStripe();
  const body = autoReloadPI('evt_ar_short_collection', { amount_received: 458 });
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: stripe },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits'), false);
  assertEquals(stub.autoReloadUpdates.length, 0);
  assertEquals(stub.autoReloadAttempt()?.state, 'pending');
  assertEquals(stripe.refundCalls.length, 1);
  assertEquals(stub.moneyEvents[0].amount_cents, 458);
});

scopedEnv.test('auto-reload: an atomic binding RPC error throws and releases the event claim for retry', async () => {
  const stub = makeStub('track', {
    rpcErrors: {
      claim_auto_reload_payment_intent: { message: 'transient binding failure' },
    },
  });
  const body = autoReloadPI('evt_ar_bind_error');
  let threw = false;
  try {
    await handleStripeWebhook(
      req(body, { 'stripe-signature': await sign(body, SECRET) }),
      { adminClient: stub.adminClient, stripeClient: moneyStripe() },
    );
  } catch {
    threw = true;
  }
  assertEquals(threw, true);
  assertEquals(stub.claims.releases, ['evt_ar_bind_error']);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits'), false);
});

scopedEnv.test('auto-reload: payment_intent.payment_failed marks the attempt failed with the error code', async () => {
  const stub = makeStub();
  const body = JSON.stringify({
    id: 'evt_ar_fail', type: 'payment_intent.payment_failed',
    data: {
      object: {
        id: 'pi_ar',
        amount: 459,
        currency: 'usd',
        metadata: {
          purpose: 'credit_auto_reload',
          supabase_user_id: 'u1',
          attempt_id: AUTO_RELOAD_ATTEMPT_ID,
          credits: '23',
        },
        last_payment_error: { code: 'card_declined' },
      },
    },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.autoReloadBindings, ['pi_ar']);
  assertEquals(stub.autoReloadUpdates[0].vals.state, 'failed');
  assertEquals(stub.autoReloadUpdates[0].vals.failure_reason, 'card_declined');
  assertEquals(stub.autoReloadUpdates[0].vals.stripe_payment_intent_id, undefined);
  assertEquals(stub.autoReloadUpdates[0].filters.id, AUTO_RELOAD_ATTEMPT_ID);
  assertEquals(stub.autoReloadUpdates[0].filters.stripe_payment_intent_id, 'pi_ar');
});

// ── Surveyor limb (159, §5, slice M-4b) ──────────────────────────────────────

scopedEnv.test('surveyor checkout grants the ENTITLEMENT (no tier/auth write) + surveyor_start money_events', async () => {
  const stub = makeStub();
  const stripe = moneyStripe({ hostedInvoiceUrl: 'https://stripe.test/surv' });
  const body = JSON.stringify({
    id: 'evt_surv_co', type: 'checkout.session.completed',
    data: { object: { id: 'cs_surv', payment_status: 'paid', amount_total: 900, currency: 'usd',
      subscription: 'sub_s', invoice: 'in_s', customer: 'cus_s',
      metadata: { supabase_user_id: 'us', product: 'surveyor' } } },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: stripe });
  assertEquals(res.status, 200);
  const grant = stub.calls.rpc.find((c) => c.fn === 'grant_surveyor_entitlement');
  assertEquals((grant!.args as Record<string, unknown>).p_user, 'us');
  assertEquals((grant!.args as Record<string, unknown>).p_subscription_id, 'sub_s');
  assertEquals((grant!.args as Record<string, unknown>).p_customer_id, 'cus_s');
  // The entitlement IS the truth — NO auth metadata write, NO tier/restore RPC.
  assertEquals(stub.calls.authUpdates.length, 0);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'restore_premium_settlements'), false);
  assertEquals(stub.moneyEvents.length, 1);
  assertEquals(stub.moneyEvents[0].kind, 'surveyor_start');
});

scopedEnv.test('THE ALLOWANCE TRAP: a Surveyor invoice mints NO 30-credit allowance + is a surveyor_renewal', async () => {
  Deno.env.set('STRIPE_PRICE_PREMIUM', 'price_premium');
  Deno.env.set('STRIPE_PRICE_SURVEYOR', 'price_surveyor');
  try {
    const stub = makeStub('track', { profile: { id: 'us', is_founder: false, stripe_subscription_id: 'sub_s', tier: 'free' } });
    const body = JSON.stringify({
      id: 'evt_surv_inv', type: 'invoice.paid',
      data: { object: { id: 'in_surv', customer: 'cus_s', billing_reason: 'subscription_cycle',
        subscription: 'sub_s', amount_paid: 900, currency: 'usd', period_end: 1893456000,
        hosted_invoice_url: 'https://stripe.test/surv-renew',
        lines: { data: [{ price: { id: 'price_surveyor' } }] } } },
    });
    const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: moneyStripe() });
    assertEquals(res.status, 200);
    // THE PIN: no Cartographer monthly allowance for a Surveyor invoice.
    assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits' && (c.args as Record<string, unknown>).source === 'monthly_allowance'), false);
    assertEquals(stub.moneyEvents.length, 1);
    assertEquals(stub.moneyEvents[0].kind, 'surveyor_renewal');
  } finally {
    Deno.env.delete('STRIPE_PRICE_PREMIUM');
    Deno.env.delete('STRIPE_PRICE_SURVEYOR');
  }
});

scopedEnv.test('a Cartographer invoice with the premium price still mints the allowance (subscription_renewal)', async () => {
  Deno.env.set('STRIPE_PRICE_PREMIUM', 'price_premium');
  Deno.env.set('STRIPE_PRICE_SURVEYOR', 'price_surveyor');
  try {
    const stub = makeStub('track', { profile: { id: 'up', is_founder: false, stripe_subscription_id: 'sub_p', tier: 'premium' } });
    const body = JSON.stringify({
      id: 'evt_prem_inv', type: 'invoice.paid',
      data: { object: { id: 'in_prem', customer: 'cus_p', billing_reason: 'subscription_cycle',
        subscription: 'sub_p', amount_paid: 900, currency: 'usd', period_end: 1893456000,
        hosted_invoice_url: 'https://stripe.test/prem-renew',
        lines: { data: [{ price: { id: 'price_premium' }, period: { end: 1893456000 } }] } } },
    });
    const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), { adminClient: stub.adminClient, stripeClient: moneyStripe() });
    assertEquals(res.status, 200);
    assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits' && (c.args as Record<string, unknown>).source === 'monthly_allowance'), true);
    assertEquals(stub.moneyEvents[0].kind, 'subscription_renewal');
  } finally {
    Deno.env.delete('STRIPE_PRICE_PREMIUM');
    Deno.env.delete('STRIPE_PRICE_SURVEYOR');
  }
});

// ── WEB-10(a): THE ALLOWANCE TABLE + THE W-2 FAIL-CLOSED ALARM ───────────────
//
// The single hard-coded plan became a price-id → plan TABLE. These cases are the
// charter's §4 A1/A3 arms, executed. Both dials stay OFF: the Surveyor row's
// allowance is 0 (mirroring SURVEYOR_PLAN.monthlyCredits) and there is no annual
// row at all, so no configuration that exists today changes what it grants — the
// two exceptions are declared in the landing commit and pinned below.

/** Record every console.error line emitted while `run` executes, then restore.
 *  logError's sink IS console.error (one structured JSON line), so this asserts
 *  THE SINK rather than a log's prose. */
async function captureErrorLines(run: () => Promise<void>): Promise<string[]> {
  const lines: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => { lines.push(args.map(String).join(' ')); };
  try {
    await run();
  } finally {
    console.error = original;
  }
  return lines;
}

/** Same, for console.log — used to prove the back-compat line survives verbatim. */
async function captureLogLines(run: () => Promise<void>): Promise<string[]> {
  const lines: string[] = [];
  const original = console.log;
  console.log = (...args: unknown[]) => { lines.push(args.map(String).join(' ')); };
  try {
    await run();
  } finally {
    console.log = original;
  }
  return lines;
}

const allowanceInvoice = (id: string, priceId: string | null, customer = 'cus_p', subscription = 'sub_p') =>
  JSON.stringify({
    id: `evt_${id}`, type: 'invoice.paid',
    data: { object: { id, customer, billing_reason: 'subscription_cycle',
      subscription, amount_paid: 900, currency: 'usd', period_end: 1893456000,
      hosted_invoice_url: 'https://stripe.test/renew',
      lines: { data: [priceId ? { price: { id: priceId }, period: { end: 1893456000 } } : { period: { end: 1893456000 } }] } } },
  });

scopedEnv.test('W-2 FAIL-CLOSED ALARM: PREMIUM configured + an UNKNOWN line price ⇒ zero grants AND the alarm fires', async () => {
  Deno.env.set('STRIPE_PRICE_PREMIUM', 'price_premium');
  try {
    const stub = makeStub('track', { profile: { id: 'up', is_founder: false, stripe_subscription_id: 'sub_p', tier: 'premium' } });
    const body = allowanceInvoice('in_unknown_plan', 'price_who_knows');
    let status = 0;
    const errors = await captureErrorLines(async () => {
      const res = await handleStripeWebhook(
        req(body, { 'stripe-signature': await sign(body, SECRET) }),
        { adminClient: stub.adminClient, stripeClient: moneyStripe() },
      );
      status = res.status;
    });
    // SKIP-AND-ALARM, NEVER THROW: Stripe redelivers on any non-2xx, so an
    // unrecognised invoice must still be acknowledged.
    assertEquals(status, 200);
    assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits' && (c.args as Record<string, unknown>).source === 'monthly_allowance'), false);
    // THE SINK, not the prose: one structured logError line naming this stage.
    const alarm = errors.filter((line) => line.includes('monthly_allowance_unknown_plan'));
    assertEquals(alarm.length, 1);
    const parsed = JSON.parse(alarm[0]) as Record<string, unknown>;
    assertEquals(parsed.level, 'error');
    assertEquals(parsed.fn, 'stripe-webhook');
    assertEquals(parsed.price_id, 'price_who_knows');
    assertEquals(parsed.invoice_id, 'in_unknown_plan');
  } finally {
    Deno.env.delete('STRIPE_PRICE_PREMIUM');
  }
});

scopedEnv.test('F5 / M6: SURVEYOR set + PREMIUM UNSET ⇒ a premium-priced invoice still mints 30 (cartographer_monthly, back-compat line)', async () => {
  // THE SKEPTIC'S VICTIM, pinned. This configuration is reachable the moment the
  // owner creates the Surveyor price before setting STRIPE_PRICE_PREMIUM, and a
  // Cartographer row that existed only when its env was set would silently stop
  // every live subscriber's monthly 30 here.
  Deno.env.set('STRIPE_PRICE_SURVEYOR', 'price_surveyor');
  Deno.env.delete('STRIPE_PRICE_PREMIUM');
  try {
    const stub = makeStub('track', { profile: { id: 'up', is_founder: false, stripe_subscription_id: 'sub_p', tier: 'premium' } });
    const body = allowanceInvoice('in_prem_no_env', 'price_premium');
    const logs = await captureLogLines(async () => {
      const res = await handleStripeWebhook(
        req(body, { 'stripe-signature': await sign(body, SECRET) }),
        { adminClient: stub.adminClient, stripeClient: moneyStripe() },
      );
      assertEquals(res.status, 200);
    });
    const grant = stub.calls.rpc.find((c) => c.fn === 'system_grant_credits' && (c.args as Record<string, unknown>).source === 'monthly_allowance');
    assertEquals(Boolean(grant), true);
    const args = grant!.args as { amount: number; metadata: Record<string, unknown> };
    assertEquals(args.amount, 30);
    assertEquals(args.metadata.plan, 'cartographer_monthly');
    // The §471.2/F5 back-compat line survives verbatim.
    assertEquals(logs.some((line) => line.includes('monthly-allowance price-id gate inactive')
      && line.includes('proceeding for back-compat')), true);
  } finally {
    Deno.env.delete('STRIPE_PRICE_SURVEYOR');
  }
});

scopedEnv.test('F5 / M6: SURVEYOR set + PREMIUM UNSET ⇒ a SURVEYOR-priced invoice in the SAME configuration mints nothing', async () => {
  // THE ALLOWANCE TRAP, CLOSED IN CODE. Before the table this configuration
  // reached the fail-open arm and minted the Cartographer 30 on a Surveyor
  // invoice — the trap ODQ §470 named. The Surveyor row exists whenever its
  // price id is configured, so the plan is positively identified and its dark
  // allowance (0) mints nothing, whatever STRIPE_PRICE_PREMIUM is.
  Deno.env.set('STRIPE_PRICE_SURVEYOR', 'price_surveyor');
  Deno.env.delete('STRIPE_PRICE_PREMIUM');
  try {
    const stub = makeStub('track', { profile: { id: 'us', is_founder: false, stripe_subscription_id: 'sub_s', tier: 'free' } });
    const body = allowanceInvoice('in_surv_no_env', 'price_surveyor', 'cus_s', 'sub_s');
    const errors = await captureErrorLines(async () => {
      const res = await handleStripeWebhook(
        req(body, { 'stripe-signature': await sign(body, SECRET) }),
        { adminClient: stub.adminClient, stripeClient: moneyStripe() },
      );
      assertEquals(res.status, 200);
    });
    assertEquals(stub.calls.rpc.some((c) => c.fn === 'system_grant_credits' && (c.args as Record<string, unknown>).source === 'monthly_allowance'), false);
    // A KNOWN plan with a dark allowance is not an unrecognised invoice: no alarm.
    assertEquals(errors.some((line) => line.includes('monthly_allowance_unknown_plan')), false);
  } finally {
    Deno.env.delete('STRIPE_PRICE_SURVEYOR');
  }
});

scopedEnv.test('NO env at all ⇒ the legacy 30 still mints, under cartographer_monthly', async () => {
  // Arm (iv) with neither price id configured — the local/dev and pre-cutover
  // shape, and the one the :513 pin has always covered. Unchanged by the table.
  const stub = makeStub('track', { profile: { id: 'up', is_founder: false, stripe_subscription_id: 'sub_p', tier: 'premium' } });
  const body = allowanceInvoice('in_no_env', 'price_anything');
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: moneyStripe() },
  );
  assertEquals(res.status, 200);
  const grant = stub.calls.rpc.find((c) => c.fn === 'system_grant_credits' && (c.args as Record<string, unknown>).source === 'monthly_allowance');
  assertEquals(Boolean(grant), true);
  const args = grant!.args as { amount: number; metadata: Record<string, unknown> };
  assertEquals(args.amount, 30);
  assertEquals(args.metadata.plan, 'cartographer_monthly');
});

scopedEnv.test('the Cartographer grant records its plan in metadata (PREMIUM configured)', async () => {
  Deno.env.set('STRIPE_PRICE_PREMIUM', 'price_premium');
  try {
    const stub = makeStub('track', { profile: { id: 'up', is_founder: false, stripe_subscription_id: 'sub_p', tier: 'premium' } });
    const body = allowanceInvoice('in_prem_plan', 'price_premium');
    const res = await handleStripeWebhook(
      req(body, { 'stripe-signature': await sign(body, SECRET) }),
      { adminClient: stub.adminClient, stripeClient: moneyStripe() },
    );
    assertEquals(res.status, 200);
    const grant = stub.calls.rpc.find((c) => c.fn === 'system_grant_credits' && (c.args as Record<string, unknown>).source === 'monthly_allowance');
    const args = grant!.args as { amount: number; source: string; metadata: Record<string, unknown> };
    assertEquals(args.amount, 30);
    assertEquals(args.source, 'monthly_allowance');
    assertEquals(args.metadata.plan, 'cartographer_monthly');
  } finally {
    Deno.env.delete('STRIPE_PRICE_PREMIUM');
  }
});

scopedEnv.test('subscription.deleted for a Surveyor sub revokes + breaks BEFORE the Cartographer downgrade', async () => {
  const stub = makeStub('track', { rpcData: { revoke_surveyor_entitlement_by_subscription: true } });
  const body = JSON.stringify({
    id: 'evt_surv_del', type: 'customer.subscription.deleted',
    data: { object: { id: 'sub_s', customer: 'cus_s' } },
  });
  const res = await handleStripeWebhook(req(body, { 'stripe-signature': await sign(body, SECRET) }), stub);
  assertEquals(res.status, 200);
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'revoke_surveyor_entitlement_by_subscription'), true);
  // Broke before the Cartographer path — no downgrade, no auth write.
  assertEquals(stub.calls.rpc.some((c) => c.fn === 'handle_premium_downgrade'), false);
  assertEquals(stub.calls.authUpdates.length, 0);
});

// ── Charge-reversal classification (Wave 8 H20/M22) + credit-pack clawback (M2) ──
// classifyChargeReversal NAMES the class; BY POLICY (CRIT-1, ruling 2026-07-26)
// every class — full_refund, partial_refund, dispute — routes to the SAME full
// clawback lattice (goodwill flows are credit GRANTS, never partial refunds).
// The pack clawback reverses the FULL 'purchase' grant through the atomic
// system_clawback_credits RPC (migration 190), keyed on the same session id.

scopedEnv.test('classifyChargeReversal names dispute / full / partial, and NEVER throws on ambiguity', () => {
  // deno-lint-ignore no-explicit-any
  const refundEvt = (amount?: number, amount_refunded?: number): any => ({
    type: 'charge.refunded', data: { object: { id: 'ch_c', amount, amount_refunded } },
  });
  // deno-lint-ignore no-explicit-any
  const disputeEvt: any = { type: 'charge.dispute.created', data: { object: { id: 'dp_1', charge: 'ch_c' } } };
  assertEquals(classifyChargeReversal(disputeEvt), 'dispute');
  assertEquals(classifyChargeReversal(refundEvt(1000, 1000)), 'full_refund');
  assertEquals(classifyChargeReversal(refundEvt(1000, 250)), 'partial_refund');
  // Ambiguity (missing amounts / zero refunded) defaults to full_refund
  // semantics — which is what every class receives anyway.
  assertEquals(classifyChargeReversal(refundEvt(undefined, undefined)), 'full_refund');
  assertEquals(classifyChargeReversal(refundEvt(1000, 0)), 'full_refund');
});

scopedEnv.test('a PARTIAL refund (amount_refunded < amount) still runs the FULL clawback lattice', async () => {
  // The founder stub is the richest lattice observer: if the partial refund
  // routed anywhere but the full path, the is_founder flip and the FULL −30
  // bonus reversal below would not happen.
  const stub = makeFounderStub();
  const body = JSON.stringify({
    id: 'evt_partial_refund', type: 'charge.refunded',
    data: { object: { id: 'ch_f', invoice: null, payment_intent: 'pi_f', amount: 9900, amount_refunded: 1000 } },
  });
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: founderStripe() },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.state.isFounder, false);                       // seat freed — full lattice ran
  const adj = stub.rpc.find((c) => c.fn === 'service_adjust_credits');
  assertEquals(adj!.args.delta, -30);                              // FULL bonus reversal, never scaled
  // The pack clawback ran on the same key and RECORDED the class as its reason.
  const pack = stub.rpc.find((c) => c.fn === 'system_clawback_credits');
  assertEquals(pack !== undefined, true);
  assertEquals((pack!.args as { p_session_id: string }).p_session_id, 'cs_founder');
  assertEquals((pack!.args as { p_reason: string }).p_reason, 'partial_refund');
});

/** Minimal stub for the credit-pack clawback arm: records RPCs, resolves no
 *  referral/dossier/founder/transfer state (every sibling clawback no-ops). */
function makePackStub(cfg: { rpcResult?: Record<string, unknown>; rpcError?: { message: string } | null } = {}) {
  const rpc: Array<{ fn: string; args: Record<string, unknown> }> = [];
  const claim = makeClaimTable('track');
  // deno-lint-ignore no-explicit-any
  const from = (table: string): any => {
    if (table === 'processed_webhook_events') return claim.builder();
    // deno-lint-ignore no-explicit-any
    const q: any = {
      select() { return q; }, update() { return q; }, eq() { return q; }, in() { return q; },
      order() { return q; }, limit() { return q; },
      maybeSingle() { return Promise.resolve({ data: null, error: null }); },
      // deno-lint-ignore no-explicit-any
      then(resolve: any, reject: any) { return Promise.resolve({ data: [], error: null }).then(resolve, reject); },
    };
    return q;
  };
  const client = {
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    from,
    rpc: (fn: string, args: Record<string, unknown>) => {
      rpc.push({ fn, args });
      if (fn === 'clawback_referral') return Promise.resolve({ data: { ok: false, reason: 'no_granted_referral' }, error: null });
      if (fn === 'clawback_dossier_entitlement') return Promise.resolve({ data: { entitlement_id: null }, error: null });
      if (fn === 'system_clawback_credits') {
        return Promise.resolve({
          data: cfg.rpcError ? null : (cfg.rpcResult ?? { ok: true, user_id: 'pack_u', amount: 50, prev: 50, next: 0 }),
          error: cfg.rpcError ?? null,
        });
      }
      return Promise.resolve({ data: null, error: null });
    },
  };
  return { rpc, claim, adminClient: () => client };
}
// deno-lint-ignore no-explicit-any
const packStripe = (sessionId = 'cs_pack'): any => ({
  charges: { retrieve: (id: string) => Promise.resolve({ id, invoice: null, payment_intent: 'pi_p' }) },
  checkout: { sessions: { list: () => Promise.resolve({ data: [{ id: sessionId }] }) } },
});
const packRefund = (eventId: string) => JSON.stringify({
  id: eventId, type: 'charge.refunded',
  data: { object: { id: 'ch_p', invoice: null, payment_intent: 'pi_p', amount: 999, amount_refunded: 999 } },
});

scopedEnv.test('a refunded pack charge routes its session key through system_clawback_credits', async () => {
  const stub = makePackStub();
  const body = packRefund('evt_pack_refund_1');
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: packStripe() },
  );
  assertEquals(res.status, 200);
  const claw = stub.rpc.find((c) => c.fn === 'system_clawback_credits');
  assertEquals(claw !== undefined, true);
  assertEquals((claw!.args as { p_session_id: string }).p_session_id, 'cs_pack');
  assertEquals((claw!.args as { p_reason: string }).p_reason, 'full_refund');
});

scopedEnv.test('a DISPUTE also routes to the pack clawback, recorded as class dispute', async () => {
  const stub = makePackStub();
  const body = JSON.stringify({
    id: 'evt_pack_dispute_1', type: 'charge.dispute.created',
    data: { object: { id: 'dp_p', charge: 'ch_p' } },
  });
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: packStripe() },
  );
  assertEquals(res.status, 200);
  const claw = stub.rpc.find((c) => c.fn === 'system_clawback_credits');
  assertEquals((claw!.args as { p_session_id: string }).p_session_id, 'cs_pack');
  assertEquals((claw!.args as { p_reason: string }).p_reason, 'dispute');
});

scopedEnv.test('a refund of a NON-pack session no-ops through the RPC (no throw, 200)', async () => {
  const stub = makePackStub({ rpcResult: { ok: false, reason: 'no_pack_grant' } });
  const body = packRefund('evt_pack_refund_nonpack');
  const res = await handleStripeWebhook(
    req(body, { 'stripe-signature': await sign(body, SECRET) }),
    { adminClient: stub.adminClient, stripeClient: packStripe('cs_never_granted') },
  );
  assertEquals(res.status, 200);   // business no-op is silent — the arm completes
  assertEquals(stub.rpc.filter((c) => c.fn === 'system_clawback_credits').length, 1);
});

scopedEnv.test('a redelivered pack refund re-asks the RPC; the claim-once lives in the RPC (already_clawed_back)', async () => {
  // Webhook side: each delivery calls the RPC (the dossier posture); the pglite
  // suite pins that the SECOND call deducts nothing (already_clawed_back).
  const stub = makePackStub();
  const first = packRefund('evt_pack_redeliver_a');
  await handleStripeWebhook(req(first, { 'stripe-signature': await sign(first, SECRET) }), { adminClient: stub.adminClient, stripeClient: packStripe() });
  const second = packRefund('evt_pack_redeliver_b');   // new event id, same charge/session
  await handleStripeWebhook(req(second, { 'stripe-signature': await sign(second, SECRET) }), { adminClient: stub.adminClient, stripeClient: packStripe() });
  assertEquals(stub.rpc.filter((c) => c.fn === 'system_clawback_credits').length, 2);
});

scopedEnv.test('a pack-clawback TRANSPORT failure throws (non-2xx → Stripe redelivers) and releases the event claim', async () => {
  // The RPC is one atomic transaction: an error means nothing committed, so the
  // throw posture loses no claim — the redelivery re-runs the whole reversal.
  const stub = makePackStub({ rpcError: { message: 'transient rpc boom' } });
  const body = packRefund('evt_pack_refund_fail');
  const signature = await sign(body, SECRET);
  await assertRejects(
    () => handleStripeWebhook(
      req(body, { 'stripe-signature': signature }),
      { adminClient: stub.adminClient, stripeClient: packStripe() },
    ),
    Error,
    'system_clawback_credits failed',
  );
  // The event lease was released so Stripe's redelivery is not read as [duplicate].
  assertEquals(stub.claim.releases.includes('evt_pack_refund_fail'), true);
});
