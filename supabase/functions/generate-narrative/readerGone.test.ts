/**
 * readerGone.test.ts: a narration stops when its reader has gone.
 *
 * Each case runs the real handler with the provider stubbed, and counts the calls that
 * go out. Whichever way the reader leaves (the body cancelled, or the request's own
 * signal), the calls in flight are ended, no further part is begun, no second provider
 * is asked and no wait for a retry is sat out. AN ENHANCEMENT is the exception: it is paid
 * for and kept with its settlement, so it goes on to its end, as if its reader were there. Runs under `deno task test:edge`.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';
import { asPressed, claudeAnswer, isReading, promptOf, with271, writer } from './testkit.ts';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  PURCHASES_OPEN: 'true',
  ANTHROPIC_API_KEY: 'sk-ant-stub',
});
const { handleGenerateNarrative } = await import('./index.ts');
scopedEnv.release();

type Line = Record<string, unknown>;
type Call = { url: string; signal: AbortSignal | null; body: string };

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
/** The one provider there is. */
const CLAUDE = 'api.anthropic.com';
const written = (text: string) => new Response(
  JSON.stringify({ content: [{ type: 'text', text }], stop_reason: 'end_turn', usage: { input_tokens: 500, output_tokens: 40 } }),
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
  /** End the request itself while the database answers this. */
  abortAt?: string;
  /** The model the site's own switch names. */
  first?: string;
  /** The run's own deadline. */
  deadlineMs?: number;
  /** The model the account itself chose, where the site's switch names none. */
  held?: string;
  /** How long the usage rows take to be written. */
  writeMs?: number;
  /** The account's own day, kept from run to run: what it has cost so far, and its number. */
  day?: { cost: number; number: number };
};

async function run(o: Opts) {
  let finish!: () => void;
  const finished = new Promise<void>((r) => { finish = r; });
  const ctl = new AbortController();
  const rpc: string[] = [];
  const rows: Line[] = [];
  const laid: string[] = [];
  // deno-lint-ignore no-explicit-any
  const user: any = {
    auth: { getUser: () => Promise.resolve({ data: { user: { id: 'payer1', email: 'p@x.com' } }, error: null }) },
    rpc: (fn: string) => {
      rpc.push(fn);
      if (fn === o.abortAt) ctl.abort();
      if (fn === 'spend_credits' || fn === 'spend_credits_at') return Promise.resolve({ data: { ok: true, spend_id: 'ledger_row_gone', balance: 9, elevated: false }, error: null });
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
          maybeSingle: () => Promise.resolve({ data: o.held ? (table === 'profiles' ? { model_preference: o.held } : null) : table === 'system_config' ? { value: { forced_override: o.first ?? 'anthropic_claude_opus_4_8' } } : null, error: null }),
        }),
      }),
      insert: (r: Line[]) => { if (table === 'ai_usage_events') { return new Promise((ok) => setTimeout(() => { rows.push(...r); if (o.day) for (const row of r) o.day.cost += Number(row.estimated_cost_usd); ok({ error: null }); }, o.writeMs ?? 0)); } return Promise.resolve({ error: null }); },
    }),
    rpc: (fn: string, args: { p_estimate?: number }) => {
      rpc.push(fn);
      if (fn === 'release_ai_spend_reservation') finish();
      if (fn === 'reserve_ai_spend' && o.day) {
        const allowed = o.day.cost + Number(args.p_estimate) < o.day.number;
        return Promise.resolve({ data: { allowed, reservation_id: allowed ? 'res_stub' : null, reason: allowed ? null : 'account_day' }, error: null });
      }
      return Promise.resolve({ data: answers[fn] ?? null, error: null });
    },
  };
  with271(user);
  with271(admin, { laid });
  const calls: Call[] = [];
  const real = { fetch: globalThis.fetch, info: console.info, error: console.error, warn: console.warn };
  // deno-lint-ignore no-explicit-any
  (globalThis as any).fetch = (url: unknown, init?: RequestInit) => {
    const call = { url: String(url), signal: (init?.signal as AbortSignal | undefined) ?? null, body: String(init?.body) };
    calls.push(call);
    return o.answer(calls.length, call);
  };
  console.info = console.error = console.warn = () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  let callsWhenLeft = -1;
  try {
    const res = await handleGenerateNarrative(
      new Request('https://edge/generate-narrative', {
        method: 'POST',
        headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: 'Bearer jwt' },
        body: JSON.stringify(asPressed(o.body)),
        signal: ctl.signal,
      }),
      { userClient: () => user, adminClient: () => admin, runDeadlineMs: o.deadlineMs },
    );
    if (res.status !== 200) return { calls, callsWhenLeft, rows, laid, rpc, inTime: true, refusal: (await res.json()).error as string };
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
    return { calls, callsWhenLeft, rows, laid, rpc, inTime, refusal: null };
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

