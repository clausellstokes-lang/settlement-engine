/**
 * index.test.ts — EXECUTION test of the admin-actions privilege gate (A+ tests-tooling).
 *
 * Deno test (runs under the `deno-tests` CI job / `deno task test:edge`, NOT vitest).
 * admin-actions is a privileged endpoint: it mutates other users' credits, roles,
 * and account state through SECURITY DEFINER RPCs. Previously its authorization was
 * asserted only by regex over the handler source — a refactor that, say, ran the
 * action switch before the role gate, or routed update_user_credits to the wrong
 * RPC, would have kept those green. This RUNS the real handler with injected
 * supabase stubs and asserts the boundary:
 *   - a NON-privileged caller (role='user', no owner) is rejected 403 and NO RPC runs
 *   - an UNAUTHENTICATED caller is rejected 401 and NO RPC runs
 *   - a valid admin `update_user_credits` routes to the service_set_credits RPC with
 *     the SERVER-VERIFIED actor id (callingUser.id), never a body-supplied one
 *
 * `handleAdminActions` is the exported handler; we inject recording stubs via its
 * `deps` seam (production passes nothing).
 *
 * NOTE: authored without a local Deno runtime — verified in CI. The env vars below
 * must be set before importing index.ts (the module reads them at load).
 */
import { assert, assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import type { MailAdapter, MailMessage } from '../_shared/mailAdapter.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';
import { pictureStorage } from '../_shared/pictureStorageStub.ts';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  // DECLARED ABSENCES — these keys must be UNSET for this suite. They were module-top
  // `Deno.env.delete` calls, which leak in the opposite direction (stripping a value a later
  // suite relies on); `null` puts them under the same scoped apply/restore as a value.
  OWNER_EMAIL: null,
});
// No OWNER_EMAIL — owner override disabled, so the gate falls back to profiles.role.

const { handleAdminActions } = await import('./index.ts');
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

/** user-client stub: getUser() resolves the verified JWT identity (or an error). */
function makeUserClient(
  user: { id: string; email?: string | null } | null,
  authError = false,
) {
  // deno-lint-ignore no-explicit-any
  return (_authHeader: string): any => ({
    auth: {
      getUser: () => Promise.resolve({
        data: { user: authError ? null : user },
        error: authError ? { message: 'bad jwt' } : null,
      }),
    },
    // userClient.rpc is used by a couple of read actions; record-only for safety.
    rpc: () => Promise.resolve({ data: [], error: null }),
  });
}

/** Admin (service-role) stub: the profiles read returns `callerRole`; every RPC is
 *  recorded so a test can assert what (if anything) was dispatched. */
function makeAdminClient(callerRole: string, callerEmail = 'caller@x.com') {
  const rpc: Array<{ fn: string; args: unknown }> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (_t: string) => ({
      select: () => ({
        eq: () => ({
          single: () => Promise.resolve({
            data: { role: callerRole, email: callerEmail }, error: null,
          }),
        }),
      }),
    }),
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    rpc: (fn: string, args: unknown) => {
      rpc.push({ fn, args });
      // service_set_credits returns a small result object the handler spreads.
      return Promise.resolve({ data: { prev: 5 }, error: null });
    },
  };
  return { rpc, adminClient: () => client };
}

const req = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://edge/admin-actions', {
    method: 'POST',
    headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

// ── Two-key confirm helpers (owner-ordered 2026-07-21) ───────────────────────
// Protected (account-destructive) actions require BOTH keys server-side: the
// retyped target id AND a fresh GoTrue `password` amr in the caller's JWT. The
// guard only DECODES the amr claim (getUser already verified the signature), so a
// hand-built unsigned token with the amr claim exercises the real guard. Build a
// Bearer whose password amr is `ageS` seconds old.
function bearerWithPasswordAmr(ageS = 0): string {
  const nowS = Math.floor(Date.now() / 1000);
  const payload = { amr: [{ method: 'password', timestamp: nowS - ageS }] };
  const b64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `Bearer header.${b64}.sig`;
}
/** A valid two-key envelope for target `id`: fresh-password bearer + retyped id. */
const twoKeyHeaders = () => ({ Authorization: bearerWithPasswordAmr(0) });
const confirmFor = (id: string) => ({ confirm: { typedTargetId: id } });

scopedEnv.test('a non-privileged caller (role=user) is rejected 403 and NO RPC runs', async () => {
  const stub = makeAdminClient('user');
  const res = await handleAdminActions(
    req({ action: 'update_user_credits', userId: 'victim', credits: 100000 },
      { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'attacker', email: 'attacker@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  // The role gate ran BEFORE the action switch — only the caller-profile read
  // happened, no mutating RPC (e.g. service_set_credits) was dispatched.
  assertEquals(stub.rpc.length, 0);
});

scopedEnv.test('an unauthenticated caller (bad token) is rejected 401 and NO RPC runs', async () => {
  const stub = makeAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'update_user_credits', userId: 'v', credits: 5 }, { Authorization: 'Bearer bad' }),
    { userClient: makeUserClient(null, true), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 401);
  assertEquals(stub.rpc.length, 0);
});

scopedEnv.test('a request with NO authorization header is rejected 401 before any client work', async () => {
  const stub = makeAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'get_stats' }),  // no Authorization header
    { userClient: makeUserClient({ id: 'admin1' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 401);
  assertEquals(stub.rpc.length, 0);
});

// A STANDING SESSION AND A STANDING ACCOUNT (161, 057).
// Asked of every caller who holds a staff role, above the reading of the body:
// the shared session gate, then the three flags of the caller's own profile.

const STANDING_SESSION = '11111111-1111-4111-8111-111111111111';
const OTHER_SESSION = '22222222-2222-4222-8222-222222222222';

/** Admin stub that answers only the columns a read names, so a flag the function
 *  does not ask for is a flag it does not see. */
function makeStandingAdminClient(options: {
  flags?: Record<string, string>;
  currentSession?: string | null;
} = {}) {
  const rpc: string[] = [];
  const row: Record<string, unknown> = {
    role: 'admin', email: 'caller@x.com',
    banned_at: null, disabled_at: null, deleted_at: null, ...options.flags,
  };
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (table: string) => ({
      select: (columns: string) => ({
        eq: () => ({
          single: () => Promise.resolve({
            data: Object.fromEntries(columns.split(',').map((c) => c.trim()).map((c) => [c, row[c]])),
            error: null,
          }),
          maybeSingle: () => Promise.resolve({
            data: table === 'current_account_session' && options.currentSession
              ? { session_id: options.currentSession }
              : null,
            error: null,
          }),
        }),
      }),
      upsert: () => Promise.resolve({ error: null }),
    }),
    rpc: (fn: string) => { rpc.push(fn); return Promise.resolve({ data: [], error: null }); },
  };
  return { rpc, adminClient: () => client };
}

/** A bearer whose token names its session, as every signed-in token does. */
function bearerOfSession(sessionId: string): string {
  const b64 = btoa(JSON.stringify({ session_id: sessionId }))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `Bearer header.${b64}.sig`;
}

for (const flag of ['banned_at', 'disabled_at', 'deleted_at']) {
  scopedEnv.test(`the caller's own account must stand: ${flag} is refused 403 before the body is read`, async () => {
    const stub = makeStandingAdminClient({ flags: { [flag]: '2026-12-01T00:00:00Z' } });
    const request = req({ action: 'get_analytics_summary' }, { Authorization: 'Bearer jwt' });
    const res = await handleAdminActions(request, {
      userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient,
    });
    assertEquals(res.status, 403);
    assertEquals(await res.json(), { error: 'Account is not active' });
    assertEquals(request.bodyUsed, false);
    assertEquals(stub.rpc, []);
  });
}

scopedEnv.test("the caller's session must be the account's current one: any other is refused 401 before the body is read", async () => {
  const stub = makeStandingAdminClient({ currentSession: STANDING_SESSION });
  const request = req({ action: 'get_analytics_summary' }, { Authorization: bearerOfSession(OTHER_SESSION) });
  const res = await handleAdminActions(request, {
    userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient,
  });
  assertEquals(res.status, 401);
  assertEquals(await res.json(), { error: 'session_superseded' });
  assertEquals(request.bodyUsed, false);
  assertEquals(stub.rpc, []);
});

