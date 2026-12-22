/**
 * creditsOfAReturnedPayment.pglite.test.js: migration 246, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js): the grants and the reversal are run as they stand, their text never changed for the test.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const BUYER = '24600000-0000-4000-8000-000000000001';
const OTHER = '24600000-0000-4000-8000-000000000002';
let chain;
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const asServer = async (sql, params) => {
  await db.exec("set request.jwt.claim.role = 'service_role'; set role service_role;");
  try { return (await q(sql, params))[0].r; } finally { await db.exec('reset role; reset request.jwt.claim.role;'); }
};
const grant = (amount, source, metadata, who = BUYER, until = null) => asServer('select public.system_grant_credits($1, $2, $3, $4::jsonb, $5) as r', [who, amount, source, JSON.stringify(metadata), until]);
/** A month's credits, that end with its period. */
const month = (invoice, days = 30) => grant(30, 'monthly_allowance', { stripe_invoice_id: invoice }, BUYER, new Date(Date.now() + days * 86_400_000).toISOString());
/** Spent through the page's own function, which takes from the grant that ends soonest. */
const spend = async (credits) => {
  await db.exec(`set test.uid = '${BUYER}'; set request.jwt.claim.role = 'authenticated';`);
  try {
    for (let left = credits; left > 0; left -= 5) { // a narrative's price
      const said = (await q("select public.spend_credits('narrative') as r"))[0].r;
      expect(said, JSON.stringify(said)).toMatchObject({ ok: true });
    }
  } finally { await db.exec("reset test.uid; reset request.jwt.claim.role;"); }
};
const ends = (invoice) => q("update public.credit_ledger set expires_at = now() - interval '1 minute' where metadata->>'stripe_invoice_id' = $1", [invoice]);
const reverse = (key, why = 'full_refund') => asServer('select public.system_clawback_credits($1, $2) as r', [key, why]);
const standing = async (who = BUYER) => ({
  shown: (await q('select credits as n from public.profiles where id = $1', [who]))[0].n,
  truth: (await q('select public.get_credit_balance($1) as n', [who]))[0].n,
});
const reversals = async () => (await q("select amount, metadata from public.credit_ledger where source = 'purchase_clawback' order by created_at, amount")).map((r) => [r.amount, r.metadata.stripe_session_id, r.metadata.reason]);

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`insert into auth.users (id, email) values ('${BUYER}', 'buyer@example.test'), ('${OTHER}', 'other@example.test');`);
}, PGLITE_BOOT_TIMEOUT_MS);
beforeEach(async () => {
  await db.exec('delete from public.credit_spend_allocations; delete from public.credit_grant_idempotency; delete from public.credit_ledger; delete from public.credit_transactions; update public.profiles set credits = 0;');
});
afterAll(async () => { await db?.close(); });

