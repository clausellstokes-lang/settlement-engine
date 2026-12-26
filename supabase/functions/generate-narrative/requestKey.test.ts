/**
 * requestKey.test.ts: a request's key is spent once. A second press of the same key is refused; a press whose spend was
 * refused leaves its key free for the next. The claims are kept here as the table keeps them. Runs under `deno task test:edge`.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { installScopedTestEnv } from '../_shared/scopedTestEnv.ts';
import { asPressed, with271 } from './testkit.ts';

const scopedEnv = installScopedTestEnv({
  SUPABASE_URL: 'https://stub.supabase.co',
  SUPABASE_ANON_KEY: 'anon_dummy',
  SUPABASE_SERVICE_ROLE_KEY: 'service_role_dummy',
  PURCHASES_OPEN: 'true',
  ANTHROPIC_API_KEY: null,
  OPENAI_API_KEY: null,
});
const { handleGenerateNarrative } = await import('./index.ts');
scopedEnv.release();

type Claim = { user_id: string; request_key: string; spend_id: string | null };

/** The database of one account: its balance, its claims, what it was charged, the price it was last asked. */
function account(balance: number) {
  const db = { balance, claims: [] as Claim[], spends: 0, price: 0 };
  const rpc = (fn: string, args: Record<string, unknown>) => {
    const answer = (data: unknown) => Promise.resolve({ data, error: null });
    if (fn === 'account_is_active') return answer(true);
    if (fn === 'reserve_ai_spend') return answer({ allowed: true, reservation_id: 'res_stub' });
    if (fn === 'consume_ai_generate_rate_limit') return answer({ allowed: true });
    if (fn === 'claim_ai_request') {
      if (db.claims.some((c) => c.request_key === args.p_key)) return answer({ duplicate: true, same_request: true });
      db.claims.push({ user_id: 'payer1', request_key: String(args.p_key), spend_id: null });
      return answer({ duplicate: false });
    }
    if (fn === 'attach_ai_spend_to_claim') { db.claims.find((c) => c.request_key === args.p_key)!.spend_id = String(args.p_spend_id); return answer(null); }
    if (fn === 'spend_credits_at') {
      const cost = db.price = Number(args.p_cost);
      if (db.balance < cost) return answer({ ok: false, reason: 'insufficient_funds', balance: db.balance });
      db.balance -= cost; db.spends += 1;
      return answer({ ok: true, spend_id: `spend_${db.spends}`, balance: db.balance, elevated: false });
    }
    return answer(null);
  };
  const where: Array<[string, unknown]> = [];
  // deno-lint-ignore no-explicit-any
  const filter: any = {
    eq: (k: string, v: unknown) => { where.push([k, v]); return filter; },
    is: (k: string, v: unknown) => { where.push([k, v]); return filter; },
    then: (ok: (r: unknown) => void) => {
      const asked = where.splice(0);
      db.claims = db.claims.filter((c) => !asked.every(([k, v]) => c[k as keyof Claim] === v));
      ok({ error: null });
    },
  };
  // deno-lint-ignore no-explicit-any
  const admin: any = {
    rpc,
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }),
      insert: () => Promise.resolve({ error: null }),
      delete: () => { assertEquals(table, 'ai_request_claims'); return filter; },
    }),
  };
  with271(admin);
  // deno-lint-ignore no-explicit-any
  const user: any = { auth: { getUser: () => Promise.resolve({ data: { user: { id: 'payer1', email: 'p@x.com' } }, error: null }) }, rpc };
  with271(user);
  const press = async (idempotencyKey: string) => {
    const real = { error: console.error, warn: console.warn };
    console.error = console.warn = () => {};
    try {
      const res = await handleGenerateNarrative(
        new Request('https://edge/generate-narrative', {
          method: 'POST',
          headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: 'Bearer jwt' },
          body: JSON.stringify(asPressed({ type: 'narrative', settlement: { name: 'Testford', tier: 'village' }, idempotencyKey })),
        }),
        { userClient: () => user, adminClient: () => admin },
      );
      const text = await res.text();
      return { status: res.status, error: res.status === 200 ? null : JSON.parse(text).error as string };
    } finally { console.error = real.error; console.warn = real.warn; }
  };
  return { db, press };
}

scopedEnv.test('a second press of one key is refused and charges nothing', async () => {
  const { db, press } = account(100);
  assertEquals((await press('one-press')).status, 200);
  const again = await press('one-press');
  assertEquals([again.status, again.error], [400, 'This request is already being generated or has finished. No credits were charged for this attempt.']);
  assertEquals([db.spends, db.balance], [1, 100 - db.price]);
});

scopedEnv.test('a spend that was refused leaves the key free: with credits bought, the same press goes through', async () => {
  const { db, press } = account(2);
  db.claims.push({ user_id: 'payer1', request_key: 'another', spend_id: null });
  assertEquals((await press('one-press')).error, `You need ${db.price} credits for this. You have 2.`);
  assertEquals(db.claims.map((c) => c.request_key), ['another']);
  db.balance = 100;
  assertEquals((await press('one-press')).status, 200);
  assertEquals([db.spends, db.balance], [1, 100 - db.price]);
});