for (const kind of ['dailyLife', 'progression']) {
  for (const way of WAYS) {
    scopedEnv.test(`${kind}: the reader leaves at the first line (${way}): the calls in flight are ended and no other goes out`, async () => {
      const r = await run({
        body: BODIES[kind],
        answer: (_n, c) => later(() => written('{}'), 40, c.signal),
        onLine: async (l, how) => { if (started(l)) await (way === 'the body cancelled' ? how.leave() : how.abort()); },
      });
      assertEquals(r.inTime, true);
      assertEquals(r.calls.length, r.callsWhenLeft);
      assertEquals(r.calls.every((c) => c.url.includes(CLAUDE) && c.signal?.aborted === true), true);
      // What was asked is what is counted: one row for each call that went out.
      assertEquals(r.rows.length, r.calls.length);
    });
  }
}

for (const kind of ['progression']) {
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
      assertEquals(r.calls.slice(1).every((c) => c.url.includes(CLAUDE) && c.signal?.aborted === true), true);
      assertEquals(r.rows.length, r.calls.length);
      assertEquals(r.rpc.filter((fn) => fn === 'refund_credits').length, 0);
    });
  }
}

for (const kind of ['dailyLife', 'progression']) {
  scopedEnv.test(`${kind}: a part whose turn comes after the stop asks nobody and adds no row`, async () => {
    const r = await run({ body: BODIES[kind], abortAt: 'spend_credits', answer: (_n, c) => later(() => written('{}'), 1, c.signal) });
    assertEquals([r.inTime, r.calls.length, r.rows.length], [true, 0, 0]);
    // Nothing had arrived: the credits are back.
    assertEquals(r.rpc.filter((fn) => fn === 'refund_credits').length, 1);
  });
}

// ── An enhancement goes on without its reader ──
const write = writer();
const told = (init: { body: string }) => claudeAnswer(write(promptOf({ body: init.body })));
for (const way of WAYS) {
  for (const [when, at] of [['at the first line', started], ['after the opening account', isThesis]] as const) {
    scopedEnv.test(`narrative: the reader leaves ${when} (${way}): every call goes out and ends, the run is kept and spent, and nobody is told that it was laid`, async () => {
      const r = await run({
        body: BODIES.narrative,
        answer: (_n, c) => later(() => told(c), 15, c.signal),
        onLine: async (l, how) => { if (at(l)) await (way === 'the body cancelled' ? how.leave() : how.abort()); },
      });
      assertEquals([r.inTime, r.calls.length > r.callsWhenLeft], [true, true]);
      assertEquals([r.calls.some((c) => c.signal?.aborted), isReading(promptOf({ body: r.calls.at(-1)!.body }))], [false, true]);
      assertEquals(r.rows.length, r.calls.length);
      assertEquals([r.rpc.filter((fn) => fn === 'finish_enhancement').length, r.rpc.filter((fn) => fn === 'refund_credits').length], [1, 0]);
      assertEquals(r.laid, []);
    });
  }
}
scopedEnv.test('narrative: gone before the first call, it is asked and made all the same', async () => {
  const r = await run({ body: BODIES.narrative, abortAt: 'spend_credits_at', answer: (_n, c) => later(() => told(c), 1, c.signal) });
  assertEquals([r.inTime, r.calls.length > 1, r.rows.length], [true, true, r.calls.length]);
  assertEquals([r.rpc.filter((fn) => fn === 'finish_enhancement').length, r.rpc.filter((fn) => fn === 'refund_credits').length], [1, 0]);
});
scopedEnv.test('narrative: with its reader there to the last line, the page has laid it, and the row says so', async () => {
  const r = await run({ body: BODIES.narrative, answer: (_n, c) => later(() => told(c), 1, c.signal) });
  assertEquals([r.inTime, r.laid.length], [true, 1]);
});
scopedEnv.test('narrative: gone and out of time, it ends at its deadline inside the hosting limit, and is given back whole', async () => {
  const r = await run({
    body: BODIES.narrative, deadlineMs: 60,
    answer: (n, c) => later(() => told(c), n === 1 ? 1 : 5_000, c.signal),
    onLine: async (l, how) => { if (isThesis(l)) await how.leave(); },
  });
  assertEquals([r.inTime, r.rpc.filter((fn) => fn === 'finish_enhancement').length, r.rpc.filter((fn) => fn === 'refund_credits').length], [true, 0, 1]);
  // Its calls were cut by the deadline: each is counted at no less than it can have cost.
  assertEquals(r.rows.length, r.calls.length);
  // Side by side they end in no order: each row is held against its own call, by what each was allowed to write.
  const byOutput = <T>(list: T[], of: (x: T) => number) => [...list].sort((x, y) => of(x) - of(y));
  const calls = byOutput(r.calls.slice(1), (c) => mostOf(JSON.parse(c.body)).output);
  byOutput(r.rows.slice(1), (row) => Number(row.output_tokens)).forEach((row, i) => atMost(row, calls[i]));
});

