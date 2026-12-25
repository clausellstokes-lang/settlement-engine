/**
 * index.test.ts — behavioural contract for engine-generate (ENGINE-1 unit 3).
 *
 * Runs the real handler with a stubbed service-role client and pins:
 *   - REPLAY: for the three cases in tests/fixtures/engine-generate-cases.json the
 *     function's settlement hashes to the bundle's own birth (birthConfig + pipeline, the
 *     same `_shared/engineBundle.js`, in this Deno process). The other link of the chain —
 *     the bundle's birth equals the IN-PROCESS birth for the same cases — is
 *     tests/build/engineBundleReplay.test.js, which reads the same fixture in Node.
 *   - the step list (ENGINE-2 unit 1): the reply carries the core's `pipelineHistory`;
 *   - the version pin: a version the server does not serve is 409 engine_version_retired
 *     carrying the served version, and generates nothing;
 *   - the rate guard: anonymous per IP and signed-in per account, 20 a minute, the 21st 429;
 *     an anonymous caller's key is `ip:` and the keyed hash of the edge-set `cf-connecting-ip`
 *     alone (a well-formed address); absent or malformed, the one shared `ip:0.0.0.0`;
 *     staff unlimited and never metered; a limiter error fails CLOSED;
 *   - after it, one token of the one bucket of everybody without an account; a signed-in caller takes none;
 *   - every metered op holds its body outside its record and toggle bags to 32 KB;
 *   - a call the rate guard refuses writes at most one cost-log row per limiter key per window;
 *   - a declared length past the whole-body cap is 413 before any byte is read; any other body
 *     is read only up to the cap;
 *   - the bot guard: 403 before any body is read or any client is made;
 *   - account_is_active for a signed-in caller: an inactive account is 403, unmetered;
 *   - townChange: the door's own answer, for the eight kinds alone, within its budget, under a count of its own.
 */
import { assert, assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';
import {
  applyTownChange,
  birthConfig,
  generateSettlementPipeline,
  getStepMeta,
  loadGenerationLawPayloads,
  regenHistoryPipeline,
  regenNPCsPipeline,
  WORKING_KINDS,
} from '../_shared/engineBundle.js';
import engineMeta from '../_shared/engineBundle.meta.json' with { type: 'json' };
import cases from '../../../tests/fixtures/engine-generate-cases.json' with { type: 'json' };

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
});

const { handleEngineGenerate, newSignedOutDoor, ENGINE_VERSION, ENGINE_GENERATE_RATE_LIMITS, TOWN_CHANGE_RATE_LIMITS, WORK_BUDGET_MS, MAX_WORKINGS, SIGNED_OUT_BUCKET } = await import('./index.ts');
const A_MINUTE = ENGINE_GENERATE_RATE_LIMITS.perMinute.max;
const REFUSED_AT_THE_LIMIT = [...Array(A_MINUTE).fill(200), 429];
const ALL_SERVED = Array(A_MINUTE + 1).fill(200);
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

const BROWSER_UA = 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/120';
/**
 * The cost log's caller_hash for '203.0.113.7' under the stub service key, read from the handler at
 * the base the bucket cure was cut from (d96fd003fa): unchanged, so the admin line still joins.
 */
const ADDR_CALLER_HASH = '75a92710625508ca';
/** The limiter's key for an anonymous caller: the prefix, `u:ip:` and 16 hex, no address. */
const HASHED_IP_KEY = /^eng[md]:u:ip:[0-9a-f]{16}$/;
/** The refusal's cost-log gate key on the same limiter: the refusing window's prefix and `r`, the same identity. */
const REFUSAL_GATE_KEY = /^eng[md]r:u:ip:[0-9a-f]{16}$/;

async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

type StubOpts = {
  users?: Record<string, string>; // jwt -> user id
  roles?: Record<string, string>; // user id -> profiles.role
  rateError?: boolean;
  dayUsed?: boolean; // the day's window of every key is over its number
  inactive?: Record<string, boolean>; // user id -> account_is_active false
  insertError?: boolean; // analytics_events insert answers an error
  sessions?: Record<string, string>; // user id -> the account's current session
  bucketEmpty?: boolean; // the bucket of everybody without an account has no token
};

/** A service-role stub: auth.getUser, profiles.role, the session table, ingest_check_rate. */
function makeAdmin(opts: StubOpts = {}) {
  const counts = new Map<string, number>();
  const rpcCalls: Array<Record<string, unknown>> = []; // ingest_check_rate only
  const activeCalls: string[] = [];
  const bucketCalls: Array<Record<string, unknown>> = []; // consume_token_bucket only
  const inserts: Array<{ table: string; row: Record<string, unknown> }> = []; // the cost log
  let made = 0;
  const client = {
    auth: {
      getUser(jwt: string) {
        const id = opts.users?.[jwt] ?? (jwt === 'jwt-own' ? 'user-own' : undefined);
        return Promise.resolve(id ? { data: { user: { id } }, error: null } : { data: { user: null }, error: { message: 'bad jwt' } });
      },
    },
    from(table: string) {
      let id = '';
      const q = {
        select() { return q; },
        eq(_c: string, v: string) { id = v; return q; },
        maybeSingle() {
          if (table === 'profiles') return Promise.resolve({ data: opts.roles?.[id] ? { role: opts.roles[id] } : null, error: null });
          if (table === 'current_account_session' && opts.sessions?.[id]) return Promise.resolve({ data: { session_id: opts.sessions[id] }, error: null });
          return Promise.resolve({ data: null, error: null });
        },
        upsert() { return Promise.resolve({ error: null }); },
        insert(row: Record<string, unknown>) {
          inserts.push({ table, row });
          return Promise.resolve({ error: opts.insertError ? { message: 'insert down' } : null });
        },
      };
      return q;
    },
    rpc(fn: string, args: Record<string, unknown> = {}) {
      if (fn === 'account_is_active') {
        activeCalls.push(String(args.p_uid));
        return Promise.resolve({ data: !opts.inactive?.[String(args.p_uid)], error: null });
      }
      if (fn === 'consume_token_bucket') {
        bucketCalls.push(args);
        return Promise.resolve({ data: { allowed: !opts.bucketEmpty }, error: null });
      }
      rpcCalls.push({ fn, ...args });
      if (opts.rateError) return Promise.resolve({ data: null, error: { message: 'limiter down' } });
      const key = String(args.p_key);
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      if (opts.dayUsed && /^engt?d:/.test(String(args.p_key))) return Promise.resolve({ data: false, error: null });
      return Promise.resolve({ data: n <= Number(args.p_max), error: null });
    },
  };
  return { rpcCalls, bucketCalls, activeCalls, inserts, adminClient: () => { made++; return client; }, made: () => made };
}

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request('https://edge.test/functions/v1/engine-generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'user-agent': BROWSER_UA, 'cf-connecting-ip': '203.0.113.7', ...headers },
    body: JSON.stringify(body),
  });
}

/** The headers of a caller signed in: every stub knows this token. derive and regenSection are an account's own. */
const OWN = { Authorization: 'Bearer jwt-own' };

scopedEnv.test('the served version is the bundle meta\'s content hash', () => {
  assertEquals(ENGINE_VERSION, engineMeta.engineVersion);
  assert(/^[0-9a-f]{16}$/.test(ENGINE_VERSION));
});

scopedEnv.test('REPLAY: three seeds — the function\'s settlement hashes to the bundle\'s own birth', async () => {
  assertEquals(cases.seeds.length, 3);
  await loadGenerationLawPayloads();
  for (const seed of cases.seeds) {
    const admin = makeAdmin();
    const res = await handleEngineGenerate(post({ seed, config: cases.config }), { adminClient: admin.adminClient });
    assertEquals(res.status, 200);
    const body = await res.json();
    assertEquals(body.engineVersion, ENGINE_VERSION);
    assert(!Number.isNaN(Date.parse(body.generatedAt)));
    // The expected side is the LOCAL birth under the STORE's own content runtime (remote-path
    // R2): the store stamps every standalone generation with the vanilla environment, and the
    // function stamps its birth with the same, so the two records are one record.
    const expected = generateSettlementPipeline(birthConfig(cases.config), null,
      { seed, customContent: {}, contentProvenance: cases.storeContentProvenance });
    assertEquals(await sha256(JSON.stringify(body.settlement)), await sha256(JSON.stringify(expected)), `seed ${seed}`);
    assertEquals(body.settlement.customContentProvenance?.environment?.environmentId, 'system:vanilla');
  }
});

