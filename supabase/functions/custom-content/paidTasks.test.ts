/**
 * paidTasks.test.ts: what the five compile tasks count, reserve, send and say.
 *
 * One table drives the real handlers of custom-content, construct-settlement,
 * construct-realm, interpret-session and surveyor-autonomy with the database and the
 * provider stubbed. Runs under `deno task test:edge`.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  ANTHROPIC_API_KEY: 'sk-ant-stub',
});
// Each module opens its own server as it loads, all on one port: here none of them listens.
// deno-lint-ignore no-explicit-any
const net = Deno as any;
const realListen = net.listen;
net.listen = () => ({ accept: () => new Promise(() => {}), close() {}, addr: { transport: 'tcp', hostname: '0.0.0.0', port: 0 } });
const { handleCustomContent } = await import('./index.ts');
const { handleConstructSettlement } = await import('../construct-settlement/index.ts');
const { handleConstructRealm } = await import('../construct-realm/index.ts');
const { handleInterpretSession } = await import('../interpret-session/index.ts');
const { handleSurveyorAutonomy } = await import('../surveyor-autonomy/index.ts');
net.listen = realListen;
scopedEnv.release();

type Row = Record<string, unknown>;
// deno-lint-ignore no-explicit-any
type Handler = (req: Request, deps: any) => Promise<Response>;

/** Each task with the smallest body it accepts. */
const TASKS: Array<[string, Handler, Row]> = [
  ['custom-content', handleCustomContent as Handler, { intent: 'A lamp guild.' }],
  ['construct-settlement', handleConstructSettlement as Handler, { intent: 'A poor hill town.' }],
  ['construct-realm', handleConstructRealm as Handler, { intent: 'A quiet coast.' }],
  ['interpret-session', handleInterpretSession as Handler, { sessionText: 'They burned the mill.' }],
  ['surveyor-autonomy', handleSurveyorAutonomy as Handler, { intent: 'Run on until the harvest.' }],
];

/** The provider's answer: a talk line, so that every task has something to return, with this usage. */
const answered = (usage: Row | undefined) => new Response(
  JSON.stringify({ content: [{ type: 'text', text: JSON.stringify({ musings: [{ text: 'Consider the mill.' }] }) }], usage }),
  { status: 200, headers: { 'Content-Type': 'application/json' } },
);

type Opts = {
  provider: () => Response;
  /** What the database answers in place of its default, by the function's name. */
  answers?: Record<string, unknown>;
};

/** One request through one task: the answer, the usage rows, what was asked of the database, what was sent. */
async function run(handler: Handler, body: Row, o: Opts) {
  const rows: Row[] = [];
  const rpc: Array<{ fn: string; args: Row }> = [];
  const sent: string[] = [];
  const answers: Record<string, unknown> = {
    account_is_active: true,
    has_surveyor_entitlement: true,
    surveyor_stage_enabled: true,
    surveyor_usage_precheck: { allowed: true },
    reserve_ai_spend: { allowed: true, reservation_id: 'res_stub' },
    consume_ai_generate_rate_limit: { allowed: true },
    spend_credits: { ok: true, spend_id: 'ledger_row_task', balance: 9, elevated: false },
    refund_credits: { ok: true },
    ...(o.answers ?? {}),
  };
  const ask = (fn: string, args: Row) => {
    rpc.push({ fn, args });
    const a = answers[fn] ?? null;
    return Promise.resolve(a instanceof Error ? { data: null, error: { message: a.message } } : { data: a, error: null });
  };
  // deno-lint-ignore no-explicit-any
  const user: any = { auth: { getUser: () => Promise.resolve({ data: { user: { id: 'payer1', email: 'p@x.com' } }, error: null }) }, rpc: ask };
  // deno-lint-ignore no-explicit-any
  const admin: any = {
    rpc: ask,
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }),
      insert: (r: Row) => { if (table === 'ai_usage_events') rows.push(r); return Promise.resolve({ error: null }); },
    }),
  };
  const real = { error: console.error, warn: console.warn };
  console.error = console.warn = () => {};
  try {
    const res = await handler(
      new Request('https://edge/task', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer jwt' }, body: JSON.stringify(body) }),
      {
        userClient: () => user,
        adminClient: () => admin,
        anthropicFetch: (_url: unknown, init?: RequestInit) => { sent.push(String(init?.body)); return Promise.resolve(o.provider()); },
      },
    );
    return { status: res.status, body: await res.json(), rows, rpc, sent };
  } finally {
    console.error = real.error;
    console.warn = real.warn;
  }
}

for (const [name, handler, body] of TASKS) {
  scopedEnv.test(`${name}: what went in is counted whole, the part written to the cache and the part read from it with the rest`, async () => {
    const r = await run(handler, body, {
      provider: () => answered({ input_tokens: 100, cache_creation_input_tokens: 5_000, cache_read_input_tokens: 700, output_tokens: 40 }),
    });
    assertEquals(r.status, 200);
    // A task may be asked for a correction inside its one call: every round is counted alike.
    const rounds = r.sent.length;
    assertEquals([r.rows.length, r.rows[0].input_tokens, r.rows[0].output_tokens], [1, 5_800 * rounds, 40 * rounds]);
    assertEquals(r.rows[0].tokens_estimated, false);
    // The same words with no cache in play cost the same here.
    const fresh = await run(handler, body, { provider: () => answered({ input_tokens: 5_800, output_tokens: 40 }) });
    assertEquals([Number(r.rows[0].estimated_cost_usd) > 0, r.rows[0].estimated_cost_usd], [true, fresh.rows[0].estimated_cost_usd]);
  });

  scopedEnv.test(`${name}: with no word of a cache the count is what it was, and with no count at all it is the estimate`, async () => {
    const plain = await run(handler, body, { provider: () => answered({ input_tokens: 100, output_tokens: 40 }) });
    assertEquals(plain.rows[0].input_tokens, 100 * plain.sent.length);
    const none = await run(handler, body, { provider: () => answered(undefined) });
    assertEquals(none.rows[0].tokens_estimated, true);
    assertEquals(Number(none.rows[0].input_tokens) > 1_000, true);
  });
}