scopedEnv.test("a standing account on its current session is answered", async () => {
  const stub = makeStandingAdminClient({ currentSession: STANDING_SESSION });
  const res = await handleAdminActions(
    req({ action: 'get_analytics_summary' }, { Authorization: bearerOfSession(STANDING_SESSION) }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.rpc, ['report_summary']);
});

scopedEnv.test('a valid admin update_user_credits routes to service_set_credits with the verified actor', async () => {
  const stub = makeAdminClient('admin');
  const res = await handleAdminActions(
    // The body smuggles actor_user='someone_else'; the handler must forward the
    // server-verified callingUser.id (admin1), never the body value.
    req({ action: 'update_user_credits', userId: 'target1', credits: 42, actor_user: 'someone_else', ...confirmFor('target1') },
      twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  const setCredits = stub.rpc.find((c) => c.fn === 'service_set_credits');
  assertEquals(setCredits !== undefined, true);
  const args = setCredits!.args as { actor_user: string; target_user: string; new_credits: number };
  assertEquals(args.actor_user, 'admin1');      // verified JWT, not the body's someone_else
  assertEquals(args.target_user, 'target1');
  assertEquals(args.new_credits, 42);
});

scopedEnv.test('grant_credits routes the RAW DELTA to the atomic service_adjust_credits RPC (no TS read-modify-write)', async () => {
  const stub = makeAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'grant_credits', userId: 'target1', credits: -3, actor_user: 'someone_else', ...confirmFor('target1') },
      twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  // The delta lands in the DB untouched — the balance math happens INSIDE the
  // locked RPC (103), never as an edge-side read → compute → absolute-set,
  // which raced concurrent user spends.
  const adjust = stub.rpc.find((c) => c.fn === 'service_adjust_credits');
  assertEquals(adjust !== undefined, true);
  const args = adjust!.args as { actor_user: string; target_user: string; delta: number };
  assertEquals(args.actor_user, 'admin1'); // verified JWT, not the body's someone_else
  assertEquals(args.target_user, 'target1');
  assertEquals(args.delta, -3);
  assertEquals(stub.rpc.find((c) => c.fn === 'service_set_credits'), undefined);
});

scopedEnv.test('a SUPPORT-role caller CANNOT update_user_credits (highest-only edge gate, defense-in-depth)', async () => {
  // support passes the general elevated-role gate but is NOT "highest". The edge
  // gate must reject the real-money credit set BEFORE the service_set_credits RPC
  // — defense-in-depth parity with grant_credits / set_account_banned, not a
  // reliance on the DB RPC alone.
  const stub = makeAdminClient('support');
  const res = await handleAdminActions(
    req({ action: 'update_user_credits', userId: 'target1', credits: 9999, ...confirmFor('target1') },
      twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'support1', email: 'support@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(stub.rpc.length, 0); // no service_set_credits dispatched
});

scopedEnv.test('a SUPPORT-role caller CANNOT update_user_metadata (highest-only edge gate, defense-in-depth)', async () => {
  // support passes the general elevated-role gate but is NOT "highest". The edge
  // gate must reject the role/tier/is_founder write path BEFORE the
  // service_update_profile_metadata RPC — defense-in-depth parity with
  // grant_credits / update_user_credits, not a reliance on the DB RPC alone.
  const stub = makeAdminClient('support');
  const res = await handleAdminActions(
    req({ action: 'update_user_metadata', userId: 'target1', metadata: { role: 'admin' }, ...confirmFor('target1') },
      twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'support1', email: 'support@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(stub.rpc.length, 0); // no service_update_profile_metadata dispatched
});

// THE ANSWER TO A CHANGE OF NAME OR OF PLAN. The database answers with the whole row, before and
// after; the function answers with the changed fields alone, as the database left them.

/** Admin stub whose change answers with whole rows, as the database does; the mirror can fail. */
function makeProfileChangeAdminClient(changed: Record<string, unknown>, mirrorFails = false) {
  const before = {
    id: 'target1', role: 'user', tier: 'free', is_founder: false, display_name: 'Old Name', credits: 5,
    email: 'target@example.com', account_number: 'SF-0000001', stripe_customer_id: 'cus_target', stripe_subscription_id: 'sub_target',
  };
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: () => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { role: 'admin', email: 'caller@x.com' }, error: null }) }) }),
    }),
    auth: { admin: { updateUserById: () => Promise.resolve({ error: mirrorFails ? { message: 'the mirror failed' } : null }) } },
    rpc: (fn: string) => Promise.resolve({
      data: fn === 'service_update_profile_metadata' ? { before, after: { ...before, ...changed } } : null,
      error: null,
    }),
  };
  return () => client;
}

for (const [what, metadata, changed] of [
  ['a name', { display_name: '  New Name  ' }, { display_name: 'New Name' }],
  ['a name taken away', { display_name: '' }, { display_name: null }],
  ['a plan and a seat', { tier: 'premium', is_founder: true }, { tier: 'premium', is_founder: true }],
  ['a role', { role: 'developer' }, { role: 'developer' }],
  ['a plan, as the database left it', { tier: 'premium' }, { tier: 'free' }],
] as Array<[string, Record<string, unknown>, Record<string, unknown>]>) {
  scopedEnv.test(`a change answers with what was changed and nothing else: ${what}`, async () => {
    for (const mirrorFails of [false, true]) {
      const res = await handleAdminActions(
        req({ action: 'update_user_metadata', userId: 'target1', metadata, ...confirmFor('target1') }, twoKeyHeaders()),
        {
          userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }),
          adminClient: makeProfileChangeAdminClient(changed, mirrorFails),
        },
      );
      assertEquals(res.status, 200);
      assertEquals(await res.json(), {
        success: true,
        profile: changed,
        ...(mirrorFails ? { warning: 'Profile updated, but auth metadata mirror failed' } : {}),
      });
    }
  });
}

// WHO MAY SET A ROLE, AND WHICH. An admin or a developer, with both keys, may set any of the four
// roles an account can hold (050). Nobody else may set any, and no other word is a role.

const ROLES_AN_ACCOUNT_CAN_HOLD = ['user', 'support', 'developer', 'admin'];

/** One caller asks for one role: the status answered, and every call the database was sent. */
async function setRole(callerRole: string, role: unknown, bothKeys = true) {
  const stub = makeAdminClient(callerRole);
  const res = await handleAdminActions(
    req(
      { action: 'update_user_metadata', userId: 'target1', metadata: { role }, ...(bothKeys ? confirmFor('target1') : {}) },
      bothKeys ? twoKeyHeaders() : { Authorization: 'Bearer jwt' },
    ),
    { userClient: makeUserClient({ id: 'caller1', email: 'caller@x.com' }), adminClient: stub.adminClient },
  );
  return { status: res.status, rpc: stub.rpc };
}

for (const callerRole of ['admin', 'developer']) {
  scopedEnv.test(`an account's role is set by the highest roles with both keys: ${callerRole} sets each of the four`, async () => {
    for (const role of ROLES_AN_ACCOUNT_CAN_HOLD) {
      const { status, rpc } = await setRole(callerRole, role);
      assertEquals([role, status], [role, 200]);
      assertEquals(rpc.filter((c) => c.fn !== 'write_audit'), [{
        fn: 'service_update_profile_metadata',
        args: { actor_user: 'caller1', target_user: 'target1', profile_patch: { role }, reason: null },
      }]);
    }
  });
}

scopedEnv.test('nobody else sets any role, both keys or not, and the highest roles set none without them', async () => {
  for (const role of ROLES_AN_ACCOUNT_CAN_HOLD) {
    for (const callerRole of ['support', 'user', '']) {
      for (const bothKeys of [true, false]) {
        assertEquals([callerRole, role, bothKeys, await setRole(callerRole, role, bothKeys)], [callerRole, role, bothKeys, { status: 403, rpc: [] }]);
      }
    }
    for (const callerRole of ['admin', 'developer']) {
      assertEquals([callerRole, role, await setRole(callerRole, role, false)], [callerRole, role, { status: 403, rpc: [] }]);
    }
  }
});

scopedEnv.test('no other word is a role: it is refused 400 and the database is not asked', async () => {
  for (const word of ['owner', 'Support', ' support', 'supporter', '', null, { role: 'support' }]) {
    assertEquals([word, await setRole('admin', word)], [word, { status: 400, rpc: [] }]);
  }
});

// THE SIX READS OF THE STAFF'S PAGES. Each is asked as the signed-in staff member: it goes
// out through the caller's own client, made from the caller's own header, and its answer is
// the one that client got. The service client is asked for none of them.
const READS_UNDER_OWN_SIGN_IN = [
  { body: { action: 'get_user_summary', userId: 'target1' }, fn: 'admin_user_summary', args: { target_user: 'target1' }, answers: 'summary' },
  { body: { action: 'get_user_full', userId: 'target1', reason: 'a support case' }, fn: 'admin_user_full', args: { target_user: 'target1', p_reason: 'a support case' }, answers: 'user' },
  { body: { action: 'list_support_messages', metadata: { status: 'new' } }, fn: 'admin_support_messages', args: { p_status: 'new', p_limit: 100 }, answers: 'messages' },
  { body: { action: 'list_warnings', userId: 'target1' }, fn: 'admin_list_warnings', args: { p_target: 'target1' }, answers: 'warnings' },
  { body: { action: 'list_internal_notes', userId: 'target1' }, fn: 'admin_list_internal_notes', args: { p_target: 'target1' }, answers: 'notes' },
  { body: { action: 'list_ticket_pool', status: 'assigned' }, fn: 'list_ticket_pool', args: { p_status: 'assigned', p_limit: 100 }, answers: 'tickets' },
];

for (const read of READS_UNDER_OWN_SIGN_IN) {
  scopedEnv.test(`${read.body.action} is read under the staff member's own sign-in`, async () => {
    const stub = makeAdminClient('admin');
    const madeFrom: string[] = [];
    const own: Array<{ fn: string; args: unknown }> = [];
    // deno-lint-ignore no-explicit-any
    const userClient = (authHeader: string): any => {
      madeFrom.push(authHeader);
      return {
        ...makeUserClient({ id: 'admin1', email: 'admin@x.com' })(authHeader),
        rpc: (fn: string, args: unknown) => {
          own.push({ fn, args });
          return Promise.resolve({ data: [{ answered: 'to the caller' }], error: null });
        },
      };
    };
    const res = await handleAdminActions(
      req(read.body, { Authorization: 'Bearer jwt' }),
      { userClient, adminClient: stub.adminClient },
    );
    assertEquals(res.status, 200);
    assertEquals((await res.json())[read.answers], [{ answered: 'to the caller' }]);
    assertEquals(own, [{ fn: read.fn, args: read.args }]);
    assertEquals(madeFrom, ['Bearer jwt']);
    assertEquals(stub.rpc, []);
  });
}

// ── Operational obligation health (migration 182) ───────────────────────────