scopedEnv.test('REPLAY: a config that turned custom content off is born with no stamp, as the store births it (remote-path R2)', async () => {
  await loadGenerationLawPayloads();
  const seed = cases.seeds[1];
  const config = { ...cases.config, useCustomContent: false };
  const res = await handleEngineGenerate(post({ seed, config }), { adminClient: makeAdmin().adminClient });
  assertEquals(res.status, 200);
  const body = await res.json();
  const expected = generateSettlementPipeline(birthConfig(config), null, { seed, customContent: {} });
  assertEquals(await sha256(JSON.stringify(body.settlement)), await sha256(JSON.stringify(expected)), `seed ${seed}`);
  assertEquals(body.settlement.customContentProvenance, undefined);
});

scopedEnv.test('REPLAY: the reply carries the core\'s pipelineHistory — the reveal\'s step list, one row per step (ENGINE-2 unit 1)', async () => {
  await loadGenerationLawPayloads();
  const seed = cases.seeds[0];
  const admin = makeAdmin();
  const res = await handleEngineGenerate(post({ seed, config: cases.config }), { adminClient: admin.adminClient });
  assertEquals(res.status, 200);
  const body = await res.json();
  assert(Array.isArray(body.pipelineHistory) && body.pipelineHistory.length > 0, 'a non-empty step list');
  for (const row of body.pipelineHistory) {
    assertEquals(Object.keys(row).sort(), ['id', 'summary']);
    assert(typeof row.id === 'string' && row.id.length > 0);
  }
  assertEquals(new Set(body.pipelineHistory.map((row: { id: string }) => row.id)).size, body.pipelineHistory.length);
});

