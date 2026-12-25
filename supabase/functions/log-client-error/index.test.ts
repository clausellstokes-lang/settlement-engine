/**
 * index.test.ts — execution test for the anonymous client-error sink.
 *
 * Runs the real handler with an injected admin stub and pins the trust boundary:
 * method gate, bot rejection, the body's cap, payload length-bounding, address hashing
 * (no raw address), the count of each address (sixty a minute, three hundred a day), and
 * insert shape. No live Supabase.
 */
import { assertEquals, assertStringIncludes } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  ANALYTICS_HASH_PEPPER: 'test_pepper',
});

const { handleLogClientError } = await import('./index.ts');
const { plainSeed } = await import('./plainSeed.ts');
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

/**
 * Admin stub. `ingest_check_rate` counts each key atomically, as the database does (036);
 * insert(row) records the row. `rate` puts one answer in place of the count.
 */
function makeAdmin(rate?: () => Promise<{ data: unknown; error: unknown }>) {
  const inserts: Array<Record<string, unknown>> = [];
  const counts = new Map<string, number>();
  const rpcCalls: Array<{ key: string; max: number; seconds: number }> = [];
  let made = 0;
  const later = () => new Promise((r) => setTimeout(r, 0));
  const client = {
    async rpc(_fn: string, args: Record<string, unknown>) {
      const key = String(args.p_key);
      rpcCalls.push({ key, max: Number(args.p_max), seconds: Number(args.p_window_seconds) });
      if (rate) return await rate();
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      await later();
      return { data: n <= Number(args.p_max), error: null };
    },
    from() {
      return {
        async insert(row: Record<string, unknown>) { await later(); inserts.push(row); return { error: null }; },
      };
    },
    // deno-lint-ignore no-explicit-any
  } as any;
  return { inserts, counts, rpcCalls, made: () => made, adminClient: () => { made++; return client; } };
}

const BROWSER_UA = 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/120';
const post = (body: unknown, ua = BROWSER_UA, headers: Record<string, string> = {}) =>
  new Request('https://edge/log-client-error', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'user-agent': ua, 'cf-connecting-ip': '203.0.113.7', ...headers },
    body: JSON.stringify(body),
  });

scopedEnv.test('OPTIONS preflight returns 200 with no body', async () => {
  const res = await handleLogClientError(
    new Request('https://edge/log-client-error', { method: 'OPTIONS' }),
    { adminClient: makeAdmin().adminClient },
  );
  assertEquals(res.status, 200);
});

scopedEnv.test('non-POST is rejected 405', async () => {
  const res = await handleLogClientError(
    new Request('https://edge/log-client-error', { method: 'GET' }),
    { adminClient: makeAdmin().adminClient },
  );
  assertEquals(res.status, 405);
});

scopedEnv.test('an obvious bot UA is rejected 403 and never inserts', async () => {
  const admin = makeAdmin();
  const res = await handleLogClientError(
    post({ message: 'x' }, 'curl/8.0'),
    { adminClient: admin.adminClient },
  );
  assertEquals(res.status, 403);
  assertEquals(admin.inserts.length, 0);
});

scopedEnv.test('a valid report is bounded, IP-hashed, and inserted', async () => {
  const admin = makeAdmin();
  const res = await handleLogClientError(
    post({
      kind: 'window.error',
      message: 'M'.repeat(5000),         // over the 1000 cap
      stack: 'S'.repeat(9000),           // over the 4000 cap
      url: 'https://app/x',
      release: 'v1.2.3',
    }),
    { adminClient: admin.adminClient },
  );
  assertEquals(res.status, 200);
  assertEquals(admin.inserts.length, 1);
  const row = admin.inserts[0];
  assertEquals((row.message as string).length, 1000);   // bounded
  assertEquals((row.stack as string).length, 4000);     // bounded
  assertEquals(row.kind, 'window.error');
  assertEquals(row.release, 'v1.2.3');
  // IP is hashed, never raw, and never echoes the pepper.
  assertEquals(typeof row.ip_hash, 'string');
  assertEquals((row.ip_hash as string).length, 64);     // sha256 hex
});

const deny = () => Promise.resolve({ data: false, error: null });

scopedEnv.test('over the address\'s count returns 202 and does NOT insert', async () => {
  const admin = makeAdmin(deny);
  const res = await handleLogClientError(post({ message: 'flood' }), { adminClient: admin.adminClient });
  assertEquals(res.status, 202);
  assertEquals(admin.inserts.length, 0);
  assertStringIncludes(await res.text(), 'throttled');
});

