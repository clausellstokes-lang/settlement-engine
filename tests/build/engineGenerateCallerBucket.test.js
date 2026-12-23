/**
 * engineGenerateCallerBucket.test.js — THE BUCKET OF A CALLER WITH NO ACCOUNT (the sixteenth
 * chair's cure 1 on engine-generate, 2026-12-06).
 *
 * The guarantee, driven on the REAL handler (bundled from supabase/functions/engine-generate/index.ts
 * by the repository's own loader, e2e/support/engineFunction.js, exactly as
 * tests/build/engineGenerateBodyCap.test.js drives it), with a service-role double that counts
 * every limiter key as `ingest_check_rate` does:
 *   - a caller with no account is counted by the edge-set `cf-connecting-ip` alone, and only when
 *     the value has the shape of an IPv4 or IPv6 address; `x-forwarded-for` and `x-real-ip` are
 *     never read for the bucket or the cost log;
 *   - absent or malformed, every such caller shares ONE bucket (the literal sentinel `0.0.0.0`);
 *   - the limiter's key holds no address: it is `ip:` and the function's own keyed hash, the
 *     same 16 hex the cost log writes as `caller_hash`, which is unchanged for a given address;
 *   - a signed-in caller's key is unchanged (`engm:u:u:<id>`);
 *   - after that count, everybody without an account takes from ONE shared bucket, whose numbers
 *     stand in `system_config`; a signed-in caller never touches it.
 * The same arms run under Deno in supabase/functions/engine-generate/index.test.ts (CI).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { createHash, createHmac } from 'node:crypto';

/** The service key the function keys its hash with (the module reads it at load). */
const SERVICE_KEY = 'service_role_dummy';
const ENV = { SUPABASE_URL: 'https://stub.supabase.co', SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY };
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const ADDR = '203.0.113.7';
const ADDR_V6 = '2001:db8::7';
/** Each address as the function counts it (ENGINE-CURE 4, unit C): IPv4 itself; IPv6 its first 64 bits. */
const COUNTED = { [ADDR]: ADDR, [ADDR_V6]: '2001:db8:0:0::/64' };
/**
 * The cost log's caller_hash for ADDR under SERVICE_KEY, read from the handler at the base the
 * cure was cut from (d96fd003fa), before any change: the admin line joins on this value.
 */
const ADDR_CALLER_HASH_AT_BASE = '75a92710625508ca';

/** @type {(req: Request, deps?: object) => Promise<Response>} */
let handleEngineGenerate;
/** @type {() => { bucket: object|null, readAt: number, shutUntil: number }} */
let newSignedOutDoor;
/** The function's own number of calls a minute. @type {number} */
let aMinute;
const refusedAtTheLimit = () => [...Array(aMinute).fill(200), 429];
const allServed = () => Array(aMinute + 1).fill(200);

beforeAll(async () => {
  // Set before the bundle is imported: the module reads its environment at load.
  globalThis.Deno = /** @type {any} */ ({ env: { get: (k) => ENV[k] ?? '' } });
  const { loadEngineFunction } = await import('../../e2e/support/engineFunction.js');
  ({ handleEngineGenerate, newSignedOutDoor, ENGINE_GENERATE_RATE_LIMITS: { perMinute: { max: aMinute } } } = await loadEngineFunction());
}, 120_000);

/**
 * A service-role double: users by JWT, the cost log's inserts, a counting limiter, and the shared
 * bucket (`bucket`: what it answers; `config`: its `system_config` row, or 'error').
 */
