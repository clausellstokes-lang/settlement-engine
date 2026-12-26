/**
 * index.test.ts — regression tests for the ingest-events low findings:
 *
 *   1. Body cap counts BYTES, not UTF-16 code units: a payload whose
 *      `.length` is under 64K but whose UTF-8 encoding exceeds 64KB must be
 *      rejected 413 (the same regression generate-narrative and
 *      generate-chronicle already pin with tests).
 *   2. stripProps drops >64-char prose at ANY depth — the old top-level-only
 *      filter let nested `{ note: { text: '…prose…' } }` land verbatim in
 *      analytics_events.props on this anonymous, no-JWT endpoint.
 *   3. The rate limiter fails CLOSED: an RPC error from `ingest_check_rate`
 *      (data null/undefined + a non-null error) must yield 429 with ZERO
 *      service-role writes, not sail through as "under rate" and upsert.
 *
 *   4. Research and market are clamped to the signed-in account's own row: a
 *      visitor's batch, and an account whose row does not say so, store neither.
 *
 * Deno test (runs under the `deno-tests` CI job / `deno task test:edge`, NOT
 * vitest). The 413 path returns BEFORE any Supabase client work, so a stub URL
 * + key satisfy the config gate without network. The limiter test injects a
 * recording admin stub via the `__setSupabaseFactory` seam so it never touches
 * the network either.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',

  // A device token needs a pepper to resolve a device key (and thus a rate key);
  // set one so the limiter runs against `d:<hash>` rather than the ip fallback.
  ANALYTICS_HASH_PEPPER: 'test-pepper',
});

const { handleIngestEvents, SINK_BUCKET, stripProps, __setSupabaseFactory, recordVelocity, bandForCounts } = await import('./index.ts');
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

const UA = { 'user-agent': 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36', 'content-type': 'application/json' };

scopedEnv.test('body cap is byte-based: multibyte payload under 64K code units but over 64KB bytes is 413', async () => {
  // '€' is 1 UTF-16 code unit but 3 UTF-8 bytes: 40_000 chars ≈ 120KB bytes.
  const prose = '€'.repeat(40_000);
  const body = JSON.stringify({ events: [], filler: prose });
  assertEquals(body.length < 64 * 1024, true); // the OLD check would have passed it
  const res = await handleIngestEvents(
    new Request('https://edge/ingest-events', { method: 'POST', headers: UA, body }),
  );
  assertEquals(res.status, 413);
  const payload = await res.json();
  assertEquals(payload.error, 'too_large');
});

scopedEnv.test('body cap still admits a normal-sized single-byte payload past the 413 gate', async () => {
  // Same shape, ASCII filler: comfortably under the cap in bytes too. It must
  // NOT be rejected 413 (it then proceeds to real client work against the stub
  // URL, so we only assert the status is not the size rejection).
  const body = JSON.stringify({ events: [], filler: 'x'.repeat(1000) });
  const res = await handleIngestEvents(
    new Request('https://edge/ingest-events', { method: 'POST', headers: UA, body }),
  );
  assertEquals(res.status !== 413, true);
  await res.body?.cancel();
});

scopedEnv.test('stripProps drops long strings at any nesting depth, keeps short/scalar values', () => {
  const prose = 'p'.repeat(200);
  const out = stripProps({
    ok: 'short',
    n: 0,
    b: false,
    z: null,
    top: prose,
    nested: { text: prose, keep: 'fine', deeper: { note: prose, count: 3 } },
    arr: [prose, 'kept', 7, { inner: prose, tag: 'ok' }],
  });
  assertEquals(out, {
    ok: 'short',
    n: 0,
    b: false,
    z: null,
    nested: { keep: 'fine', deeper: { count: 3 } },
    arr: ['kept', 7, { tag: 'ok' }],
  });
});

/**
 * Recording admin stub: device-link reads resolve to an existing actor (so no
 * insert is attempted), `ingest_check_rate` returns whatever the test dictates,
 * and every `.upsert` (the service-role writes) is recorded so the test can
 * assert none happened when the limiter fails closed.
 */
