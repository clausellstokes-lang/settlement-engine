/**
 * priceRunSaved.test.ts: a price run says what it saved, in its answer, in its audit row and in the record of the last
 * run. The nightly run goes over a price page that stands in this file and a database that keeps, or does not keep,
 * what it is given. Nothing here reaches a network.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';
import { buildSeedPriceBook, PROFILE_KEYS, PROFILE_MODELS } from '../_shared/pricingResync.ts';

const scopedEnv = installScopedTestEnv({ SUPABASE_URL: 'https://stub.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy' });
const { handlePricingResyncCron } = await import('./index.ts');
scopedEnv.release();

type Row = Record<string, unknown>;
type Save = () => Promise<{ error: { message: string } | null }>;
const KEPT: Save = () => Promise.resolve({ error: null });
const REFUSED: Save = () => Promise.resolve({ error: { message: 'the row was not taken' } });
const BROKEN: Save = () => Promise.reject(new Error('the line broke'));

/** The first model of the price book, and a page that sells it at the book's own first price. */
const MODEL = PROFILE_KEYS[0];
const PRICE_PAGE = `| ${PROFILE_MODELS[MODEL].modelId} | $5.00 | $25.00 |`;
const SECRET = 'the-nightly-secret';
const NIGHT = '2026-07-07T00:00:00.000Z';

/** One nightly run. The stored price of one model differs from the page's, and one credit cost moves a step. */
async function run(save: Save, applyCreditCosts = true) {
  const book = buildSeedPriceBook(NIGHT);
  book.models[MODEL].inputPerMtok = 4;
  const lastRuns: Row[] = [];
  const audits: Row[] = [];
  const client = {
    from: () => ({
      select: () => ({
        eq: () => ({ single: () => Promise.resolve({ data: { value: { enabled: true, applyCreditCosts } }, error: null }) }),
        in: () => Promise.resolve({ data: [{ key: 'ai_price_book', value: book }], error: null }),
      }),
      upsert: (rows: Row[]) => {
        if (rows[0].key !== 'pricing_resync_last_run') return save();
        lastRuns.push(rows[0].value as Row);
        return KEPT();
      },
    }),
    rpc: (fn: string, args: Row) => {
      if (fn === 'write_audit') audits.push(args);
      const groups = [{ profile: MODEL, feature: 'narrative', runs: 40, avgInputTokens: 100_000, avgOutputTokens: 20_000, avgCostUsd: 1 }];
      return Promise.resolve({ data: fn === 'aggregate_ai_usage_stats' ? { windowDays: 60, groups } : null, error: null });
    },
  };
  const res = await handlePricingResyncCron(
    new Request('https://edge/pricing-resync-cron', { method: 'POST', headers: { 'User-Agent': 'pg_net/0.14.0', 'x-cron-secret': SECRET } }),
    {
      envSecret: () => SECRET, adminClient: () => client, now: () => NIGHT,
      fetchText: (url) => Promise.resolve(url.endsWith('.md') ? PRICE_PAGE : 'no prices here'),
    },
  );
  const saysWritten = audits.map(({ p_after }) => [(p_after as Row).priceChangesApplied, (p_after as Row).creditChangesApplied]);
  return { status: res.status, answer: await res.json(), lastRuns, saysWritten };
}

scopedEnv.test('a nightly run whose rows were kept says so, in its answer, its audit row and the record of the last run', async () => {
  for (const applyCreditCosts of [true, false]) {
    const { status, answer, lastRuns, saysWritten } = await run(KEPT, applyCreditCosts);
    assertEquals([status, answer.ok, answer.creditChangesApplied], [200, true, applyCreditCosts]);
    assertEquals(lastRuns.map((r) => [r.ok, r.error, (r.summary as Row).priceChanges]), [[true, null, 1]]);
    assertEquals(saysWritten, [[true, applyCreditCosts]]);
  }
});

scopedEnv.test('a nightly run whose rows were not kept says that it failed, and that nothing was written', async () => {
  for (const [save, why] of [[REFUSED, 'the row was not taken'], [BROKEN, 'the line broke']] as Array<[Save, string]>) {
    for (const applyCreditCosts of [true, false]) {
      const { status, answer, lastRuns, saysWritten } = await run(save, applyCreditCosts);
      assertEquals([status, answer], [500, { ok: false, error: 'resync failed' }]);
      assertEquals(lastRuns.map((r) => [r.at, r.ok, r.summary, String(r.error).includes(why)]), [[NIGHT, false, null, true]]);
      assertEquals(saysWritten, [[false, false]]);
    }
  }
});