scopedEnv.test('REPLAY: a pinned engineVersion equal to the served one is honoured', async () => {
  const admin = makeAdmin();
  const res = await handleEngineGenerate(
    post({ seed: cases.seeds[0], config: cases.config, engineVersion: ENGINE_VERSION }),
    { adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals((await res.json()).engineVersion, ENGINE_VERSION);
});

scopedEnv.test('409: a pinned engineVersion the server does not serve is engine_version_retired, with the served version', async () => {
  const admin = makeAdmin();
  const res = await handleEngineGenerate(
    post({ seed: 's', config: cases.config, engineVersion: '0000000000000000' }),
    { adminClient: admin.adminClient },
  );
  assertEquals(res.status, 409);
  const body = await res.json();
  assertEquals(body.error, 'engine_version_retired');
  assertEquals(body.engineVersion, ENGINE_VERSION);
  assertEquals(body.requested, '0000000000000000');
  assertEquals(body.settlement, undefined);
  assertEquals(admin.rpcCalls.length, 0); // refused before the meter
});

scopedEnv.test('rate: an anonymous IP gets 20 a minute, the 21st is 429 rate_limited', async () => {
  assertEquals(ENGINE_GENERATE_RATE_LIMITS.perMinute.max, 20);
  assertEquals(ENGINE_GENERATE_RATE_LIMITS.perDay.max, 200);
  const admin = makeAdmin();
  const statuses: number[] = [];
  for (let i = 0; i <= A_MINUTE; i++) {
    const res = await handleEngineGenerate(post({ seed: `anon-${i}`, config: { settType: 'thorp' } }), { adminClient: admin.adminClient });
    statuses.push(res.status);
    await res.body?.cancel();
  }
  assertEquals(statuses, REFUSED_AT_THE_LIMIT);
  const limiterKeys = admin.rpcCalls.map((c) => String(c.p_key)).filter((k) => !REFUSAL_GATE_KEY.test(k));
  assert(limiterKeys.every((k) => HASHED_IP_KEY.test(k)), 'anonymous traffic is keyed by the hash of the address');
  // The one refusal asked the cost-log gate once, under the same hashed identity.
  assertEquals(admin.rpcCalls.filter((c) => REFUSAL_GATE_KEY.test(String(c.p_key))).map((c) => [c.p_key, c.p_max, c.p_window_seconds]),
    [[`engmr:u:ip:${ADDR_CALLER_HASH}`, 1, 60]]);
  assert(admin.rpcCalls.every((c) => !String(c.p_key).includes('203.0.113.7')), 'no key holds the address');
  assert(admin.rpcCalls.some((c) => c.p_key === `engd:u:ip:${ADDR_CALLER_HASH}` && c.p_window_seconds === 86_400 && c.p_max === 40), 'the day: 40 for an address with no account');
});

scopedEnv.test('rate: a signed-in caller is metered per account, not per IP', async () => {
  const admin = makeAdmin({ users: { 'jwt-u1': 'user-1' }, roles: { 'user-1': 'user' } });
  const res = await handleEngineGenerate(
    post({ seed: 'acct', config: { settType: 'thorp' } }, { Authorization: 'Bearer jwt-u1' }),
    { adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  await res.body?.cancel();
  assertEquals(admin.rpcCalls.map((c) => c.p_key), ['engm:u:u:user-1', 'engd:u:u:user-1']);
  assertEquals(admin.rpcCalls.map((c) => c.p_max), [20, 200]);
  assertEquals(admin.activeCalls, ['user-1']);
});

scopedEnv.test('signed out: one bucket for everybody together; empty, it says so, and a signed-in caller is served all the same', async () => {
  const admin = makeAdmin({ users: { 'jwt-u1': 'user-1' }, bucketEmpty: true });
  const opts = { adminClient: admin.adminClient, signedOutDoor: newSignedOutDoor() };
  for (let i = 0; i < 2; i++) {
    const res = await handleEngineGenerate(post({ seed: `busy-${i}`, config: { settType: 'thorp' } }, { 'cf-connecting-ip': `203.0.113.${i + 1}` }), opts);
    assertEquals(res.status, 429);
    assertEquals(await res.json(), { error: 'signed_out_busy' });
  }
  const own = await handleEngineGenerate(post({ seed: 'own', config: { settType: 'thorp' } }, { Authorization: 'Bearer jwt-u1' }), opts);
  assertEquals(own.status, 200);
  await own.body?.cancel();
  assertEquals(admin.bucketCalls, [{ p_key: 'engine:signed-out', p_capacity: SIGNED_OUT_BUCKET.capacity, p_refill_per_sec: SIGNED_OUT_BUCKET.refillPerSec, p_cost: 1 }]);
});

scopedEnv.test('account: an inactive signed-in account is 403 and never metered; anonymous callers skip the check', async () => {
  const admin = makeAdmin({ users: { 'jwt-u2': 'user-2' }, roles: { 'user-2': 'user' }, inactive: { 'user-2': true } });
  const res = await handleEngineGenerate(
    post({ seed: 'inactive', config: { settType: 'thorp' } }, { Authorization: 'Bearer jwt-u2' }),
    { adminClient: admin.adminClient },
  );
  assertEquals(res.status, 403);
  await res.body?.cancel();
  assertEquals(admin.rpcCalls.length, 0);
  const anon = makeAdmin();
  const ok = await handleEngineGenerate(post({ seed: 'anon-active', config: { settType: 'thorp' } }), { adminClient: anon.adminClient });
  assertEquals(ok.status, 200);
  await ok.body?.cancel();
  assertEquals(anon.activeCalls, []);
});

scopedEnv.test("rate: past the day's number an address with no account is told so by its own code, an account by the limit's", async () => {
  const out = makeAdmin({ dayUsed: true });
  const signedOut = await handleEngineGenerate(post({ seed: 'day', config: { settType: 'thorp' } }), { adminClient: out.adminClient });
  assertEquals([signedOut.status, await signedOut.json()], [429, { error: 'signed_out_busy' }]);
  assertEquals(out.bucketCalls, [], 'the count of everybody together is not touched');
  assertEquals(outcomesOf(out), ['rate_limited']);
  const own = makeAdmin({ dayUsed: true });
  const account = await handleEngineGenerate(post({ seed: 'day', config: { settType: 'thorp' } }, OWN), { adminClient: own.adminClient });
  assertEquals([account.status, (await account.json()).error], [429, 'rate_limited']);
});

scopedEnv.test('rate: staff are unlimited and never metered', async () => {
  const admin = makeAdmin({ users: { 'jwt-staff': 'staff-1' }, roles: { 'staff-1': 'developer' } });
  for (let i = 0; i <= A_MINUTE + 1; i++) {
    const res = await handleEngineGenerate(
      post({ seed: `staff-${i}`, config: { settType: 'thorp' } }, { Authorization: 'Bearer jwt-staff' }),
      { adminClient: admin.adminClient },
    );
    assertEquals(res.status, 200);
    await res.body?.cancel();
  }
  assertEquals(admin.rpcCalls.length, 0);
});

scopedEnv.test('rate: a limiter error fails CLOSED (429), and a bad JWT is simply anonymous', async () => {
  const admin = makeAdmin({ rateError: true });
  const res = await handleEngineGenerate(
    post({ seed: 'x', config: { settType: 'thorp' } }, { Authorization: 'Bearer not-a-user' }),
    { adminClient: admin.adminClient },
  );
  assertEquals(res.status, 429);
  assertEquals((await res.json()).error, 'rate_limited');
  assert(/^engm:u:ip:[0-9a-f]{16}$/.test(String(admin.rpcCalls[0]?.p_key)), 'the unresolved JWT fell back to the address key');
});

/** One anonymous call more than a minute's number, each with its own headers over post()'s; the statuses and the per-minute keys. */
async function callsPastTheLimit(headersFor: (i: number) => Record<string, string>) {
  const admin = makeAdmin();
  const statuses: number[] = [];
  for (let i = 0; i <= A_MINUTE; i++) {
    const res = await handleEngineGenerate(post({ seed: `bucket-${i}`, config: { settType: 'thorp' } }, headersFor(i)), { adminClient: admin.adminClient });
    statuses.push(res.status);
    await res.body?.cancel();
  }
  const keys = [...new Set(admin.rpcCalls.map((c) => String(c.p_key)).filter((k) => k.startsWith('engm:')))];
  return { admin, statuses, keys };
}

scopedEnv.test('rate: the same cf-connecting-ip with a different x-forwarded-for and x-real-ip on every call is refused at the limit', async () => {
  const { statuses, keys } = await callsPastTheLimit((i) => ({ 'x-forwarded-for': `198.51.100.${i + 1}`, 'x-real-ip': `192.0.2.${i + 1}` }));
  assertEquals(statuses, REFUSED_AT_THE_LIMIT);
  assertEquals(keys, [`engm:u:ip:${ADDR_CALLER_HASH}`]);
});

scopedEnv.test('rate: no cf-connecting-ip, x-forwarded-for and x-real-ip varied on every call, is ONE bucket and is refused at the limit', async () => {
  const { statuses, keys } = await callsPastTheLimit((i) => ({ 'cf-connecting-ip': '', 'x-forwarded-for': `198.51.100.${i + 1}, 10.0.0.1`, 'x-real-ip': `192.0.2.${i + 1}` }));
  assertEquals(statuses, REFUSED_AT_THE_LIMIT);
  assertEquals(keys, ['engm:u:ip:0.0.0.0']);
});

scopedEnv.test('rate: a malformed cf-connecting-ip falls to the shared bucket, and the cost log counts it there', async () => {
  const malformed = ['203.0.113.300', 'not-an-address', '203.0.113.7, 198.51.100.1', '2001:db8::g', '1.2.3', '2001:db8:::7', '203.0.113.7x'];
  const { admin, statuses, keys } = await callsPastTheLimit((i) => ({ 'cf-connecting-ip': malformed[i % malformed.length], 'x-forwarded-for': `198.51.100.${i + 1}` }));
  assertEquals(statuses, REFUSED_AT_THE_LIMIT);
  assertEquals(keys, ['engm:u:ip:0.0.0.0']);
  assertEquals(new Set(admin.inserts.map((x) => (x.row.props as Record<string, unknown>).caller_hash)).size, 1);
});

scopedEnv.test('rate: no limiter key holds the address (IPv4 and IPv6); two addresses get two keys', async () => {
  const admin = makeAdmin();
  for (const addr of ['203.0.113.7', '2001:db8::7', '198.51.100.23']) {
    const res = await handleEngineGenerate(post({ seed: 'two', config: { settType: 'thorp' } }, { 'cf-connecting-ip': addr }), { adminClient: admin.adminClient });
    assertEquals(res.status, 200);
    await res.body?.cancel();
  }
  for (const c of admin.rpcCalls) {
    const key = String(c.p_key);
    assert(HASHED_IP_KEY.test(key), key);
    for (const addr of ['203.0.113.7', '2001:db8::7', '198.51.100.23']) assert(!key.includes(addr), key);
  }
  const perMinute = [...new Set(admin.rpcCalls.map((c) => String(c.p_key)).filter((k) => k.startsWith('engm:')))];
  assertEquals(perMinute.length, 3);
  assertEquals(perMinute[0], `engm:u:ip:${ADDR_CALLER_HASH}`);
});

// A CALLER WITH NO ACCOUNT IS COUNTED ONCE (ENGINE-CURE 4, unit C): an IPv4 caller by its address, as
// before; an IPv6 caller by its network, the first 64 bits, whatever form the address is written in;
// an IPv4 address written inside an IPv6 one by that IPv4 address. An absent or malformed value as before.
scopedEnv.test('rate: seven addresses of one IPv6 network, in any written form, share one bucket; together they are refused at the limit', async () => {
  const network = ['2001:db8:1:2::1', '2001:db8:1:2::2', '2001:0db8:0001:0002:0000:0000:0000:0003', '2001:DB8:1:2::4',
    '2001:db8:1:2:ffff:ffff:ffff:fffe', '2001:db8:1:2:0:0:0:6', '2001:db8:1:2::7'];
  const { admin, statuses, keys } = await callsPastTheLimit((i) => ({ 'cf-connecting-ip': network[i % network.length] }));
  assertEquals(statuses, REFUSED_AT_THE_LIMIT);
  assertEquals(keys.length, 1);
  assert(HASHED_IP_KEY.test(keys[0]), keys[0]);
  // The cost log counts the same caller, by the limiter key's own 16 hex.
  assertEquals([...new Set(admin.inserts.map((x) => (x.row.props as Record<string, unknown>).caller_hash))], [keys[0].slice(-16)]);
});

scopedEnv.test('rate: two IPv6 networks hold two buckets', async () => {
  const { statuses, keys } = await callsPastTheLimit((i) => ({ 'cf-connecting-ip': i % 2 ? `2001:db8:1:3::${i + 1}` : `2001:db8:1:2::${i + 1}` }));
  assertEquals(statuses, ALL_SERVED);
  assertEquals(keys.length, 2);
});

scopedEnv.test('rate: an IPv4 caller is counted as before, by its own address', async () => {
  const { statuses, keys } = await callsPastTheLimit((i) => ({ 'cf-connecting-ip': i % 2 ? '203.0.113.8' : '203.0.113.7' }));
  assertEquals(statuses, ALL_SERVED);
  assertEquals(keys.length, 2);
  assert(keys.includes(`engm:u:ip:${ADDR_CALLER_HASH}`));
});

scopedEnv.test('rate: an IPv4 address written inside an IPv6 one is counted with its IPv4 form', async () => {
  const forms = ['203.0.113.7', '::ffff:203.0.113.7', '::FFFF:cb00:7107', '0:0:0:0:0:ffff:203.0.113.7', '203.0.113.7', '::ffff:cb00:7107', '203.0.113.7'];
  const { statuses, keys } = await callsPastTheLimit((i) => ({ 'cf-connecting-ip': forms[i % forms.length] }));
  assertEquals(statuses, REFUSED_AT_THE_LIMIT);
  assertEquals(keys, [`engm:u:ip:${ADDR_CALLER_HASH}`]);
});

scopedEnv.test('rate: an absent or malformed value answers as before (a zone, brackets, a port among them)', async () => {
  const malformed = ['fe80::1%eth0', '[2001:db8:1:2::1]', '203.0.113.7:443', '[2001:db8:1:2::1]:443', '', '', '2001:db8:1:2::1/64'];
  const { statuses, keys } = await callsPastTheLimit((i) => ({ 'cf-connecting-ip': malformed[i % malformed.length] }));
  assertEquals(statuses, REFUSED_AT_THE_LIMIT);
  assertEquals(keys, ['engm:u:ip:0.0.0.0']);
});

scopedEnv.test('rate: the signed-in key is as it was, whatever the address headers say', async () => {
  const admin = makeAdmin({ users: { 'jwt-u1': 'user-1' }, roles: { 'user-1': 'user' } });
  const res = await handleEngineGenerate(
    post({ seed: 'acct-hdr', config: { settType: 'thorp' } }, { Authorization: 'Bearer jwt-u1', 'x-forwarded-for': '198.51.100.9' }),
    { adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  await res.body?.cancel();
  assertEquals(admin.rpcCalls.map((c) => c.p_key), ['engm:u:u:user-1', 'engd:u:u:user-1']);
});

scopedEnv.test('bot guard: an obvious bot UA is 403 before any client is made', async () => {
  const admin = makeAdmin();
  const res = await handleEngineGenerate(
    post({ seed: 'x', config: {} }, { 'user-agent': 'curl/8.0' }),
    { adminClient: admin.adminClient },
  );
  assertEquals(res.status, 403);
  await res.body?.cancel();
  assertEquals(admin.made(), 0);
  assertEquals(admin.rpcCalls.length, 0);
});

scopedEnv.test('method and shape: OPTIONS 200, GET 405, bad JSON / seed / config 400, oversize 413', async () => {
  const admin = makeAdmin();
  const opts = { adminClient: admin.adminClient };
  const url = 'https://edge.test/functions/v1/engine-generate';
  assertEquals((await handleEngineGenerate(new Request(url, { method: 'OPTIONS' }), opts)).status, 200);
  assertEquals((await handleEngineGenerate(new Request(url, { method: 'GET' }), opts)).status, 405);
  const badJson = new Request(url, { method: 'POST', headers: { 'user-agent': BROWSER_UA }, body: '{' });
  assertEquals((await handleEngineGenerate(badJson, opts)).status, 400);
  assertEquals((await handleEngineGenerate(post({ config: {} }), opts)).status, 400);
  assertEquals((await handleEngineGenerate(post({ seed: 's', config: [] }), opts)).status, 400);
  assertEquals((await handleEngineGenerate(post({ seed: 's', config: { pad: 'x'.repeat(300_000) } }), opts)).status, 413);
  assertEquals(admin.rpcCalls.length, 0);
});

scopedEnv.test('ACCOUNT: derive, regenSection and townChange answer 401 without an account, before the body is measured or metered', async () => {
  const bodies = [
    { op: 'derive', seed: 's', config: { settType: 'thorp' } },
    { op: 'regenSection', section: 'npcs', settlement: { pad: 'x'.repeat(300 * 1024) }, config: {} },
    { op: 'townChange', save: { settlement: {} }, change: { kind: 'add-crisis' }, extra: 'x'.repeat(40_000) },
    { op: 'derive', seed: 7, config: [], extra: 'x'.repeat(40_000) }, // past every later check: the account is asked first
  ];
  for (const body of bodies) {
    for (const [headers, made] of [[{}, 0], [{ Authorization: 'Basic x' }, 0], [{ Authorization: 'Bearer not-a-user' }, 1]] as Array<[Record<string, string>, number]>) {
      const admin = makeAdmin();
      const res = await handleEngineGenerate(post(body, headers), { adminClient: admin.adminClient });
      assertEquals([res.status, await res.json()], [401, { error: 'sign_in_required' }]);
      assertEquals([admin.made(), admin.rpcCalls.length, admin.bucketCalls.length, admin.inserts.length], [made, 0, 0, 0]);
    }
  }
});

// ── ENGINE-4 unit 1: the two non-birth ops ─────────────────────────────────────────────

scopedEnv.test('DERIVE: three seeds — the settlement is the bundle\'s own pipeline call with the pins, verbatim (no birthConfig)', async () => {
  await loadGenerationLawPayloads();
  for (const seed of cases.seeds) {
    const config = birthConfig(cases.config);
    const record = generateSettlementPipeline(config, null, { seed });
    // Every chooser of a step or none (the runner's rule): generatePopulation's two.
    const pins = JSON.parse(JSON.stringify({ npcs: record.npcs || [], relationships: record.relationships || [] }));
    const admin = makeAdmin();
    const res = await handleEngineGenerate(post({ op: 'derive', seed, config, pins }, OWN), { adminClient: admin.adminClient });
    assertEquals(res.status, 200);
    const body = await res.json();
    assertEquals(body.engineVersion, ENGINE_VERSION);
    assertEquals(body.pipelineHistory, undefined);
    const expected = generateSettlementPipeline(JSON.parse(JSON.stringify(config)), null, { seed, pins: JSON.parse(JSON.stringify(pins)) });
    assertEquals(await sha256(JSON.stringify(body.settlement)), await sha256(JSON.stringify(expected)), `seed ${seed}`);
    assertEquals(admin.rpcCalls.length, 2, 'derive is metered by the same two windows as generate');
  }
});

scopedEnv.test('DERIVE: a body over the generate cap (256 KB) is accepted for derive and refused 413 for generate', async () => {
  const pad = 'x'.repeat(300 * 1024);
  const admin = makeAdmin();
  const gen = await handleEngineGenerate(post({ seed: 's', config: { pad } }), { adminClient: admin.adminClient });
  assertEquals(gen.status, 413);
  assertEquals((await gen.json()).maxBytes, 256 * 1024);
  const derive = await handleEngineGenerate(post({ op: 'derive', seed: cases.seeds[0], config: cases.config, pins: { pad } }, OWN), { adminClient: makeAdmin().adminClient });
  assert(derive.status !== 413, `derive answered ${derive.status}`);
  const huge = await handleEngineGenerate(post({ op: 'derive', seed: 's', config: { pad: 'x'.repeat(2 * 1024 * 1024) } }, OWN), { adminClient: makeAdmin().adminClient });
  assertEquals(huge.status, 413);
});

scopedEnv.test('GENERATE: a wizard-sized body (the chair\'s measured 39,940-byte exclude-all) is served, not 413 (remote-path R4)', async () => {
  await loadGenerationLawPayloads();
  const toggles: Record<string, unknown> = {};
  for (let i = 0; toggles && JSON.stringify(toggles).length < 40_000; i += 1) {
    toggles[`metropolis::Economy::Institution number ${i}`] = { allow: false, require: false, forceExclude: true };
  }
  const config = { ...cases.config, _institutionToggles: toggles };
  const res = await handleEngineGenerate(post({ seed: cases.seeds[0], config }), { adminClient: makeAdmin().adminClient });
  assertEquals(res.status, 200);
});

scopedEnv.test('GENERATE: past 32 KB, only the four toggle bags are admitted — any other config is 413 before any client (remote-path FU-1)', async () => {
  const admin = makeAdmin();
  const nearbyResources: string[] = [];
  while (JSON.stringify(nearbyResources).length < 40_000) nearbyResources.push(`resource-${nearbyResources.length}`);
  const res = await handleEngineGenerate(post({ seed: 's', config: { ...cases.config, nearbyResources } }), { adminClient: admin.adminClient });
  assertEquals(res.status, 413);
  assertEquals((await res.json()).maxBytes, 32 * 1024);
  assertEquals(admin.made(), 0);
});

scopedEnv.test('DERIVE and REGEN: past 32 KB outside the record and toggle bags is 413 before the meter; the bags keep the 2 MiB cap', async () => {
  const nearbyResources: string[] = [];
  while (JSON.stringify(nearbyResources).length < 40_000) nearbyResources.push(`resource-${nearbyResources.length}`);
  const bodies = [
    { op: 'derive', seed: 's', config: { settType: 'city', nearbyResources } },
    { op: 'derive', seed: 's', config: { settType: 'city' }, pins: {}, extra: nearbyResources },
    { op: 'regenSection', section: 'npcs', settlement: {}, config: { nearbyResources } },
    { op: 'regenSection', section: 'history', settlement: {}, locks: {}, config: {}, extra: nearbyResources },
  ];
  for (const body of bodies) {
    const admin = makeAdmin();
    const res = await handleEngineGenerate(post(body, OWN), { adminClient: admin.adminClient });
    assertEquals(res.status, 413, JSON.stringify(Object.keys(body)));
    assertEquals(await res.json(), { error: 'payload_too_large', maxBytes: 32 * 1024 });
    assertEquals(admin.rpcCalls.length, 0);
  }
  const pad = 'x'.repeat(300 * 1024);
  const bagged = await handleEngineGenerate(post({ op: 'regenSection', section: 'npcs', settlement: { institutions: 5, pad }, locks: { pad }, config: {} }, OWN), { adminClient: makeAdmin().adminClient });
  assertEquals(bagged.status, 422, 'past the caps and the meter; the pass refuses the record');
  await bagged.body?.cancel();
});

scopedEnv.test('OPS: an unknown op and a non-object pins bag are refused 400', async () => {
  const admin = makeAdmin();
  const bad = await handleEngineGenerate(post({ op: 'advance', seed: 's', config: {} }), { adminClient: admin.adminClient });
  assertEquals(bad.status, 400);
  assertEquals((await bad.json()).error, 'invalid_op');
  const pins = await handleEngineGenerate(post({ op: 'derive', seed: 's', config: {}, pins: [1] }, OWN), { adminClient: admin.adminClient });
  assertEquals(pins.status, 400);
  assertEquals((await pins.json()).error, 'invalid_pins');
  assertEquals(admin.rpcCalls.length, 0, 'shape refusals reach no meter');
});

scopedEnv.test('STEPMETA: the registry rows, with no identity, no rate guard and no client', async () => {
  const admin = makeAdmin();
  const res = await handleEngineGenerate(post({ op: 'stepMeta' }), { adminClient: admin.adminClient });
  assertEquals(res.status, 200);
  const body = await res.json();
  assertEquals(body.engineVersion, ENGINE_VERSION);
  assertEquals(body.stepMeta, JSON.parse(JSON.stringify(getStepMeta())));
  assert(body.stepMeta.length > 0);
  assertEquals(admin.made(), 0);
  const pinned = await handleEngineGenerate(post({ op: 'stepMeta', engineVersion: 'old0000000000000' }), { adminClient: admin.adminClient });
  assertEquals(pinned.status, 409);
});

scopedEnv.test('REGEN: three seeds — each section\'s parts are the bundle\'s own pass over the body, verbatim, metered (ENGINE-5 unit 1)', async () => {
  await loadGenerationLawPayloads();
  for (const seed of cases.seeds) {
    const config = birthConfig(cases.config);
    const settlement = JSON.parse(JSON.stringify(generateSettlementPipeline(config, null, { seed })));
    const replay = `${seed}-regen`;
    for (const section of ['npcs', 'history']) {
      const admin = makeAdmin();
      const body = { op: 'regenSection', section, settlement, config: settlement.config, seed: replay, ...(section === 'npcs' ? { locks: {} } : {}) };
      const res = await handleEngineGenerate(post(body, OWN), { adminClient: admin.adminClient });
      assertEquals(res.status, 200);
      const reply = await res.json();
      assertEquals(reply.engineVersion, ENGINE_VERSION);
      assert(!Number.isNaN(Date.parse(reply.generatedAt)));
      const wire = JSON.parse(JSON.stringify(body));
      const expected = section === 'npcs'
        ? regenNPCsPipeline(wire.settlement, wire.config, { locks: {}, seed: replay })
        : regenHistoryPipeline(wire.settlement, wire.config, { seed: replay });
      assertEquals(await sha256(JSON.stringify(reply.parts)), await sha256(JSON.stringify(expected)), `${section} ${seed}`);
      assertEquals(reply.parts._regenSeed, replay);
      assertEquals(admin.rpcCalls.length, 2, 'regenSection is metered by the same two windows as generate');
    }
  }
});

scopedEnv.test('REGEN: no seed — the pass mints one and reports it; a record over the generate cap rides the 2 MiB cap', async () => {
  await loadGenerationLawPayloads();
  const config = birthConfig(cases.config);
  const settlement = JSON.parse(JSON.stringify(generateSettlementPipeline(config, null, { seed: cases.seeds[0] })));
  // Carried past the generate cap (256 KB) by a key the pass does not read.
  settlement._capPad = 'x'.repeat(300 * 1024);
  assert(new TextEncoder().encode(JSON.stringify(settlement)).length > 256 * 1024, 'the record is over the generate cap');
  const res = await handleEngineGenerate(post({ op: 'regenSection', section: 'history', settlement, config: settlement.config }, OWN), { adminClient: makeAdmin().adminClient });
  assertEquals(res.status, 200);
  const reply = await res.json();
  assert(typeof reply.parts._regenSeed === 'string' && reply.parts._regenSeed.length > 0, 'a minted seed');
  assert(reply.parts.history && typeof reply.parts.history === 'object');
  const huge = await handleEngineGenerate(post({ op: 'regenSection', section: 'npcs', settlement: { pad: 'x'.repeat(2 * 1024 * 1024) }, config: {} }, OWN), { adminClient: makeAdmin().adminClient });
  assertEquals(huge.status, 413);
});

scopedEnv.test('REGEN: a bad section, settlement, locks or seed is refused 400 before the meter', async () => {
  const admin = makeAdmin();
  const cases400: Array<[Record<string, unknown>, string]> = [
    [{ op: 'regenSection', section: 'economy', settlement: {}, config: {} }, 'invalid_section'],
    [{ op: 'regenSection', settlement: {}, config: {} }, 'invalid_section'],
    [{ op: 'regenSection', section: 'npcs', settlement: [1], config: {} }, 'invalid_settlement'],
    [{ op: 'regenSection', section: 'npcs', settlement: {}, config: {}, locks: [1] }, 'invalid_locks'],
    [{ op: 'regenSection', section: 'npcs', settlement: {}, config: {}, seed: '' }, 'invalid_seed'],
    [{ op: 'regenSection', section: 'npcs', settlement: {} }, 'invalid_config'],
  ];
  for (const [body, error] of cases400) {
    const res = await handleEngineGenerate(post(body, OWN), { adminClient: admin.adminClient });
    assertEquals(res.status, 400, JSON.stringify(body));
    assertEquals((await res.json()).error, error);
  }
  assertEquals(admin.rpcCalls.length, 0, 'shape refusals reach no meter');
});

scopedEnv.test('COST LOG: one engine_generate row per metered call — op, outcome, duration, version, a keyed caller hash, no IP (ENGINE-5 unit 4)', async () => {
  await loadGenerationLawPayloads();
  const admin = makeAdmin();
  const res = await handleEngineGenerate(post({ seed: cases.seeds[0], config: cases.config }), { adminClient: admin.adminClient });
  assertEquals(res.status, 200);
  assertEquals(admin.inserts.length, 1);
  const { table, row } = admin.inserts[0];
  assertEquals(table, 'analytics_events');
  assertEquals(row.event, 'engine_generate');
  assertEquals(row.actor_id, null);
  assertEquals(row.consent_tier, 'product');
  const props = row.props as Record<string, unknown>;
  assertEquals(props.op, 'generate');
  assertEquals(props.outcome, 'ok');
  assertEquals(props.engine_version, ENGINE_VERSION);
  assertEquals(props.caller, 'ip');
  assertEquals(props.staff, false);
  assert(typeof props.duration_ms === 'number' && props.duration_ms >= 0);
  assert(/^[0-9a-f]{16}$/.test(String(props.caller_hash)), 'a 16-hex keyed hash');
  assert(!JSON.stringify(row).includes('203.0.113.7'), 'the IP is never stored');
  // The same caller hashes the same; an account hashes apart from its IP.
  const again = makeAdmin({ users: { jwt1: 'user-1' } });
  await handleEngineGenerate(post({ seed: cases.seeds[0], config: cases.config }), { adminClient: admin.adminClient });
  await handleEngineGenerate(post({ op: 'derive', seed: cases.seeds[0], config: cases.config }, { Authorization: 'Bearer jwt1' }), { adminClient: again.adminClient });
  const second = admin.inserts[1].row.props as Record<string, unknown>;
  const account = again.inserts[0].row.props as Record<string, unknown>;
  assertEquals(second.caller_hash, props.caller_hash);
  assertEquals(account.op, 'derive');
  assertEquals(account.caller, 'account');
  assert(account.caller_hash !== props.caller_hash);
  assert(!JSON.stringify(again.inserts[0].row).includes('user-1'), 'the account id is never stored');
});

scopedEnv.test('COST LOG: rate_limited, refused (inactive) and failed are logged; stepMeta and shape refusals are not; a log failure never changes the reply', async () => {
  const limited = makeAdmin();
  for (let i = 0; i <= A_MINUTE; i++) await handleEngineGenerate(post({ op: 'derive', seed: 's', config: {} }, OWN), { adminClient: limited.adminClient });
  assertEquals(limited.inserts.at(-1)?.row.props && (limited.inserts.at(-1)!.row.props as Record<string, unknown>).outcome, 'rate_limited');
  assertEquals(limited.inserts.length, A_MINUTE + 1);
  const inactive = makeAdmin({ users: { jwtX: 'user-x' }, inactive: { 'user-x': true } });
  const r403 = await handleEngineGenerate(post({ seed: 's', config: {} }, { Authorization: 'Bearer jwtX' }), { adminClient: inactive.adminClient });
  assertEquals(r403.status, 403);
  assertEquals((inactive.inserts[0].row.props as Record<string, unknown>).outcome, 'refused');
  const failing = makeAdmin();
  const r422 = await handleEngineGenerate(post({ op: 'regenSection', section: 'npcs', settlement: { institutions: 5 }, config: {} }, OWN), { adminClient: failing.adminClient });
  assertEquals(r422.status, 422);
  assertEquals((failing.inserts[0].row.props as Record<string, unknown>).outcome, 'failed');
  assertEquals((failing.inserts[0].row.props as Record<string, unknown>).op, 'regenSection');
  const quiet = makeAdmin();
  await handleEngineGenerate(post({ op: 'stepMeta' }), { adminClient: quiet.adminClient });
  await handleEngineGenerate(post({ op: 'derive', seed: '', config: {} }, OWN), { adminClient: quiet.adminClient });
  assertEquals(quiet.inserts.length, 0);
  await loadGenerationLawPayloads();
  const broken = makeAdmin({ insertError: true });
  const ok = await handleEngineGenerate(post({ seed: cases.seeds[0], config: cases.config }), { adminClient: broken.adminClient });
  assertEquals(ok.status, 200);
  assert((await ok.json()).settlement, 'the town still answers');
});

// ── The sixteenth chair's rulings on parts B and C (2026-12-06) ─────────────────────────

/** `n` generate calls from one address through one stub; their statuses. */
async function generateCalls(admin: ReturnType<typeof makeAdmin>, ip: string, n: number) {
  const statuses: number[] = [];
  for (let i = 0; i < n; i++) {
    const res = await handleEngineGenerate(post({ seed: 's', config: { settType: 'thorp' } }, { 'cf-connecting-ip': ip }), { adminClient: admin.adminClient });
    statuses.push(res.status);
    await res.body?.cancel();
  }
  return statuses;
}
const outcomesOf = (admin: ReturnType<typeof makeAdmin>) => admin.inserts.map((x) => (x.row.props as Record<string, unknown>).outcome);

scopedEnv.test('COST LOG: a refused call writes at most one row per limiter key per limiter window; a second key its own; allowed calls as before', async () => {
  const admin = makeAdmin();
  const statuses = await generateCalls(admin, '203.0.113.7', A_MINUTE + 20);
  assertEquals(statuses, [...Array(A_MINUTE).fill(200), ...Array(20).fill(429)]);
  assertEquals(outcomesOf(admin), [...Array(A_MINUTE).fill('ok'), 'rate_limited']);
  await generateCalls(admin, '198.51.100.23', A_MINUTE + 4);
  const limited = admin.inserts.filter((x) => (x.row.props as Record<string, unknown>).outcome === 'rate_limited');
  assertEquals(limited.length, 2);
  assertEquals(new Set(limited.map((x) => (x.row.props as Record<string, unknown>).caller_hash)).size, 2);
  assertEquals(outcomesOf(admin).filter((o) => o === 'ok').length, 2 * A_MINUTE);
});

scopedEnv.test('COST LOG: a limiter that errors answers 429 every time and writes no row', async () => {
  const admin = makeAdmin({ rateError: true });
  assertEquals(await generateCalls(admin, '203.0.113.7', 4), [429, 429, 429, 429]);
  assertEquals(admin.inserts.length, 0);
});

const WHOLE_CAP = 2 * 1024 * 1024;
const PIECE = 64 * 1024;

/** A request whose body is `bytes`, served in PIECE chunks, counting what the reader pulls. */
function streamedPost(bytes: Uint8Array, headers: Record<string, string> = {}) {
  const seen = { pulled: 0, done: false };
  let at = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (at >= bytes.length) { seen.done = true; controller.close(); return; }
      const piece = bytes.subarray(at, at + PIECE);
      at += piece.length;
      seen.pulled += piece.length;
      controller.enqueue(piece);
    },
  }, { highWaterMark: 0 });
  const init: RequestInit & { duplex?: string } = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'user-agent': BROWSER_UA, 'cf-connecting-ip': '203.0.113.7', ...OWN, ...headers },
    body,
    duplex: 'half',
  };
  return { req: new Request('https://edge.test/functions/v1/engine-generate', init), seen };
}

/** A derive body of about `size` bytes, its pins bag padded. */
function deriveBytes(size: number): Uint8Array {
  const head = '{"op":"derive","seed":"s","config":{"settType":"thorp"},"pins":{"pad":"';
  const tail = '"}}';
  return new TextEncoder().encode(head + 'x'.repeat(Math.max(0, size - head.length - tail.length)) + tail);
}

scopedEnv.test('BODY: a declared content-length past the whole-body cap is 413 before any byte is read', async () => {
  const admin = makeAdmin();
  const bytes = deriveBytes(2 * WHOLE_CAP);
  const { req, seen } = streamedPost(bytes, { 'content-length': String(bytes.length) });
  const res = await handleEngineGenerate(req, { adminClient: admin.adminClient });
  assertEquals(res.status, 413);
  assertEquals(await res.json(), { error: 'payload_too_large', maxBytes: WHOLE_CAP });
  assertEquals(seen.pulled, 0);
  assertEquals(admin.made(), 0);
});

scopedEnv.test('BODY: no content-length, or one the body does not match, is read only until the cap is passed, then 413', async () => {
  for (const headers of [{}, { 'content-length': '1024' }]) {
    const admin = makeAdmin();
    const { req, seen } = streamedPost(deriveBytes(4 * WHOLE_CAP), headers);
    const res = await handleEngineGenerate(req, { adminClient: admin.adminClient });
    assertEquals(res.status, 413, JSON.stringify(headers));
    assertEquals(await res.json(), { error: 'payload_too_large', maxBytes: WHOLE_CAP });
    assert(seen.pulled <= WHOLE_CAP + PIECE, `read ${seen.pulled} bytes`);
    assertEquals(seen.done, false);
    assertEquals(admin.made(), 0);
  }
});

scopedEnv.test('BODY: an honest body is served as today (a matching content-length; a streamed body under the cap)', async () => {
  const plain = new TextEncoder().encode(JSON.stringify({ op: 'derive', seed: 's', config: { settType: 'thorp' } }));
  const declared = streamedPost(plain, { 'content-length': String(plain.length) });
  const first = await handleEngineGenerate(declared.req, { adminClient: makeAdmin().adminClient });
  assertEquals(first.status, 200);
  await first.body?.cancel();
  const big = deriveBytes(WHOLE_CAP - 64);
  const open = streamedPost(big);
  const second = await handleEngineGenerate(open.req, { adminClient: makeAdmin().adminClient });
  assertEquals(second.status, 200);
  await second.body?.cancel();
  assertEquals(open.seen.pulled, big.length);
});

// ── EDIT SERVICE: the twelve kinds of change that work a settlement over ─────────────────

/** One settlement of the cases, as a saved row holds it. */
async function savedTown(): Promise<Record<string, unknown>> {
  await loadGenerationLawPayloads();
  return JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig(cases.config), null, { seed: cases.seeds[0] })));
}
/** A crisis the settlement does not face, and how often the door works the settlement over for it. */
const CRISIS = { kind: 'add-crisis', type: 'famine' };
const WORKINGS_OF_CRISIS = 3;
/** A change the door refuses before any working. */
const REFUSED = { kind: 'remove-export', label: 'nothing of the kind' };
const roundTrip = (v: unknown) => JSON.parse(JSON.stringify(v));
const townChange = (over: Record<string, unknown> = {}) => ({ op: 'townChange', save: { settlement: { economicState: {} } }, change: REFUSED, ...over });
/** A clock that gives these times, one a call, the last one for ever. */
const clockOf = (...times: number[]) => () => (times.length > 1 ? times.shift()! : times[0]);