function makeAdmin({ users = {}, bucket = { data: { allowed: true }, error: null }, config = null } = {}) {
  const counts = new Map();
  /** @type {Array<Record<string, unknown>>} */
  const bucketCalls = [];
  const reads = { config: 0, touched: 0 };
  /** @type {Array<Record<string, unknown>>} */
  const rpcCalls = [];
  /** @type {Array<Record<string, any>>} */
  const inserts = [];
  const client = {
    auth: {
      getUser: async (jwt) => (users[jwt]
        ? { data: { user: { id: users[jwt] } }, error: null }
        : { data: { user: null }, error: { message: 'bad jwt' } }),
    },
    from(table) {
      reads.touched += 1;
      if (table === 'system_config') reads.config += 1;
      const q = {
        select: () => q,
        eq: () => q,
        maybeSingle: async () => {
          if (table === 'system_config') return config === 'error' ? { data: null, error: { message: 'down' } } : { data: config && { value: config }, error: null };
          return { data: table === 'profiles' ? { role: 'user' } : null, error: null };
        },
        upsert: async () => ({ error: null }),
        insert: async (row) => { inserts.push(row); return { error: null }; },
      };
      return q;
    },
    rpc: async (fn, args = {}) => {
      reads.touched += 1;
      if (fn === 'account_is_active') return { data: true, error: null };
      if (fn === 'consume_token_bucket') { bucketCalls.push(args); return bucket; }
      rpcCalls.push({ fn, ...args });
      const n = (counts.get(args.p_key) ?? 0) + 1;
      counts.set(args.p_key, n);
      return { data: n <= Number(args.p_max), error: null };
    },
  };
  return { rpcCalls, bucketCalls, reads, inserts, adminClient: () => client };
}

function post(headers = {}, body = { seed: 'bucket', config: { settType: 'thorp' } }) {
  return new Request('https://edge.test/functions/v1/engine-generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'user-agent': UA, ...headers },
    body: JSON.stringify(body),
  });
}

/** One call more than a minute's number, each with its own headers; the statuses answered. */
async function callsPastTheLimit(admin, headersFor) {
  const statuses = [];
  for (let i = 0; i <= aMinute; i++) {
    const res = await handleEngineGenerate(post(headersFor(i), { seed: `bucket-${i}`, config: { settType: 'thorp' } }),
      { adminClient: admin.adminClient });
    statuses.push(res.status);
    await res.text();
  }
  return statuses;
}

/** The 16 hex of HMAC-SHA-256 under the service key (the function's keyed hash, computed apart). */
const keyedHash = (identity) => createHmac('sha256', SERVICE_KEY).update(identity).digest('hex').slice(0, 16);
const perMinuteKeys = (admin) => [...new Set(admin.rpcCalls.filter((c) => String(c.p_key).startsWith('engm:')).map((c) => c.p_key))];

