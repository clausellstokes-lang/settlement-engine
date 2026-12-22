/**
 * readerGone.test.ts: a narration stops when its reader has gone.
 *
 * Each case runs the real handler with the provider stubbed, and counts the calls that
 * go out. Whichever way the reader leaves (the body cancelled, or the request's own
 * signal), the calls in flight are ended, no further part is begun, no second provider
 * is asked and no wait for a retry is sat out. Runs under `deno task test:edge`.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  ANTHROPIC_API_KEY: 'sk-ant-stub',
  OPENAI_API_KEY: 'sk-openai-stub',
});
const { handleGenerateNarrative } = await import('./index.ts');
scopedEnv.release();

type Line = Record<string, unknown>;
type Call = { url: string; signal: AbortSignal | null };

const SETTLEMENT = {
  name: 'Testford',
  tier: 'village',
  population: 400,
  config: { terrainType: 'hills', culture: 'frontier', tradeRouteAccess: 'road' },
  arrivalScene: 'The road climbs to a palisade.',
  coherenceNotes: ['The mill is idle and the granary full.'],
  history: { historicalEvents: [{ name: 'The fire', description: 'The old hall burned.' }] },
  institutions: [{ name: 'The mill', description: "It grinds the valley's grain." }],
  npcs: [{ id: 'n1', name: 'Ada', role: 'miller', description: 'She keeps the mill.' }],
  powerStructure: { conflicts: [{ name: 'The water', description: 'Two farms want one stream.', stakes: 'The stream.' }] },
};
const BODIES: Record<string, Record<string, unknown>> = {
  narrative: { type: 'narrative', settlement: SETTLEMENT },
  dailyLife: { type: 'dailyLife', settlement: SETTLEMENT },
  progression: { type: 'progression', settlement: SETTLEMENT, changeType: 'addInstitution', changeLabel: 'grew', priorNarrative: { thesis: 'Before.' } },
};
// The first provider here is the OpenAI one, its peer the other.
const FIRST = 'api.openai.com';
const written = (text: string) => new Response(
  JSON.stringify({ status: 'completed', output_text: text, content: [{ type: 'text', text }], usage: { input_tokens: 500, output_tokens: 40 } }),
  { status: 200, headers: { 'Content-Type': 'application/json' } },
);

/** Resolves with `answer` after `ms`, or rejects at once when `signal` ends the call, as the real fetch does. */
function later(answer: () => Response, ms: number, signal: AbortSignal | null): Promise<Response> {
  return new Promise((ok, no) => {
    const end = () => { clearTimeout(t); no(signal!.reason ?? new DOMException('aborted', 'AbortError')); };
    const t = setTimeout(() => { signal?.removeEventListener('abort', end); ok(answer()); }, ms);
    if (signal?.aborted) return end();
    signal?.addEventListener('abort', end, { once: true });
  });
}

type Opts = {
  body: Record<string, unknown>;
  /** What the n-th call (from 1) answers. */
  answer: (n: number, call: Call) => Promise<Response>;
  /** Called with each line; `leave` closes the body, `abort` ends the request itself. */
  onLine?: (l: Line, how: { leave: () => Promise<void>; abort: () => void }) => void | Promise<void>;
};

