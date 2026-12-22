/**
 * creditGrantsOnTheChain.pglite.test.js: migration 240, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js): system_grant_credits is run as it stands, its text never changed for the test.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const BUYER = '24000000-0000-4000-8000-000000000001';
let chain;
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const grant = async (amount, source, metadata) => {
  await db.exec("set request.jwt.claim.role = 'service_role'; set role service_role;");
  try { return (await q('select public.system_grant_credits($1, $2, $3, $4::jsonb) as balance', [BUYER, amount, source, JSON.stringify(metadata)]))[0].balance; } finally { await db.exec('reset role; reset request.jwt.claim.role;'); }
};
const standing = async () => ({
  shown: (await q('select credits as n from public.profiles where id = $1', [BUYER]))[0].n,
  grants: (await q("select count(*)::int as n from public.credit_ledger where user_id = $1 and kind = 'grant'", [BUYER]))[0].n,
});

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`insert into auth.users (id, email) values ('${BUYER}', 'buyer@example.test');`);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

describe('a grant of credits, by its source', () => {
  it('the chain replays with 240; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('240_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });

  it('is given once for one payment, however often it is sent, and again for the next', async () => {
    for (const [source, first, next] of [
      ['purchase', { stripe_session_id: 'cs_1' }, { stripe_session_id: 'cs_2' }],
      ['monthly_allowance', { stripe_invoice_id: 'in_1' }, { stripe_invoice_id: 'in_2' }],
      ['auto_reload', { stripe_payment_intent_id: 'pi_1' }, { stripe_payment_intent_id: 'pi_2' }],
      ['seat_payout', { case_id: 'case_1' }, { buyback_id: 'back_1' }],
    ]) {
      const before = await standing();
      expect(await grant(25, source, first), source).toBe(before.shown + 25);
      expect(await grant(25, source, first), source).toBe(before.shown + 25);
      expect(await grant(25, source, next), source).toBe(before.shown + 50);
      expect(await standing(), source).toEqual({ shown: before.shown + 50, grants: before.grants + 2 });
      const keys = await q('select k.idempotency_key as key, l.source, l.amount from public.credit_grant_idempotency k join public.credit_ledger l on l.id = k.ledger_id where k.source = $1 order by 1', [source]);
      expect(keys).toEqual([first, next].map((m) => ({ key: Object.values(m)[0], source, amount: 25 })).sort((a, b) => (a.key < b.key ? -1 : 1)));
    }
  });

  it('founder_grant: is given once to an account, whichever payment it names', async () => {
    const { shown } = await standing();
    expect(await grant(30, 'founder_grant', { stripe_session_id: 'cs_f1' })).toBe(shown + 30);
    expect(await grant(30, 'founder_grant', { stripe_session_id: 'cs_f2' })).toBe(shown + 30);
  });

  it('referral_reward and redeem_code: are given as before', async () => {
    const { shown } = await standing();
    expect(await grant(5, 'referral_reward', {})).toBe(shown + 5);
    expect(await grant(5, 'redeem_code', {})).toBe(shown + 10);
  });
});
