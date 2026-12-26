/**
 * refundPolicy.test.ts — A+ tests-tooling.4 (money-path execution test).
 *
 * Pins the refund decision table so a change to who gets charged for a run that stops
 * early fails the Deno gate, then runs each row through the real handler with the
 * provider stubbed. Runs under `deno task test:edge`.
 */
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { installScopedTestEnv } from "../_shared/scopedTestEnv.ts";
import { asPressed, claudeAnswer, promptOf, withEnhancements, writer } from './testkit.ts';
import { type RunEnding, shouldRefundOnFailure } from "./refundPolicy.ts";

const ran = (r: Partial<RunEnding>): RunEnding => ({ delivered: 1, readerGone: false, ended: true, made: 1, failed: 0, ...r });

Deno.test("thesis failure refunds the up-front credit spend: nothing was delivered", () => {
  assertEquals(shouldRefundOnFailure(ran({ delivered: 0, ended: false, made: 0 })), true);
});

Deno.test("dailyLife field failure refunds when fewer than half its paragraphs were written", () => {
  assertEquals(shouldRefundOnFailure(ran({ delivered: 2, made: 2, failed: 3 })), true);
});

Deno.test("refinement/polish failure does NOT refund when half or more was written", () => {
  assertEquals(shouldRefundOnFailure(ran({ delivered: 9, made: 9, failed: 1 })), false);
});

Deno.test("the policy is total: every kind of ending has its verdict, and the first rule that fits decides", () => {
  const TABLE: Array<[string, RunEnding, boolean]> = [
    // 1. nothing delivered: back, whoever left and however it stopped.
    ["nothing delivered, broke off", ran({ delivered: 0, ended: false, made: 0 }), true],
    ["nothing delivered, the reader gone", ran({ delivered: 0, readerGone: true, ended: false, made: 0 }), true],
    ["nothing delivered, ended whole for nobody", ran({ delivered: 0, readerGone: true, made: 10 }), true],
    // 2. the reader has gone after something was delivered: spent.
    ["the reader gone, broke off", ran({ readerGone: true, ended: false }), false],
    ["the reader gone, most parts missing", ran({ readerGone: true, made: 1, failed: 9 }), false],
    // 3. broke off with the reader there: back, however much had arrived.
    ["broke off after one part", ran({ ended: false, made: 1 }), true],
    ["broke off after every part", ran({ delivered: 10, ended: false, made: 10 }), true],
    // 4. ended: fewer than half made, back; half or more, spent.
    ["three of ten", ran({ delivered: 3, made: 3, failed: 7 }), true],
    ["four of nine", ran({ delivered: 4, made: 4, failed: 5 }), true],
    ["five of ten", ran({ delivered: 5, made: 5, failed: 5 }), false],
    ["ten of ten", ran({ delivered: 10, made: 10 }), false],
  ];
  for (const [name, run, back] of TABLE) assertEquals(shouldRefundOnFailure(run), back, name);
});

// A run whose reader left keeps its charge once anything arrived, and none before that.
Deno.test("a run the reader left after a paragraph does NOT refund", () => {
  assertEquals(shouldRefundOnFailure(ran({ delivered: 1, readerGone: true, ended: false })), false);
  assertEquals(shouldRefundOnFailure(ran({ delivered: 4, readerGone: true, ended: false, made: 4 })), false);
});

Deno.test("a dailyLife run that failed having streamed nothing refunds in full", () => {
  assertEquals(shouldRefundOnFailure(ran({ delivered: 0, made: 0, failed: 5 })), true);
});

// ── Each rule through the real handler, the provider stubbed ──

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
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
    from: withEnhancements(from),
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
  return { rpc, adminClient: () => client };
}

const req = (body: unknown) =>
  new Request('https://edge/generate-narrative', {
    method: 'POST',
    headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: 'Bearer jwt' },
    body: JSON.stringify(asPressed(body)),
  });

const SPEND_ID = "ledger_row_policy";
type Line = Record<string, unknown>;
// Nine of the narration's passes have something to refine here: with the thesis, ten parts.
const SETTLEMENT = {
  name: "Testford",
  tier: "village",
  population: 400,
  config: { terrainType: "hills", culture: "frontier", tradeRouteAccess: "road" },
  arrivalScene: "The road climbs to a palisade.",
  coherenceNotes: ["The mill is idle and the granary full."],
  history: { historicalEvents: [{ name: "The fire", description: "The old hall burned." }] },
  institutions: [{ name: "The mill", description: "It grinds the valley's grain." }],
  npcs: [{ id: "n1", name: "Ada", role: "miller", description: "She keeps the mill." }],
  powerStructure: { conflicts: [{ name: "The water", description: "Two farms want one stream.", stakes: "The stream." }] },
};