function makeLimiterAdmin(rate: { data?: unknown; error?: { message: string } | null }) {
  const upserts: string[] = [];
  // deno-lint-ignore no-explicit-any
  const table = (name: string): any => ({
    // deno-lint-ignore no-explicit-any
    select: (): any => ({
      // deno-lint-ignore no-explicit-any
      eq: (): any => ({
        maybeSingle: () =>
          Promise.resolve(
            name === 'analytics_device_links'
              ? { data: { actor_id: '11111111-1111-1111-1111-111111111111' }, error: null }
              : { data: null, error: null },
          ),
      }),
    }),
    upsert: () => {
      upserts.push(name);
      return Promise.resolve({ data: null, error: null });
    },
    insert: () => {
      upserts.push(`${name}:insert`);
      return Promise.resolve({ data: null, error: null });
    },
  });
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (name: string) => table(name),
    rpc: (fn: string) =>
      fn === 'ingest_check_rate'
        ? Promise.resolve({ data: rate.data ?? null, error: rate.error ?? null })
        : Promise.resolve({ data: fn === 'consume_token_bucket' ? { allowed: true } : null, error: null }),
    auth: { getUser: () => Promise.resolve({ data: { user: null } }) },
  };
  return { client, upserts };
}

scopedEnv.test('rate limiter fails CLOSED: an RPC error yields 429 with zero writes', async () => {
  const admin = makeLimiterAdmin({ error: { message: 'ingest_check_rate exploded' } });
  __setSupabaseFactory(() => admin.client);
  try {
    const body = JSON.stringify({
      deviceToken: 'dev-abc',
      events: [{ event: 'homepage_view', seq: 0 }],
    });
    const res = await handleIngestEvents(
      new Request('https://edge/ingest-events', { method: 'POST', headers: UA, body }),
    );
    assertEquals(res.status, 429);
    const payload = await res.json();
    assertEquals(payload.error, 'rate_limited');
    // The whole point: no service-role upsert/insert ran after the limiter error.
    assertEquals(admin.upserts, []);
  } finally {
    __setSupabaseFactory(null);
  }
});

scopedEnv.test('rate limiter fails CLOSED: underRate=false yields 429 with zero writes', async () => {
  const admin = makeLimiterAdmin({ data: false });
  __setSupabaseFactory(() => admin.client);
  try {
    const body = JSON.stringify({
      deviceToken: 'dev-abc',
      events: [{ event: 'homepage_view', seq: 0 }],
    });
    const res = await handleIngestEvents(
      new Request('https://edge/ingest-events', { method: 'POST', headers: UA, body }),
    );
    assertEquals(res.status, 429);
    assertEquals(admin.upserts, []);
  } finally {
    __setSupabaseFactory(null);
  }
});

