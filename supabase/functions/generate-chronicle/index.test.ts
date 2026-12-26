/**
 * index.test.ts — EXECUTION test of the generate-chronicle money/AI trust boundary.
 *
 * generate-chronicle was the only money/AI edge function with NO exported
 * handler+deps seam and NO execution test — everything was inlined in
 * `serve(async req => {...})`, so its boundary was only ever asserted by regex
 * over the source. A refactor that spent before the active gate, leaked the 086
 * reservation on a pre-stream throw, or dropped the model-failure refund would
 * have stayed green.
 *
 * Deno test (runs under the `deno-tests` CI job / `deno task test:edge`, NOT vitest).
 * It RUNS the real handler with injected supabase stubs and asserts:
 *   - an INACTIVE account (account_is_active=false) is rejected and NEVER spends
 *   - a null account_is_active result FAILS CLOSED (never spends)
 *   - a model FAILURE refunds via refund_credits with the EXACT captured spend_id,
 *     releases the 086 reservation, and spends EXACTLY ONCE (no double-spend)
 *   - a pre-stream throw (insufficient credits) RELEASES the 086 reservation
 *   - an oversized body is rejected (413) WITHOUT burning a rate-limit unit
 *     (the body cap now runs before consume_ai_generate_rate_limit)
 *
 * The model failure is induced naturally: the Anthropic fetch is stubbed to a
 * non-ok response (the real `!resp.ok` throw path), not a mocked-out one.
 *
 * `handleGenerateChronicle` is the exported handler; we inject recording stubs via
 * its `deps` seam (production passes nothing).
 *
 * NOTE: authored without a local Deno runtime — verified in CI.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  ANTHROPIC_API_KEY: 'sk-stub',
  PURCHASES_OPEN: 'true',
});

const { handleGenerateChronicle } = await import('./index.ts');
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

/** user-client stub: getUser() resolves the verified JWT identity, and rpc()
 *  handles spend_credits. `spendResult` is what spend_credits returns; every rpc
 *  call is recorded so a test can assert spend ran exactly once (no double-spend). */