scopedEnv.test('TOWN CHANGE: the answer is the door\'s own, one cost row with its op, under a count of its own', async () => {
  const settlement = await savedTown();
  const own = applyTownChange({ settlement }, CRISIS);
  assert(own.ok, 'positive control: the door takes the change');
  const admin = makeAdmin();
  const res = await handleEngineGenerate(post(townChange({ save: { settlement }, change: CRISIS }), OWN), { adminClient: admin.adminClient, clock: () => 0 });
  assertEquals(res.status, 200);
  assertEquals(await res.json(), roundTrip({ ok: true, settlement: own.town.settlement, delta: own.delta, left: own.left, engineVersion: ENGINE_VERSION }));
  assertEquals(admin.inserts.length, 1);
  const props = admin.inserts[0].row.props as Record<string, unknown>;
  assertEquals([props.op, props.outcome, props.caller], ['townChange', 'ok', 'account']);
  assert(!JSON.stringify(admin.inserts[0].row).includes(String(settlement.name)), 'nothing of the settlement is kept');
  assertEquals(admin.rpcCalls.map((c) => [c.p_key, c.p_max, c.p_window_seconds]), [['engtm:u:u:user-own', 90, 60], ['engtd:u:u:user-own', 1000, 86_400]]);
  assertEquals(admin.bucketCalls.length, 0);
});

