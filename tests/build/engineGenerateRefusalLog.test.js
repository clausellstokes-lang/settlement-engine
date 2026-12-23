/**
 * engineGenerateRefusalLog.test.js — A REFUSED CALL WRITES AT MOST ONE COST-LOG ROW PER LIMITER
 * KEY PER LIMITER WINDOW (the sixteenth chair's ruling on part B, engine-generate, 2026-12-06).
 *
 * Driven on the REAL handler (bundled from supabase/functions/engine-generate/index.ts by the
 * repository's own loader, e2e/support/engineFunction.js), with a service-role double whose
 * limiter counts every key as `ingest_check_rate` does inside one window. The guarantee:
 *   - many calls the rate guard refuses, from one key in one window, write ONE `rate_limited` row;
 *   - a second key's refusals write their own one row;
 *   - a refusal by the day window is bounded the same way, in the day window;
 *   - an allowed call is logged exactly as before (one `ok` row per call);
 *   - a limiter that errors still answers 429 and writes no row.
 * The same arms run under Deno in supabase/functions/engine-generate/index.test.ts (CI).
 */
import { describe, it, expect, beforeAll } from 'vitest';

const ENV = { SUPABASE_URL: 'https://stub.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy' };
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

/** @type {(req: Request, deps?: object) => Promise<Response>} */
let handleEngineGenerate;

beforeAll(async () => {
  globalThis.Deno = /** @type {any} */ ({ env: { get: (k) => ENV[k] ?? '' } });
  const { loadEngineFunction } = await import('../../e2e/support/engineFunction.js');
  ({ handleEngineGenerate } = await loadEngineFunction());
}, 120_000);

/**
 * A service-role double: a counting limiter (one window), the cost log's inserts.
 * @param {{ refuseDay?: boolean, rateError?: boolean }} [opts]
 */
function makeAdmin({ refuseDay = false, rateError = false } = {}) {
  const counts = new Map();
  /** @type {Array<Record<string, any>>} */
  const inserts = [];
  const client = {
    auth: { getUser: async () => ({ data: { user: null }, error: { message: 'no session' } }) },
    from() {
      const q = {
        select: () => q,
        eq: () => q,
        maybeSingle: async () => ({ data: null, error: null }),
        insert: async (row) => { inserts.push(row); return { error: null }; },
      };
      return q;
    },
    rpc: async (fn, args = {}) => {
      if (fn === 'account_is_active') return { data: true, error: null };
      if (fn === 'consume_token_bucket') return { data: { allowed: true }, error: null };
      if (rateError) return { data: null, error: { message: 'limiter down' } };
      const key = String(args.p_key);
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      if (refuseDay && key.startsWith('engd:')) return { data: false, error: null };
      return { data: n <= Number(args.p_max), error: null };
    },
  };
  return { inserts, adminClient: () => client };
}

const post = (ip, body = { seed: 'refusal', config: { settType: 'thorp' } }) => new Request('https://edge.test/functions/v1/engine-generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'user-agent': UA, 'cf-connecting-ip': ip },
  body: JSON.stringify(body),
});

/** `n` calls from one address; their statuses. */
async function calls(admin, ip, n, body) {
  const statuses = [];
  for (let i = 0; i < n; i++) {
    const res = await handleEngineGenerate(post(ip, body), { adminClient: admin.adminClient });
    statuses.push(res.status);
    await res.text();
  }
  return statuses;
}

const outcomes = (admin) => admin.inserts.map((row) => row.props.outcome);
const limitedRows = (admin) => admin.inserts.filter((row) => row.props.outcome === 'rate_limited');

describe('a refused call writes at most one cost-log row per limiter key per limiter window', () => {
  it('twenty refused calls from one key in one window write one rate_limited row; the six allowed are logged as before', async () => {
    const admin = makeAdmin();
    const statuses = await calls(admin, '203.0.113.7', 26, { op: 'derive', seed: 's', config: { settType: 'thorp' } });
    expect(statuses).toEqual([...Array(6).fill(200), ...Array(20).fill(429)]);
    expect(outcomes(admin)).toEqual([...Array(6).fill('ok'), 'rate_limited']);
  }, 240_000);

  it('a second key writes its own one row', async () => {
    const admin = makeAdmin();
    await calls(admin, '203.0.113.7', 10, { op: 'derive', seed: 's', config: { settType: 'thorp' } });
    await calls(admin, '198.51.100.23', 10, { op: 'derive', seed: 's', config: { settType: 'thorp' } });
    const limited = limitedRows(admin);
    expect(limited).toHaveLength(2);
    expect(new Set(limited.map((row) => row.props.caller_hash)).size).toBe(2);
    expect(outcomes(admin).filter((o) => o === 'ok')).toHaveLength(12);
  }, 240_000);

  it('refusals by the day window write one row in that window', async () => {
    const admin = makeAdmin({ refuseDay: true });
    const statuses = await calls(admin, '203.0.113.7', 5, { op: 'derive', seed: 's', config: { settType: 'thorp' } });
    expect(statuses).toEqual(Array(5).fill(429));
    expect(outcomes(admin)).toEqual(['rate_limited']);
  }, 240_000);

  it('a limiter that errors answers 429 every time and writes no row', async () => {
    const admin = makeAdmin({ rateError: true });
    const statuses = await calls(admin, '203.0.113.7', 4, { op: 'derive', seed: 's', config: { settType: 'thorp' } });
    expect(statuses).toEqual(Array(4).fill(429));
    expect(admin.inserts).toHaveLength(0);
  }, 240_000);
});