scopedEnv.test('the IP gate stops device-token rotation: over-IP + under-device is still 429 with zero writes', async () => {
  // The per-device rate key is derived from the (rotatable) deviceToken, so it reads
  // "under rate" for every fresh token — that is the bypass. The ipall: gate is what a
  // rotating host cannot escape: here the ipall key is OVER while the device key is
  // UNDER, and the request must still be rejected before any service-role write.
  const upserts: string[] = [];
  // deno-lint-ignore no-explicit-any
  const table = (name: string): any => ({
    // deno-lint-ignore no-explicit-any
    select: (): any => ({
      // deno-lint-ignore no-explicit-any
      eq: (): any => ({
        maybeSingle: () =>
          Promise.resolve(
            name === 'analytics_device_links'
              ? { data: { actor_id: '11111111-1111-1111-1111-111111111111' }, error: null }
              : { data: null, error: null },
          ),
      }),
    }),
    upsert: () => { upserts.push(name); return Promise.resolve({ data: null, error: null }); },
    insert: () => { upserts.push(`${name}:insert`); return Promise.resolve({ data: null, error: null }); },
  });
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from: (n: string) => table(n),
    // The ipall: gate reads OVER (false); every other key reads UNDER (true).
    rpc: (fn: string, args: { p_key?: string }) =>
      fn === 'ingest_check_rate'
        ? Promise.resolve({ data: !String(args?.p_key || '').startsWith('ipall:'), error: null })
        : Promise.resolve({ data: null, error: null }),
    auth: { getUser: () => Promise.resolve({ data: { user: null } }) },
  };
  __setSupabaseFactory(() => client);
  try {
    const body = JSON.stringify({ deviceToken: 'dev-rotating-xyz', events: [{ event: 'homepage_view', seq: 0 }] });
    const res = await handleIngestEvents(
      new Request('https://edge/ingest-events', { method: 'POST', headers: UA, body }),
    );
    assertEquals(res.status, 429);
    assertEquals((await res.json()).error, 'rate_limited');
    assertEquals(upserts, []); // the IP gate ran BEFORE any service-role write
  } finally {
    __setSupabaseFactory(null);
  }
});

/** An admin that counts each key as `ingest_check_rate` does, beginning from `from` for a day's key. */
function makeCountingAdmin(from = 0) {
  const base = makeLimiterAdmin({ data: true });
  const counts = new Map<string, number>();
  const calls: Array<{ key: string; max: unknown; seconds: unknown }> = [];
  const other = base.client.rpc;
  base.client.rpc = (fn: string, args: Record<string, unknown>) => {
    if (fn === 'consume_token_bucket') return other(fn);
    const key = String(args.p_key);
    calls.push({ key, max: args.p_max, seconds: args.p_window_seconds });
    const n = (counts.get(key) ?? (args.p_window_seconds === 86_400 ? from : 0)) + 1;
    counts.set(key, n);
    return Promise.resolve({ data: n <= Number(args.p_max ?? 120), error: null });
  };
  return { ...base, calls, day: () => calls.filter((c) => c.seconds === 86_400) };
}
/** One batch from an address, with a device token of its own. */
async function batchFrom(address: string, n = 0): Promise<number> {
  const res = await handleIngestEvents(new Request('https://edge/ingest-events', {
    method: 'POST',
    headers: { ...UA, 'cf-connecting-ip': address, 'x-forwarded-for': `198.51.100.${n}` },
    body: JSON.stringify({ deviceToken: `dev-${n}`, events: [{ event: 'homepage_view', seq: 0 }] }),
  }));
  await res.text();
  return res.status;
}

scopedEnv.test("a day's count for each address: the last batch it admits, then 429 with zero writes", async () => {
  const admin = makeCountingAdmin(9_999);
  __setSupabaseFactory(() => admin.client);
  try {
    assertEquals(await batchFrom('203.0.113.7'), 202);
    const written = admin.upserts.length;
    assertEquals(await batchFrom('203.0.113.7', 1), 429);
    assertEquals(admin.upserts.length, written);
    assertEquals(new Set(admin.day().map((c) => c.max)), new Set([10_000]));
  } finally {
    __setSupabaseFactory(null);
  }
});

scopedEnv.test("the day's key is the counted address, hashed", async () => {
  const admin = makeCountingAdmin();
  __setSupabaseFactory(() => admin.client);
  try {
    for (const [i, a] of ['2001:db8:1:2::1', '2001:db8:1:2::ffff', '2001:db8:1:3::1', '203.0.113.7'].entries()) {
      assertEquals(await batchFrom(a, i), 202);
    }
    const keys = admin.day().map((c) => c.key);
    assertEquals(keys.length, 4);
    assertEquals(keys[0], keys[1]);
    assertEquals(new Set(keys).size, 3);
    for (const key of keys) assertEquals(/^ipday:[0-9a-f]{64}$/.test(key), true, key);
  } finally {
    __setSupabaseFactory(null);
  }
});