scopedEnv.test('TOWN CHANGE: a refusal of the door is its answer, and a kind that throws is one too, logged as failed', async () => {
  const admin = makeAdmin();
  const res = await handleEngineGenerate(post(townChange(), OWN), { adminClient: admin.adminClient });
  assertEquals([res.status, await res.json()], [200, { ok: false, code: 'good_not_held', engineVersion: ENGINE_VERSION }]);
  const canon = await handleEngineGenerate(post(townChange({ save: { settlement: {}, phase: 'canon' } }), OWN), { adminClient: admin.adminClient });
  assertEquals(await canon.json(), { ok: false, code: 'canon_locked', engineVersion: ENGINE_VERSION });
  const threw = await handleEngineGenerate(post(townChange({ save: { settlement: { id: 'x', npcs: 5 } }, change: { kind: 'add-crisis', type: 'famine' } }), OWN), { adminClient: admin.adminClient });
  const reply = await threw.json();
  assertEquals([threw.status, reply.ok, reply.code, typeof reply.detail], [200, false, 'kind_failed', 'string']);
  assertEquals(outcomesOf(admin), ['ok', 'ok', 'failed']);
});

scopedEnv.test('TOWN CHANGE: one more working only within the budget; what was made goes back, and the same body with it goes on to the same answer', async () => {
  const settlement = await savedTown();
  const body = townChange({ save: { settlement }, change: CRISIS });
  const whole = await (await handleEngineGenerate(post(body, OWN), { adminClient: makeAdmin().adminClient, clock: () => 0 })).json();
  assertEquals(whole.ok, true);
  // the clock is read as the work begins and before each working
  const half = WORK_BUDGET_MS / 2;
  const within = await (await handleEngineGenerate(post(body, OWN), { adminClient: makeAdmin().adminClient, clock: clockOf(0, 0, half) })).json();
  assertEquals(within, whole, 'the time gone and the last working again are the whole budget: one more is begun');
  const admin = makeAdmin();
  const short = await (await handleEngineGenerate(post(body, OWN), { adminClient: admin.adminClient, clock: clockOf(0, 0, half + 1) })).json();
  assertEquals([Object.keys(short), short.more.length], [['more', 'engineVersion'], 1]);
  assertEquals(outcomesOf(admin), ['ok']);
  // the first working of a request is always made, so every request brings the answer nearer by one
  let on = short;
  let asked = 1;
  while (on.more && asked < MAX_WORKINGS) {
    const made: number = on.more.length;
    on = await (await handleEngineGenerate(post({ ...body, workings: on.more }, OWN), { adminClient: admin.adminClient, clock: clockOf(0, 0, 1e9) })).json();
    asked++;
    if (on.more) assertEquals(on.more.length, made + 1, 'the first working of a request is always made');
  }
  assertEquals([on, asked], [whole, WORKINGS_OF_CRISIS], 'one working a request, and the same answer at the end');
  assertEquals(admin.inserts.length, asked, 'each request is one of the count and one row');
});

