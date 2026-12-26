/**
 * longestPrompt.test.ts: a prompt has a longest length, measured once, before anything is
 * reserved, counted or spent. Each case runs the real handler with the provider stubbed.
 * Runs under `deno task test:edge`.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';
import { asPressed, claudeAnswer, promptOf, with271, writer } from './testkit.ts';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  PURCHASES_OPEN: 'true',
  ANTHROPIC_API_KEY: 'sk-ant-stub',
});
const { handleGenerateNarrative, MAX_BODY_BYTES, MAX_ENHANCEMENT_PROMPT_CHARS } = await import('./index.ts');
const { planEnhancement } = await import('./enhancePlan.ts');
const { augmentSummaryWithGrounding, preservationBlockFor, summarizeSettlement } = await import('./prompts.ts');
scopedEnv.release();

// The app's own generator, as the server carries it.
const { birthConfig, generateSettlementPipeline, loadGenerationLawPayloads } = await import('../_shared/engineBundle.js');

const LIMIT = 120_000;
type Row = Record<string, unknown>;
const TOWN: Row = {
  name: 'Testford',
  tier: 'village',
  population: 400,
  config: { terrainType: 'hills', culture: 'frontier', tradeRouteAccess: 'road' },
  arrivalScene: 'The road climbs to a palisade.',
  npcs: [{ id: 'n1', name: 'Ada', role: 'miller', goal: { short: 'Keep the mill.' }, secret: { what: 'None.' } }],
  institutions: [{ name: 'The mill', category: 'trade', desc: "It grinds the valley's grain." }],
};

/** One run: the answer, what the database was asked, and the length of each prompt sent. */
async function run(body: Row | string, write: (prompt: string) => string = () => '{}') {
  const kind = (typeof body === 'string' ? JSON.parse(body) : body).type;
  let finish!: () => void;
  const finished = new Promise<void>((r) => { finish = r; });
  const rpc: string[] = [];
  const prompts: number[] = [];
  const answers: Row = {
    account_is_active: true,
    reserve_ai_spend: { allowed: true, reservation_id: 'res_stub' },
    get_credit_balance: 100,
    consume_ai_generate_rate_limit: { allowed: true },
    spend_credits_at: { ok: true, spend_id: 'ledger_row_long', balance: 9, elevated: false },
    spend_credits: { ok: true, spend_id: 'ledger_row_long', balance: 9, elevated: false },
    current_user_is_privileged: false,
  };
  const ask = (fn: string) => {
    rpc.push(fn);
    if (fn === 'release_ai_spend_reservation') finish();
    return Promise.resolve({ data: answers[fn] ?? null, error: null });
  };
  // deno-lint-ignore no-explicit-any
  const user: any = { auth: { getUser: () => Promise.resolve({ data: { user: { id: 'payer1', email: 'p@x.com' } }, error: null }) }, rpc: ask };
  // deno-lint-ignore no-explicit-any
  const admin: any = {
    rpc: ask,
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: table === 'system_config' ? { value: { forced_override: 'anthropic_claude_opus_4_8' } } : null, error: null }) }) }),
      insert: () => Promise.resolve({ error: null }),
    }),
  };
  with271(user);
  with271(admin);
  const real = { fetch: globalThis.fetch, info: console.info, error: console.error, warn: console.warn };
  // deno-lint-ignore no-explicit-any
  (globalThis as any).fetch = (url: unknown, init?: RequestInit) => {
    assertEquals(new URL(String(url)).host, 'api.anthropic.com');
    const prompt = promptOf(init);
    prompts.push(prompt.length);
    const text = write(prompt);
    // the two older kinds read the first block, an enhancement the block of text behind the thinking
    return Promise.resolve(kind !== 'narrative' ? claudeAnswer(text, { content: [{ type: 'text', text }] }) : claudeAnswer(text));
  };
  console.info = console.error = console.warn = () => {};
  try {
    const res = await handleGenerateNarrative(
      new Request('https://edge/generate-narrative', { method: 'POST', headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: 'Bearer jwt' }, body: typeof body === 'string' ? body : JSON.stringify(asPressed(body)) }),
      { userClient: () => user, adminClient: () => admin },
    );
    const text = await res.text();
    if (res.status === 200) await finished;
    return { status: res.status, text, rpc, prompts };
  } finally {
    globalThis.fetch = real.fetch;
    console.info = real.info;
    console.error = real.error;
    console.warn = real.warn;
  }
}

const long = 'x'.repeat(LIMIT);
const longer = 'x'.repeat(MAX_ENHANCEMENT_PROMPT_CHARS);
// Each a different way for the reader's own words to reach a prompt.
const TOO_LONG: Array<[string, Row]> = [
  ['a field the summary carries', { type: 'narrative', settlement: { ...TOWN, tier: longer } }],
  ['a person of the town', { type: 'narrative', settlement: { ...TOWN, npcs: [{ id: 'n1', name: 'Ada', role: 'miller', goal: { short: longer } }] } }],
  ['what happened there', { type: 'narrative', settlement: { ...TOWN, history: { historicalEvents: [{ name: 'The Fire', description: longer }] } } }],
  ['a daily life', { type: 'dailyLife', settlement: { ...TOWN, tier: long } }],
  ["a progression's earlier text", { type: 'progression', settlement: TOWN, changeType: 'addInstitution', changeLabel: 'grew', priorNarrative: { thesis: 'Before.', arrivalScene: long } }],
  ["a progression's label", { type: 'progression', settlement: TOWN, changeType: 'addInstitution', changeLabel: long, priorNarrative: { thesis: 'Before.' } }],
];
for (const [what, body] of TOO_LONG) {
  scopedEnv.test(`too long by ${what}: refused with its sentence; nothing reserved, counted, claimed or spent, and nobody asked`, async () => {
    const r = await run({ ...body, idempotencyKey: 'one-press-one-key' });
    assertEquals(r.status, 400);
    assertEquals(JSON.parse(r.text).error, 'This settlement is too long to enhance. No credits were charged.');
    // Its row is read, for the maker's own words are priced too; nothing else is asked.
    assertEquals(r.rpc.filter((fn) => fn !== 'account_is_active' && fn !== 'consume_ai_ip_token' && fn !== 'enhancement_stands_on'), []);
    assertEquals(r.prompts, []);
  });
}