scopedEnv.test("a batch over the hour's count does not spend the day's", async () => {
  const admin = makeCountingAdmin();
  const count = admin.client.rpc;
  admin.client.rpc = (fn: string, args: { p_key?: string }) =>
    String(args.p_key).startsWith('ipall:') ? Promise.resolve({ data: false, error: null }) : count(fn, args);
  __setSupabaseFactory(() => admin.client);
  try {
    assertEquals(await batchFrom('203.0.113.7'), 429);
    assertEquals(admin.calls.length, 0);
  } finally {
    __setSupabaseFactory(null);
  }
});

scopedEnv.test('everybody together has one count, priced by the kilobytes of the batch', async () => {
  const admin = makeLimiterAdmin({ data: true });
  const asked: Array<Record<string, unknown>> = [];
  const other = admin.client.rpc;
  admin.client.rpc = (fn: string, args: Record<string, unknown>) => {
    if (fn === 'consume_token_bucket') asked.push(args);
    return other(fn, args);
  };
  __setSupabaseFactory(() => admin.client);
  try {
    for (const [filler, address] of [['', '203.0.113.7'], ['x'.repeat(3000), '203.0.113.8'], ['€'.repeat(20_000), '2001:db8::1']]) {
      const res = await handleIngestEvents(new Request('https://edge/ingest-events', {
        method: 'POST', headers: { ...UA, 'cf-connecting-ip': address }, body: JSON.stringify({ deviceToken: 'dev-abc', events: [], filler }),
      }));
      assertEquals(res.status, 202);
      await res.text();
    }
    assertEquals(asked.map((a) => a.p_cost), [1, 3, 59]);
    assertEquals(new Set(asked.map(({ p_cost: _cost, ...rest }) => JSON.stringify(rest))), new Set([JSON.stringify({ p_key: SINK_BUCKET.key, p_capacity: 262_144, p_refill_per_sec: 5 })]));
  } finally {
    __setSupabaseFactory(null);
  }
});

scopedEnv.test('with nothing left in the count of everybody, or no answer from it, the batch is refused and nothing is stored', async () => {
  for (const answer of [{ data: { allowed: false }, error: null }, { data: null, error: { message: 'no answer' } }]) {
    const admin = makeLimiterAdmin({ data: true });
    const other = admin.client.rpc;
    admin.client.rpc = (fn: string, args: unknown) => fn === 'consume_token_bucket' ? Promise.resolve(answer) : other(fn, args);
    __setSupabaseFactory(() => admin.client);
    try {
      assertEquals(await batchFrom('203.0.113.7'), 429);
      assertEquals(admin.upserts, []);
    } finally {
      __setSupabaseFactory(null);
    }
  }
});

scopedEnv.test('a row the table refuses is named, and the rest of its batch is stored', async () => {
  const admin = makeLimiterAdmin({ data: true });
  const stored: Record<string, unknown[]> = {};
  const from = admin.client.from;
  admin.client.from = (name: string) => ({
    ...from(name),
    upsert: (rows: Array<{ seq: number }>) => {
      if (rows.some((r) => r.seq === 1)) return Promise.resolve({ error: { message: 'refused' } });
      (stored[name] ??= []).push(...rows);
      return Promise.resolve({ error: null });
    },
  });
  __setSupabaseFactory(() => admin.client);
  try {
    const res = await handleIngestEvents(new Request('https://edge/ingest-events', {
      method: 'POST',
      headers: UA,
      body: JSON.stringify({ deviceToken: 'dev-abc', events: [3, 1, 2].map((seq) => ({ event: 'homepage_view', seq })) }),
    }));
    assertEquals(res.status, 202);
    const { accepted, rejected } = await res.json();
    assertEquals(accepted.events, 2);
    assertEquals(rejected, [{ seq: 1, reason: 'not_stored' }]);
    assertEquals(stored.analytics_events.length, 2);
  } finally {
    __setSupabaseFactory(null);
  }
});