scopedEnv.test('TOWN CHANGE: any other kind and any other shape is 400, before a meter', async () => {
  const admin = makeAdmin();
  for (const [over, error] of [
    [{ change: { kind: 'remove-person', id: '1' } }, 'invalid_change'], [{ change: { kind: 'rename-powers' } }, 'invalid_change'],
    [{ change: { kind: 'toString' } }, 'invalid_change'], [{ change: undefined }, 'invalid_change'], [{ change: [REFUSED] }, 'invalid_change'],
    [{ save: undefined }, 'invalid_settlement'], [{ save: { settlement: [1] } }, 'invalid_settlement'],
    [{ workings: {} }, 'invalid_workings'], [{ workings: [1] }, 'invalid_workings'], [{ workings: Array(MAX_WORKINGS + 1).fill({}) }, 'invalid_workings'],
    [{ engineVersion: 7 }, 'invalid_engine_version'],
  ] as Array<[Record<string, unknown>, string]>) {
    const res = await handleEngineGenerate(post(townChange(over), OWN), { adminClient: admin.adminClient });
    assertEquals([res.status, (await res.json()).error], [400, error], JSON.stringify(over));
  }
  assertEquals([admin.rpcCalls.length, admin.inserts.length], [0, 0]);
  // the longest book is read: twenty for the longest ladder of the catalogue
  const most = await handleEngineGenerate(post(townChange({ workings: Array(MAX_WORKINGS).fill({}) }), OWN), { adminClient: admin.adminClient });
  assertEquals([MAX_WORKINGS, most.status], [24, 200]);
  assertEquals([...WORKING_KINDS].sort(), ['add-crisis', 'add-export', 'add-import', 'add-institution', 'change-place', 'change-resource', 'choose-government', 'choose-ruler', 'remove-crisis', 'remove-export', 'remove-import', 'remove-institution']);
});