scopedEnv.test('a wait before a retry ends with the reader: no second call goes out', async () => {
  const r = await run({
    body: BODIES.progression,
    answer: () => Promise.resolve(new Response('busy', { status: 429, headers: { 'retry-after': '3' } })),
    onLine: async (l, how) => { if (started(l)) { await new Promise((ok) => setTimeout(ok, 10)); await how.leave(); } },
  });
  assertEquals(r.inTime, true);
  assertEquals([r.calls.length, r.rows.length], [1, 1]);
});

for (const kind of ['narrative', 'dailyLife', 'progression']) {
  scopedEnv.test(`${kind}: there is no second provider: with Claude down nobody else is asked, the run fails and its credits go back`, async () => {
    const r = await run({ body: BODIES[kind], answer: () => Promise.reject(new TypeError('connection reset')) });
    assertEquals([r.inTime, r.calls.length, r.calls.every((c) => c.url.includes(CLAUDE))], [true, kind === 'dailyLife' ? 5 : 1, true]);
    assertEquals([r.rows.length, r.rows.some((row) => row.fellback || row.provider !== 'anthropic')], [r.calls.length, false]);
    assertEquals(r.rpc.filter((fn) => fn === 'refund_credits').length, 1);
  });
}

// ── A call cut short is counted all the same ──

/** What a call sent, and the most it may write back, read from the request itself. */
const mostOf = (init: { messages: Array<{ content: string | Array<{ text: string }> }>; max_tokens: number }) => {
  const c = init.messages[0].content;
  const text = typeof c === 'string' ? c : c.map((b) => b.text).join('');
  return { input: new TextEncoder().encode(text).length, output: init.max_tokens };
};

for (const first of ['anthropic_claude_haiku_4_5', 'anthropic_claude_opus_4_8']) {
  scopedEnv.test(`${first.split('_')[2]}: a call cut short is counted at no less than it can have cost, and its credits go back`, async () => {
    const r = await run({
      body: { ...BODIES.dailyLife, settlement: { ...SETTLEMENT, arrivalScene: '\u5b9f'.repeat(800) } },
      first,
      answer: (_n, c) => later(() => written('{}'), 40, c.signal),
      onLine: async (l, how) => { if (started(l)) await how.leave(); },
    });
    assertEquals(r.rows.length, 5);
    r.rows.forEach((row, i) => {
      const most = mostOf(JSON.parse(r.calls[i].body));
      assertEquals([Number(row.input_tokens) >= most.input, Number(row.output_tokens) >= most.output, row.tokens_estimated], [true, true, true]);
    });
    assertEquals(r.rpc.filter((fn) => fn === 'refund_credits').length, 1);
  });
}

scopedEnv.test('twenty starts, each left before the first line of it came, fill the account\'s day: the next is refused, and nothing is spent', async () => {
  const day = { cost: 0, number: 3 };
  // A town as full as a town is made, with its campaign's words and its chronicle beside it, as the page sends them.
  const words = 'The mill stands idle while the granary fills, and nobody in the square will say why. ';
  const many = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_x, i) => f(i));
  // (An enhancement is not cut by its reader, so it is counted at what it came to: above.)
  const body = {
    ...BODIES.dailyLife,
    aiGuidance: words.repeat(45),
    chronicleContext: { items: many(12, (i) => ({ when: `week ${i}`, what: words.repeat(2), detail: words.repeat(4), source: 'pulse', party: i % 2 === 0 })) },
    settlement: {
      ...SETTLEMENT,
      institutions: many(12, (i) => ({ name: `House ${i}`, category: 'trade', desc: words.repeat(3) })),
      npcs: many(6, (i) => ({ id: `n${i}`, name: `Ada ${i}`, role: 'miller', goal: { short: words.repeat(2) }, secret: { what: words.repeat(2) }, personality: words })),
      powerStructure: { factions: many(6, (i) => ({ faction: `Guild ${i}`, desc: words.repeat(3) })), conflicts: many(4, () => ({ issue: words.repeat(2), stakes: words })) },
    },
  };
  let starts = 0;
  let refusal: string | null = null;
  while (starts < 21 && refusal === null) {
    const r = await run({
      body, day, first: 'anthropic_claude_opus_4_8',
      answer: (_n, c) => later(() => written('{}'), 40, c.signal),
      onLine: async (l, how) => { if (started(l)) await how.leave(); },
    });
    refusal = r.refusal;
    if (refusal === null) starts += 1;
    else assertEquals([r.calls.length, r.rpc.some((fn) => fn.startsWith('spend_credits'))], [0, false]);
  }
  assertEquals(refusal, 'You have reached today\u2019s limit for enhancements. Try again tomorrow.');
  assertEquals(starts > 0 && starts <= 20, true, `${starts} starts`);
});