function makeOperationalAdminClient(callerRole: string) {
  const rpc: Array<{ fn: string; args: unknown }> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (_table: string) => ({
      select: () => ({
        eq: () => ({
          single: () => Promise.resolve({
            data: { role: callerRole, email: 'operator@x.com' },
            error: null,
          }),
        }),
      }),
    }),
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    rpc: (fn: string, args: unknown) => {
      rpc.push({ fn, args });
      if (fn === 'report_operational_obligation_health') {
        return Promise.resolve({
          data: { schemaVersion: 1, severity: 'warning', healthy: false },
          error: null,
        });
      }
      if (fn === 'list_operational_obligation_attention') {
        return Promise.resolve({
          data: [{
            source: 'payment_refund',
            obligation_key: 'pi_attention',
            reason: 'requires_action',
          }],
          error: null,
        });
      }
      if (fn === 'acknowledge_operational_obligation') {
        return Promise.resolve({ data: true, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    },
  };
  return { rpc, adminClient: () => client };
}

scopedEnv.test('get_operational_health returns aggregate + bounded attention through the two fixed RPCs', async () => {
  const stub = makeOperationalAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'get_operational_health' }, { Authorization: 'Bearer jwt' }),
    {
      userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }),
      adminClient: stub.adminClient,
    },
  );
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.health.severity, 'warning');
  assertEquals(body.attention[0].obligation_key, 'pi_attention');
  assertEquals(stub.rpc.map((call) => call.fn), [
    'report_operational_obligation_health',
    'list_operational_obligation_attention',
  ]);
});

scopedEnv.test('operational acknowledgement forwards the verified actor and cannot masquerade as resolution', async () => {
  const stub = makeOperationalAdminClient('developer');
  const res = await handleAdminActions(
    req({
      action: 'acknowledge_operational_obligation',
      obligationSource: 'payment_refund',
      obligationKey: 'pi_attention',
      note: 'Stripe support case opened',
      clear: false,
      actor_user: 'smuggled-actor',
    }, { Authorization: 'Bearer jwt' }),
    {
      userClient: makeUserClient({ id: 'developer1', email: 'dev@x.com' }),
      adminClient: stub.adminClient,
    },
  );
  assertEquals(res.status, 200);
  const call = stub.rpc.find(
    (entry) => entry.fn === 'acknowledge_operational_obligation',
  );
  assertEquals(call !== undefined, true);
  assertEquals(call!.args, {
    p_source: 'payment_refund',
    p_obligation_key: 'pi_attention',
    p_actor: 'developer1',
    p_note: 'Stripe support case opened',
    p_clear: false,
  });
  // The edge invokes no lifecycle claim/release/finalize RPC.
  assertEquals(stub.rpc.length, 1);
});

scopedEnv.test('support cannot inspect or acknowledge operational obligations', async () => {
  for (const body of [
    { action: 'get_operational_health' },
    { action: 'get_usage_report', report: 'ai', from: '2026-12-01', to: '2026-12-08' },
    { action: 'get_usage_report', report: 'jobs', from: '2026-12-01', to: '2026-12-08' },
    {
      action: 'acknowledge_operational_obligation',
      obligationSource: 'stripe_webhook',
      obligationKey: 'evt_1',
    },
  ]) {
    const stub = makeOperationalAdminClient('support');
    const res = await handleAdminActions(
      req(body, { Authorization: 'Bearer jwt' }),
      {
        userClient: makeUserClient({ id: 'support1', email: 'support@x.com' }),
        adminClient: stub.adminClient,
      },
    );
    assertEquals(res.status, 403);
    assertEquals(stub.rpc.length, 0);
  }
});

scopedEnv.test('the reports of what people choose take names of closed lists alone; anything else is refused before the database', async () => {
  const ask = async (filter: unknown) => {
    const stub = makeOperationalAdminClient('developer');
    const res = await handleAdminActions(
      req({ action: 'get_usage_report', report: 'combos', from: '2026-12-01', to: '2026-12-08', filter }, { Authorization: 'Bearer jwt' }),
      { userClient: makeUserClient({ id: 'developer1', email: 'dev@x.com' }), adminClient: stub.adminClient },
    );
    return { status: res.status, calls: stub.rpc };
  };
  const base = { account: null, device: null, version: null, staff: false };
  const good = { fields: ['size', 'crisis'], way: 'chosen', field: 'plot_hook', size: 'village', culture: 'norse', crisis: 'several', moment: 'changed' };
  const held = await ask(good);
  assertEquals(held.status, 200);
  assertEquals(held.calls.length, 1);
  assertEquals((held.calls[0].args as Record<string, unknown>).p_filter, { ...base, ...good });
  const bare = await ask({ way: null, field: '', unknown: 'x' });
  assertEquals((bare.calls[0].args as Record<string, unknown>).p_filter, base);
  for (const bad of [
    { fields: ['size', 'name'] }, { fields: 'size' }, { fields: [{}] }, { way: 'both' }, { field: 'Lady Mirelle' }, { field: "x'; drop table a" },
    { field: ['plot_hook'] }, { size: 'Village' }, { size: 7 }, { culture: 'elvish' }, { crisis: 'dragons' }, { crisis: ['famine'] }, { moment: 'saved' },
  ]) {
    const refused = await ask(bad);
    assertEquals(refused.status, 400);
    assertEquals(refused.calls.length, 0);
  }
});

// ── mint_redeem_code (migration 107) ─────────────────────────────────────────
// Minting a redeem code is deferred money (a free month or a credit grant), so
// it is HIGHEST-role gated like grant_credits, the code is generated
// server-side (crypto.getRandomValues, SFC- + 12 Crockford chars), and the
// bearer value is returned to the operator exactly once — never audited.

/** Admin stub for the mint action: records redeem_codes inserts + audit RPCs. */
function makeMintAdminClient(callerRole: string) {
  const rpc: Array<{ fn: string; args: unknown }> = [];
  const inserts: Array<Record<string, unknown>> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (table: string) => {
      if (table === 'redeem_codes') {
        return { insert: (row: Record<string, unknown>) => { inserts.push(row); return Promise.resolve({ error: null }); } };
      }
      return {
        select: () => ({
          eq: () => ({
            single: () => Promise.resolve({ data: { role: callerRole, email: 'caller@x.com' }, error: null }),
          }),
        }),
      };
    },
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    rpc: (fn: string, args: unknown) => { rpc.push({ fn, args }); return Promise.resolve({ data: null, error: null }); },
  };
  return { rpc, inserts, adminClient: () => client };
}

// Crockford base32 body: no I, L, O, or U — unambiguous when read back.
const REDEEM_CODE_SHAPE = /^SFC-[0-9A-HJKMNP-TV-Z]{12}$/;

scopedEnv.test('an admin mints a credits code: high-entropy SFC code, server-shaped row, code never audited', async () => {
  const stub = makeMintAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'mint_redeem_code', kind: 'credits', credit_amount: 25, max_uses: 5, confirm: { typedMintPhrase: 'MINT A CODE' } },
      twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.success, true);
  assertEquals(REDEEM_CODE_SHAPE.test(body.code), true);

  // The inserted row is server-shaped: no coupon on a credits code, and the
  // stored code is exactly the returned one.
  assertEquals(stub.inserts.length, 1);
  const row = stub.inserts[0];
  assertEquals(row.code, body.code);
  assertEquals(row.kind, 'credits');
  assertEquals(row.credit_amount, 25);
  assertEquals(row.stripe_coupon_id, null);
  assertEquals(row.max_uses, 5);
  assertEquals(row.applies_to, 'any');

  // The audit row records the SHAPE, never the bearer code itself.
  const audit = stub.rpc.find((c) => c.fn === 'write_audit');
  assertEquals(audit !== undefined, true);
  assertEquals(JSON.stringify(audit!.args).includes(body.code), false);
});

scopedEnv.test('a free_month mint defaults applies_to to subscription and requires the operator coupon id', async () => {
  const stub = makeMintAdminClient('developer');
  const res = await handleAdminActions(
    req({ action: 'mint_redeem_code', kind: 'free_month', stripe_coupon_id: 'referral_free_month', max_uses: 1, confirm: { typedMintPhrase: 'MINT A CODE' } },
      twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'dev1', email: 'dev@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  const row = stub.inserts[0];
  assertEquals(row.kind, 'free_month');
  assertEquals(row.stripe_coupon_id, 'referral_free_month');
  // The safe default: a 100%-off coupon must not zero a one-time purchase
  // unless the operator widens the scope explicitly.
  assertEquals(row.applies_to, 'subscription');
});

scopedEnv.test('a free_month mint WITHOUT a stripe_coupon_id is rejected 400 before any insert', async () => {
  const stub = makeMintAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'mint_redeem_code', kind: 'free_month', max_uses: 1, confirm: { typedMintPhrase: 'MINT A CODE' } }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 400);
  assertEquals(stub.inserts.length, 0);
});

scopedEnv.test('a credits mint without a positive credit_amount is rejected 400 before any insert', async () => {
  const stub = makeMintAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'mint_redeem_code', kind: 'credits', credit_amount: 0, max_uses: 1, confirm: { typedMintPhrase: 'MINT A CODE' } }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 400);
  assertEquals(stub.inserts.length, 0);
});