// ── Limiter failure = FAIL CLOSED ─────────────────────────────────────────────
// On a limiter error (returned or thrown) the report is dropped with the same 202
// accepted-but-not-stored as one over the count.

scopedEnv.test('a limiter error (returned) drops the report — 202, no insert (fail closed)', async () => {
  const admin = makeAdmin(() => Promise.resolve({ data: null, error: { message: 'count hiccup' } }));
  const res = await handleLogClientError(post({ message: 'real crash' }), { adminClient: admin.adminClient });
  assertEquals(res.status, 202);
  assertEquals(admin.inserts.length, 0);
  assertStringIncludes(await res.text(), 'throttled');
});

scopedEnv.test('a limiter error (thrown) drops the report — 202, no insert (fail closed)', async () => {
  const admin = makeAdmin(() => Promise.reject(new Error('network down')));
  const res = await handleLogClientError(post({ message: 'real crash' }), { adminClient: admin.adminClient });
  assertEquals(res.status, 202);
  assertEquals(admin.inserts.length, 0);
});

// ── The count of each address ─────────────────────────────────────────────────

/** `n` reports; the statuses answered, in a tally. */
async function send(admin: ReturnType<typeof makeAdmin>, n: number, headersFor: (i: number) => Record<string, string> = () => ({})) {
  const replies = await Promise.all(Array.from({ length: n }, (_, i) =>
    handleLogClientError(post({ message: `m${i}` }, BROWSER_UA, headersFor(i)), { adminClient: admin.adminClient })));
  const tally: Record<number, number> = {};
  for (const r of replies) { tally[r.status] = (tally[r.status] ?? 0) + 1; await r.text(); }
  return tally;
}

scopedEnv.test('one address stores sixty reports a minute', async () => {
  const admin = makeAdmin();
  assertEquals(await send(admin, 90), { 200: 60, 202: 30 });
  assertEquals(admin.inserts.length, 60);
});

scopedEnv.test('one address stores three hundred reports a day', async () => {
  const admin = makeAdmin();
  for (let minute = 0; minute < 6; minute++) {
    await send(admin, 60);
    // The next minute: the minute's window opens again, the day's stands.
    for (const call of admin.rpcCalls) if (call.seconds === 60) admin.counts.delete(call.key);
  }
  assertEquals(admin.inserts.length, 300);
  assertEquals(new Set(admin.rpcCalls.map((c) => `${c.max}/${c.seconds}`)), new Set(['60/60', '300/86400']));
});

scopedEnv.test('an address is counted by the edge\'s own header, an IPv6 one by its network', async () => {
  const same = makeAdmin();
  await send(same, 70, (i) => ({ 'x-forwarded-for': `198.51.100.${i}`, 'x-real-ip': `192.0.2.${i}` }));
  assertEquals(same.inserts.length, 60);
  const shared = makeAdmin();
  await send(shared, 70, (i) => ({ 'cf-connecting-ip': '', 'x-forwarded-for': `198.51.100.${i}` }));
  assertEquals(shared.inserts.length, 60);
  const network = makeAdmin();
  await send(network, 70, (i) => ({ 'cf-connecting-ip': `2001:db8:1:2::${(i + 1).toString(16)}` }));
  assertEquals(network.inserts.length, 60);
  const two = makeAdmin();
  await send(two, 70, (i) => ({ 'cf-connecting-ip': `203.0.113.${i % 2}` }));
  assertEquals(two.inserts.length, 70);
});

scopedEnv.test('no key of the count holds the address; the stored hash is of the address as counted', async () => {
  const admin = makeAdmin();
  await send(admin, 1);
  assertEquals(admin.rpcCalls.length, 2);
  for (const { key } of admin.rpcCalls) assertEquals(/^lce[md]:u:ip:[0-9a-f]{64}$/.test(key), true, key);
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('203.0.113.7|test_pepper'));
  assertEquals(admin.inserts[0].ip_hash, Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, '0')).join(''));
});