scopedEnv.test('the limit is the prompt itself: one just under it is narrated, one just over it is not', async () => {
  // A progression's longest prompt grows letter for letter with the arrival, the longest part here. The room of
  // 50 is for the thesis, which is not written yet when the prompt is measured.
  const at = (n: number) => run({ type: 'progression', settlement: { ...TOWN, arrivalScene: 'x'.repeat(n) }, changeType: 'addInstitution', changeLabel: 'grew', priorNarrative: { thesis: 'Before.' } });
  const probe = await at(50_000);
  assertEquals(probe.status, 200);
  const rest = LIMIT - Math.max(...probe.prompts);
  const under = await at(50_000 + rest - 50);
  assertEquals(under.status, 200);
  assertEquals(Math.max(...under.prompts), LIMIT - 50);
  assertEquals((await at(50_000 + rest + 50)).status, 400);
});

const planOf = (settlement: Row) => planEnhancement({ settlement, summary: augmentSummaryWithGrounding(settlement, summarizeSettlement(settlement)), dynamicPreservation: preservationBlockFor(settlement) });
scopedEnv.test("an enhancement's limit is its plan's longest prompt, with a full field and a full chronicle: at it a town is narrated, a letter over it not", async () => {
  // The outlook stands in every prompt, more than once in some: the longest it may be is looked for.
  const town = (n: number) => ({ ...TOWN, economicViability: { summary: 'x'.repeat(n) } });
  const planned = (n: number) => planOf(town(n)).longestPrompt;
  let most = 0;
  for (let step = 2 ** 18; step >= 1; step /= 2) if (planned(most + step) <= MAX_ENHANCEMENT_PROMPT_CHARS) most += step;
  assertEquals([planned(most) <= MAX_ENHANCEMENT_PROMPT_CHARS, planned(most + 1) > MAX_ENHANCEMENT_PROMPT_CHARS], [true, true]);
  // The reading is counted at the most that all it reads may be written to: some 16,000 letters more than this writer writes.
  const at = await run({ type: 'narrative', settlement: town(most), aiGuidance: 'g'.repeat(4_000) }, writer());
  assertEquals([at.status, Math.max(...at.prompts) <= MAX_ENHANCEMENT_PROMPT_CHARS, Math.max(...at.prompts) > MAX_ENHANCEMENT_PROMPT_CHARS - 16_000], [200, true, true]);
  assertEquals((await run({ type: 'narrative', settlement: town(most + 1) })).status, 400);
});

await loadGenerationLawPayloads();
for (const size of ['city', 'metropolis']) {
  scopedEnv.test(`a forged ${size} passes the door and reaches the writer, narrated and changed after its narration`, async () => {
    for (const seed of ['a1', 'b2']) {
      const settlement = generateSettlementPipeline(birthConfig({ settType: size }), null, { seed, customContent: {} }) as Row;
      assertEquals(settlement.tier, size);
      const told = await run({ type: 'narrative', settlement });
      assertEquals([told.status, told.prompts.length], [200, planOf(settlement).calls.filter((c) => c.kind !== 'reading').length]); // nothing was written, so nothing is read over
      const changed = await run({ type: 'progression', settlement, changeType: 'addStressor', changeLabel: 'A siege.', priorNarrative: { ...settlement, thesis: 'Before.' } });
      assertEquals([changed.status, changed.prompts.length > 1], [200, true]);
      assertEquals(Math.max(...told.prompts, ...changed.prompts) < LIMIT, true);
    }
  });
}

scopedEnv.test('a metropolis lived in for long, with long notes and a long narration, passes the door', async () => {
  const settlement = generateSettlementPipeline(birthConfig({ settType: 'metropolis' }), null, { seed: 'a1', customContent: {} }) as Row;
  const notes = 'What was said at the table that night. '.repeat(9_000);
  const body = JSON.stringify({ type: 'progression', settlement: { ...settlement, dmNotes: notes }, changeType: 'addStressor', changeLabel: 'A siege.', priorNarrative: { ...settlement, thesis: 'Before.', dmNotes: notes } });
  assertEquals(new TextEncoder().encode(body).length > 1024 * 1024, true);
  const r = await run(body);
  assertEquals([r.status, r.prompts.length > 1, Math.max(...r.prompts) < LIMIT], [200, true, true]);
});

scopedEnv.test('the door is measured in bytes: at its limit a request is taken, one byte over it is refused in a sentence that asks for no second try, with nothing reserved', async () => {
  const sized = (bytes: number) => {
    const whole = JSON.stringify(asPressed({ type: 'narrative', settlement: TOWN, idempotencyKey: 'k', padding: '' }));
    return whole.replace('"padding":""', `"padding":"${'x'.repeat(bytes - whole.length)}"`);
  };
  assertEquals((await run(sized(MAX_BODY_BYTES))).status, 200);
  const over = await run(sized(MAX_BODY_BYTES + 1));
  assertEquals([over.status, JSON.parse(over.text).error], [413, 'This settlement is too long to enhance. No credits were charged.']);
  assertEquals([over.rpc.filter((fn) => fn !== 'account_is_active' && fn !== 'consume_ai_ip_token'), over.prompts], [[], []]);
});