const reply = (text: string) =>
  new Response(JSON.stringify({ status: "completed", output_text: text, usage: { input_tokens: 500, output_tokens: 40 } }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
const THESIS = "A frontier village clinging to the hills.";

type Opts = {
  /** How many parts after the thesis are written; the rest come back blank. */
  written?: number;
  /** The thesis itself comes back blank. */
  blank?: boolean;
  /** Called with each line as the reader receives it. */
  onLine?: (l: Line, leave: () => Promise<void>) => void | Promise<void>;
  /** Calls after the thesis wait for this. */
  gate?: Promise<void>;
  /** Throw once at the run's last step before its result line. */
  breaks?: boolean;
  spend?: Record<string, unknown>;
  body?: Record<string, unknown>;
  deps?: { runDeadlineMs?: number; stillWorkingMs?: number };
  refundFails?: boolean | 'thrown';
  releaseFails?: boolean;
  /** What the admin client answers in place of its default, by the function's name. */
  answers?: Record<string, unknown>;
  /** The request's own signal. */
  signal?: AbortSignal;
};

/** One run through the handler: what the reader received, what the ledger was asked. */
async function run(o: Opts = {}) {
  let finish!: () => void;
  const finished = new Promise<void>((r) => { finish = r; });
  const user = makeUserClient(o.spend ?? { ok: true, spend_id: SPEND_ID, balance: 9, elevated: false });
  const admin = makeAdminClient("openai_gpt_5_2", (fn) => { if (fn === "release_ai_spend_reservation") finish(); });
  const client = admin.adminClient();
  const rpc = client.rpc;
  client.rpc = (fn: string, args: unknown) =>
    rpc(fn, args).then((r: unknown) => {
      if (o.refundFails === "thrown" && fn === "refund_credits") throw new Error("refund rpc exploded");
      if (o.refundFails && fn === "refund_credits") return { data: null, error: { message: "refund rpc exploded" } };
      if (o.releaseFails && fn === "release_free_narrative") return { data: null, error: { message: "release rpc exploded" } };
      return o.answers && fn in o.answers ? { data: o.answers[fn], error: null } : r;
    });
  const real = { fetch: globalThis.fetch, info: console.info, error: console.error, warn: console.warn };
  let calls = 0;
  let parts = 0;
  const write = writer({ writes: () => (parts += 1) <= (o.written ?? Infinity) });
  // deno-lint-ignore no-explicit-any
  (globalThis as any).fetch = async (url: unknown, init?: RequestInit) => {
    calls += 1;
    const claude = String(url).includes("api.anthropic.com");
    if (calls === 1) return claude ? claudeAnswer(o.blank ? "" : THESIS) : reply(o.blank ? "" : THESIS);
    const n = calls - 1;
    if (o.gate) {
      const stop = init?.signal as AbortSignal | undefined;
      await new Promise<void>((ok, no) => {
        if (stop?.aborted) return no(new DOMException("aborted", "AbortError"));
        stop?.addEventListener("abort", () => no(new DOMException("aborted", "AbortError")));
        o.gate!.then(ok);
      });
    }
    // An enhancement's call writes several parts: `written` counts the parts, as it counts the calls of the other kinds.
    return claude ? claudeAnswer(write(promptOf(init))) : reply(n <= (o.written ?? Infinity) ? "{}" : "");
  };
  let thrown = false;
  console.error = () => {};
  console.warn = () => {};
  console.info = (...a: unknown[]) => {
    if (o.breaks && !thrown && String(a[0]).includes("ai_usage")) { thrown = true; throw new Error("broke in the middle"); }
  };
  const lines: Line[] = [];
  try {
    const base = req({ type: "narrative", settlement: SETTLEMENT, ...(o.body ?? {}) });
    const res = await handleGenerateNarrative(o.signal ? new Request(base, { signal: o.signal }) : base, {
      userClient: user.userClient,
      adminClient: admin.adminClient,
      ...(o.deps ?? {}),
    });
    const reader = res.body!.getReader();
    const dec = new TextDecoder();
    let buf = "";
    let left = false;
    const leave = async () => { left = true; await reader.cancel(); };
    while (!left) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while (!left && (i = buf.indexOf("\n")) >= 0) {
        const line = JSON.parse(buf.slice(0, i));
        buf = buf.slice(i + 1);
        lines.push(line);
        await o.onLine?.(line, leave);
      }
    }
    await finished;
  } finally {
    globalThis.fetch = real.fetch;
    console.info = real.info;
    console.error = real.error;
    console.warn = real.warn;
  }
  const refunds = admin.rpc.filter((c) => c.fn === "refund_credits");
  return {
    lines,
    admin,
    refunds,
    done: lines.find((l) => l.done === true),
    error: lines.find((l) => typeof l.error === "string" && l.field === undefined),
    fields: lines.filter((l) => l.field !== undefined && l.value !== undefined).length,
  };
}
const isThesis = (l: Line) => l.field === "thesis" && l.value !== undefined;
const backOnce = (r: Awaited<ReturnType<typeof run>>) => {
  assertEquals(r.refunds.length, 1);
  assertEquals((r.refunds[0].args as { spend_ledger_row: string }).spend_ledger_row, SPEND_ID);
};

scopedEnv.test("the settlement here asks for ten parts, and a whole narration is spent, writing no daily life", async () => {
  const r = await run();
  assertEquals((r.done!.succeededFields as string[]).length, 9);
  assertEquals(r.done!.failedFields, []);
  assertEquals(r.done!.refunded, false);
  assertEquals("dailyLife" in r.done!, false);
  assertEquals(r.refunds.length, 0);
});

scopedEnv.test("BREAKS OFF with the reader there: the credits are back once, and the line carries the text as it stands", async () => {
  const r = await run({ breaks: true, written: 0 });
  assertEquals(r.done, undefined);
  assertEquals(r.error!.refunded, true);
  assertEquals((r.error!.result as Line).thesis, THESIS);
  assertEquals((r.error!.result as Line).name, "Testford");
  backOnce(r);
});

scopedEnv.test("a run that breaks off never sends the program's own words: its line is the reader's sentence, and no line holds them", async () => {
  const r = await run({ breaks: true }); // the break's own words: "broke in the middle"
  assertEquals(r.error!.error, "The settlement was not narrated. Try again.");
  assertEquals(JSON.stringify(r.lines).includes("broke in the middle"), false);
});

scopedEnv.test("breaks off with every part made and the reader there: back all the same, once", async () => {
  const r = await run({ breaks: true });
  assertEquals(r.done, undefined);
  assertEquals(r.error!.refunded, true);
  backOnce(r);
});

scopedEnv.test("THE READER GONE after the first part, by the body or by the request's own signal: spent", async () => {
  for (const by of ["body", "signal"]) {
    let open!: () => void;
    const gate = new Promise<void>((ok) => { open = ok; });
    const ctl = new AbortController();
    const r = await run({
      gate,
      written: 0,
      breaks: by === "body",
      signal: ctl.signal,
      onLine: async (l, leave) => {
        if (!isThesis(l)) return;
        if (by === "signal") ctl.abort();
        else await leave();
        open();
      },
    });
    assertEquals(r.fields, 1, by);
    assertEquals(r.refunds.length, 0, by);
  }
});

scopedEnv.test("THREE OF TEN parts made: the run ends, its credits are back once and its line says so", async () => {
  const r = await run({ written: 2 });
  assertEquals((r.done!.succeededFields as string[]).length, 2);
  assertEquals((r.done!.failedFields as string[]).length, 7);
  assertEquals(r.done!.refunded, true);
  assertEquals(r.done!.mostMissing, true);
  assertEquals((r.done!.result as Line).thesis, THESIS);
  backOnce(r);
});

scopedEnv.test("FIVE OF TEN parts made: spent", async () => {
  const r = await run({ written: 4 });
  assertEquals((r.done!.succeededFields as string[]).length, 4);
  assertEquals(r.done!.refunded, false);
  assertEquals(r.done!.mostMissing, false);
  assertEquals(r.refunds.length, 0);
});

scopedEnv.test("THE RUN'S OWN DEADLINE: the parts left count as failed and the run ends with its closing line", async () => {
  const never = new Promise<void>(() => {});
  // The case holds a time of its own, so that without the deadline it goes red and does not wait.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooLate = new Promise<never>((_ok, no) => { timer = setTimeout(() => no(new Error("the run did not end at its deadline")), 3000); });
  const r = await Promise.race([run({ gate: never, deps: { runDeadlineMs: 150 } }), tooLate]).finally(() => clearTimeout(timer));
  assertEquals((r.done!.failedFields as string[]).length, 9);
  assertEquals(r.done!.refunded, true);
  assertEquals((r.done!.result as Line).thesis, THESIS);
  backOnce(r);
});

scopedEnv.test("while a call runs, a small line says the server still works", async () => {
  let open!: () => void;
  const gate = new Promise<void>((ok) => { open = ok; });
  let seen = 0;
  const r = await run({ gate, deps: { stillWorkingMs: 5 }, onLine: (l) => { if (l.status === "working" && (seen += 1) === 3) open(); } });
  assertEquals(seen >= 3, true);
  assertEquals(r.done!.refunded, false);
});

scopedEnv.test("never for an elevated account: no refund, and no line says there was one", async () => {
  const elevated = await run({ breaks: true, spend: { ok: true, spend_id: SPEND_ID, balance: 0, elevated: true } });
  assertEquals(elevated.refunds.length, 0);
  assertEquals(elevated.error!.refunded, false);
  const few = await run({ written: 0, spend: { ok: true, spend_id: SPEND_ID, balance: 0, elevated: true } });
  assertEquals(few.done!.refunded, false);
  assertEquals(few.done!.mostMissing, true); // its reader is told so all the same, with no word of credits
});

scopedEnv.test("a FREE first narration that breaks off is released by the same rule, once, and one half written is not", async () => {
  const releases = (r: Awaited<ReturnType<typeof run>>) => r.admin.rpc.filter((c) => c.fn === "release_free_narrative").length;
  const broke = await run({ breaks: true, answers: { claim_free_narrative: true }, body: { choice: "quick" } });
  assertEquals([releases(broke), broke.refunds.length, broke.error!.refunded], [1, 0, true]);
  const half = await run({ written: 4, answers: { claim_free_narrative: true }, body: { choice: "quick" } });
  assertEquals([releases(half), half.refunds.length, half.done!.refunded], [0, 0, false]);
});

scopedEnv.test("a FREE claim that could not be released is never said to be back", async () => {
  const r = await run({ breaks: true, releaseFails: true, answers: { claim_free_narrative: true }, body: { choice: "quick" } });
  assertEquals(r.admin.rpc.filter((c) => c.fn === "release_free_narrative").length, 1);
  assertEquals(r.error!.refunded, false);
  const few = await run({ written: 0, releaseFails: true, answers: { claim_free_narrative: true }, body: { choice: "quick" } });
  assertEquals([few.done!.mostMissing, few.done!.refunded], [true, false]);
});

scopedEnv.test("a request already claimed charges nothing and gives nothing back", async () => {
  const user = makeUserClient({ ok: true, spend_id: SPEND_ID, balance: 9, elevated: false });
  const admin = makeAdminClient("openai_gpt_5_2");
  const client = admin.adminClient();
  const rpc = client.rpc;
  client.rpc = (fn: string, args: unknown) =>
    rpc(fn, args).then((r: unknown) => fn === "claim_ai_request" ? { data: { duplicate: true, same_request: true, spend_id: SPEND_ID }, error: null } : r);
  const res = await handleGenerateNarrative(
    req({ type: "narrative", settlement: SETTLEMENT, idempotencyKey: "one-press-one-key" }),
    { userClient: user.userClient, adminClient: admin.adminClient },
  );
  await res.text();
  assertEquals(admin.rpc.filter((c) => c.fn === "claim_ai_request").length, 1);
  assertEquals(user.rpc.filter((c) => c.fn.startsWith("spend_credits")).length, 0);
  assertEquals(admin.rpc.filter((c) => c.fn === "refund_credits").length, 0);
});

scopedEnv.test("credits that could not be given back are never said to be back", async () => {
  const r = await run({ breaks: true, refundFails: true });
  assertEquals(r.refunds.length, 1);
  assertEquals(r.lines.find((l) => l.refund === "failed")!.spend_id, SPEND_ID);
  assertEquals(r.error!.refunded, false);
});

scopedEnv.test("credits that could not be given back are said to be so, whether the refund was refused or broke, and no line holds the program's own words", async () => {
  for (const refundFails of [true, "thrown"] as const) {
    const r = await run({ breaks: true, refundFails });
    assertEquals(r.lines.filter((l) => l.refund === "failed").map((l) => l.spend_id), [SPEND_ID]);
    assertEquals(r.error!.refunded, false);
    assertEquals(JSON.stringify(r.lines).includes("exploded"), false);
    // No line of any kind of run says that nothing was charged beside it.
    const p = await run({ refundFails, blank: true, body: { type: "progression", changeType: "population", changeLabel: "grew", priorNarrative: { thesis: "Before." } } });
    assertEquals([p.error!.refunded, /no (new )?credits were charged/i.test(JSON.stringify(p.lines))], [false, false]);
  }
});

scopedEnv.test("the two other kinds of run follow the same rule: a progression that breaks off gives its credits back", async () => {
  const r = await run({ breaks: true, body: { type: "progression", changeType: "population", changeLabel: "grew", priorNarrative: { thesis: "Before." } } });
  assertEquals(r.error!.refunded, true);
  assertEquals((r.error!.result as Line).thesis, THESIS);
  backOnce(r);
});