scopedEnv.test('a SUPPORT-role caller CANNOT mint redeem codes (highest-only edge gate)', async () => {
  const stub = makeMintAdminClient('support');
  const res = await handleAdminActions(
    req({ action: 'mint_redeem_code', kind: 'credits', credit_amount: 25, max_uses: 1, confirm: { typedMintPhrase: 'MINT A CODE' } },
      twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'support1', email: 'support@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(stub.inserts.length, 0);
  assertEquals(stub.rpc.length, 0);   // no audit, no RPC — rejected at the gate
});

// THE SECOND KEY OF A MINT. A code names no account, so what is retyped is a phrase of its own,
// letter for letter, beside the same fresh password every account action asks.

const mintBody = (confirm?: Record<string, unknown>) => ({
  action: 'mint_redeem_code', kind: 'credits', credit_amount: 25, max_uses: 1, ...(confirm ? { confirm } : {}),
});
const mintAs = (stub: ReturnType<typeof makeMintAdminClient>, body: unknown, headers: Record<string, string>) =>
  handleAdminActions(req(body, headers), {
    userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient,
  });

scopedEnv.test('a code is minted with the second key: the phrase, typed whole, and a fresh password', async () => {
  const stub = makeMintAdminClient('admin');
  const res = await mintAs(stub, mintBody({ typedMintPhrase: 'MINT A CODE' }), { Authorization: bearerWithPasswordAmr(12) });
  assertEquals(res.status, 200);
  assertEquals(stub.inserts.length, 1);
  assertEquals(stub.inserts[0].code, (await res.json()).code);
  // The row in the log says that the second key was asked, and how old the password was.
  const audits = stub.rpc.filter((c) => c.fn === 'write_audit');
  assertEquals(audits.length, 1);
  const { twoKey, amrAgeS } = (audits[0].args as { p_after: { twoKey?: boolean; amrAgeS?: number } }).p_after;
  assertEquals(twoKey, true);
  assert(typeof amrAgeS === 'number' && amrAgeS >= 12 && amrAgeS <= 20, `the password's age is logged: ${amrAgeS}`);
});

for (const [what, confirm, headers] of [
  ['no phrase', undefined, bearerWithPasswordAmr(0)],
  ['the phrase in another case', { typedMintPhrase: 'mint a code' }, bearerWithPasswordAmr(0)],
  ['the phrase typed for another action', { typedBroadcastPhrase: 'MINT A CODE', typedTargetId: 'MINT A CODE' }, bearerWithPasswordAmr(0)],
  ['the phrase and a password older than the window', { typedMintPhrase: 'MINT A CODE' }, bearerWithPasswordAmr(400)],
  ['the phrase and a sign-in without a password', { typedMintPhrase: 'MINT A CODE' }, 'Bearer jwt'],
] as Array<[string, Record<string, unknown> | undefined, string]>) {
  scopedEnv.test(`no code is minted without the second key: ${what}`, async () => {
    const stub = makeMintAdminClient('admin');
    const res = await mintAs(stub, mintBody(confirm), { Authorization: headers });
    assertEquals(res.status, 403);
    assertEquals([stub.inserts, stub.rpc], [[], []]);
  });
}

scopedEnv.test('the second key adds to the role a mint asks and does not stand in for it', async () => {
  const stub = makeMintAdminClient('support');
  const res = await mintAs(stub, mintBody({ typedMintPhrase: 'MINT A CODE' }), twoKeyHeaders());
  assertEquals(res.status, 403);
  assertEquals([stub.inserts, stub.rpc], [[], []]);
});

// ── AI pricing NIGHTLY cron status/toggle (migration 115) ────────────────────
// Both actions are HIGHEST-role gated (parity with the manual ai_pricing_resync).
// Status NEVER echoes the url/secret VALUES — only whether both are configured.

/** Admin stub whose system_config reads return a cron config + optional last_run. */
function makeCronAdminClient(
  callerRole: string,
  cronValue: Record<string, unknown>,
  lastRunValue: unknown = null,
) {
  const rpc: Array<{ fn: string; args: unknown }> = [];
  const updates: Array<{ table: string; value: unknown }> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (table: string) => ({
      select: (_cols: string) => ({
        // caller-profile read: .select().eq().single()
        // cron single read:     .select().eq().single()
        eq: (_c: string, _v: string) => ({
          single: () => {
            if (table === 'profiles') {
              return Promise.resolve({ data: { role: callerRole, email: 'caller@x.com' }, error: null });
            }
            return Promise.resolve({ data: { value: cronValue }, error: null });
          },
        }),
        // status read: .select().in([...])
        in: (_c: string, _vals: string[]) => Promise.resolve({
          data: [
            { key: 'pricing_resync_cron', value: cronValue },
            { key: 'pricing_resync_last_run', value: lastRunValue },
          ],
          error: null,
        }),
      }),
      // toggle write: .update().eq()
      update: (value: Record<string, unknown>) => ({
        eq: (_c: string, _v: string) => {
          updates.push({ table, value: value.value });
          return Promise.resolve({ error: null });
        },
      }),
    }),
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    rpc: (fn: string, args: unknown) => { rpc.push({ fn, args }); return Promise.resolve({ data: null, error: null }); },
  };
  return { rpc, updates, adminClient: () => client };
}

scopedEnv.test('ai_pricing_cron_status NEVER returns the url or secret values (redacted)', async () => {
  const stub = makeCronAdminClient('admin', {
    enabled: true, url: 'https://secret-url', secret: 'top-secret',
    timezone: 'America/New_York', applyCreditCosts: true, lastDispatchedOn: '2026-07-06',
  }, { at: '2026-07-06T04:00:00Z', ok: true, trigger: 'cron', summary: { priceChanges: 1 }, error: null });
  const res = await handleAdminActions(
    req({ action: 'ai_pricing_cron_status' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.enabled, true);
  assertEquals(body.configured, true);          // both url + secret present
  assertEquals(body.timezone, 'America/New_York');
  assertEquals(body.applyCreditCosts, true);
  assertEquals(body.lastDispatchedOn, '2026-07-06');
  // Hard requirement: the raw url + secret must NEVER appear in the response.
  const raw = JSON.stringify(body);
  assertEquals(raw.includes('secret-url'), false);
  assertEquals(raw.includes('top-secret'), false);
});

scopedEnv.test('ai_pricing_cron_status reports configured:false when url/secret are null', async () => {
  const stub = makeCronAdminClient('developer', {
    enabled: true, url: null, secret: null, timezone: 'America/New_York', applyCreditCosts: true, lastDispatchedOn: null,
  });
  const res = await handleAdminActions(
    req({ action: 'ai_pricing_cron_status' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'dev1', email: 'dev@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.configured, false);
  assertEquals(body.lastRun, null);
});

scopedEnv.test('a SUPPORT-role caller CANNOT read ai_pricing_cron_status (highest-only)', async () => {
  const stub = makeCronAdminClient('support', { enabled: true });
  const res = await handleAdminActions(
    req({ action: 'ai_pricing_cron_status' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'support1', email: 'support@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
});

scopedEnv.test('ai_pricing_cron_set flips only the enabled flag and audits the change', async () => {
  const stub = makeCronAdminClient('admin', {
    enabled: false, url: 'https://x', secret: 's', timezone: 'America/New_York', applyCreditCosts: true, lastDispatchedOn: null,
  });
  const res = await handleAdminActions(
    req({ action: 'ai_pricing_cron_set', enabled: true }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.success, true);
  assertEquals(body.enabled, true);
  // The update merged enabled:true onto the existing row, preserving url/secret/tz.
  assertEquals(stub.updates.length, 1);
  const written = stub.updates[0].value as Record<string, unknown>;
  assertEquals(written.enabled, true);
  assertEquals(written.url, 'https://x');       // preserved
  assertEquals(written.secret, 's');            // preserved
  assertEquals(written.timezone, 'America/New_York');
  // Audited before/after.
  const audit = stub.rpc.find((c) => c.fn === 'write_audit');
  assertEquals(audit !== undefined, true);
  assertEquals((audit!.args as { p_action: string }).p_action, 'ai_pricing_cron_toggle');
});

scopedEnv.test('ai_pricing_cron_set rejects a non-boolean enabled with 400 and no write', async () => {
  const stub = makeCronAdminClient('admin', { enabled: false, url: 'https://x', secret: 's' });
  const res = await handleAdminActions(
    req({ action: 'ai_pricing_cron_set', enabled: 'yes' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 400);
  assertEquals(stub.updates.length, 0);
});

scopedEnv.test('a SUPPORT-role caller CANNOT ai_pricing_cron_set (highest-only)', async () => {
  const stub = makeCronAdminClient('support', { enabled: false });
  const res = await handleAdminActions(
    req({ action: 'ai_pricing_cron_set', enabled: true }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'support1', email: 'support@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(stub.updates.length, 0);
  assertEquals(stub.rpc.length, 0);
});

scopedEnv.test('an unknown action from a privileged caller is rejected 400 with no mutating RPC', async () => {
  const stub = makeAdminClient('developer');
  const res = await handleAdminActions(
    req({ action: 'definitely_not_a_real_action' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'dev1' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 400);
  // The role gate passed (developer), but the switch fell through to the default —
  // no RPC was dispatched for an unrecognized action.
  assertEquals(stub.rpc.length, 0);
});

// ── Money-spine backfill (backfill_money_events, DESIGN_MONEY_WAVE §2/§11, M-1c) ──
// Highest-role, one-time, audited. Pages Stripe history and upserts money_events
// rows through the event_key shield (idempotent). These EXECUTE the verb with a
// stubbed Stripe + admin client and assert the composed rows + the audit + the gate.

/** Admin stub that also models money_events.upsert + profiles.maybeSingle (customer→user). */
function makeBackfillAdminClient(callerRole: string, resolvedUserId: string | null = 'u1', callerEmail = 'admin@x.com') {
  const rpc: Array<{ fn: string; args: unknown }> = [];
  const upserts: Array<{ table: string; row: Record<string, unknown> }> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (t: string) => ({
      select: () => ({
        eq: () => ({
          single: () => Promise.resolve({ data: { role: callerRole, email: callerEmail }, error: null }),
          maybeSingle: () => Promise.resolve({ data: resolvedUserId ? { id: resolvedUserId } : null, error: null }),
        }),
      }),
      upsert: (row: Record<string, unknown>, _o?: unknown) => { upserts.push({ table: t, row }); return Promise.resolve({ data: null, error: null }); },
    }),
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    rpc: (fn: string, args: unknown) => { rpc.push({ fn, args }); return Promise.resolve({ data: {}, error: null }); },
  };
  return { rpc, upserts, adminClient: () => client };
}

const backfillStripe = {
  checkout: { sessions: { list: (_p: Record<string, unknown>) => Promise.resolve({ data: [
    { id: 'cs_h1', payment_status: 'paid', amount_total: 500, currency: 'usd', created: 1700000000, payment_intent: 'pi_h1', metadata: { product: 'credits_25', credits: '25', supabase_user_id: 'u1' } },
    { id: 'cs_h2', payment_status: 'paid', amount_total: 9900, currency: 'usd', created: 1700000100, payment_intent: 'pi_h2', metadata: { product: 'founder_lifetime', supabase_user_id: 'u2' } },
    { id: 'cs_h3', payment_status: 'unpaid', amount_total: 500, currency: 'usd', created: 1700000150, metadata: { product: 'credits_25', credits: '25', supabase_user_id: 'u3' } },
  ], has_more: false }) } },
  invoices: { list: (_p: Record<string, unknown>) => Promise.resolve({ data: [
    { id: 'in_h1', billing_reason: 'subscription_cycle', amount_paid: 900, currency: 'usd', created: 1700000200, hosted_invoice_url: 'https://x/inv', customer: 'cus_h1' },
    { id: 'in_h2', billing_reason: 'subscription_create', amount_paid: 900, currency: 'usd', created: 1700000300, customer: 'cus_h2' },
  ], has_more: false }) },
};

scopedEnv.test('backfill_money_events pages Stripe and upserts money_events rows (idempotent, audited)', async () => {
  const stub = makeBackfillAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'backfill_money_events' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient, stripeClient: backfillStripe },
  );
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.sessionsProcessed, 3);
  assertEquals(body.invoicesProcessed, 2);
  // 2 paid sessions (the unpaid one skipped) + 1 renewal (the subscription_create skipped).
  assertEquals(body.rowsUpserted, 3);
  const me = stub.upserts.filter((u) => u.table === 'money_events');
  assertEquals(me.length, 3);
  assertEquals(me.some((u) => u.row.event_key === 'sess:cs_h1' && u.row.kind === 'credit_pack'), true);
  assertEquals(me.some((u) => u.row.event_key === 'sess:cs_h2' && u.row.kind === 'founder_seat' && u.row.amount_cents === 9900), true);
  const renewal = me.find((u) => u.row.event_key === 'inv:in_h1');
  assertEquals(renewal !== undefined, true);
  assertEquals(renewal!.row.kind, 'subscription_renewal');
  assertEquals(renewal!.row.user_id, 'u1');            // owner resolved from the customer
  assertEquals(renewal!.row.receipt_url, 'https://x/inv');
  // No sess:cs_h3 (unpaid) and no inv:in_h2 (subscription_create → start comes from the session).
  assertEquals(me.some((u) => u.row.event_key === 'sess:cs_h3'), false);
  assertEquals(me.some((u) => u.row.event_key === 'inv:in_h2'), false);
  assertEquals(stub.rpc.some((c) => c.fn === 'write_audit'), true);
});

scopedEnv.test('backfill_money_events rejects a non-highest role (403) and reads no Stripe', async () => {
  let listed = false;
  const stripe = {
    checkout: { sessions: { list: () => { listed = true; return Promise.resolve({ data: [], has_more: false }); } } },
    invoices: { list: () => { listed = true; return Promise.resolve({ data: [], has_more: false }); } },
  };
  const stub = makeBackfillAdminClient('support');
  const res = await handleAdminActions(
    req({ action: 'backfill_money_events' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'sup1', email: 'sup@x.com' }), adminClient: stub.adminClient, stripeClient: stripe },
  );
  assertEquals(res.status, 403);
  assertEquals(listed, false);
  assertEquals(stub.upserts.length, 0);
});

// ── Surveyor admin verbs (159, §5, slice M-4c) ───────────────────────────────

scopedEnv.test('grant_surveyor routes to grant_surveyor_entitlement (highest-role, audited)', async () => {
  const stub = makeAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'grant_surveyor', userId: 'u9', ...confirmFor('u9') }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  const call = stub.rpc.find((c) => c.fn === 'grant_surveyor_entitlement');
  assertEquals((call!.args as { p_user: string }).p_user, 'u9');
  assertEquals((call!.args as { p_source: string }).p_source, 'grant');
  const audit = stub.rpc.find((c) => c.fn === 'write_audit');
  assertEquals((audit!.args as { p_action: string }).p_action, 'grant_surveyor');
});

scopedEnv.test('revoke_surveyor routes to revoke_surveyor_entitlement (audited, destructive)', async () => {
  const stub = makeAdminClient('developer');
  const res = await handleAdminActions(
    req({ action: 'revoke_surveyor', userId: 'u9', reason: 'refund', ...confirmFor('u9') }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'dev1', email: 'dev@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.rpc.some((c) => c.fn === 'revoke_surveyor_entitlement'), true);
  const audit = stub.rpc.find((c) => c.fn === 'write_audit');
  assertEquals((audit!.args as { p_action: string }).p_action, 'revoke_surveyor');
});

scopedEnv.test('grant_surveyor is rejected for a non-highest role (403, no RPC dispatched)', async () => {
  const stub = makeAdminClient('support');
  const res = await handleAdminActions(
    req({ action: 'grant_surveyor', userId: 'u9', ...confirmFor('u9') }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'sup1', email: 'sup@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(stub.rpc.length, 0);
});

scopedEnv.test('grant_surveyor requires a userId', async () => {
  const stub = makeAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'grant_surveyor' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 400);
  assertEquals(stub.rpc.length, 0);
});

// ── THE TWO-KEY GATE (owner-ordered 2026-07-21) ──────────────────────────────
// A protected (account-destructive) action from a privileged caller must ALSO
// clear the two-key gate at the top of the switch dispatch: a retyped target id
// AND a fresh GoTrue password amr. Each rejection returns 403 and dispatches NO
// mutating RPC. These EXECUTE the real handler so a refactor that moves the guard
// after dispatch, or drops it, reddens here — not just in the pure unit test.

scopedEnv.test('a protected action WITHOUT confirm.typedTargetId is rejected (403, no RPC) even for an admin with a fresh password', async () => {
  const stub = makeAdminClient('admin');
  const res = await handleAdminActions(
    // Fresh password amr but NO confirm envelope → the retype-the-id key is missing.
    req({ action: 'set_account_banned', userId: 'target1', enabled: false }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(stub.rpc.length, 0); // set_account_banned RPC never dispatched
});

scopedEnv.test('a protected action with a MISMATCHED typedTargetId is rejected (403, no RPC)', async () => {
  const stub = makeAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'set_account_banned', userId: 'target1', enabled: false, ...confirmFor('the-wrong-id') }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(stub.rpc.length, 0);
});

scopedEnv.test('a protected action with a matching id but a STALE password amr is rejected (403, no RPC)', async () => {
  const stub = makeAdminClient('admin');
  const res = await handleAdminActions(
    // amr is 400s old (> 300s window) — a refreshed-but-not-reauthed session.
    req({ action: 'grant_credits', userId: 'target1', credits: 10, ...confirmFor('target1') },
      { Authorization: bearerWithPasswordAmr(400) }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(stub.rpc.length, 0); // service_adjust_credits never dispatched
});

scopedEnv.test('a protected action with a matching id but NO password amr is rejected (403, no RPC)', async () => {
  const stub = makeAdminClient('admin');
  const res = await handleAdminActions(
    // 'Bearer jwt' has no decodable amr claim → fail closed.
    req({ action: 'set_account_disabled', userId: 'target1', enabled: false, ...confirmFor('target1') },
      { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(stub.rpc.length, 0);
});

// ── Content moderation (171/172) — MODERATION set: typed-item-id confirm, no
// two-key password. Staff-gated; a non-staff caller is rejected before dispatch.

scopedEnv.test('moderate_comment (staff) dispatches set_gallery_comment_hidden with the verified moderator + audits', async () => {
  const stub = makeAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'moderate_comment', commentId: 'cmt-1', reason: 'abuse' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  const hide = stub.rpc.find((c) => c.fn === 'set_gallery_comment_hidden');
  assertEquals(hide !== undefined, true);
  const args = hide!.args as { target_comment_id: string; hide: boolean; moderator_id: string };
  assertEquals(args.target_comment_id, 'cmt-1');
  assertEquals(args.hide, true);
  assertEquals(args.moderator_id, 'admin1'); // server-verified, not body-supplied
  // One A3 audit row mirrors the hide (the RPC does not self-audit).
  assertEquals(stub.rpc.some((c) => c.fn === 'write_audit'), true);
});

scopedEnv.test('set_content_banned (staff) routes to admin_set_content_banned for the right kind', async () => {
  const stub = makeAdminClient('developer');
  const res = await handleAdminActions(
    req({ action: 'set_content_banned', contentKind: 'map', mapId: 'map-9', banned: true, reason: 'x' },
      { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'dev1', email: 'dev@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  const ban = stub.rpc.find((c) => c.fn === 'admin_set_content_banned');
  const args = ban!.args as { p_kind: string; p_id: string; p_ban: boolean };
  assertEquals(args.p_kind, 'map');
  assertEquals(args.p_id, 'map-9');
  assertEquals(args.p_ban, true);
});

scopedEnv.test('a SUPPORT-role caller CANNOT moderate content (highest-only)', async () => {
  const stub = makeAdminClient('support');
  const res = await handleAdminActions(
    req({ action: 'moderate_comment', commentId: 'cmt-1' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'sup1', email: 'sup@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(stub.rpc.length, 0);
});

scopedEnv.test('a DEVELOPER passes the SAME two-key gate as an admin (action-bound, not role-bound)', async () => {
  const stub = makeAdminClient('developer');
  const res = await handleAdminActions(
    req({ action: 'set_account_banned', userId: 'target1', enabled: false, ...confirmFor('target1') }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'dev1', email: 'dev@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200); // developer + valid two-key → the ban RPC runs
  assertEquals(stub.rpc.some((c) => c.fn === 'set_account_banned_with_message'), true);
});

// ── Operator Messages (194) ─────────────────────────────────────────────────

function makeOperatorAdminClient(options: {
  callerRole?: string;
  canEmail?: boolean;
  failRpc?: string;
} = {}) {
  const calls: Array<{ fn: string; args: Record<string, unknown> }> = [];
  const sequence: string[] = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (table: string) => {
      if (table !== 'profiles') throw new Error(`unexpected table ${table}`);
      return {
        select: (columns: string) => ({
          eq: () => ({
            single: () => Promise.resolve({
              data: columns === 'role, email, banned_at, disabled_at, deleted_at'
                ? { role: options.callerRole ?? 'admin', email: 'operator@example.com' }
                : { email: 'target@example.com' },
              error: null,
            }),
          }),
        }),
      };
    },
    auth: {
      admin: {
        updateUserById: () => {
          sequence.push('auth:updateUserById');
          return Promise.resolve({ error: null });
        },
      },
    },
    rpc: (fn: string, args: Record<string, unknown>) => {
      calls.push({ fn, args });
      sequence.push(`rpc:${fn}`);
      if (options.failRpc === fn) {
        return Promise.resolve({ data: null, error: { message: 'database rejected action' } });
      }
      if (fn === 'can_email_user') {
        return Promise.resolve({ data: options.canEmail ?? true, error: null });
      }
      if (fn === 'get_or_mint_unsubscribe_token') {
        return Promise.resolve({ data: '11111111-1111-4111-8111-111111111111', error: null });
      }
      if (fn === 'create_operator_direct_message') {
        return Promise.resolve({ data: { message_id: 'message-direct' }, error: null });
      }
      if (fn === 'issue_warning_with_message') {
        return Promise.resolve({ data: { warning_id: 'warning-1', message_id: 'message-warning' }, error: null });
      }
      if (fn === 'set_account_banned_with_message') {
        return Promise.resolve({ data: { banned: true, message_id: 'message-ban' }, error: null });
      }
      if (fn === 'queue_operator_broadcast') {
        return Promise.resolve({ data: { message_id: 'message-broadcast', send_after: '2026-08-02T12:05:00Z', audience_count: 12 }, error: null });
      }
      if (fn === 'list_operator_broadcasts') {
        return Promise.resolve({ data: [{ id: 'message-broadcast', subject: 'Letter' }], error: null });
      }
      if (fn === 'cancel_operator_broadcast') {
        return Promise.resolve({ data: { canceled: true }, error: null });
      }
      return Promise.resolve({ data: true, error: null });
    },
  };
  return { client, calls, sequence, adminClient: () => client };
}

function recordingMailer(sequence: string[], failureMessage: string | null = null) {
  const messages: MailMessage[] = [];
  return {
    messages,
    factory: (): MailAdapter => ({
      id: 'test-provider',
      configured: true,
      from: 'operator@example.com',
      token: 'test-token',
      supportsIdempotency: false,
      send: (message: MailMessage) => {
        sequence.push('mail:send');
        messages.push(message);
        return failureMessage
          ? Promise.reject(new Error(failureMessage))
          : Promise.resolve({ id: 'provider-message-1' });
      },
    }),
  };
}

scopedEnv.test('direct service notice commits Account Message before best-effort provider mail and one receipt', async () => {
  const stub = makeOperatorAdminClient();
  const mailer = recordingMailer(stub.sequence);
  const res = await handleAdminActions(
    req({
      action: 'send_operator_message',
      userId: 'target-1',
      messageClass: 'service',
      subject: 'Account notice',
      messageBody: 'Plain operator body',
      messageTemplate: 'moderation_notice',
      actor_user: 'smuggled',
    }, { Authorization: 'Bearer jwt' }),
    {
      userClient: makeUserClient({ id: 'admin-1', email: 'admin@example.com' }),
      adminClient: stub.adminClient,
      mailAdapter: mailer.factory,
    },
  );
  assertEquals(res.status, 200);
  const create = stub.calls.find((call) => call.fn === 'create_operator_direct_message');
  assertEquals(create?.args, {
    p_actor: 'admin-1',
    p_target: 'target-1',
    p_class: 'service',
    p_subject: 'Account notice',
    p_body: 'Plain operator body',
    p_template: 'moderation_notice',
  });
  assert(stub.sequence.indexOf('rpc:create_operator_direct_message') < stub.sequence.indexOf('mail:send'));
  assert(stub.sequence.indexOf('mail:send') < stub.sequence.indexOf('rpc:record_operator_message_email_result'));
  const receipt = stub.calls.find((call) => call.fn === 'record_operator_message_email_result');
  assertEquals(receipt?.args.p_status, 'sent');
  assertEquals(stub.calls.some((call) => call.fn === 'write_audit'), false);
});

scopedEnv.test('direct announcement persists but opt-out skips provider mail and records skipped', async () => {
  const stub = makeOperatorAdminClient({ canEmail: false });
  const mailer = recordingMailer(stub.sequence);
  const res = await handleAdminActions(
    req({
      action: 'send_operator_message', userId: 'target-1',
      messageClass: 'announcement', subject: 'News', messageBody: 'Optional news',
      messageTemplate: 'custom_announcement',
    }, { Authorization: 'Bearer jwt' }),
    {
      userClient: makeUserClient({ id: 'admin-1', email: 'admin@example.com' }),
      adminClient: stub.adminClient,
      mailAdapter: mailer.factory,
    },
  );
  assertEquals(res.status, 200);
  assertEquals(mailer.messages.length, 0);
  const receipt = stub.calls.find((call) => call.fn === 'record_operator_message_email_result');
  assertEquals(receipt?.args.p_status, 'skipped');
  assertEquals(receipt?.args.p_failure_reason, 'announcement_opt_out');
});

scopedEnv.test('direct database failure never touches the external mail provider', async () => {
  const stub = makeOperatorAdminClient({ failRpc: 'create_operator_direct_message' });
  const mailer = recordingMailer(stub.sequence);
  const res = await handleAdminActions(
    req({
      action: 'send_operator_message', userId: 'target-1',
      messageClass: 'service', subject: 'Notice', messageBody: 'Body',
      messageTemplate: 'custom_service',
    }, { Authorization: 'Bearer jwt' }),
    {
      userClient: makeUserClient({ id: 'admin-1' }),
      adminClient: stub.adminClient,
      mailAdapter: mailer.factory,
    },
  );
  assertEquals(res.status, 500);
  assertEquals(mailer.messages.length, 0);
  assertEquals(stub.calls.some((call) => call.fn === 'record_operator_message_email_result'), false);
});

scopedEnv.test('direct notices reject unknown templates and template/class mismatches before any RPC', async () => {
  for (const message of [
    { messageTemplate: 'invented_template', messageClass: 'service' },
    { messageTemplate: 'moderation_notice', messageClass: 'announcement' },
  ]) {
    const stub = makeOperatorAdminClient();
    const mailer = recordingMailer(stub.sequence);
    const res = await handleAdminActions(
      req({
        action: 'send_operator_message', userId: 'target-1',
        subject: 'Notice', messageBody: 'Body', ...message,
      }, { Authorization: 'Bearer jwt' }),
      {
        userClient: makeUserClient({ id: 'admin-1' }),
        adminClient: stub.adminClient,
        mailAdapter: mailer.factory,
      },
    );
    assertEquals(res.status, 400);
    assertEquals(stub.calls.length, 0);
    assertEquals(mailer.messages.length, 0);
  }
});

scopedEnv.test('direct provider failure is redacted and persists only the closed provider_error reason', async () => {
  const stub = makeOperatorAdminClient();
  const mailer = recordingMailer(
    stub.sequence,
    'provider rejected target@example.com while sending',
  );
  const logs: string[] = [];
  const originalConsoleError = console.error;
  console.error = (...args: unknown[]) => logs.push(args.map(String).join(' '));
  try {
    const res = await handleAdminActions(
      req({
        action: 'send_operator_message', userId: 'target-1',
        messageClass: 'service', subject: 'Notice', messageBody: 'Body',
        messageTemplate: 'custom_service',
      }, { Authorization: 'Bearer jwt' }),
      {
        userClient: makeUserClient({ id: 'admin-1' }),
        adminClient: stub.adminClient,
        mailAdapter: mailer.factory,
      },
    );
    assertEquals(res.status, 200);
    const response = await res.json();
    assertEquals(response.emailReason, 'provider_error');
    const receipt = stub.calls.find((call) =>
      call.fn === 'record_operator_message_email_result'
    );
    assertEquals(receipt?.args.p_status, 'failed');
    assertEquals(receipt?.args.p_failure_reason, 'provider_error');
    assertEquals(logs.some((line) => line.includes('target@example.com')), false);
    assert(logs.some((line) => line.includes('[email]')));
    assert(logs.some((line) => line.includes('mail_provider_send')));
  } finally {
    console.error = originalConsoleError;
  }
});

scopedEnv.test('warning atomically creates its system notice/audit before transactional mail, even when client asks not to notify', async () => {
  const stub = makeOperatorAdminClient({ callerRole: 'support' });
  const mailer = recordingMailer(stub.sequence);
  const res = await handleAdminActions(
    req({
      action: 'issue_warning', userId: 'target-1', severity: 'minor',
      reason: 'Be civil', metadata: { notify: false },
    }, { Authorization: 'Bearer jwt' }),
    {
      userClient: makeUserClient({ id: 'support-1' }),
      adminClient: stub.adminClient,
      mailAdapter: mailer.factory,
    },
  );
  assertEquals(res.status, 200);
  const warning = stub.calls.find((call) => call.fn === 'issue_warning_with_message');
  assertEquals(warning?.args.p_actor, 'support-1');
  assertEquals(warning?.args.p_target, 'target-1');
  assert(stub.sequence.indexOf('rpc:issue_warning_with_message') < stub.sequence.indexOf('mail:send'));
  assertEquals(mailer.messages.length, 1);
  assertEquals(stub.calls.some((call) => call.fn === 'write_audit'), false);
});

scopedEnv.test('ban atomically commits its service notice/audit before session revocation and mail', async () => {
  const stub = makeOperatorAdminClient();
  const mailer = recordingMailer(stub.sequence);
  const res = await handleAdminActions(
    req({
      action: 'set_account_banned', userId: 'target-1', enabled: false,
      reason: 'Repeated abuse', metadata: { notify: false }, ...confirmFor('target-1'),
    }, twoKeyHeaders()),
    {
      userClient: makeUserClient({ id: 'admin-1' }),
      adminClient: stub.adminClient,
      mailAdapter: mailer.factory,
    },
  );
  assertEquals(res.status, 200);
  const commitAt = stub.sequence.indexOf('rpc:set_account_banned_with_message');
  assert(commitAt < stub.sequence.indexOf('auth:updateUserById'));
  assert(commitAt < stub.sequence.indexOf('mail:send'));
  assertEquals(mailer.messages.length, 1);
  assertEquals(stub.calls.some((call) => call.fn === 'write_audit'), false);
});

scopedEnv.test('broadcast guard rejects wrong phrase before RPC and exact phrase queues the fixed all audience', async () => {
  let stub = makeOperatorAdminClient();
  let res = await handleAdminActions(
    req({
      action: 'queue_operator_broadcast', audience: 'all',
      messageClass: 'announcement', subject: 'News', messageBody: 'Letter',
      confirm: { typedBroadcastPhrase: 'send to all' },
    }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin-1' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(stub.calls.length, 0);

  stub = makeOperatorAdminClient();
  res = await handleAdminActions(
    req({
      action: 'queue_operator_broadcast', audience: 'all',
      messageClass: 'announcement', subject: 'News', messageBody: 'Letter',
      messageTemplate: 'product_update',
      confirm: { typedBroadcastPhrase: 'SEND TO ALL' },
    }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin-1' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  const queue = stub.calls.find((call) => call.fn === 'queue_operator_broadcast');
  assertEquals(queue?.args.p_actor, 'admin-1');
  assertEquals(queue?.args.p_audience, 'all');
  assertEquals(typeof queue?.args.p_two_key_amr_age_s, 'number');
});

scopedEnv.test('broadcast rejects a registered template with the wrong class before queue RPC', async () => {
  const stub = makeOperatorAdminClient();
  const res = await handleAdminActions(
    req({
      action: 'queue_operator_broadcast', audience: 'all',
      messageClass: 'service', subject: 'News', messageBody: 'Letter',
      messageTemplate: 'product_update',
      confirm: { typedBroadcastPhrase: 'SEND TO ALL' },
    }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin-1' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 400);
  assertEquals(stub.calls.length, 0);
});

scopedEnv.test('broadcast list and cancellation remain highest-role RPC routes without another delivery trigger', async () => {
  const stub = makeOperatorAdminClient();
  let res = await handleAdminActions(
    req({ action: 'list_operator_broadcasts' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin-1' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals((await res.json()).broadcasts.length, 1);

  res = await handleAdminActions(
    req({ action: 'cancel_operator_broadcast', messageId: 'message-broadcast' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin-1' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  const cancel = stub.calls.find((call) => call.fn === 'cancel_operator_broadcast');
  assertEquals(cancel?.args, { p_actor: 'admin-1', p_message_id: 'message-broadcast' });

  const support = makeOperatorAdminClient({ callerRole: 'support' });
  res = await handleAdminActions(
    req({ action: 'list_operator_broadcasts' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'support-1' }), adminClient: support.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(support.calls.length, 0);
});

// THE SIGN-IN AND THE LOCKS ON AN ACCOUNT (053, 054, 057). An account can carry three locks: a
// ban, a disable and a closing by deletion. The sign-in service keeps one, so it is opened when the
// last of the three is gone.

type Locks = { banned: boolean; disabled: boolean; closed: boolean };
/** The two words the sign-in service is sent: a hundred years, and none. */
const CLOSED = '876000h';
const OPEN = 'none';

/** Admin stub holding one account's locks. The staff's two verbs move them as the database does,
 *  account_is_active answers from them, and each word sent to the sign-in service is kept in order. */
function makeLocksAdminClient(held: Partial<Locks> = {}, read: 'answered' | 'failed' | 'empty' = 'answered') {
  const locks: Locks = { banned: false, disabled: false, closed: false, ...held };
  const signIn: string[] = [];
  const rpc: string[] = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: () => ({
      select: () => ({
        eq: (_column: string, id: string) => ({
          single: () => Promise.resolve(id !== 'target1'
            ? { data: { role: 'admin', email: 'caller@x.com' }, error: null }
            : read === 'failed'
            ? { data: null, error: { message: 'the read failed' } }
            : { data: { email: 'target@example.com', banned_at: locks.banned ? '2026-12-01T00:00:00Z' : null }, error: null }),
        }),
      }),
    }),
    auth: {
      admin: {
        updateUserById: (_id: string, patch: { ban_duration: string }) => {
          signIn.push(patch.ban_duration);
          return Promise.resolve({ error: null });
        },
      },
    },
    rpc: (fn: string, args: Record<string, unknown>) => {
      rpc.push(fn);
      if (fn === 'set_account_disabled') locks.disabled = args.p_disabled === true;
      if (fn === 'set_account_banned_with_message') locks.banned = args.p_banned === true;
      if (fn === 'account_is_active') {
        return Promise.resolve({
          data: read === 'answered' ? !locks.banned && !locks.disabled && !locks.closed : null,
          error: read === 'failed' ? { message: 'the read failed' } : null,
        });
      }
      return Promise.resolve({ data: {}, error: null });
    },
  };
  return { locks, signIn, rpc, adminClient: () => client };
}

/** One press of a lock's verb on the held account: `lift` takes the lock off, else it is laid. */
const pressLock = (
  stub: ReturnType<typeof makeLocksAdminClient>,
  action: string,
  lift: boolean,
  mailAdapter?: () => MailAdapter,
) =>
  handleAdminActions(
    req({ action, userId: 'target1', enabled: lift, ...confirmFor('target1') }, twoKeyHeaders()),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient, mailAdapter },
  );

for (const [first, last] of [
  ['set_account_disabled', 'set_account_banned'],
  ['set_account_banned', 'set_account_disabled'],
]) {
  scopedEnv.test(`a sign-in opens when no lock on the account is left: ${first} lifted, then ${last}`, async () => {
    const stub = makeLocksAdminClient();
    for (const action of ['set_account_banned', 'set_account_disabled']) assertEquals((await pressLock(stub, action, false)).status, 200);
    assertEquals(stub.signIn, [CLOSED, CLOSED]);
    assertEquals((await pressLock(stub, first, true)).status, 200);
    assertEquals(stub.signIn.at(-1), CLOSED);
    assertEquals((await pressLock(stub, last, true)).status, 200);
    assertEquals(stub.signIn.at(-1), OPEN);
  });
}

scopedEnv.test('an account closed by deletion keeps its sign-in closed whichever lock is lifted', async () => {
  for (const action of ['set_account_disabled', 'set_account_banned']) {
    const stub = makeLocksAdminClient({ closed: true });
    assertEquals((await pressLock(stub, action, true)).status, 200);
    assertEquals(stub.signIn, [CLOSED]);
  }
});

scopedEnv.test('a lift that cannot read the locks leaves the sign-in as it is, and says so', async () => {
  const stub = makeLocksAdminClient({ banned: true, disabled: true }, 'failed');
  const res = await pressLock(stub, 'set_account_disabled', true);
  assertEquals(res.status, 200);
  assertEquals((await res.json()).sessionRevoked, false);
  assertEquals(stub.signIn, []);
});

scopedEnv.test('only a plain yes opens a sign-in: an empty answer about the locks keeps it closed', async () => {
  const stub = makeLocksAdminClient({ disabled: true }, 'empty');
  assertEquals((await pressLock(stub, 'set_account_disabled', true)).status, 200);
  assertEquals(stub.signIn, [CLOSED]);
});

// A STATE THAT STANDS IS NOT MAILED AGAIN: the owner of an account or of a ticket is written to
// when its state changes, and pressing the state it already has writes to nobody.

scopedEnv.test('a ban is mailed once: the same ban again mails nobody, and closes the sign-in again', async () => {
  const stub = makeLocksAdminClient();
  const mailer = recordingMailer([]);
  const first = await (await pressLock(stub, 'set_account_banned', false, mailer.factory)).json();
  assertEquals([first.success, first.notified, first.sessionRevoked], [true, true, true]);
  assertEquals(mailer.messages.length, 1);

  const again = await pressLock(stub, 'set_account_banned', false, mailer.factory);
  assertEquals(again.status, 200);
  assertEquals(await again.json(), {
    success: true, banned: true, notified: false, emailReason: 'already_banned', sessionRevoked: true, messageId: null,
  });
  assertEquals(mailer.messages.length, 1);
  assertEquals(stub.rpc.filter((fn) => fn === 'set_account_banned_with_message').length, 1);
  assertEquals(stub.signIn, [CLOSED, CLOSED]);

  // Lifted and laid again it is a new state, and its owner is written to.
  await pressLock(stub, 'set_account_banned', true, mailer.factory);
  assertEquals(stub.signIn.at(-1), OPEN);
  await pressLock(stub, 'set_account_banned', false, mailer.factory);
  assertEquals(mailer.messages.length, 2);
  assertEquals(stub.signIn.at(-1), CLOSED);
});

scopedEnv.test('a ban goes through when the standing state cannot be read', async () => {
  const stub = makeLocksAdminClient({}, 'failed');
  const res = await pressLock(stub, 'set_account_banned', false);
  assertEquals(res.status, 200);
  assertEquals(stub.rpc, ['set_account_banned_with_message']);
  assertEquals(stub.signIn, [CLOSED]);
});

/** Admin stub holding one ticket: a status is set as the database sets it, which answers with the one before. */
function makeTicketAdminClient(status: string) {
  const ticket = { status };
  const rpc: string[] = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (table: string) => ({
      select: () => ({
        eq: (_column: string, id: string) => ({
          single: () => Promise.resolve({
            data: table === 'support_messages'
              ? { user_id: 'owner1', ticket_number: 'SF-000042' }
              : id === 'owner1' ? { email: 'owner@example.com' } : { role: 'support', email: 'caller@x.com' },
            error: null,
          }),
        }),
      }),
    }),
    rpc: (fn: string, args: { p_status: string }) => {
      rpc.push(fn);
      const previous = ticket.status;
      ticket.status = args.p_status;
      return Promise.resolve({ data: { id: 'ticket-1', status: ticket.status, previous }, error: null });
    },
  };
  return { rpc, adminClient: () => client };
}

scopedEnv.test("a ticket's state is mailed once: the same state again mails nobody, whichever it is", async () => {
  for (const status of ['assigned', 'waiting_on_user', 'resolved', 'closed', 'reopened']) {
    const stub = makeTicketAdminClient('new');
    const mailer = recordingMailer([]);
    const answers: Array<{ notified: boolean; previous: string }> = [];
    for (let press = 0; press < 2; press += 1) {
      const res = await handleAdminActions(
        req({ action: 'set_ticket_status', ticketId: 'ticket-1', status }, { Authorization: 'Bearer jwt' }),
        {
          userClient: makeUserClient({ id: 'support1', email: 'support@x.com' }),
          adminClient: stub.adminClient,
          mailAdapter: mailer.factory,
        },
      );
      assertEquals(res.status, 200);
      answers.push(await res.json());
    }
    assertEquals(answers.map((a) => [a.previous, a.notified]), [['new', true], [status, false]]);
    assertEquals(mailer.messages.map((m) => m.to), ['owner@example.com']);
    // The status is set each time it is pressed; only the mail is sent once.
    assertEquals(stub.rpc, ['set_ticket_status', 'set_ticket_status']);
  }
});

// ── T9 (2026-10-30): get_stats fails loudly and counts by count query (S1);
// list_users matches an exact user id (S2). Each test is named for the defect
// it pins. The stubs below model only the query chains those two arms build.

/** Admin stub for get_stats: head-only count queries, the paged credits read,
 *  and an optional read error on every profiles read but the caller's. A read
 *  of any other column set is recorded as a FULL-ROW read (the defect shape). */
function makeStatsAdminClient(options: {
  counts?: { all: number; premium: number; staff: number };
  credits?: number[];
  maxRows?: number;
  readError?: boolean;
} = {}) {
  const counts = options.counts ?? { all: 0, premium: 0, staff: 0 };
  const credits = options.credits ?? [];
  const maxRows = options.maxRows ?? 1000;
  const selects: Array<{ columns: string; options: Record<string, unknown> | null }> = [];
  const fullReads: string[] = [];
  const failure = { data: null, count: null, error: { message: 'profiles read failed' } };
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (_table: string) => ({
      select: (columns: string, opts?: Record<string, unknown>) => {
        selects.push({ columns, options: opts ?? null });
        if (columns === 'role, email, banned_at, disabled_at, deleted_at') {
          return {
            eq: () => ({
              single: () => Promise.resolve({ data: { role: 'admin', email: 'admin@x.com' }, error: null }),
            }),
          };
        }
        if (opts?.head === true) {
          const answer = (which: 'all' | 'premium' | 'staff') => Promise.resolve(
            options.readError ? failure : { data: null, count: counts[which], error: null },
          );
          return Object.assign(answer('all'), {
            eq: () => answer('premium'),
            in: () => answer('staff'),
          });
        }
        if (columns === 'credits') {
          return {
            order: () => ({
              range: (from: number, to: number) => {
                if (options.readError) return Promise.resolve(failure);
                const end = Math.min(to + 1, from + maxRows);
                return Promise.resolve({ data: credits.slice(from, end).map((c) => ({ credits: c })), error: null });
              },
            }),
          };
        }
        fullReads.push(columns);
        return Promise.resolve(options.readError ? failure : { data: [], error: null });
      },
    }),
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    rpc: () => Promise.resolve({ data: null, error: null }),
  };
  return { selects, fullReads, adminClient: () => client };
}

// UNRUN HERE: no Deno in the chair's environment; run by the owner with deno task test:edge
scopedEnv.test('get_stats FAILS LOUDLY on a profiles read error: a 500 refusal, never 200 with confident zeros', async () => {
  const stub = makeStatsAdminClient({ readError: true });
  const res = await handleAdminActions(
    req({ action: 'get_stats' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 500);
  const body = await res.json();
  assertEquals(body.error, 'Admin action failed');
  assertEquals('total' in body, false);
  assertEquals('totalCredits' in body, false);
});

// UNRUN HERE: no Deno in the chair's environment; run by the owner with deno task test:edge
scopedEnv.test('get_stats counts users with head-only count queries, never by fetching every profile row', async () => {
  const stub = makeStatsAdminClient({ counts: { all: 3, premium: 1, staff: 1 }, credits: [10, 20, 30] });
  const res = await handleAdminActions(
    req({ action: 'get_stats' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  // The response shape is unchanged; the figures come from the counts.
  assertEquals(await res.json(), { total: 3, premiumCount: 1, totalCredits: 60, developerCount: 1 });
  // No full-row read of profiles (the old `select("tier, role, credits")`).
  assertEquals(stub.fullReads, []);
  const countReads = stub.selects.filter((s) => s.options?.head === true);
  assertEquals(countReads.length, 3);
  for (const read of countReads) assertEquals(read.options, { count: 'exact', head: true });
});

// UNRUN HERE: no Deno in the chair's environment; run by the owner with deno task test:edge
scopedEnv.test('get_stats sums the credits pool past a max_rows cap: a short page does not end the walk early', async () => {
  // The server caps every page at 2 rows although 1000 were asked for; a walk
  // that stopped on the first short page would report 30, not 150.
  const stub = makeStatsAdminClient({ counts: { all: 5, premium: 0, staff: 0 }, credits: [10, 20, 30, 40, 50], maxRows: 2 });
  const res = await handleAdminActions(
    req({ action: 'get_stats' }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals((await res.json()).totalCredits, 150);
});

/** Admin stub for list_users: records the filter the search builds on the
 *  profiles query (`.or` substring search vs `.eq` id match). */
function makeListUsersAdminClient(callerRole = 'support') {
  const filters: Array<{ op: string; args: unknown[] }> = [];
  const rows = [{ id: '0f8fad5b-d9cb-469f-a165-70867728950e', role: 'user', tier: 'free', display_name: 'Alice', email: 'alice@example.com' }];
  // deno-lint-ignore no-explicit-any
  const listQuery: any = {
    or: (...args: unknown[]) => { filters.push({ op: 'or', args }); return listQuery; },
    eq: (...args: unknown[]) => { filters.push({ op: 'eq', args }); return listQuery; },
    // deno-lint-ignore no-explicit-any
    then: (resolve: any, reject: any) => Promise.resolve({ data: rows, error: null }).then(resolve, reject),
  };
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (_table: string) => ({
      select: (columns: string) => (columns === 'role, email, banned_at, disabled_at, deleted_at'
        ? { eq: () => ({ single: () => Promise.resolve({ data: { role: callerRole, email: 'caller@x.com' }, error: null }) }) }
        : { order: () => ({ limit: () => listQuery }) }),
    }),
    auth: { admin: { updateUserById: () => Promise.resolve({ error: null }) } },
    rpc: () => Promise.resolve({ data: null, error: null }),
  };
  return { filters, adminClient: () => client };
}

// UNRUN HERE: no Deno in the chair's environment; run by the owner with deno task test:edge
scopedEnv.test('list_users matches an exact user id on the id column (it never matched the id before S2)', async () => {
  const id = '0f8fad5b-d9cb-469f-a165-70867728950e';
  const stub = makeListUsersAdminClient('support');
  const res = await handleAdminActions(
    req({ action: 'list_users', metadata: { search: id } }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'support1', email: 'support@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.filters, [{ op: 'eq', args: ['id', id] }]);
  const body = await res.json();
  assertEquals(body.users[0].id, id);
  // Still redacted: the raw email never leaves the server.
  assertEquals(JSON.stringify(body).includes('alice@example.com'), false);
  assertEquals(body.users[0].email_masked, 'a***@example.com');
});

// UNRUN HERE: no Deno in the chair's environment; run by the owner with deno task test:edge
scopedEnv.test('list_users keeps the email / display-name substring search for a value that is not an id', async () => {
  const stub = makeListUsersAdminClient('admin');
  const res = await handleAdminActions(
    req({ action: 'list_users', metadata: { search: 'alice' } }, { Authorization: 'Bearer jwt' }),
    { userClient: makeUserClient({ id: 'admin1', email: 'admin@x.com' }), adminClient: stub.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals(stub.filters, [{ op: 'or', args: ['email.ilike.%alice%,display_name.ilike.%alice%'] }]);
});

// 268: a ticket's pictures. The database is asked as the staff member whether they may be seen; the links are the service's.
scopedEnv.test("a ticket's thread carries its pictures, asked under the staff member's own sign-in", async () => {
  const stub = makeAdminClient('support');
  const files = pictureStorage(['u1/a.jpg']);
  const own: string[] = [];
  // deno-lint-ignore no-explicit-any
  const userClient = (authHeader: string): any => ({
    ...makeUserClient({ id: 'staff1', email: 'staff@x.com' })(authHeader),
    rpc: (fn: string) => {
      own.push(fn);
      return Promise.resolve({ data: fn === 'list_ticket_thread' ? [{ id: 't1', body: 'words' }] : [{ message_id: 't1', name: 'u1/a.jpg' }], error: null });
    },
  });
  // deno-lint-ignore no-explicit-any
  const adminClient = (): any => ({ ...(stub.adminClient() as any), storage: files.storage });
  const res = await handleAdminActions(req({ action: 'list_ticket_thread', ticketId: 't1' }, { Authorization: 'Bearer jwt' }), { userClient, adminClient });
  assertEquals((await res.json()).events, [{ id: 't1', body: 'words', pictures: ['https://files/u1/a.jpg?token=t'] }]);
  assertEquals(own, ['list_ticket_thread', 'list_support_pictures']);
});