describe('engine-generate counts a caller with no account by the edge-set address alone', () => {
  it('the same cf-connecting-ip with a different x-forwarded-for and x-real-ip on every call is refused at the limit', async () => {
    const admin = makeAdmin();
    const statuses = await callsPastTheLimit(admin, (i) => ({
      'cf-connecting-ip': ADDR, 'x-forwarded-for': `198.51.100.${i + 1}`, 'x-real-ip': `192.0.2.${i + 1}`,
    }));
    expect(statuses).toEqual(refusedAtTheLimit());
    expect(perMinuteKeys(admin)).toEqual([`engm:u:ip:${keyedHash(`ip:${ADDR}`)}`]);
  }, 240_000);

  it('no cf-connecting-ip, x-forwarded-for and x-real-ip varied on every call, is ONE bucket and is refused at the limit', async () => {
    const admin = makeAdmin();
    const statuses = await callsPastTheLimit(admin, (i) => ({
      'x-forwarded-for': `198.51.100.${i + 1}, 10.0.0.1`, 'x-real-ip': `192.0.2.${i + 1}`,
    }));
    expect(statuses).toEqual(refusedAtTheLimit());
    expect(perMinuteKeys(admin)).toEqual(['engm:u:ip:0.0.0.0']);
  }, 240_000);

  it('a malformed cf-connecting-ip falls to the shared bucket', async () => {
    const malformed = ['203.0.113.300', 'not-an-address', `${ADDR}, 198.51.100.1`, '2001:db8::g', '1.2.3', '2001:db8:::7', `${ADDR}x`];
    const admin = makeAdmin();
    const statuses = await callsPastTheLimit(admin, (i) => ({
      'cf-connecting-ip': malformed[i % malformed.length], 'x-forwarded-for': `198.51.100.${i + 1}`, 'x-real-ip': `192.0.2.${i + 1}`,
    }));
    expect(statuses).toEqual(refusedAtTheLimit());
    expect(perMinuteKeys(admin)).toEqual(['engm:u:ip:0.0.0.0']);
    // The cost log counts the same caller: the sentinel's hash, never a forged header's.
    expect(new Set(admin.inserts.map((row) => row.props.caller_hash))).toEqual(new Set([keyedHash('ip:0.0.0.0')]));
  }, 240_000);

  it('no key the limiter is called with holds the address or any part of it (IPv4 and IPv6)', async () => {
    for (const addr of [ADDR, ADDR_V6]) {
      const admin = makeAdmin();
      const res = await handleEngineGenerate(post({ 'cf-connecting-ip': addr }), { adminClient: admin.adminClient });
      expect(res.status, addr).toBe(200);
      await res.text();
      const keys = admin.rpcCalls.map((c) => String(c.p_key));
      expect(keys, addr).toHaveLength(2);
      for (const key of keys) {
        // `<prefix>:u:ip:` and 16 hex: no dot, no colon-joined group, so no fragment of the address.
        expect(key, addr).toMatch(/^eng[md]:u:ip:[0-9a-f]{16}$/);
        // anchored: the line above pins the whole key to `<prefix>:u:ip:` and 16 hex.
        expect(key).not.toContain(addr);
        const hash = key.slice(key.lastIndexOf(':') + 1);
        // Keyed: not a plain digest anyone could recompute from the address alone.
        expect(hash).not.toBe(createHash('sha256').update(addr).digest('hex').slice(0, 16));
        expect(hash).not.toBe(createHash('sha256').update(`ip:${addr}`).digest('hex').slice(0, 16));
        // The keyed hash of the address AS COUNTED: an IPv4 address itself, an IPv6 address's
        // network (ENGINE-CURE 4, unit C).
        expect(hash).toBe(keyedHash(`ip:${COUNTED[addr]}`));
      }
    }
  }, 240_000);

  it('two addresses get two keys, and one address keeps one key across calls', async () => {
    const admin = makeAdmin();
    for (const addr of [ADDR, '198.51.100.23', ADDR]) {
      const res = await handleEngineGenerate(post({ 'cf-connecting-ip': addr }), { adminClient: admin.adminClient });
      expect(res.status).toBe(200);
      await res.text();
    }
    const keys = perMinuteKeys(admin);
    expect(keys).toHaveLength(2);
    expect(keys[0]).not.toBe(keys[1]);
  }, 240_000);

  it('the signed-in key is as it was: engm:u:u:<id> and engd:u:u:<id>, whatever the address headers say', async () => {
    const admin = makeAdmin({ users: { 'jwt-u1': 'user-1' } });
    const res = await handleEngineGenerate(post({ Authorization: 'Bearer jwt-u1', 'cf-connecting-ip': ADDR, 'x-forwarded-for': '198.51.100.9' }),
      { adminClient: admin.adminClient });
    expect(res.status).toBe(200);
    await res.text();
    expect(admin.rpcCalls.map((c) => c.p_key)).toEqual(['engm:u:u:user-1', 'engd:u:u:user-1']);
  }, 240_000);

  it('the cost log\'s caller_hash for one fixed address is the value it had before the cure, and the limiter key carries it', async () => {
    const admin = makeAdmin();
    const res = await handleEngineGenerate(post({ 'cf-connecting-ip': ADDR, 'x-forwarded-for': '198.51.100.9' }), { adminClient: admin.adminClient });
    expect(res.status).toBe(200);
    await res.text();
    expect(admin.inserts).toHaveLength(1);
    const props = admin.inserts[0].props;
    expect(props.caller).toBe('ip');
    expect(props.caller_hash).toBe(ADDR_CALLER_HASH_AT_BASE);
    expect(props.caller_hash).toBe(keyedHash(`ip:${ADDR}`));
    // anchored: the row is live, its caller_hash pinned to the base's value just above.
    expect(JSON.stringify(admin.inserts[0])).not.toContain(ADDR);
    expect(admin.rpcCalls.map((c) => c.p_key)).toEqual([`engm:u:ip:${ADDR_CALLER_HASH_AT_BASE}`, `engd:u:ip:${ADDR_CALLER_HASH_AT_BASE}`]);
  }, 240_000);
  // ── A CALLER WITH NO ACCOUNT IS COUNTED ONCE (ENGINE-CURE 4, unit C; ENGINE CHECK 4, clause (ii)) ──
  // An IPv4 caller by its address, as before; an IPv6 caller by its network, the first 64 bits of
  // its address, whatever form the address is written in; an IPv4 address written inside an IPv6
  // one by that IPv4 address. The key is made from that as before (`ip:` and the keyed hash), and
  // the cost log's caller_hash is the same 16 hex. An absent or malformed value answers as before.
  it('seven addresses of one IPv6 network, in any written form, share one bucket: together they are refused at the limit', async () => {
    const network = [
      '2001:db8:1:2::1', '2001:db8:1:2::2', '2001:0db8:0001:0002:0000:0000:0000:0003', '2001:DB8:1:2::4',
      '2001:db8:1:2:ffff:ffff:ffff:fffe', '2001:db8:1:2:0:0:0:6', '2001:db8:1:2::7',
    ];
    const admin = makeAdmin();
    const statuses = await callsPastTheLimit(admin, (i) => ({ 'cf-connecting-ip': network[i % network.length] }));
    expect(statuses).toEqual(refusedAtTheLimit());
    expect(perMinuteKeys(admin)).toEqual([`engm:u:ip:${keyedHash('ip:2001:db8:1:2::/64')}`]);
    // The cost log counts the same caller: one caller_hash, the limiter key's own 16 hex.
    expect(new Set(admin.inserts.map((row) => row.props.caller_hash))).toEqual(new Set([keyedHash('ip:2001:db8:1:2::/64')]));
  }, 240_000);

  it('two IPv6 networks hold two buckets', async () => {
    const admin = makeAdmin();
    const statuses = await callsPastTheLimit(admin, (i) => ({ 'cf-connecting-ip': i % 2 ? `2001:db8:1:3::${i + 1}` : `2001:db8:1:2::${i + 1}` }));
    expect(statuses).toEqual(allServed());
    expect(new Set(perMinuteKeys(admin))).toEqual(new Set([
      `engm:u:ip:${keyedHash('ip:2001:db8:1:2::/64')}`, `engm:u:ip:${keyedHash('ip:2001:db8:1:3::/64')}`,
    ]));
  }, 240_000);

  it('an IPv4 caller is counted as before: by its own address, two addresses two buckets', async () => {
    const admin = makeAdmin();
    const statuses = await callsPastTheLimit(admin, (i) => ({ 'cf-connecting-ip': i % 2 ? '203.0.113.8' : ADDR }));
    expect(statuses).toEqual(allServed());
    expect(new Set(perMinuteKeys(admin))).toEqual(new Set([
      `engm:u:ip:${ADDR_CALLER_HASH_AT_BASE}`, `engm:u:ip:${keyedHash('ip:203.0.113.8')}`,
    ]));
  }, 240_000);

  it('an IPv4 address written inside an IPv6 one is counted with its IPv4 form', async () => {
    const forms = [ADDR, '::ffff:203.0.113.7', '::FFFF:cb00:7107', '0:0:0:0:0:ffff:203.0.113.7', ADDR, '::ffff:cb00:7107', ADDR];
    const admin = makeAdmin();
    const statuses = await callsPastTheLimit(admin, (i) => ({ 'cf-connecting-ip': forms[i % forms.length] }));
    expect(statuses).toEqual(refusedAtTheLimit());
    expect(perMinuteKeys(admin)).toEqual([`engm:u:ip:${ADDR_CALLER_HASH_AT_BASE}`]);
  }, 240_000);

  it('an absent or malformed value answers as before: one shared bucket (a zone, brackets, a port among them)', async () => {
    const malformed = ['fe80::1%eth0', '[2001:db8:1:2::1]', `${ADDR}:443`, '[2001:db8:1:2::1]:443', '', null, '2001:db8:1:2::1/64'];
    const admin = makeAdmin();
    const statuses = await callsPastTheLimit(admin, (i) => (malformed[i % malformed.length] === null ? {} : { 'cf-connecting-ip': malformed[i % malformed.length] }));
    expect(statuses).toEqual(refusedAtTheLimit());
    expect(perMinuteKeys(admin)).toEqual(['engm:u:ip:0.0.0.0']);
  }, 240_000);
});