scopedEnv.test('rate limiter admits when underRate=true (control): not a 429', async () => {
  const admin = makeLimiterAdmin({ data: true });
  __setSupabaseFactory(() => admin.client);
  try {
    const body = JSON.stringify({
      deviceToken: 'dev-abc',
      events: [{ event: 'homepage_view', seq: 0 }],
    });
    const res = await handleIngestEvents(
      new Request('https://edge/ingest-events', { method: 'POST', headers: UA, body }),
    );
    assertEquals(res.status !== 429, true);
    await res.body?.cancel();
  } finally {
    __setSupabaseFactory(null);
  }
});

// ── Bot-wave velocity telemetry (item 4) ─────────────────────────────────────

scopedEnv.test('recordVelocity counts within the window and prunes samples that age out', () => {
  const map = new Map<string, number[]>();
  const t0 = 1_000_000;
  // Three samples inside a 60s window → count 3.
  assertEquals(recordVelocity(map, 'ip:1.2.3.4', t0, 60_000), 1);
  assertEquals(recordVelocity(map, 'ip:1.2.3.4', t0 + 1_000, 60_000), 2);
  assertEquals(recordVelocity(map, 'ip:1.2.3.4', t0 + 2_000, 60_000), 3);
  // A sample 61s after the FIRST prunes the ones now outside the window: only
  // the t0+1s and t0+2s samples survive (still within 60s of t0+61s? no —
  // cutoff = now-60_000 = t0+1_000, filter keeps t > cutoff → t0+2_000 only),
  // then this new one is pushed → 2.
  assertEquals(recordVelocity(map, 'ip:1.2.3.4', t0 + 61_000, 60_000), 2);
  // A different key is independent.
  assertEquals(recordVelocity(map, 'ip:9.9.9.9', t0 + 61_000, 60_000), 1);
});

scopedEnv.test('bandForCounts: normal → "", elevated / burst on IP or actor thresholds', () => {
  // Below both elevated thresholds → normal (no stamp).
  assertEquals(bandForCounts(0, 0), '');
  assertEquals(bandForCounts(20, 15), ''); // exactly at threshold is still normal (strict >)
  // IP crosses elevated (>20) but not burst.
  assertEquals(bandForCounts(21, 0), 'elevated');
  // Actor crosses elevated (>15).
  assertEquals(bandForCounts(0, 16), 'elevated');
  // IP burst (>60) dominates.
  assertEquals(bandForCounts(61, 0), 'burst');
  // Actor burst (>40) dominates.
  assertEquals(bandForCounts(0, 41), 'burst');
  // Burst wins over elevated when both trip.
  assertEquals(bandForCounts(61, 16), 'burst');
});

scopedEnv.test('stripProps bounds recursion depth and rejects non-object roots', () => {
  // Depth > 4 is dropped outright rather than trusted.
  const deep = { a: { b: { c: { d: { e: 'x'.repeat(200) } } } } };
  const out = stripProps(deep) as Record<string, unknown>;
  assertEquals(JSON.stringify(out).includes('xxxx'), false);
  assertEquals(stripProps('not an object'), {});
  assertEquals(stripProps(['array', 'root']), {});
  assertEquals(stripProps(null), {});
});

/** Send one batch to an admin that records its rows and its count of the day. */
async function sendBatch(batch: Record<string, unknown>, lost: () => Promise<{ error: { message: string } | null }>) {
  const admin = makeLimiterAdmin({ data: true });
  const rows: Array<Record<string, unknown>> = [];
  const told: Array<Record<string, unknown>> = [];
  const { from, rpc } = admin.client;
  admin.client.from = (name: string) => ({
    ...from(name),
    upsert: (list: Array<Record<string, unknown>>) => {
      if (name === 'analytics_events') rows.push(...list);
      return Promise.resolve({ error: null });
    },
  });
  admin.client.rpc = (fn: string, args: Record<string, unknown>) => {
    if (fn !== 'count_usage_lost') return rpc(fn, args);
    told.push(args);
    return lost();
  };
  __setSupabaseFactory(() => admin.client);
  try {
    const res = await handleIngestEvents(new Request('https://edge/ingest-events', {
      method: 'POST', headers: UA, body: JSON.stringify({ deviceToken: 'dev-abc', ...batch }),
    }));
    return { status: res.status, body: await res.json(), rows, told };
  } finally {
    __setSupabaseFactory(null);
  }
}
const homeViews = (n: number) => Array.from({ length: n }, (_, seq) => ({ event: 'homepage_view', seq }));
const counted = () => Promise.resolve({ error: null });

