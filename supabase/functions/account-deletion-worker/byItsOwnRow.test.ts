/**
 * byItsOwnRow.test.ts: the daily worker closes accounts by its own row, with no caller, no phrase and no password. The
 * real handler runs over a database that only records. Nothing here reaches a network.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const scopedEnv = installScopedTestEnv({ SUPABASE_URL: 'https://stub.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy' });
const { handleAccountDeletionWorker } = await import('./index.ts');
scopedEnv.release();

scopedEnv.test('the daily worker closes by its own row: no caller, no phrase, no password', async () => {
  const secret = 'the-daily-secret';
  for (const [graceDays, taken] of [[undefined, 7], [7, 7], [30, 30]]) {
    const asked: Array<[string, unknown]> = [];
    const value = { enabled: true, url: 'https://edge/account-deletion-worker', secret, graceDays };
    const client = {
      from: () => ({
        select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { value }, error: null }) }) }),
        upsert: () => Promise.resolve({ error: null }),
      }),
      rpc: (fn: string, args: unknown) => {
        asked.push([fn, args]);
        return Promise.resolve({ data: fn === 'process_account_deletions' ? { queued: 0, ids: [] } : [], error: null });
      },
    };
    const res = await handleAccountDeletionWorker(
      new Request('https://edge/account-deletion-worker', { method: 'POST', headers: { 'x-cron-secret': secret } }),
      // deno-lint-ignore no-explicit-any
      { envSecret: () => secret, adminClient: () => client as any, stripeClient: () => null },
    );
    assertEquals([res.status, (await res.json()).ok], [200, true]);
    assertEquals(asked, [
      ['process_account_deletions', { p_actor: null, p_grace_days: taken, p_limit: 500 }],
      ['claim_account_deletion_cleanup_jobs', { p_limit: 25, p_stale_after_minutes: 30 }],
      ['support_pictures_without_message', { p_limit: 200 }], // 268: the pictures of no message, after the accounts
    ]);
  }
});