function makeUserClient(
  user: { id: string; email?: string | null } | null,
  spendResult: Record<string, unknown>,
  authError = false,
  // When true, spend_credits returns an RPC-LEVEL error (not a business ok:false).
  // Drives the "spend RPC error → 402, no provider call, no refund" money lane.
  spendError = false,
) {
  const rpc: Array<{ fn: string; args: unknown }> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    auth: {
      getUser: () => Promise.resolve({
        data: { user: authError ? null : user },
        error: authError ? { message: 'bad jwt' } : null,
      }),
    },
    rpc: (fn: string, args: unknown) => {
      rpc.push({ fn, args });
      if (fn === 'spend_credits') {
        return spendError
          ? Promise.resolve({ data: null, error: { message: 'spend rpc blew up' } })
          : Promise.resolve({ data: spendResult, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    },
  };
  return { rpc, userClient: () => client };
}

/** Recording fetch stub — provider responses for the ported money-path lane. It
 *  exercises the anthropicFetch DI seam (deps.anthropicFetch), asserting spend-
 *  before-model and the refund boundary without a live Anthropic call. `mode`:
 *  'ok' → a well-formed chronicle; 'empty' → a 200 with empty prose (content
 *  failure → refund + 502); 'never' → records a call that must never happen. */
function makeProviderFetch(mode: 'ok' | 'empty' | 'never') {
  const calls: Array<string> = [];
  const fetchStub = ((url: string | URL | Request) => {
    calls.push(String(url));
    if (mode === 'empty') {
      return Promise.resolve(new Response(
        JSON.stringify({ content: [{ text: '' }], usage: { input_tokens: 80, output_tokens: 0 } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ));
    }
    return Promise.resolve(new Response(
      JSON.stringify({ content: [{ text: 'The season passed quietly across the vale.' }], usage: { input_tokens: 80, output_tokens: 40 } }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    ));
  }) as unknown as typeof fetch;
  return { calls, fetchStub };
}

/** Admin (service-role) stub: account_is_active gate, the 086 reservation
 *  (reserve_ai_spend / release_ai_spend_reservation), the rate limiter, the COGS
 *  metering insert, and the refund_credits RPC. `activeResult` drives the gate;
 *  every rpc is recorded so a test can assert which RPCs ran and with what args. */
function makeAdminClient(activeResult: boolean | null) {
  const rpc: Array<{ fn: string; args: unknown }> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    rpc: (fn: string, args: unknown) => {
      rpc.push({ fn, args });
      if (fn === 'account_is_active') {
        return Promise.resolve({
          data: activeResult,
          error: activeResult === null ? { message: 'rpc blew up' } : null,
        });
      }
      // reserve_ai_spend (086): allow with an id so the release path runs; the
      // release is a no-op stub. consume_ai_generate_rate_limit fails open, but we
      // allow it explicitly so the stub doesn't depend on that asymmetry.
      if (fn === 'reserve_ai_spend') {
        return Promise.resolve({ data: { allowed: true, reservation_id: 'res_stub' }, error: null });
      }
      if (fn === 'release_ai_spend_reservation') {
        return Promise.resolve({ data: true, error: null });
      }
      if (fn === 'consume_ai_generate_rate_limit') {
        return Promise.resolve({ data: { allowed: true }, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    },
    // COGS metering writes ai_usage_events via the admin client; no-op the insert.
    from: (_table: string) => ({
      insert: (_rows: unknown) => Promise.resolve({ error: null }),
    }),
  };
  return { rpc, adminClient: () => client };
}

const GROUNDING = { headlines: [{ scope: 'realm', significance: 'major', headline: 'A quiet season' }] };

const req = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://edge/generate-chronicle', {
    method: 'POST',
    headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

/** Swap globalThis.fetch for the duration of `run`, then restore it. */
async function withFetch(stub: typeof fetch, run: () => Promise<void>) {
  const original = globalThis.fetch;
  globalThis.fetch = stub;
  try {
    await run();
  } finally {
    globalThis.fetch = original;
  }
}

scopedEnv.test('CLOSED until purchases open: no chapter is written, nothing is counted, reserved, spent or asked, and credits alone do not open it', async () => {
  for (const [open, credits] of [[null, null], ['', 'true'], ['yes', 'true']] as const) {
    if (open === null) Deno.env.delete('PURCHASES_OPEN'); else Deno.env.set('PURCHASES_OPEN', open);
    if (credits) Deno.env.set('CREDITS_OPEN', credits);
    try {
      const user = makeUserClient({ id: 'payer1', email: 'p@x.com' }, { ok: true, spend_id: 'nope', balance: 10 });
      const admin = makeAdminClient(true);
      let asked = 0;
      await withFetch(() => { asked += 1; return Promise.resolve(new Response('{}', { status: 200 })); }, async () => {
        const res = await handleGenerateChronicle(req({ grounding: GROUNDING }, { Authorization: 'Bearer jwt' }), { userClient: user.userClient, adminClient: admin.adminClient });
        assertEquals([res.status, await res.json()], [403, { error: 'This is not open yet. No credits were charged.', code: 'purchases_not_open' }]);
      });
      assertEquals([asked, user.rpc.some((c) => c.fn === 'spend_credits'), admin.rpc.some((c) => /reserve|refund|limit/.test(c.fn))], [0, false, false]);
    } finally {
      Deno.env.set('PURCHASES_OPEN', 'true');
      if (credits) Deno.env.delete('CREDITS_OPEN');
    }
  }
});

scopedEnv.test('an INACTIVE account is rejected (fail-closed) and NEVER spends a credit', async () => {
  const user = makeUserClient({ id: 'banned1', email: 'b@x.com' }, { ok: true, spend_id: 'nope', balance: 10 });
  const admin = makeAdminClient(false);   // account_is_active=false
  const res = await handleGenerateChronicle(
    req({ grounding: GROUNDING }, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals((await res.json()).error, 'Account is not active');
  assertEquals(user.rpc.some((c) => c.fn === 'spend_credits'), false);   // gate ran before spend
  // No reservation was taken (gate precedes reserve), so none can leak.
  assertEquals(admin.rpc.some((c) => c.fn === 'reserve_ai_spend'), false);
});

scopedEnv.test('a null account_is_active result FAILS CLOSED — never spends', async () => {
  const user = makeUserClient({ id: 'unknown1', email: 'u@x.com' }, { ok: true, spend_id: 'x', balance: 10 });
  const admin = makeAdminClient(null);    // RPC error ⇒ null
  const res = await handleGenerateChronicle(
    req({ grounding: GROUNDING }, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(user.rpc.some((c) => c.fn === 'spend_credits'), false);
});

scopedEnv.test('a model FAILURE refunds via the captured spend_id, releases the reservation, and does NOT double-spend', async () => {
  const SPEND_ID = 'ledger_row_abc123';
  const user = makeUserClient(
    { id: 'payer1', email: 'p@x.com' },
    { ok: true, spend_id: SPEND_ID, balance: 9, elevated: false },
  );
  const admin = makeAdminClient(true);    // active → reaches the spend + the model call
  // Anthropic returns a non-ok response → the handler's `!resp.ok` throws → refund.
  await withFetch(
    () => Promise.resolve(new Response('upstream sad', { status: 529 })),
    async () => {
      const res = await handleGenerateChronicle(
        req({ grounding: GROUNDING }, { Authorization: 'Bearer jwt' }),
        { userClient: user.userClient, adminClient: admin.adminClient },
      );
      assertEquals(res.status, 502);
      const body = await res.json();
      assertEquals(body.refunded, true);

      // Spend ran EXACTLY ONCE (no double-spend on the failure path).
      assertEquals(user.rpc.filter((c) => c.fn === 'spend_credits').length, 1);

      // Refund ran via the SERVICE-ROLE client, targeting the EXACT captured spend_id.
      const refunds = admin.rpc.filter((c) => c.fn === 'refund_credits');
      assertEquals(refunds.length, 1);
      assertEquals((refunds[0].args as { spend_ledger_row: string }).spend_ledger_row, SPEND_ID);

      // The 086 reservation was released on the failure path (no headroom leak).
      assertEquals(admin.rpc.filter((c) => c.fn === 'release_ai_spend_reservation').length, 1);
    },
  );
});

scopedEnv.test('a pre-stream throw (insufficient credits) RELEASES the 086 reservation — no headroom leak', async () => {
  // reserve_ai_spend is taken BEFORE spend_credits. spend fails (insufficient →
  // ok:false), so the handler returns 402 BEFORE the model call. The in-path
  // release must still fire so the reservation's global-cap headroom isn't held
  // for its full TTL (a zero-credit account could otherwise flood reserve→402).
  const user = makeUserClient(
    { id: 'broke1', email: 'b@x.com' },
    { ok: false, reason: 'insufficient_funds', balance: 0 },
  );
  const admin = makeAdminClient(true);
  const res = await handleGenerateChronicle(
    req({ grounding: GROUNDING }, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient },
  );
  assertEquals(res.status, 402);
  assertEquals(admin.rpc.filter((c) => c.fn === 'reserve_ai_spend').length, 1);
  const releases = admin.rpc.filter((c) => c.fn === 'release_ai_spend_reservation');
  assertEquals(releases.length, 1);
  assertEquals((releases[0].args as { p_id: string }).p_id, 'res_stub');
});

scopedEnv.test('an OVERSIZED body is rejected (413) WITHOUT burning a rate-limit unit', async () => {
  // Regression for the reorder: the body cap + parse now run BEFORE
  // consume_ai_generate_rate_limit, so a malformed/oversized body can't exhaust a
  // legitimate user's daily quota. Before the fix the limiter ran first and a 413
  // still consumed a unit.
  const user = makeUserClient({ id: 'flooder1', email: 'f@x.com' }, { ok: true, spend_id: 'x', balance: 10 });
  const admin = makeAdminClient(true);
  const huge = JSON.stringify({ grounding: { blob: 'x'.repeat(70 * 1024) } });
  const res = await handleGenerateChronicle(
    req(huge, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient },
  );
  assertEquals(res.status, 413);
  // The rate-limit unit was NOT consumed for a rejected oversized body.
  assertEquals(admin.rpc.some((c) => c.fn === 'consume_ai_generate_rate_limit'), false);
  // And nothing downstream of the parse ran (no reservation, no spend).
  assertEquals(admin.rpc.some((c) => c.fn === 'reserve_ai_spend'), false);
  assertEquals(user.rpc.some((c) => c.fn === 'spend_credits'), false);
});

// Finding (1, byte cap): a multi-byte body whose UTF-16 code-unit count is UNDER
// the cap but whose BYTE count is OVER it must be rejected (413). Before the fix
// the cap measured raw.length (code units), so a ~24k 3-byte-char payload
// (~24k code units, ~72KB bytes) slipped past the 64KB byte ceiling and inflated
// the Anthropic token bill. '実' is 3 bytes / 1 code unit in UTF-8.
scopedEnv.test('a multi-byte body OVER the BYTE cap (but under code-unit count) is rejected (413)', async () => {
  const user = makeUserClient({ id: 'u1', email: 'u@x.com' }, { ok: true, spend_id: 'x', balance: 10 });
  const admin = makeAdminClient(true);
  const body = JSON.stringify({ grounding: { blob: '実'.repeat(24_000) } });
  // Sanity: the OLD code-unit cap would have ADMITTED this body; the byte cap rejects it.
  assertEquals(body.length <= 64 * 1024, true);
  assertEquals(new TextEncoder().encode(body).length > 64 * 1024, true);
  const res = await handleGenerateChronicle(
    req(body, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient },
  );
  assertEquals(res.status, 413);
  // Nothing downstream of the parse ran.
  assertEquals(admin.rpc.some((c) => c.fn === 'reserve_ai_spend'), false);
  assertEquals(user.rpc.some((c) => c.fn === 'spend_credits'), false);
});

// Finding (2): the reservation is taken BEFORE the rate-limit consume, and a
// rate-limit REJECT releases the reservation (mirrors generate-narrative). Before
// the fix the limiter ran first; with the reorder a rate-limited request must not
// leave a global-cap reservation hanging for its TTL.
scopedEnv.test('a rate-limit REJECT releases the reservation taken before it (no headroom leak)', async () => {
  const user = makeUserClient({ id: 'limited1', email: 'l@x.com' }, { ok: true, spend_id: 'x', balance: 10 });
  // Custom admin stub: active gate + reserve allowed, but the rate limit REJECTS.
  const rpc: Array<{ fn: string; args: unknown }> = [];
  // deno-lint-ignore no-explicit-any
  const adminClient: any = {
    rpc: (fn: string, args: unknown) => {
      rpc.push({ fn, args });
      if (fn === 'account_is_active') return Promise.resolve({ data: true, error: null });
      if (fn === 'reserve_ai_spend') return Promise.resolve({ data: { allowed: true, reservation_id: 'res_stub' }, error: null });
      if (fn === 'release_ai_spend_reservation') return Promise.resolve({ data: true, error: null });
      if (fn === 'consume_ai_generate_rate_limit') return Promise.resolve({ data: { allowed: false }, error: null });
      return Promise.resolve({ data: null, error: null });
    },
    from: (_t: string) => ({ insert: (_r: unknown) => Promise.resolve({ error: null }) }),
  };
  const res = await handleGenerateChronicle(
    req({ grounding: GROUNDING }, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: () => adminClient },
  );
  assertEquals(res.status, 429);
  // Reserve ran BEFORE the rate-limit consume.
  const reserveIdx = rpc.findIndex((c) => c.fn === 'reserve_ai_spend');
  const rlIdx = rpc.findIndex((c) => c.fn === 'consume_ai_generate_rate_limit');
  assertEquals(reserveIdx >= 0 && rlIdx >= 0 && reserveIdx < rlIdx, true);
  // The reservation was RELEASED on the rate-limit reject (no headroom leak).
  const releases = rpc.filter((c) => c.fn === 'release_ai_spend_reservation');
  assertEquals(releases.length, 1);
  assertEquals((releases[0].args as { p_id: string }).p_id, 'res_stub');
  // The rate-limit reject is a pre-spend exit: never charged.
  assertEquals(user.rpc.some((c) => c.fn === 'spend_credits'), false);
});

scopedEnv.test('a request with NO authorization header is rejected (401) before any spend', async () => {
  const user = makeUserClient({ id: 'u1' }, { ok: true, spend_id: 'x', balance: 10 });
  const admin = makeAdminClient(true);
  const res = await handleGenerateChronicle(
    req({ grounding: GROUNDING }),   // no Authorization
    { userClient: user.userClient, adminClient: admin.adminClient },
  );
  assertEquals(res.status, 401);
  assertEquals(user.rpc.some((c) => c.fn === 'spend_credits'), false);
});

// ── Money-path lane (ported from commit 1afb0310's 12-test chronicle suite) ──
// Re-applied onto the net-current body via the anthropicFetch DI seam. Covers the
// dimensions the reservation/rate-limit tests above do not: the happy path, the
// empty-body refund, elevated-not-refunded, the spend/insufficient 402s, and the
// pre-spend input rejections (auth / grounding / method).

scopedEnv.test('happy path — spends via the user client BEFORE the model call; returns chronicle + creditsRemaining', async () => {
  const user = makeUserClient({ id: 'payer_ok', email: 'p@x.com' }, { ok: true, spend_id: 'row_ok', balance: 7, elevated: false });
  const admin = makeAdminClient(true);
  const provider = makeProviderFetch('ok');
  const res = await handleGenerateChronicle(
    req({ grounding: GROUNDING }, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient, anthropicFetch: provider.fetchStub },
  );
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(typeof body.chronicle === 'string' && body.chronicle.length > 0, true);
  assertEquals(body.creditsRemaining, 7);
  // Spent exactly once, the model was called once, and a success never refunds.
  assertEquals(user.rpc.filter((c) => c.fn === 'spend_credits').length, 1);
  assertEquals(provider.calls.length, 1);
  assertEquals(admin.rpc.some((c) => c.fn === 'refund_credits'), false);
});

scopedEnv.test('an EMPTY chronicle body refunds the spend and returns 502', async () => {
  const SPEND_ID = 'row_empty';
  const user = makeUserClient({ id: 'payer_empty', email: 'e@x.com' }, { ok: true, spend_id: SPEND_ID, balance: 6, elevated: false });
  const admin = makeAdminClient(true);
  const provider = makeProviderFetch('empty');   // 200 but empty prose → content failure
  const res = await handleGenerateChronicle(
    req({ grounding: GROUNDING }, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient, anthropicFetch: provider.fetchStub },
  );
  assertEquals(res.status, 502);
  assertEquals((await res.json()).refunded, true);
  const refunds = admin.rpc.filter((c) => c.fn === 'refund_credits');
  assertEquals(refunds.length, 1);
  assertEquals((refunds[0].args as { spend_ledger_row: string }).spend_ledger_row, SPEND_ID);
});

scopedEnv.test('an ELEVATED spend that fails is NOT refunded (refunding a non-debit would mint credits)', async () => {
  const user = makeUserClient({ id: 'dev1', email: 'dev@x.com' }, { ok: true, spend_id: 'row_elev', balance: -2, elevated: true });
  const admin = makeAdminClient(true);
  const provider = makeProviderFetch('empty');   // generation fails → refund path entered
  const res = await handleGenerateChronicle(
    req({ grounding: GROUNDING }, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient, anthropicFetch: provider.fetchStub },
  );
  assertEquals(res.status, 502);
  // refund() short-circuits for elevated spends → refund_credits never called.
  assertEquals(admin.rpc.some((c) => c.fn === 'refund_credits'), false);
});

scopedEnv.test('a spend_credits RPC error returns 402 with NO provider call and NO refund', async () => {
  const user = makeUserClient({ id: 'u_spendfail', email: 's@x.com' }, {}, false, /* spendError */ true);
  const admin = makeAdminClient(true);
  const provider = makeProviderFetch('never');
  const res = await handleGenerateChronicle(
    req({ grounding: GROUNDING }, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient, anthropicFetch: provider.fetchStub },
  );
  assertEquals(res.status, 402);
  assertEquals(provider.calls.length, 0);                                   // model never reached
  assertEquals(admin.rpc.some((c) => c.fn === 'refund_credits'), false);    // nothing to refund
  // The reservation taken before the spend is released on the failure.
  assertEquals(admin.rpc.filter((c) => c.fn === 'release_ai_spend_reservation').length, 1);
});

scopedEnv.test('an INSUFFICIENT-credits spend returns 402 with the balance and does no work', async () => {
  const user = makeUserClient({ id: 'u_broke', email: 'b@x.com' }, { ok: false, reason: 'Insufficient credits', balance: 3 });
  const admin = makeAdminClient(true);
  const provider = makeProviderFetch('never');
  const res = await handleGenerateChronicle(
    req({ grounding: GROUNDING }, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient, anthropicFetch: provider.fetchStub },
  );
  assertEquals(res.status, 402);
  assertEquals((await res.json()).balance, 3);
  assertEquals(provider.calls.length, 0);
  assertEquals(admin.rpc.some((c) => c.fn === 'refund_credits'), false);
});

scopedEnv.test('an INVALID JWT is rejected 401 with no spend and no provider call', async () => {
  const user = makeUserClient({ id: 'u1', email: 'u@x.com' }, {}, /* authError */ true);
  const admin = makeAdminClient(true);
  const provider = makeProviderFetch('never');
  const res = await handleGenerateChronicle(
    req({ grounding: GROUNDING }, { Authorization: 'Bearer bad' }),
    { userClient: user.userClient, adminClient: admin.adminClient, anthropicFetch: provider.fetchStub },
  );
  assertEquals(res.status, 401);
  assertEquals(user.rpc.some((c) => c.fn === 'spend_credits'), false);
  assertEquals(provider.calls.length, 0);
});

scopedEnv.test('a body with NO grounding payload is rejected 400 before any spend', async () => {
  const user = makeUserClient({ id: 'u1', email: 'u@x.com' }, { ok: true, spend_id: 'x', balance: 10 });
  const admin = makeAdminClient(true);
  const provider = makeProviderFetch('never');
  const res = await handleGenerateChronicle(
    req({ notGrounding: true }, { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient, anthropicFetch: provider.fetchStub },
  );
  assertEquals(res.status, 400);
  assertEquals(user.rpc.some((c) => c.fn === 'spend_credits'), false);
  assertEquals(provider.calls.length, 0);
});

scopedEnv.test('a syntactically invalid JSON body is rejected 400 before any spend', async () => {
  const user = makeUserClient({ id: 'u1', email: 'u@x.com' }, { ok: true, spend_id: 'x', balance: 10 });
  const admin = makeAdminClient(true);
  const provider = makeProviderFetch('never');
  const res = await handleGenerateChronicle(
    req('{ not valid json', { Authorization: 'Bearer jwt' }),
    { userClient: user.userClient, adminClient: admin.adminClient, anthropicFetch: provider.fetchStub },
  );
  assertEquals(res.status, 400);
  assertEquals(user.rpc.some((c) => c.fn === 'spend_credits'), false);
  assertEquals(provider.calls.length, 0);
});

scopedEnv.test('a non-POST method is rejected 405 before any client work', async () => {
  const res = await handleGenerateChronicle(
    new Request('https://edge/generate-chronicle', { method: 'GET' }),
    {},
  );
  assertEquals(res.status, 405);
});

scopedEnv.test('an OPTIONS preflight returns 200 and does no work', async () => {
  const res = await handleGenerateChronicle(
    new Request('https://edge/generate-chronicle', { method: 'OPTIONS' }),
    {},
  );
  assertEquals(res.status, 200);
});
