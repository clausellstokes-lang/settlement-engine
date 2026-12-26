/**
 * emptyOutput.test.ts — EXECUTION tests that a BILLED-but-BLANK provider response
 * is treated as a thesis-stage FAILURE (full refund), not a silent success.
 *
 * Deno test (runs under `deno task test:edge`, NOT vitest). Companion to
 * index.test.ts, which induces failure by leaving the provider key unset (a
 * thrown "not configured" error). THIS file exercises the OTHER failure mode:
 * the provider call SUCCEEDS (HTTP 200) but yields no usable text —
 *   (a) an Anthropic 200 with an empty content block, and
 *   (b) an OpenAI Responses 200 with status:'incomplete' + empty output_text
 *       (reasoning-token budget starvation — finding #2).
 * Before the fix both wrote aiClone.thesis='' with done:true and charged the
 * full spend for blank output. Now an empty/whitespace thesis (and an incomplete
 * OpenAI response) throws into the SAME refund path as a thrown provider error:
 * shouldRefundOnFailure('thesis') → full refund via the captured spend_id.
 *
 * Provider selection is server-authoritative (resolveModelPreference reads
 * system_config forced_override + profiles), so the admin stub's `from()`
 * returns a forced_override to pin the provider under test. `fetch` is stubbed
 * per-test to return the exact provider envelope we want to exercise.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';
import { asPressed, claudeAnswer, promptOf, with271, writer } from './testkit.ts';

// Set BOTH keys BEFORE importing the module — callAnthropic/callOpenAI read them
// into module-scope constants at load, and these tests need the key check to
// PASS so the (mocked) fetch is reached rather than short-circuiting.
const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  PURCHASES_OPEN: 'true',
  ANTHROPIC_API_KEY: 'sk-ant-stub',
  OPENAI_API_KEY: 'sk-openai-stub',
});

const { handleGenerateNarrative } = await import('./index.ts');
// The import above has read the stubs at module scope; hand the ambient environment
// back so nothing this suite supplied is visible while any OTHER suite runs.
scopedEnv.release();

/** user-client stub: verified identity + spend_credits (records every rpc). */
function makeUserClient(spendResult: Record<string, unknown>) {
  const rpc: Array<{ fn: string; args: unknown }> = [];
  // deno-lint-ignore no-explicit-any
  const client: any = {
    auth: {
      getUser: () => Promise.resolve({ data: { user: { id: 'payer1', email: 'p@x.com' } }, error: null }),
    },
    rpc: (fn: string, args: unknown) => {
      rpc.push({ fn, args });
      if (fn === 'spend_credits' || fn === 'spend_credits_at') return Promise.resolve({ data: spendResult, error: null });
      if (fn === 'current_user_is_privileged') return Promise.resolve({ data: false, error: null });
      return Promise.resolve({ data: null, error: null });
    },
  };
  with271(client);
  return { rpc, userClient: () => client };
}

/** Admin (service-role) stub: gate + refund + spend-cap + a `from()` that pins the
 *  server-resolved model preference via a system_config forced_override. */
function makeAdminClient(forcedOverride: string, onRpc?: (fn: string) => void) {
  const rpc: Array<{ fn: string; args: unknown }> = [];
  // deno-lint-ignore no-explicit-any
  const from = (table: string): any => ({
    select: () => ({
      eq: () => ({
        maybeSingle: () => {
          if (table === 'system_config') {
            return Promise.resolve({ data: { value: { forced_override: forcedOverride } }, error: null });
          }
          return Promise.resolve({ data: null, error: null });
        },
      }),
    }),
    // ai_usage_events insert (metering) — best-effort no-op.
    insert: () => Promise.resolve({ error: null }),
  });
  // deno-lint-ignore no-explicit-any
  const client: any = {
    from,
    rpc: (fn: string, args: unknown) => {
      rpc.push({ fn, args });
      onRpc?.(fn);
      if (fn === 'account_is_active') return Promise.resolve({ data: true, error: null });
      if (fn === 'reserve_ai_spend') {
        return Promise.resolve({ data: { allowed: true, reservation_id: 'res_stub' }, error: null });
      }
      if (fn === 'release_ai_spend_reservation') return Promise.resolve({ data: true, error: null });
      if (fn === 'get_credit_balance') return Promise.resolve({ data: 100, error: null });
      if (fn === 'consume_ai_generate_rate_limit') return Promise.resolve({ data: { allowed: true }, error: null });
      if (fn === 'refund_credits') return Promise.resolve({ data: { ok: true }, error: null });
      return Promise.resolve({ data: null, error: null });
    },
  };
  with271(client);
  return { rpc, adminClient: () => client };
}