async function run(o: Opts) {
  let finish!: () => void;
  const finished = new Promise<void>((r) => { finish = r; });
  const rpc: string[] = [];
  const rows: Line[] = [];
  // deno-lint-ignore no-explicit-any
  const user: any = {
    auth: { getUser: () => Promise.resolve({ data: { user: { id: 'payer1', email: 'p@x.com' } }, error: null }) },
    rpc: (fn: string) => {
      rpc.push(fn);
      if (fn === 'spend_credits') return Promise.resolve({ data: { ok: true, spend_id: 'ledger_row_gone', balance: 9, elevated: false }, error: null });
      return Promise.resolve({ data: false, error: null });
    },
  };
  const answers: Record<string, unknown> = {
    account_is_active: true,
    reserve_ai_spend: { allowed: true, reservation_id: 'res_stub' },
    get_credit_balance: 100,
    consume_ai_generate_rate_limit: { allowed: true },
    refund_credits: { ok: true },
  };
  // deno-lint-ignore no-explicit-any
  const admin: any = {
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () => Promise.resolve({ data: table === 'system_config' ? { value: { forced_override: 'openai_gpt_5_2' } } : null, error: null }),
        }),
      }),
      insert: (r: Line[]) => { if (table === 'ai_usage_events') rows.push(...r); return Promise.resolve({ error: null }); },
    }),
    rpc: (fn: string) => {
      rpc.push(fn);
      if (fn === 'release_ai_spend_reservation') finish();
      return Promise.resolve({ data: answers[fn] ?? null, error: null });
    },
  };
  const calls: Call[] = [];
  const real = { fetch: globalThis.fetch, info: console.info, error: console.error, warn: console.warn };
  // deno-lint-ignore no-explicit-any
  (globalThis as any).fetch = (url: unknown, init?: RequestInit) => {
    const call = { url: String(url), signal: (init?.signal as AbortSignal | undefined) ?? null };
    calls.push(call);
    return o.answer(calls.length, call);
  };
  console.info = console.error = console.warn = () => {};
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let callsWhenLeft = -1;
  try {
    const res = await handleGenerateNarrative(
      new Request('https://edge/generate-narrative', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer jwt' },
        body: JSON.stringify(o.body),
        signal: ctl.signal,
      }),
      { userClient: () => user, adminClient: () => admin },
    );
    const reader = res.body!.getReader();
    const dec = new TextDecoder();
    let buf = '';
    let left = false;
    const leave = async () => { left = true; callsWhenLeft = calls.length; await reader.cancel(); };
    const abort = () => { left = true; callsWhenLeft = calls.length; ctl.abort(); };
    while (!left) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while (!left && (i = buf.indexOf('\n')) >= 0) {
        const line = JSON.parse(buf.slice(0, i));
        buf = buf.slice(i + 1);
        await o.onLine?.(line, { leave, abort });
      }
    }
    // The run ends of itself; a time of the case's own, so that a run that does not end is red and not a wait.
    const inTime = await Promise.race([
      finished.then(() => true),
      new Promise<boolean>((r) => { timer = setTimeout(() => r(false), 2_500); }),
    ]);
    return { calls, callsWhenLeft, rows, rpc, inTime };
  } finally {
    clearTimeout(timer);
    globalThis.fetch = real.fetch;
    console.info = real.info;
    console.error = real.error;
    console.warn = real.warn;
  }
}

const isThesis = (l: Line) => l.field === 'thesis' && l.value !== undefined;
const started = (l: Line) => l.status === 'started';
const WAYS = ['the body cancelled', "the request's own signal"] as const;

for (const kind of ['narrative', 'dailyLife', 'progression']) {
  for (const way of WAYS) {
    scopedEnv.test(`${kind}: the reader leaves at the first line (${way}): the calls in flight are ended and no other goes out`, async () => {
      const r = await run({
        body: BODIES[kind],
        answer: (_n, c) => later(() => written('{}'), 40, c.signal),
        onLine: async (l, how) => { if (started(l)) await (way === 'the body cancelled' ? how.leave() : how.abort()); },
      });
      assertEquals(r.inTime, true);
      assertEquals(r.calls.length, r.callsWhenLeft);
      assertEquals(r.calls.every((c) => c.url.includes(FIRST) && c.signal?.aborted === true), true);
      // What was asked is what is counted: one row for each call that went out.
      assertEquals(r.rows.length, r.calls.length);
    });
  }
}

for (const kind of ['narrative', 'progression']) {
  for (const way of WAYS) {
    scopedEnv.test(`${kind}: the reader leaves after the thesis (${way}): the parts in flight are ended, none is begun after, the spend stands`, async () => {
      const r = await run({
        body: BODIES[kind],
        answer: (n, c) => later(() => written(n === 1 ? 'A frontier village.' : '{}'), n === 1 ? 1 : 40, c.signal),
        onLine: async (l, how) => {
          if (!isThesis(l)) return;
          await new Promise((ok) => setTimeout(ok, 10)); // the first parts are asked for
          await (way === 'the body cancelled' ? how.leave() : how.abort());
        },
      });
      assertEquals(r.inTime, true);
      assertEquals(r.callsWhenLeft > 1, true);
      assertEquals(r.calls.length, r.callsWhenLeft);
      assertEquals(r.calls.slice(1).every((c) => c.url.includes(FIRST) && c.signal?.aborted === true), true);
      assertEquals(r.rows.length, r.calls.length);
      assertEquals(r.rpc.filter((fn) => fn === 'refund_credits').length, 0);
    });
  }
}

scopedEnv.test('a wait before a retry ends with the reader: no second call goes out', async () => {
  const r = await run({
    body: BODIES.narrative,
    answer: () => Promise.resolve(new Response('busy', { status: 429, headers: { 'retry-after': '3' } })),
    onLine: async (l, how) => { if (started(l)) { await new Promise((ok) => setTimeout(ok, 10)); await how.leave(); } },
  });
  assertEquals(r.inTime, true);
  assertEquals([r.calls.length, r.rows.length], [1, 1]);
});

scopedEnv.test('with its reader there, a provider that is down still gives way to its peer', async () => {
  const r = await run({
    body: BODIES.narrative,
    answer: (_n, c) => c.url.includes(FIRST) ? Promise.reject(new TypeError('connection reset')) : later(() => written('{}'), 1, c.signal),
  });
  assertEquals(r.inTime, true);
  assertEquals(r.calls.some((c) => !c.url.includes(FIRST)), true);
  assertEquals(r.rows.length, r.calls.length);
});