describe('the credits of a returned or disputed payment', () => {
  it('the chain replays with 246; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('246_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });

  it('a pack and the redeem code of its session go back together, once, each named by its own row', async () => {
    await grant(10, 'redeem_code', { stripe_session_id: 'cs_1' });
    await grant(60, 'purchase', { stripe_session_id: 'cs_1' });
    await grant(25, 'purchase', { stripe_session_id: 'cs_2' });
    expect(await reverse('cs_1')).toEqual({ ok: true, user_id: BUYER, amount: 70, prev: 95, next: 25 });
    expect(await reverse('cs_1', 'dispute')).toEqual({ ok: false, reason: 'already_clawed_back' });
    expect(await standing()).toEqual({ shown: 25, truth: 25 });
    expect((await reversals()).sort((a, b) => a[0] - b[0])).toEqual([[10, 'cs_1', 'full_refund'], [60, 'cs_1', 'full_refund']]);
    const named = await q("select count(distinct r.metadata->>'reversed_ledger_id')::int as n from public.credit_ledger r join public.credit_ledger g on g.id::text = r.metadata->>'reversed_ledger_id' and g.amount = r.amount where r.source = 'purchase_clawback'");
    expect(named[0].n).toBe(2);
    expect((await q("select sum(amount)::int as n from public.credit_transactions where reason = 'purchase_clawback'"))[0].n).toBe(-70);
  });

  it('a redeem code alone goes back by its session', async () => {
    await grant(10, 'redeem_code', { stripe_session_id: 'cs_code' });
    expect(await reverse('cs_code')).toMatchObject({ ok: true, amount: 10, next: 0 });
  });

  it('an automatic reload goes back by its payment, spent or not', async () => {
    await grant(25, 'auto_reload', { stripe_payment_intent_id: 'pi_1' });
    await q("insert into public.credit_ledger (user_id, kind, amount, source) values ($1, 'spend', 20, 'narrative')", [BUYER]);
    expect(await reverse('pi_1', 'dispute')).toEqual({ ok: true, user_id: BUYER, amount: 25, prev: 5, next: -20 });
    expect(await reverse('pi_1')).toEqual({ ok: false, reason: 'already_clawed_back' });
    expect(await standing()).toEqual({ shown: -20, truth: -20 });
  });

  it('in any order: asked before anything was given it takes nothing, and asked again it takes what was given since', async () => {
    expect(await reverse('cs_early')).toEqual({ ok: false, reason: 'no_pack_grant' });
    await grant(10, 'redeem_code', { stripe_session_id: 'cs_early' });
    expect(await reverse('cs_early')).toMatchObject({ ok: true, amount: 10, next: 0 });
    await grant(60, 'purchase', { stripe_session_id: 'cs_early' });
    expect(await reverse('cs_early')).toMatchObject({ ok: true, amount: 60, prev: 60, next: 0 });
    expect(await reverse('cs_early')).toEqual({ ok: false, reason: 'already_clawed_back' });
    expect(await standing()).toEqual({ shown: 0, truth: 0 });
  });

  it('a key takes from its own payment and no other: not a bonus, a reward, another payment or another account', async () => {
    await grant(60, 'purchase', { stripe_session_id: 'cs_mine' });
    await grant(60, 'purchase', { stripe_session_id: 'cs_other' }, OTHER);
    await grant(30, 'monthly_allowance', { stripe_invoice_id: 'in_1' });
    await grant(30, 'founder_grant', { stripe_session_id: 'cs_seat' });
    await grant(10, 'referral_reward', { referral_party_key: 'r:referee' });
    await grant(25, 'auto_reload', { stripe_payment_intent_id: 'pi_mine' });
    expect(await reverse('pi_other'), "another payment's key").toEqual({ ok: false, reason: 'no_pack_grant' });
    for (const key of ['in_2', 'cs_seat', 'r:referee', 'cs_nobody']) expect(await reverse(key), key).toEqual({ ok: false, reason: 'no_pack_grant' });
    expect(await reverse('cs_mine')).toMatchObject({ amount: 60, next: 95 });
    expect([await standing(), await standing(OTHER)]).toEqual([{ shown: 95, truth: 95 }, { shown: 60, truth: 60 }]);
  });

  describe('a month of a plan, that ends with its period', () => {
    // spent of it: what is taken at once, and what stands against the account when the month has ended
    for (const spent of [0, 10, 30]) {
      it(`${spent} of 30 spent: the month goes back whole at once, and leaves no more than was spent of it when it has ended`, async () => {
        await grant(25, 'purchase', { stripe_session_id: 'cs_pack' });
        await month('in_1');
        if (spent) await spend(spent);
        await month('in_2', 60);
        expect(await standing()).toEqual({ shown: 85 - spent, truth: 85 - spent });
        expect(await reverse('in_1')).toEqual({ ok: true, user_id: BUYER, amount: 30, prev: 85 - spent, next: 55 - spent });
        expect(await reverse('in_1', 'dispute')).toEqual({ ok: false, reason: 'already_clawed_back' });
        expect(await standing()).toEqual({ shown: 55 - spent, truth: 55 - spent });
        const rows = await q("select r.amount, g.metadata->>'stripe_invoice_id' as of, (select grant_id = g.id from public.credit_spend_allocations a where a.spend_id = r.id) as from_it from public.credit_ledger r join public.credit_ledger g on g.id::text = r.metadata->>'reversed_ledger_id' where r.source = 'purchase_clawback' order by 3 nulls last");
        expect(rows).toEqual([...(spent < 30 ? [{ amount: 30 - spent, of: 'in_1', from_it: true }] : []), ...(spent ? [{ amount: spent, of: 'in_1', from_it: null }] : [])]);
        // No other month's credits move but for what was spent and the pack does not cover: that is owed, and paid once.
        await ends('in_1');
        expect((await standing()).truth).toBe(55 - spent);
        await ends('in_2');
        expect((await standing()).truth).toBe(Math.max(25 - spent, 0));
      });

      it(`${spent} of 30 spent, and the month has ended: only what was spent of it is taken`, async () => {
        await grant(25, 'purchase', { stripe_session_id: 'cs_pack' });
        await month('in_1');
        if (spent) await spend(spent);
        await ends('in_1');
        expect((await standing()).truth).toBe(25);
        expect(await reverse('in_1')).toEqual(spent ? { ok: true, user_id: BUYER, amount: spent, prev: 25, next: 25 - spent } : { ok: false, reason: 'already_clawed_back' });
        expect(await reverse('in_1')).toEqual({ ok: false, reason: 'already_clawed_back' });
        expect((await standing()).truth).toBe(25 - spent);
      });
    }

    it('heard before its month is given: nothing then, the whole when it is asked again, and once', async () => {
      expect(await reverse('in_early')).toEqual({ ok: false, reason: 'no_pack_grant' });
      await month('in_early');
      expect(await reverse('in_early')).toMatchObject({ ok: true, amount: 30, next: 0 });
      expect(await reverse('in_early')).toEqual({ ok: false, reason: 'already_clawed_back' });
      // The month after it is given, and spent, as any other.
      await month('in_next');
      await spend(5);
      expect(await standing()).toEqual({ shown: 25, truth: 25 });
    });
  });

  it('is the server\'s alone: a visitor and a signed-in account are refused', async () => {
    for (const role of ['anon', 'authenticated']) {
      await db.exec(`set role ${role};`);
      try { await expect(q("select public.system_clawback_credits('cs_1')")).rejects.toThrow(/permission denied/); } finally { await db.exec('reset role;'); }
    }
  });
});