const SETTLEMENT = {
  name: 'Testford',
  tier: 'village',
  population: 400,
  config: { terrainType: 'hills', culture: 'frontier', tradeRouteAccess: 'road' },
};

const req = (body: unknown) =>
  new Request('https://edge/generate-narrative', {
    method: 'POST',
    headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: 'Bearer jwt' },
    body: JSON.stringify(asPressed(body)),
  });

async function drain(res: Response): Promise<Record<string, unknown>[]> {
  if (!res.body) return [];
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let out = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    out += decoder.decode(value, { stream: true });
  }
  return out.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
}

/** Install a fetch stub for the provider host, restore the real fetch after. */
function withFetch(handler: (url: string, init: RequestInit) => Response, run: () => Promise<void>) {
  const real = globalThis.fetch;
  // deno-lint-ignore no-explicit-any
  (globalThis as any).fetch = (input: string | URL | Request, init?: RequestInit) =>
    Promise.resolve(handler(String(input), init ?? {}));
  return run().finally(() => { globalThis.fetch = real; });
}

const SPEND_ID = 'ledger_row_empty';

/** Assert the drained stream shows a thesis-failure + refund via the captured id. */
function assertRefunded(lines: Record<string, unknown>[], admin: ReturnType<typeof makeAdminClient>) {
  // The stream never emitted a `done:true` success line for blank output.
  assertEquals(lines.some((l) => l.done === true), false);
  const errLine = lines.find((l) => typeof l.error === 'string');
  assertEquals(errLine !== undefined, true);
  assertEquals(errLine!.refunded, true);
  // Refund ran EXACTLY once against the captured spend_id.
  const refunds = admin.rpc.filter((c) => c.fn === 'refund_credits');
  assertEquals(refunds.length, 1);
  assertEquals((refunds[0].args as { spend_ledger_row: string }).spend_ledger_row, SPEND_ID);
}

scopedEnv.test('an EMPTY Anthropic thesis (200 with blank content) refunds and is NOT a success', async () => {
  const user = makeUserClient({ ok: true, spend_id: SPEND_ID, balance: 9, elevated: false });
  const admin = makeAdminClient('anthropic_claude_opus_4_8');
  await withFetch(
    (url) => {
      // Anthropic Messages: 200 with an empty text block (billed, no output).
      if (url.includes('api.anthropic.com')) {
        return claudeAnswer('   ');
      }
      return new Response('{}', { status: 200 });
    },
    async () => {
      const res = await handleGenerateNarrative(
        req({ type: 'narrative', settlement: SETTLEMENT }),
        { userClient: user.userClient, adminClient: admin.adminClient },
      );
      assertEquals(res.status, 200);          // stream opens; failure is in-band
      assertRefunded(await drain(res), admin);
      // Spend ran exactly once — no double-spend on the empty-output path.
      assertEquals(user.rpc.filter((c) => c.fn === 'spend_credits_at').length, 1);
    },
  );
});

