/**
 * priceRunSaved.test.ts: a price run says what it saved, in its answer and in its audit row. The staff's own run goes
 * over a price page that stands in this file and a database that keeps, or does not keep, what it is given. Nothing
 * here reaches a network.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';
import { buildSeedPriceBook, PROFILE_KEYS, PROFILE_MODELS } from '../_shared/pricingResync.ts';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  OWNER_EMAIL: null,
});
const { handleAdminActions } = await import('./index.ts');
scopedEnv.release();

type Row = Record<string, unknown>;
type Save = () => Promise<{ error: { message: string } | null }>;
const KEPT: Save = () => Promise.resolve({ error: null });
const REFUSED: Save = () => Promise.resolve({ error: { message: 'the row was not taken' } });
const BROKEN: Save = () => Promise.reject(new Error('the line broke'));

/** The first model of the price book, and a page that sells it at the book's own first price. */
const MODEL = PROFILE_KEYS[0];
const PRICE_PAGE = `| ${PROFILE_MODELS[MODEL].modelId} | $5.00 | $25.00 |`;

/** One run by a member of staff. The stored price of one model differs from the page's, and one credit cost moves a step. */
async function run(save: Save, dryRun = false) {
  const book = buildSeedPriceBook('2026-07-07T00:00:00.000Z');
  book.models[MODEL].inputPerMtok = 4;
  const given: Row[][] = [];
  const audits: Row[] = [];
  const client = {
    from: () => ({
      select: () => ({
        eq: () => ({ single: () => Promise.resolve({ data: { role: 'admin', email: 'staff@example.test' }, error: null }) }),
        in: () => Promise.resolve({ data: [{ key: 'ai_price_book', value: book }], error: null }),
      }),
      upsert: (rows: Row[]) => { given.push(rows); return save(); },
    }),
    rpc: (fn: string, args: Row) => {
      if (fn === 'write_audit') audits.push(args);
      const groups = [{ profile: MODEL, feature: 'narrative', runs: 40, avgInputTokens: 100_000, avgOutputTokens: 20_000, avgCostUsd: 1 }];
      return Promise.resolve({ data: fn === 'aggregate_ai_usage_stats' ? { windowDays: 60, groups } : null, error: null });
    },
  };
  const network = globalThis.fetch;
  globalThis.fetch = (url) => Promise.resolve(new Response(String(url).endsWith('.md') ? PRICE_PAGE : 'no prices here'));
  try {
    const res = await handleAdminActions(
      new Request('https://edge/admin-actions', {
        method: 'POST',
        headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: 'Bearer jwt' },
        body: JSON.stringify({ action: 'ai_pricing_resync', dryRun }),
      }),
      {
        adminClient: () => client,
        userClient: () => ({ auth: { getUser: () => Promise.resolve({ data: { user: { id: 'staff1', email: 'staff@example.test' } }, error: null }) } }),
        // deno-lint-ignore no-explicit-any
      } as any,
    );
    return { status: res.status, answer: await res.json(), given, audits };
  } finally {
    globalThis.fetch = network;
  }
}

/** What an audit row says was written: the price book, then the credit costs. */
const applied = (audit: Row) => {
  const after = audit.p_after as Record<string, Row>;
  return [after.priceBook.applied, after.creditCosts.applied];
};

scopedEnv.test('a price run whose rows were kept says so, in its answer and in its audit row', async () => {
  const { status, answer, given, audits } = await run(KEPT);
  assertEquals([status, answer.success, answer.saveError, answer.creditChangesApplied], [200, true, null, true]);
  assertEquals([answer.priceChanges.length, answer.creditChanges.length], [1, 1]);
  assertEquals(given.map((rows) => rows.map((r) => r.key)), [['ai_price_book', 'ai_credit_costs']]);
  assertEquals(audits.map(applied), [[true, true]]);
});

scopedEnv.test('a price run whose rows were not kept answers that it failed, and its audit row says that nothing was written', async () => {
  for (const save of [REFUSED, BROKEN]) {
    const { status, answer, given, audits } = await run(save);
    assertEquals([status, answer], [500, { error: 'Admin action failed' }]);
    assertEquals(given.length, 1);
    assertEquals(audits.map((a) => a.p_action), ['ai_pricing_resync']);
    assertEquals(audits.map(applied), [[false, false]]);
  }
});

scopedEnv.test('a dry run keeps nothing, says so, and leaves no audit row', async () => {
  const { status, answer, given, audits } = await run(BROKEN, true);
  assertEquals([status, answer.success, answer.dryRun, answer.saveError, answer.creditChangesApplied], [200, true, true, null, false]);
  assertEquals([given, audits], [[], []]);
});