scopedEnv.test("a batch's device, account and browser are stored when each is on its list, else null", async () => {
  const good = await sendBatch({ device: 'phone', account: 'signed_out', browser: 'safari', events: homeViews(1) }, counted);
  assertEquals([good.rows[0].device, good.rows[0].account, good.rows[0].browser], ['phone', 'signed_out', 'safari']);
  const bad = await sendBatch({ device: 'Phone', account: 7, browser: ['chrome'], events: homeViews(1) }, counted);
  assertEquals([bad.rows[0].device, bad.rows[0].account, bad.rows[0].browser], [null, null, null]);
});

scopedEnv.test('what was stored, refused and dropped is counted in one call', async () => {
  const sent = await sendBatch({
    droppedCount: 4, refusedCount: 2, events: [...homeViews(50), { event: 'homepage_view', seq: 50 }],
  }, counted);
  assertEquals(sent.status, 202);
  assertEquals(sent.body.rejected, [{ seq: 50, reason: 'event_cap_exceeded' }]);
  assertEquals(sent.told, [{ p_stored: 50, p_refused: 3, p_dropped: 4 }]);
});

scopedEnv.test('a told count is held between 0 and 10,000', async () => {
  const sent = await sendBatch({ droppedCount: 1e12, refusedCount: -5, events: homeViews(1) }, counted);
  assertEquals(sent.told, [{ p_stored: 1, p_refused: 0, p_dropped: 10_000 }]);
});

scopedEnv.test('a count that fails does not fail the batch', async () => {
  for (const lost of [() => Promise.resolve({ error: { message: 'no such function' } }), () => Promise.reject(new Error('gone'))]) {
    const sent = await sendBatch({ events: homeViews(1) }, lost);
    assertEquals([sent.status, sent.body.accepted.events, sent.told.length], [202, 1, 1]);
  }
});

