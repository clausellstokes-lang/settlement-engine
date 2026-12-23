/**
 * ownerAddress.test.ts: the owner's configured address (OWNER_EMAIL) and the standing
 * account. index.test.ts declares that key ABSENT, and the function reads it once, when
 * it is loaded; so the cases that need it present stand in a file of their own.
 *
 * What is held: the address opens the role gate, and the account behind it is asked for
 * the same three flags, and for a profile that was read, as every other caller's.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';

const OWNER = 'owner@example.com';
const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  OWNER_EMAIL: OWNER,
});
const { handleAdminActions } = await import('./index.ts');
scopedEnv.release();

/** One call by the owner's address; `profile` is what the read of their own row answers. */
async function callAsOwner(profile: Record<string, unknown> | null) {
  const rpc: string[] = [];
  // deno-lint-ignore no-explicit-any
  const admin: any = {
    from: () => ({ select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: profile, error: null }) }) }) }),
    rpc: (fn: string) => { rpc.push(fn); return Promise.resolve({ data: [], error: null }); },
  };
  // deno-lint-ignore no-explicit-any
  const user: any = { auth: { getUser: () => Promise.resolve({ data: { user: { id: 'owner1', email: OWNER } }, error: null }) } };
  const res = await handleAdminActions(
    new Request('https://edge/admin-actions', {
      method: 'POST',
      headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: 'Bearer jwt' },
      body: JSON.stringify({ action: 'get_analytics_summary' }),
    }),
    { userClient: () => user, adminClient: () => admin },
  );
  return { status: res.status, body: await res.json(), rpc };
}

scopedEnv.test("the owner's address opens the role gate for an account that stands", async () => {
  const answer = await callAsOwner({ role: 'user', email: OWNER, banned_at: null, disabled_at: null, deleted_at: null });
  assertEquals(answer.status, 200);
  assertEquals(answer.rpc, ['report_summary']);
});

scopedEnv.test("the owner's address is asked for a standing account like any other", async () => {
  const at = '2026-12-01T00:00:00Z';
  for (const profile of [{ banned_at: at }, { disabled_at: at }, { deleted_at: at }]) {
    const answer = await callAsOwner({ role: 'developer', email: OWNER, ...profile });
    assertEquals([answer.status, answer.body, answer.rpc], [403, { error: 'Account is not active' }, []]);
  }
});

scopedEnv.test("the owner's address is refused while its profile cannot be read", async () => {
  const answer = await callAsOwner(null);
  assertEquals([answer.status, answer.body, answer.rpc], [403, { error: 'Account is not active' }, []]);
});