scopedEnv.test('an OpenAI status:incomplete response (reasoning starved the budget) refunds', async () => {
  const user = makeUserClient({ ok: true, spend_id: SPEND_ID, balance: 9, elevated: false });
  const admin = makeAdminClient('openai_gpt_5_2');
  let sawReasoning = false;
  let sawHeadroom = false;
  await withFetch(
    (url, init) => {
      if (url.includes('api.openai.com')) {
        // Finding #2: the request must carry an explicit minimal reasoning effort
        // and headroom above the 600-token thesis budget so reasoning can't starve
        // the visible output silently.
        const sent = JSON.parse(String(init.body ?? '{}'));
        sawReasoning = sent?.reasoning?.effort === 'low';
        sawHeadroom = typeof sent?.max_output_tokens === 'number' && sent.max_output_tokens > 600;
        // Responses API: reasoning consumed the whole budget → incomplete + empty.
        return new Response(
          JSON.stringify({
            status: 'incomplete',
            incomplete_details: { reason: 'max_output_tokens' },
            output_text: '',
            output: [],
            usage: { input_tokens: 500, output_tokens: 600 },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('{}', { status: 200 });
    },
    async () => {
      const res = await handleGenerateNarrative(
        req({ type: 'progression', settlement: SETTLEMENT, changeType: 'addInstitution', changeLabel: 'grew', priorNarrative: { thesis: 'Before.' } }),
        { userClient: user.userClient, adminClient: admin.adminClient },
      );
      assertEquals(res.status, 200);
      assertRefunded(await drain(res), admin);
      assertEquals(sawReasoning, true);   // reasoning:{ effort:'low' } was sent
      assertEquals(sawHeadroom, true);    // max_output_tokens > the pass budget
    },
  );
});

scopedEnv.test('a NON-EMPTY OpenAI completed response streams a done:true success (control)', async () => {
  const user = makeUserClient({ ok: true, spend_id: SPEND_ID, balance: 9, elevated: false });
  const admin = makeAdminClient('openai_gpt_5_2');
  await withFetch(
    (url) => {
      if (url.includes('api.openai.com')) {
        // A real completed thesis + then non-empty refinement/dailyLife passes.
        // Refinement passes JSON.parse the body, so return a JSON object; the
        // thesis/dailyLife just take the text. A single generic body that is
        // valid JSON works for all: prose passes read output_text as-is, JSON
        // passes parse it. Use a JSON object string so safeJsonParse succeeds.
        return new Response(
          JSON.stringify({
            status: 'completed',
            output_text: '{"thesis":"A frontier village clinging to the hills."}',
            usage: { input_tokens: 500, output_tokens: 40 },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('{}', { status: 200 });
    },
    async () => {
      const res = await handleGenerateNarrative(
        req({ type: 'progression', settlement: SETTLEMENT, changeType: 'addInstitution', changeLabel: 'grew', priorNarrative: { thesis: 'Before.' } }),
        { userClient: user.userClient, adminClient: admin.adminClient },
      );
      assertEquals(res.status, 200);
      const lines = await drain(res);
      // A completed, non-empty thesis reaches done:true and NEVER refunds.
      assertEquals(lines.some((l) => l.done === true), true);
      assertEquals(admin.rpc.some((c) => c.fn === 'refund_credits'), false);
    },
  );
});

// ── A standalone dailyLife run refunds only when NOTHING was streamed ──
// Its paragraphs run in parallel and each is streamed as it finishes. The first provider call
// below returns a real paragraph; every other returns a blank one (a failure of that paragraph).

/** Anthropic stub: the first `good` calls return a paragraph, every later one a blank block. */
function dailyLifeFetch(good: number) {
  let calls = 0;
  return (url: string) => {
    if (url.includes('api.anthropic.com')) {
      calls += 1;
      const text = calls <= good ? 'At dawn the bakers light the first ovens.' : '   ';
      return new Response(
        JSON.stringify({ content: [{ type: 'text', text }], usage: { input_tokens: 500, output_tokens: text.trim() ? 20 : 0 } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }
    return new Response('{}', { status: 200 });
  };
}

scopedEnv.test('a DAILY-LIFE run that made one of its five paragraphs before the others failed gives its credits back', async () => {
  const user = makeUserClient({ ok: true, spend_id: SPEND_ID, balance: 9, elevated: false });
  const admin = makeAdminClient('anthropic_claude_opus_4_8');
  await withFetch(dailyLifeFetch(1), async () => {
    const res = await handleGenerateNarrative(
      req({ type: 'dailyLife', settlement: SETTLEMENT }),
      { userClient: user.userClient, adminClient: admin.adminClient },
    );
    assertEquals(res.status, 200);
    const lines = await drain(res);
    // One paragraph reached the user; the others failed.
    assertEquals(lines.filter((l) => typeof l.field === 'string' && typeof l.value === 'string').length, 1);
    assertEquals(lines.some((l) => typeof l.field === 'string' && typeof l.error === 'string'), true);
    // The run ends in its failure line, which says the credits are back (fewer than half its parts made)...
    const errLine = lines.find((l) => typeof l.error === 'string' && l.field === undefined);
    assertEquals(errLine !== undefined, true);
    assertEquals(errLine!.refunded, true);
    // ...and they are: refunded once, of the one spend.
    assertEquals(admin.rpc.filter((c) => c.fn === 'refund_credits').length, 1);
    assertEquals(user.rpc.filter((c) => c.fn === 'spend_credits').length, 1);
  });
});

scopedEnv.test('a DAILY-LIFE run that streamed NOTHING refunds in full', async () => {
  const user = makeUserClient({ ok: true, spend_id: SPEND_ID, balance: 9, elevated: false });
  const admin = makeAdminClient('anthropic_claude_opus_4_8');
  await withFetch(dailyLifeFetch(0), async () => {
    const res = await handleGenerateNarrative(
      req({ type: 'dailyLife', settlement: SETTLEMENT }),
      { userClient: user.userClient, adminClient: admin.adminClient },
    );
    assertEquals(res.status, 200);
    const lines = await drain(res);
    assertEquals(lines.some((l) => typeof l.field === 'string' && typeof l.value === 'string'), false);
    assertEquals(lines.some((l) => l.done === true), false);
    // The run's own failure line (not a paragraph's) says the refund was made...
    const errLine = lines.find((l) => typeof l.error === 'string' && l.field === undefined);
    assertEquals(errLine !== undefined, true);
    assertEquals(errLine!.refunded, true);
    // ...and it was: exactly once, against the captured spend_id.
    const refunds = admin.rpc.filter((c) => c.fn === 'refund_credits');
    assertEquals(refunds.length, 1);
    assertEquals((refunds[0].args as { spend_ledger_row: string }).spend_ledger_row, SPEND_ID);
    assertEquals(user.rpc.filter((c) => c.fn === 'spend_credits').length, 1);
  });
});


// ── A client that stops reading: the stream's close is guarded, and a refund needs nothing delivered ──
// Each case below cancels the response body from the client's side at a chosen point, using gated
// provider calls to place the cut. A paid run whose content already went out keeps its charge; a run
// that delivered nothing and fails is refunded exactly once; a cut after the result line changes nothing.

const providerText = (text: string) => new Response(
  JSON.stringify({ content: [{ type: 'text', text }], usage: { input_tokens: 500, output_tokens: text.trim() ? 20 : 0 } }),
  { status: 200, headers: { 'Content-Type': 'application/json' } },
);
const openAiJson = () => new Response(
  JSON.stringify({ status: 'completed', output_text: '{"thesis":"A frontier village clinging to the hills."}', usage: { input_tokens: 500, output_tokens: 40 } }),
  { status: 200, headers: { 'Content-Type': 'application/json' } },
);

/** A gate the test opens: provider calls past `free` wait for it. */
function gate() {
  let open!: () => void;
  const opened = new Promise<void>((r) => { open = r; });
  return { open, opened };
}

/** Read NDJSON lines from `reader` until `want` lines satisfy `pred`. */
async function readUntil(reader: ReadableStreamDefaultReader<Uint8Array>, pred: (l: Record<string, unknown>) => boolean, want: number) {
  const dec = new TextDecoder();
  let buf = '';
  let seen = 0;
  const lines: Record<string, unknown>[] = [];
  while (seen < want) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = JSON.parse(buf.slice(0, i));
      buf = buf.slice(i + 1);
      lines.push(line);
      if (pred(line)) seen += 1;
    }
  }
  return lines;
}

/** Run `body` with console.error recorded (and console.info passed through `onInfo`). */
async function withConsole(onInfo: ((msg: unknown) => void) | null, body: (errors: unknown[][]) => Promise<void>) {
  const realError = console.error;
  const realInfo = console.info;
  const errors: unknown[][] = [];
  console.error = (...args: unknown[]) => { errors.push(args); };
  if (onInfo) console.info = (...args: unknown[]) => { onInfo(args[0]); };
  try { await body(errors); } finally { console.error = realError; console.info = realInfo; }
}

const isParagraph = (l: Record<string, unknown>) => typeof l.field === 'string' && l.value !== undefined;
const isParagraphError = (l: Record<string, unknown>) => typeof l.field === 'string' && typeof l.error === 'string';
const enteredFailurePath = (errors: unknown[][]) => errors.some((a) => String(a[0]).includes('stream error'));

/** Start a paid run whose admin stub resolves `finished` when the stream's last step (the reservation release) runs. */
async function paidRun(provider: string, body: Record<string, unknown>) {
  let finish!: () => void;
  const finished = new Promise<void>((r) => { finish = r; });
  const user = makeUserClient({ ok: true, spend_id: SPEND_ID, balance: 9, elevated: false });
  const admin = makeAdminClient(provider, (fn) => { if (fn === 'release_ai_spend_reservation') finish(); });
  const res = await handleGenerateNarrative(req(body), { userClient: user.userClient, adminClient: admin.adminClient });
  return { user, admin, res, finished };
}
const refunds = (admin: ReturnType<typeof makeAdminClient>) => admin.rpc.filter((c) => c.fn === 'refund_credits').length;

scopedEnv.test('a paid DAILY-LIFE run cut by the client after four paragraphs is not refunded', async () => {
  const g = gate();
  let calls = 0;
  await withFetch((url) => {
    if (!url.includes('api.anthropic.com')) return new Response('{}', { status: 200 });
    calls += 1;
    if (calls <= 4) return providerText('At dawn the bakers light the first ovens.');
    return g.opened.then(() => providerText('At night the watch walks the wall.')) as unknown as Response;
  }, () => withConsole(null, async (errors) => {
    const run = await paidRun('anthropic_claude_opus_4_8', { type: 'dailyLife', settlement: SETTLEMENT });
    const reader = run.res.body!.getReader();
    await readUntil(reader, isParagraph, 4);
    await reader.cancel();
    g.open();
    await run.finished;
    assertEquals(refunds(run.admin), 0);
    assertEquals(run.user.rpc.filter((c) => c.fn === 'spend_credits').length, 1);
    assertEquals(enteredFailurePath(errors), false);
  }));
});

scopedEnv.test('a paid DAILY-LIFE run cut after all five paragraphs, before its result line, is not refunded', async () => {
  const g = gate();
  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  await withFetch((url) => {
    if (!url.includes('api.anthropic.com')) return new Response('{}', { status: 200 });
    return g.opened.then(() => providerText('At dawn the bakers light the first ovens.')) as unknown as Response;
  }, () => withConsole((msg) => {
    // The usage line is logged after the last paragraph and before the result line: the cut goes here.
    if (String(msg).includes('ai_usage') && reader) void reader.cancel();
  }, async (errors) => {
    const run = await paidRun('anthropic_claude_opus_4_8', { type: 'dailyLife', settlement: SETTLEMENT });
    reader = run.res.body!.getReader();
    g.open();
    await run.finished;
    assertEquals(refunds(run.admin), 0);
    assertEquals(enteredFailurePath(errors), false);
  }));
});

// An enhancement is paid for and kept with its settlement, so it goes on to its end without its reader (271): what it comes to decides
// its credits, never who was there to hear of it.
for (const [what, spent] of [['is written whole', true], ['comes to nothing', false]] as const) {
  scopedEnv.test(`a paid NARRATIVE run cut by the client after its thesis goes on; one that ${what} is ${spent ? 'kept, and spent' : 'given back once'}`, async () => {
    const g = gate();
    let calls = 0;
    const write = writer();
    await withFetch((url, init) => {
      if (!url.includes('api.anthropic.com')) return new Response('{}', { status: 200 });
      calls += 1;
      if (calls === 1) return claudeAnswer('A frontier village clinging to the hills.');
      return g.opened.then(() => claudeAnswer(spent ? write(promptOf(init)) : 'A frontier village clinging to the hills.')) as unknown as Response;
    }, () => withConsole(null, async (errors) => {
      const run = await paidRun('openai_gpt_5_2', { type: 'narrative', settlement: SETTLEMENT });
      const reader = run.res.body!.getReader();
      await readUntil(reader, (l) => l.field === 'thesis' && l.value !== undefined, 1);
      await reader.cancel();
      g.open();
      await run.finished;
      assertEquals(refunds(run.admin), spent ? 0 : 1);
      assertEquals(run.admin.rpc.filter((c) => c.fn === 'finish_enhancement').length, spent ? 1 : 0);
      assertEquals(enteredFailurePath(errors), false);
    }));
  });
}

scopedEnv.test('a DAILY-LIFE run that fails with nothing delivered, then is cut, is refunded exactly once', async () => {
  const g = gate();
  let calls = 0;
  await withFetch((url) => {
    if (!url.includes('api.anthropic.com')) return new Response('{}', { status: 200 });
    calls += 1;
    if (calls <= 4) return providerText('   ');
    return g.opened.then(() => providerText('   ')) as unknown as Response;
  }, () => withConsole(null, async () => {
    const run = await paidRun('anthropic_claude_opus_4_8', { type: 'dailyLife', settlement: SETTLEMENT });
    const reader = run.res.body!.getReader();
    await readUntil(reader, isParagraphError, 4);
    await reader.cancel();
    g.open();
    await run.finished;
    assertEquals(refunds(run.admin), 1);
    assertEquals((run.admin.rpc.find((c) => c.fn === 'refund_credits')!.args as { spend_ledger_row: string }).spend_ledger_row, SPEND_ID);
  }));
});

scopedEnv.test('a DAILY-LIFE run cut before any paragraph went out, whose paragraphs then partly fail, is refunded once', async () => {
  const g = gate();
  let calls = 0;
  await withFetch((url) => {
    if (!url.includes('api.anthropic.com')) return new Response('{}', { status: 200 });
    calls += 1;
    const n = calls;
    return g.opened.then(() => providerText(n === 1 ? 'At dawn the bakers light the first ovens.' : '   ')) as unknown as Response;
  }, () => withConsole(null, async () => {
    const run = await paidRun('anthropic_claude_opus_4_8', { type: 'dailyLife', settlement: SETTLEMENT });
    const reader = run.res.body!.getReader();
    await reader.cancel();
    g.open();
    await run.finished;
    assertEquals(refunds(run.admin), 1);
  }));
});

scopedEnv.test('a paid DAILY-LIFE run that breaks off with the reader still there gives its credits back, and its failure line says so', async () => {
  let thrown = false;
  await withFetch(() => providerText('At dawn the bakers light the first ovens.'), () => withConsole((msg) => {
    // An unexpected failure after the last paragraph went out and before the result line.
    if (String(msg).includes('ai_usage') && !thrown) { thrown = true; throw new Error('unexpected failure after delivery'); }
  }, async () => {
    const run = await paidRun('anthropic_claude_opus_4_8', { type: 'dailyLife', settlement: SETTLEMENT });
    const lines = await drain(run.res);
    await run.finished;
    assertEquals(lines.filter(isParagraph).length, 5);
    const errLine = lines.find((l) => typeof l.error === 'string' && l.field === undefined);
    assertEquals(errLine !== undefined, true);
    assertEquals(errLine!.refunded, true);
    assertEquals(refunds(run.admin), 1);
  }));
});

scopedEnv.test('a cut after the result line changes nothing: the paid run is not refunded', async () => {
  await withFetch(() => providerText('At dawn the bakers light the first ovens.'), () => withConsole(null, async (errors) => {
    const run = await paidRun('anthropic_claude_opus_4_8', { type: 'dailyLife', settlement: SETTLEMENT });
    const reader = run.res.body!.getReader();
    const lines = await readUntil(reader, (l) => l.done === true, 1);
    await reader.cancel();
    await run.finished;
    assertEquals(lines.some((l) => l.done === true), true);
    assertEquals(refunds(run.admin), 0);
    assertEquals(enteredFailurePath(errors), false);
  }));
});

scopedEnv.test('a DAILY-LIFE run that fails with nothing delivered, then fails again on its way out, is refunded exactly once', async () => {
  const realWarn = console.warn;
  let thrown = false;
  console.warn = (...args: unknown[]) => {
    // An unexpected failure after the run's own refund, before its failure line.
    if (String(args[0]).includes('ai_usage_failed') && !thrown) { thrown = true; throw new Error('unexpected failure after the refund'); }
  };
  try {
    await withFetch(() => providerText('   '), () => withConsole(null, async () => {
      const run = await paidRun('anthropic_claude_opus_4_8', { type: 'dailyLife', settlement: SETTLEMENT });
      await drain(run.res);
      await run.finished;
      assertEquals(thrown, true);
      assertEquals(refunds(run.admin), 1);
    }));
  } finally {
    console.warn = realWarn;
  }
});

// ── A paid run that SUCCEEDS but delivered nothing (the client went before any content) is refunded ──
// Two worlds: the request's abort signal stays silent on the disconnect (the run completes server-side,
// every line fails to reach the client), or it aborts (the model calls fail). Either way the user, who
// received nothing, is refunded exactly once; every generation type.

const reqWithSignal = (body: unknown, signal: AbortSignal) =>
  new Request('https://edge/generate-narrative', {
    method: 'POST',
    headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: 'Bearer jwt' },
    body: JSON.stringify(asPressed(body)),
    signal,
  });

/** Every provider call waits for the gate, or rejects at once when its own signal aborts. */
function gatedProvider(g: { opened: Promise<void> }, reply: (url: string) => Response) {
  return (url: string, init: RequestInit) => {
    if (!url.includes('api.anthropic.com') && !url.includes('api.openai.com')) return new Response('{}', { status: 200 });
    return new Promise<Response>((resolve, reject) => {
      const sig = init.signal as AbortSignal | undefined;
      if (sig?.aborted) return reject(new DOMException('aborted', 'AbortError'));
      sig?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
      g.opened.then(() => resolve(reply(url)));
    }) as unknown as Response;
  };
}

const KINDS: Array<[string, string, Record<string, unknown>]> = [
  ['DAILY-LIFE', 'anthropic_claude_opus_4_8', { type: 'dailyLife', settlement: SETTLEMENT }],
  ['PROGRESSION', 'openai_gpt_5_2', { type: 'progression', settlement: SETTLEMENT, changeType: 'population', changeLabel: 'grew', priorNarrative: { thesis: 'Before.' } }],
];
const providerReply = (url: string) => (url.includes('api.openai.com') ? openAiJson() : claudeAnswer('At dawn the bakers light the first ovens.'));

for (const [kind, provider, body] of KINDS) {
  scopedEnv.test(`a paid ${kind} run whose client goes before any content, the request's signal silent, completes and is refunded once`, async () => {
    const g = gate();
    await withFetch(gatedProvider(g, providerReply), () => withConsole(null, async () => {
      const run = await paidRun(provider, body);
      await run.res.body!.getReader().cancel();
      g.open();
      await run.finished;
      assertEquals(refunds(run.admin), 1);
      assertEquals(run.user.rpc.filter((c) => c.fn.startsWith('spend_credits')).map((c) => c.fn), ['spend_credits']);
    }));
  });

  scopedEnv.test(`a paid ${kind} run whose client goes before any content, the request's signal aborting, is refunded once`, async () => {
    const g = gate();
    const ctl = new AbortController();
    await withFetch(gatedProvider(g, providerReply), () => withConsole(null, async () => {
      let finish!: () => void;
      const finished = new Promise<void>((r) => { finish = r; });
      const user = makeUserClient({ ok: true, spend_id: SPEND_ID, balance: 9, elevated: false });
      const admin = makeAdminClient(provider, (fn) => { if (fn === 'release_ai_spend_reservation') finish(); });
      const res = await handleGenerateNarrative(reqWithSignal(body, ctl.signal), { userClient: user.userClient, adminClient: admin.adminClient });
      await res.body!.getReader().cancel();
      ctl.abort();
      await finished;
      g.open();
      assertEquals(refunds(admin), 1);
    }));
  });
}

// The enhancement, whose client goes before any content, whether or not the request's signal aborts: the run is made for it all the same.
for (const [silent, whole] of [[true, true], [false, true], [true, false], [false, false]] as const) {
  scopedEnv.test(`a paid NARRATIVE run whose client goes before any content, the request's signal ${silent ? 'silent' : 'aborting'}: ${whole ? 'made whole it is kept, and spent' : 'come to nothing it is given back once'}`, async () => {
    const g = gate();
    const ctl = new AbortController();
    const write = writer();
    const provider = (url: string, init: RequestInit) => gatedProvider(g, () => claudeAnswer(whole ? write(promptOf(init)) : 'At dawn the bakers light the first ovens.'))(url, init);
    await withFetch(provider, () => withConsole(null, async () => {
      let finish!: () => void;
      const finished = new Promise<void>((r) => { finish = r; });
      const user = makeUserClient({ ok: true, spend_id: SPEND_ID, balance: 9, elevated: false });
      const admin = makeAdminClient('openai_gpt_5_2', (fn) => { if (fn === 'release_ai_spend_reservation') finish(); });
      const res = await handleGenerateNarrative(reqWithSignal({ type: 'narrative', settlement: SETTLEMENT }, ctl.signal), { userClient: user.userClient, adminClient: admin.adminClient });
      await res.body!.getReader().cancel();
      if (!silent) ctl.abort();
      g.open();
      await finished;
      assertEquals([refunds(admin), admin.rpc.filter((c) => c.fn === 'finish_enhancement').length], whole ? [0, 1] : [1, 0]);
      assertEquals(user.rpc.filter((c) => c.fn.startsWith('spend_credits')).map((c) => c.fn), ['spend_credits_at']);
    }));
  });
}

scopedEnv.test('a paid DAILY-LIFE run that fails after exactly ONE delivered paragraph is not refunded', async () => {
  const g = gate();
  let calls = 0;
  let thrown = false;
  await withFetch((url) => {
    if (!url.includes('api.anthropic.com')) return new Response('{}', { status: 200 });
    calls += 1;
    if (calls === 1) return providerText('At dawn the bakers light the first ovens.');
    return g.opened.then(() => providerText('At night the watch walks the wall.')) as unknown as Response;
  }, () => withConsole((msg) => {
    if (String(msg).includes('ai_usage') && !thrown) { thrown = true; throw new Error('unexpected failure after one paragraph'); }
  }, async () => {
    const run = await paidRun('anthropic_claude_opus_4_8', { type: 'dailyLife', settlement: SETTLEMENT });
    const reader = run.res.body!.getReader();
    await readUntil(reader, isParagraph, 1);
    await reader.cancel();
    g.open();
    await run.finished;
    assertEquals(thrown, true);
    assertEquals(refunds(run.admin), 0);
  }));
});

scopedEnv.test('a paid DAILY-LIFE run that fails having delivered NO paragraph is refunded once', async () => {
  const g = gate();
  let thrown = false;
  await withFetch((url) => {
    if (!url.includes('api.anthropic.com')) return new Response('{}', { status: 200 });
    return g.opened.then(() => providerText('At dawn the bakers light the first ovens.')) as unknown as Response;
  }, () => withConsole((msg) => {
    if (String(msg).includes('ai_usage') && !thrown) { thrown = true; throw new Error('unexpected failure with nothing delivered'); }
  }, async () => {
    const run = await paidRun('anthropic_claude_opus_4_8', { type: 'dailyLife', settlement: SETTLEMENT });
    await run.res.body!.getReader().cancel();
    g.open();
    await run.finished;
    assertEquals(thrown, true);
    assertEquals(refunds(run.admin), 1);
  }));
});