scopedEnv.test('TOWN CHANGE: a place and a resource outside their lists and limits are 400 with their own code, before a meter; one inside them is worked', async () => {
  const admin = makeAdmin();
  const place = (over: Record<string, unknown>) => ({ change: { kind: 'change-place', ...over } });
  for (const [over, code] of [
    [place({ size: 'capital', population: 900 }), 'bad_place'], [place({ terrain: 'moon' }), 'bad_place'], [place({ route: 'toString' }), 'bad_place'],
    [place({ threat: ['frontier'] }), 'bad_place'], [place({ terrain: 'plains', resources: 'all' }), 'bad_place'],
    [place({ size: 'hamlet' }), 'bad_population'], [place({ population: 60 }), 'bad_population'], [place({ size: 'hamlet', population: 60_000 }), 'bad_population'],
    [place({ size: 'hamlet', population: 60.5 }), 'bad_population'], [place({ size: 'hamlet', population: '60' }), 'bad_population'],
    [place({}), 'nothing_changed'],
    [{ change: { kind: 'change-resource', key: 'unobtainium', state: 'there' } }, 'bad_resource'],
    [{ change: { kind: 'change-resource', key: '__proto__', state: 'there' } }, 'bad_resource'],
    [{ change: { kind: 'change-resource', key: 'iron_deposits', state: 'plenty' } }, 'bad_resource'],
  ] as Array<[Record<string, unknown>, string]>) {
    const res = await handleEngineGenerate(post(townChange(over), OWN), { adminClient: admin.adminClient });
    assertEquals([res.status, await res.json()], [400, { error: 'invalid_change', code }], JSON.stringify(over));
  }
  assertEquals([admin.rpcCalls.length, admin.inserts.length], [0, 0]);
  const settlement = await savedTown();
  const change = { kind: 'change-resource', key: 'iron_deposits', state: (settlement.config as { nearbyResources?: string[] }).nearbyResources?.includes('iron_deposits') ? 'none' : 'there' };
  const own = applyTownChange({ settlement }, change);
  const res = await handleEngineGenerate(post(townChange({ save: { settlement }, change }), OWN), { adminClient: admin.adminClient, clock: () => 0 });
  const reply = await res.json();
  assertEquals([res.status, reply.ok, reply.code], [200, own.ok, own.ok ? undefined : own.code]);
  if (own.ok) assertEquals(reply.settlement, roundTrip(own.town.settlement));
});