scopedEnv.test('each text is stored whole: no NUL, no half of a letter', async () => {
  const admin = makeAdmin();
  const res = await handleLogClientError(post({
    kind: 'k\u0000ind',
    message: `${'m'.repeat(999)}\u{1F5FA}`,
    stack: `${'s'.repeat(3999)}\u{1F5FA}`,
    componentStack: `\u0000${'c'.repeat(3998)}\u{1F5FA}`,
    url: 'a\ud83db',
  }), { adminClient: admin.adminClient });
  assertEquals(res.status, 200);
  const row = admin.inserts[0];
  assertEquals(row.kind, 'kind');
  assertEquals(row.message, 'm'.repeat(999));
  assertEquals(row.stack, 's'.repeat(3999));
  assertEquals(row.component_stack, `${'c'.repeat(3998)}\u{1F5FA}`);
  assertEquals(row.url, 'a\ufffdb');
});

// ── The body's cap ────────────────────────────────────────────────────────────

scopedEnv.test('a body past 64 KB is 413 before any client is made', async () => {
  const admin = makeAdmin();
  const res = await handleLogClientError(post({ message: 'M'.repeat(64 * 1024) }), { adminClient: admin.adminClient });
  assertEquals(res.status, 413);
  assertEquals(admin.made(), 0);
  // No declared length: read only until the cap is passed.
  let sent = 0;
  const endless = new ReadableStream<Uint8Array>({
    pull(c) { sent += 16 * 1024; if (sent > 8 * 1024 * 1024) c.close(); else c.enqueue(new Uint8Array(16 * 1024).fill(32)); },
  });
  const streamed = await handleLogClientError(new Request('https://edge/log-client-error', {
    method: 'POST', headers: { 'user-agent': BROWSER_UA }, body: endless,
  }), { adminClient: admin.adminClient });
  assertEquals(streamed.status, 413);
  assertEquals(sent <= 128 * 1024, true, `read ${sent}`);
  assertEquals(admin.made(), 0);
});

scopedEnv.test('malformed JSON is rejected 400', async () => {
  const res = await handleLogClientError(
    new Request('https://edge/log-client-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'user-agent': 'Mozilla/5.0 Chrome/120' },
      body: '{not json',
    }),
    { adminClient: makeAdmin().adminClient },
  );
  assertEquals(res.status, 400);
});

scopedEnv.test("a report's visit, page, browser and seed are stored", async () => {
  const admin = makeAdmin();
  const visit = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
  await handleLogClientError(post({
    message: 'm', sessionId: visit, page: '/settlements/:id', browser: 'firefox', forensics: { seed: 'mossgate-004' },
  }), { adminClient: admin.adminClient });
  const { session_id, page, browser, seed } = admin.inserts[0];
  assertEquals({ session_id, page, browser, seed },
    { session_id: visit, page: '/settlements/:id', browser: 'firefox', seed: 'mossgate-004' });
});

scopedEnv.test('a visit, page or browser of another form is stored as null, and the report still stands', async () => {
  const admin = makeAdmin();
  await handleLogClientError(post({
    message: 'm', sessionId: 'someone', page: '/settlements/42?x=1', browser: 'Chrome 120', forensics: null,
  }), { adminClient: admin.adminClient });
  const { message, session_id, page, browser, seed } = admin.inserts[0];
  assertEquals({ message, session_id, page, browser, seed },
    { message: 'm', session_id: null, page: null, browser: null, seed: null });
});

scopedEnv.test('a seed is stored when it is a minted one or a sample\'s; whatever else stands in its place is stored as null', async () => {
  const minted = 'mox1k2x4001' + 'a1b2c3d4e5f6g7h8i9j0k1l2m3';
  assertEquals([minted, 'mox1k2x4a1b2c3', 'cnocby-033a'].map((v) => plainSeed(v)), [minted, 'mox1k2x4a1b2c3', 'cnocby-033a']);
  assertEquals(['cnocby-033a-0a1b2c3d4e5f', 'blackcrag-045-anon'].map((v) => plainSeed(v)), ['cnocby-033a', 'blackcrag-045']);
  assertEquals([
    'world-pulse:3f2504e0-4f89-41d3-9a0c-0305e82c3301', 'world-pulse:My typed name', 'My typed name', 'typed',
    'lineage:3f2504e0-4f89-41d3-9a0c-0305e82c3301:sat-1', '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
    '3f2504e04f8941d39a0c0305e82c3301', '', null, 42, 'greenhill-2024', 'thegreendragon', 'mountainvalley',
  ].map((v) => plainSeed(v)), Array(13).fill(null));
  const admin = makeAdmin();
  await handleLogClientError(post({ message: 'm', forensics: { seed: 'cnocby-033a-0a1b2c3d4e5f' } }), { adminClient: admin.adminClient });
  assertEquals(admin.inserts[0].seed, 'cnocby-033a');
});