scopedEnv.test('a run is kept alive to its last step: what it cost is written before the platform may end it', async () => {
  // deno-lint-ignore no-explicit-any
  const g = globalThis as any;
  const kept: Promise<unknown>[] = [];
  // The rows take their time to be written: the promise must not end before they are.
  let ended = false;
  let heldAtTheRow = false;
  g.EdgeRuntime = { waitUntil: (p: Promise<unknown>) => { kept.push(p); if (kept.length === 1) p.then(() => { ended = true; }); } };
  setTimeout(() => { heldAtTheRow = kept.length > 0 && !ended; }, 40);
  try {
    const r = await run({
      body: BODIES.narrative,
      answer: (_n, c) => later(() => written('{}'), 40, c.signal),
      writeMs: 60,
      onLine: async (l, how) => { if (started(l)) await how.leave(); },
    });
    assertEquals(kept.length >= 1, true);
    assertEquals(heldAtTheRow, true);
    await kept[0];
    assertEquals([r.rows.length, r.rpc.includes('release_ai_spend_reservation')], [r.calls.length, true]);
  } finally { delete g.EdgeRuntime; }
});

/** The least a cut call may be counted at, against its row. */
const atMost = (row: Line, call: Call) => {
  const most = mostOf(JSON.parse(call.body));
  assertEquals([Number(row.input_tokens) >= most.input, Number(row.output_tokens) >= most.output], [true, true]);
};

scopedEnv.test('a call that ran out of time is counted as one cut by its reader is', async () => {
  const r = await run({ body: BODIES.dailyLife, deadlineMs: 30, answer: (_n, c) => later(() => written('{}'), 5_000, c.signal) });
  assertEquals([r.inTime, r.rows.length], [true, 5]);
  r.rows.forEach((row, i) => atMost(row, r.calls[i]));
});

scopedEnv.test("a preference that is no longer served is Claude's at the same tier: an account that chose the small model pays and is counted as the small one", async () => {
  for (const [held, model] of [['anthropic_claude_haiku_4_5', 'haiku'], ['chatgpt_fast', 'haiku'], ['another_house_5_mini', 'haiku'], ['another_house_5_2', 'opus'], ['x', 'opus']]) {
    const r = await run({ body: BODIES.dailyLife, held, answer: (_n, c) => later(() => written('At dawn.'), 1, c.signal) });
    assertEquals([r.inTime, r.rows.length, r.rows.every((row) => String(row.model).includes(model))], [true, 5, true], held);
  }
});

scopedEnv.test('an answer cut at its length is counted at what the provider reported of it', async () => {
  const cut = () => Promise.resolve(new Response(
    JSON.stringify({ content: [{ type: 'text', text: 'A vill' }], stop_reason: 'max_tokens', usage: { input_tokens: 777, output_tokens: 2_600 } }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  ));
  const r = await run({ body: BODIES.progression, answer: cut });
  assertEquals([r.rows.length, r.rows[0].input_tokens, r.rows[0].output_tokens, r.rows[0].tokens_estimated, r.rows[0].ok], [1, 777, 2_600, false, false]);
});

scopedEnv.test('an answer of an enhancement cut at its limit, or refused, is counted at what the provider reported of it, and is no text', async () => {
  for (const stop_reason of ['max_tokens', 'refusal']) {
    const r = await run({ body: BODIES.narrative, answer: () => Promise.resolve(claudeAnswer('A vill', { stop_reason, usage: { input_tokens: 700, cache_read_input_tokens: 77, output_tokens: 2_600 } })) });
    assertEquals([r.rows.length, r.rows[0].input_tokens, r.rows[0].output_tokens, r.rows[0].tokens_estimated, r.rows[0].ok], [1, 777, 2_600, false, false]);
    assertEquals(r.rpc.filter((fn) => fn === 'refund_credits').length, 1);
  }
});