scopedEnv.test('TOWN CHANGE: the measure: the saved row and the workings are its bags, everything else is held to 32 KB, the whole to 2 MiB', async () => {
  const pad = 'x'.repeat(300 * 1024);
  const send = (over: Record<string, unknown>) => handleEngineGenerate(post(townChange(over), OWN), { adminClient: makeAdmin().adminClient });
  const small = { error: 'payload_too_large', maxBytes: 32 * 1024 };
  for (const over of [{ extra: pad }, { change: { ...REFUSED, pad } }, { config: { _institutionToggles: { pad } } }]) {
    const res = await send(over);
    assertEquals([res.status, await res.json()], [413, small], Object.keys(over)[0]);
  }
  const bagged = await send({ save: { settlement: { economicState: {}, pad }, dossier_edits: [{ part: pad }] }, workings: [{ pad }] });
  assertEquals([bagged.status, (await bagged.json()).code], [200, 'good_not_held']);
  const lists = await send({ workings: [{ rows: Array(701).fill({}) }] });
  assertEquals([lists.status, await lists.json()], [413, { error: 'payload_too_large', maxEntries: 700 }]);
  const whole = await send({ save: { settlement: { pad: 'x'.repeat(2 * 1024 * 1024) } } });
  assertEquals([whole.status, await whole.json()], [413, { error: 'payload_too_large', maxBytes: 2 * 1024 * 1024 }]);
});

scopedEnv.test('TOWN CHANGE: the order: the account, the measure, the version, the session, the account that is not active, the count', async () => {
  const jwt = (sid: string) => `h.${btoa(JSON.stringify({ session_id: sid }))}.s`;
  const old = jwt('old');
  const opts = { users: { [old]: 'user-x' }, sessions: { 'user-x': 'new' } as Record<string, string>, inactive: { 'user-x': true } as Record<string, boolean>, rateError: true };
  const extra = 'x'.repeat(40_000);
  // each fault alone past the ones before it: the body that is wrong in every way is answered by the first
  const wrong = { extra, engineVersion: 'old0000000000000' };
  const ask = async (body: Record<string, unknown>, token: string, admin = makeAdmin(opts)) => {
    const res = await handleEngineGenerate(post(townChange(body), { Authorization: `Bearer ${token}` }), { adminClient: admin.adminClient });
    return [res.status, (await res.json()).error, admin.rpcCalls.length > 0];
  };
  assertEquals(await ask(wrong, 'nobody'), [401, 'sign_in_required', false]);
  assertEquals(await ask(wrong, old), [413, 'payload_too_large', false]);
  assertEquals(await ask({ engineVersion: wrong.engineVersion }, old), [409, 'engine_version_retired', false]);
  assertEquals(await ask({}, old), [401, 'session_superseded', false]);
  assertEquals(await ask({}, old, makeAdmin({ ...opts, sessions: {} })), [403, 'Account is not active', false]);
  assertEquals(await ask({}, old, makeAdmin({ ...opts, sessions: {}, inactive: {} })), [429, 'rate_limited', true]);
  const bot = makeAdmin();
  const res = await handleEngineGenerate(post(townChange(), { ...OWN, 'user-agent': 'curl/8.0' }), { adminClient: bot.adminClient });
  assertEquals([res.status, bot.made()], [403, 0]);
  await res.body?.cancel();
});

scopedEnv.test('TOWN CHANGE: 90 a minute and 1,000 a day for one account, staff without a count, and the count of forgings is never touched', async () => {
  const admin = makeAdmin();
  const statuses: number[] = [];
  for (let i = 0; i <= TOWN_CHANGE_RATE_LIMITS.perMinute.max + 1; i++) {
    const res = await handleEngineGenerate(post(townChange(), OWN), { adminClient: admin.adminClient });
    statuses.push(res.status);
    if (res.status === 429) assertEquals(await res.json(), { error: 'rate_limited', limits: roundTrip(TOWN_CHANGE_RATE_LIMITS) });
    else await res.body?.cancel();
  }
  assertEquals(statuses, [...Array(90).fill(200), 429, 429]);
  assertEquals(outcomesOf(admin), [...Array(90).fill('ok'), 'rate_limited'], 'one row for a window that refuses');
  assertEquals([...new Set(admin.rpcCalls.map((c) => String(c.p_key).split(':')[0]))].sort(), ['engtd', 'engtm', 'engtmr']);
  const day = await handleEngineGenerate(post(townChange(), OWN), { adminClient: makeAdmin({ dayUsed: true }).adminClient });
  assertEquals([day.status, (await day.json()).limits.perDay.max], [429, 1000]);
  const staff = makeAdmin({ users: { 'jwt-staff': 'staff-1' }, roles: { 'staff-1': 'admin' } });
  for (let i = 0; i < 95; i++) {
    const res = await handleEngineGenerate(post(townChange(), { Authorization: 'Bearer jwt-staff' }), { adminClient: staff.adminClient });
    assertEquals(res.status, 200);
    await res.body?.cancel();
  }
  assertEquals(staff.rpcCalls.length, 0);
});