describe('forging without an account has one count for everybody together', () => {
  const EMPTY = { data: { allowed: false }, error: null };
  const from = (i) => ({ 'cf-connecting-ip': `203.0.113.${i}` });
  /** One call through its own running copy's door. */
  const call = async (admin, door, headers) => {
    const res = await handleEngineGenerate(post(headers), { adminClient: admin.adminClient, signedOutDoor: door });
    return { status: res.status, body: await res.json() };
  };

  it('a caller with no account takes one token of the one bucket, whatever its address; the numbers are read once a minute', async () => {
    const admin = makeAdmin({ config: { capacity: 900, refill_per_sec: 7 } });
    const door = newSignedOutDoor();
    for (const i of [1, 2]) expect((await call(admin, door, from(i))).status).toBe(200);
    const taken = { p_key: 'engine:signed-out', p_capacity: 900, p_refill_per_sec: 7, p_cost: 1 };
    expect(admin.bucketCalls).toEqual([taken, taken]);
    expect(admin.reads.config).toBe(1);
    door.readAt -= 61_000;
    expect((await call(admin, door, from(3))).status).toBe(200);
    expect(admin.reads.config).toBe(2);
  }, 240_000);

  it('a row that is missing or can not be read leaves the numbers of the code: 1200 at once, 20 a second', async () => {
    for (const config of [null, 'error', { capacity: 'many', refill_per_sec: -1 }]) {
      const admin = makeAdmin({ config });
      expect((await call(admin, newSignedOutDoor(), from(1))).status).toBe(200);
      expect(admin.bucketCalls).toEqual([{ p_key: 'engine:signed-out', p_capacity: 1200, p_refill_per_sec: 20, p_cost: 1 }]);
    }
  }, 240_000);

  it('empty: the refusal has its own code, costs one row for everybody, and is repeated for a few seconds before the body or the database', async () => {
    const admin = makeAdmin({ bucket: EMPTY });
    const door = newSignedOutDoor();
    expect(await call(admin, door, from(1))).toEqual({ status: 429, body: { error: 'signed_out_busy' } });
    const touched = admin.reads.touched;
    const unread = post(from(2));
    const res = await handleEngineGenerate(unread, { adminClient: admin.adminClient, signedOutDoor: door });
    expect([res.status, await res.json()]).toEqual([429, { error: 'signed_out_busy' }]);
    expect(unread.bodyUsed).toBe(false);
    expect(admin.reads.touched).toBe(touched);
    // The few seconds over, the bucket is asked again, and the minute's one row is already written.
    door.shutUntil = 0;
    expect((await call(admin, door, from(3))).status).toBe(429);
    expect(admin.bucketCalls).toHaveLength(2);
    expect(admin.inserts.map((row) => row.props.outcome)).toEqual(['rate_limited']);
  }, 240_000);

  it('a signed-in caller is served while the door is shut, and never touches the bucket', async () => {
    const admin = makeAdmin({ users: { 'jwt-u1': 'user-1' }, bucket: EMPTY });
    const door = newSignedOutDoor();
    expect((await call(admin, door, from(1))).status).toBe(429);
    expect(door.shutUntil).toBeGreaterThan(Date.now());
    expect((await call(admin, door, { Authorization: 'Bearer jwt-u1' })).status).toBe(200);
    expect(admin.bucketCalls).toHaveLength(1);
  }, 240_000);

  it('a capacity of 0 closes the door without asking the bucket', async () => {
    const admin = makeAdmin({ config: { capacity: 0, refill_per_sec: 20 } });
    const door = newSignedOutDoor();
    expect(await call(admin, door, from(1))).toEqual({ status: 429, body: { error: 'signed_out_busy' } });
    expect(admin.bucketCalls).toEqual([]);
    expect(door.shutUntil).toBeGreaterThan(Date.now());
  }, 240_000);

  it('a bucket that does not answer refuses, and the next caller is asked about again', async () => {
    const admin = makeAdmin({ bucket: { data: null, error: { message: 'down' } } });
    const door = newSignedOutDoor();
    expect((await call(admin, door, from(1))).status).toBe(429);
    expect(door.shutUntil).toBe(0);
  }, 240_000);
});