/** One batch that asks for research and market, sent by a person with this row of consent, or by nobody (undefined). */
/** The snapshot's columns that the browser fills under research alone (src/lib/researchCapture.js, hotColumns). */
const DEEP = {
  seed: 's', food_resilience: 42, legitimacy: 61, defense_military: 7, defense_monster: 6, defense_internal: 5, defense_economic: 4,
  defense_magical: 3, condition_archetypes: ['plague'], schema_version: '1', generator_version: '2',
};
async function sendAsking(consentRow: unknown, ask: Record<string, unknown> = { consent: 'research', market: true }) {
  const admin = makeLimiterAdmin({ data: true });
  const stored: Record<string, Array<Record<string, unknown>>> = {};
  const { from } = admin.client;
  admin.client.from = (name: string) => ({
    ...from(name),
    ...(name === 'profiles' ? { select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: consentRow === null ? null : { telemetry_consent: consentRow } }) }) }) } : {}),
    ...(name === 'analytics_user_links' ? { select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: { actor_id: '22222222-2222-4222-8222-222222222222' }, error: null }) }) }) } : {}),
    upsert: (list: Array<Record<string, unknown>>) => { (stored[name] ??= []).push(...list); return Promise.resolve({ error: null }); },
  });
  const signedIn = consentRow !== undefined;
  admin.client.auth = { getUser: () => Promise.resolve({ data: { user: signedIn ? { id: '33333333-3333-4333-8333-333333333333' } : null } }) };
  __setSupabaseFactory(() => admin.client);
  const settlementUuid = '44444444-4444-4444-8444-444444444444';
  try {
    const res = await handleIngestEvents(new Request('https://edge/ingest-events', {
      method: 'POST',
      headers: { ...UA, Authorization: 'Bearer a.b.c' },
      body: JSON.stringify({
        deviceToken: 'dev-abc', ...ask,
        events: [{ event: 'homepage_view', seq: 0 }, { event: 'settlement_fingerprint_captured', seq: 1 }],
        edits: [{ seq: 1000, kind: 'rename', settlementUuid }],
        snapshots: [{ seq: 2000, settlementUuid, capturePoint: 'saved', fingerprintHash: 'abc', hot: { tier: 'town', ...DEEP }, structural: { any: 1 } }],
        pulseEffects: [{ seq: 3000, settlement_uuid: settlementUuid }],
      }),
    }));
    await res.text();
    const events = stored.analytics_events ?? [];
    return {
      status: res.status,
      market: [...new Set(events.map((r) => r.market_opt_in))],
      tier: [...new Set(events.map((r) => r.consent_tier))],
      research: events.some((r) => r.event === 'settlement_fingerprint_captured') || 'edit_events' in stored || 'world_pulse_effects' in stored
        || stored.settlement_snapshots?.some((r) => Object.keys(DEEP).some((k) => r[k] !== null) || Object.keys(r.structural as object).length > 0) === true,
    };
  } finally {
    __setSupabaseFactory(null);
  }
}
const OFF = { status: 202, market: [false], tier: ['product'], research: false };

scopedEnv.test('without an account there is no research and no market, whatever the batch asks', async () => {
  assertEquals(await sendAsking(undefined), OFF);
});

scopedEnv.test('research and market are stored only where the account\'s own row says so, each for itself', async () => {
  const on = { essential: true, research: true, ai_prose: false, market: true };
  assertEquals(await sendAsking(on), { status: 202, market: [true], tier: ['research'], research: true });
  assertEquals(await sendAsking({ v: 4, ...on, research: false }), { ...OFF, market: [true] });
  assertEquals(await sendAsking({ v: 4, ...on, market: false }), { status: 202, market: [false], tier: ['research'], research: true });
  // The row of an account opened before migration 267, one that names no market, words for flags, and none at all.
  for (const row of [{ essential: true, research: false, ai_prose: false }, { research: 'true', market: 'true' }, null]) {
    assertEquals(await sendAsking(row), OFF);
  }
});

scopedEnv.test('a row that says on adds nothing the batch did not ask for', async () => {
  assertEquals(await sendAsking({ essential: true, research: true, market: true }, { consent: 'product' }), OFF);
});

scopedEnv.test("an enhancement's event with a field that is none of its own, or a word where a code belongs, is refused and never stored; the rest of its batch stands", async () => {
  const order = { choice: 'fine', enough: true };
  const sent = await sendBatch({ events: [
    { event: 'enhancement_order_closed', seq: 0, props: order },
    { event: 'enhancement_order_closed', seq: 1, props: { ...order, field: 'An orc warband camps to the north.' } },
    { event: 'enhancement_order_closed', seq: 2, props: { ...order, choice: 'Ada Moor' } },
    { event: 'ai_generation_started', seq: 3, props: { type: 'narrative', choice: 'finest' } },
  ] }, counted);
  assertEquals(sent.body.rejected, [{ seq: 1, reason: 'unknown_field' }, { seq: 2, reason: 'unknown_value' }]);
  const said = sent.rows.map((r) => { const { _vband, ...props } = r.props as Record<string, unknown>; return [r.event, props]; }); // the band of the caller's pace is the server's own
  assertEquals(said, [['enhancement_order_closed', order], ['ai_generation_started', { type: 'narrative', choice: 'finest' }]]);
  assertEquals(sent.told, [{ p_stored: 2, p_refused: 2, p_dropped: 0 }]);
});
