/**
 * debtPaidOnce.pglite.test.js: migration 246, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js): what an account owes after a reversal is paid ONCE. The grants, the spends and the
 * reversal are run as they stand, their text never changed for the test.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const BUYER = '24610000-0000-4000-8000-000000000001';
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const asServer = async (sql, params) => {
  await db.exec("set request.jwt.claim.role = 'service_role'; set role service_role;");
  try { return (await q(sql, params))[0].r; } finally { await db.exec('reset role; reset request.jwt.claim.role;'); }
};
const grant = (amount, source, metadata, until = null) => asServer('select public.system_grant_credits($1, $2, $3, $4::jsonb, $5) as r', [BUYER, amount, source, JSON.stringify(metadata), until]);
const pack = (amount, session) => grant(amount, 'purchase', { stripe_session_id: session });
const STAFF = '24610000-0000-4000-8000-000000000002';
/** Staff's own hand: a number given to the account, or taken from it. */
const staff = (delta) => asServer('select public.service_adjust_credits($1, $2, $3) as r', [STAFF, BUYER, delta]);
const month = (invoice, days = 30) => grant(30, 'monthly_allowance', { stripe_invoice_id: invoice }, new Date(Date.now() + days * 86_400_000).toISOString());
const ends = (invoice) => q("update public.credit_ledger set expires_at = now() - interval '1 minute' where metadata->>'stripe_invoice_id' = $1", [invoice]);
const back = (key) => asServer("select public.system_clawback_credits($1, 'full_refund') as r", [key]);
const balance = async () => (await q('select public.get_credit_balance($1) as n', [BUYER]))[0].n;
/** The number kept on the account, written with every grant, spend and reversal. */
const shown = async () => (await q('select credits as n from public.profiles where id = $1', [BUYER]))[0].n;
const press = async (credits) => {
  await db.exec(`set test.uid = '${BUYER}'; set request.jwt.claim.role = 'authenticated';`);
  try {
    let done = 0;
    while (done < credits && (await q("select public.spend_credits('narrative') as r"))[0].r.ok) done += 5; // a narrative's price
    return done;
  } finally { await db.exec('reset test.uid; reset request.jwt.claim.role;'); }
};
const spend = async (credits) => { expect(await press(credits)).toBe(credits); };
/** What a month lets the account use, all of it used, and the month then ended. */
const live = async (invoice) => { await month(invoice); const used = await press(1000); await ends(invoice); return used; };
/** What was paid: from which bill's credits, and how much. */
const paid = async () => (await q("select g.metadata->>'stripe_invoice_id' as of, s.amount from public.credit_ledger s join public.credit_spend_allocations a on a.spend_id = s.id join public.credit_ledger g on g.id = a.grant_id where s.source = 'debt_payment' and s.kind = 'spend' order by s.created_at, g.expires_at")).map((r) => [r.of, r.amount]);

beforeAll(async () => {
  ({ db } = await bootHostedChain());
  await db.exec(`insert into auth.users (id, email) values ('${BUYER}', 'buyer@example.test'), ('${STAFF}', 'staff@example.test'); update public.profiles set role = 'admin' where id = '${STAFF}';`);
}, PGLITE_BOOT_TIMEOUT_MS);
beforeEach(async () => {
  await db.exec('delete from public.credit_spend_allocations; delete from public.credit_grant_idempotency; delete from public.credit_ledger; delete from public.credit_transactions; update public.profiles set credits = 0;');
});
afterAll(async () => { await db?.close(); });

describe('what an account owes is paid once', () => {
  it('a pack returned after its month was used: the next month pays, and every month after it is whole', async () => {
    await pack(60, 'cs_1');
    await month('in_1');
    await spend(50);
    expect(await back('cs_1')).toEqual({ ok: true, user_id: BUYER, amount: 60, prev: 40, next: -20 });
    await ends('in_1');
    expect([await live('in_2'), await live('in_3'), await live('in_4'), await live('in_5')]).toEqual([10, 30, 30, 30]);
    expect([await balance(), await paid()]).toEqual([0, [['in_2', 20]]]);
  });

  it('returned in a later month, while its credits run: that month pays at once, the balance the same at that moment', async () => {
    await pack(60, 'cs_1');
    await month('in_1');
    await spend(50);
    await ends('in_1');
    await month('in_2');
    expect(await back('cs_1')).toEqual({ ok: true, user_id: BUYER, amount: 60, prev: 70, next: 10 });
    expect([await balance(), await shown(), await press(1000)]).toEqual([10, 10, 10]);
    await ends('in_2');
    expect([await live('in_3'), await balance(), await paid()]).toEqual([30, 0, [['in_2', 20]]]);
  });

  it('a debt larger than a month: each month pays what it has, and the last what is left', async () => {
    await pack(100, 'cs_1');
    await spend(70);
    await back('cs_1');
    expect(await balance()).toBe(-70);
    expect([await live('in_1'), await live('in_2'), await live('in_3'), await live('in_4')]).toEqual([0, 0, 20, 30]);
    expect([await balance(), await paid()]).toEqual([0, [['in_1', 30], ['in_2', 30], ['in_3', 10]]]);
  });

  it('two months that run together: the one that ends first pays first', async () => {
    for (const [debt, want, left] of [[20, [['in_a', 20]], 30], [50, [['in_a', 30], ['in_b', 20]], 10]]) {
      await pack(60, `cs_${debt}`);
      await spend(debt);
      await month('in_b', 40);
      await month('in_a', 10);
      const { prev, next } = await back(`cs_${debt}`);
      expect(prev - next).toBe(60);
      expect(await paid()).toEqual(want);
      await ends('in_a');
      expect(await balance()).toBe(left);
      await ends('in_b');
      expect(await balance()).toBe(0);
      await db.exec('delete from public.credit_spend_allocations; delete from public.credit_grant_idempotency; delete from public.credit_ledger; update public.profiles set credits = 0;');
    }
  });

  it('a pack with its code, and a reload: what is owed for them together is paid the same way', async () => {
    await grant(10, 'redeem_code', { stripe_session_id: 'cs_1' });
    await pack(25, 'cs_1');
    await grant(25, 'auto_reload', { stripe_payment_intent_id: 'pi_1' });
    await spend(45);
    await back('cs_1');
    await back('pi_1');
    expect(await balance()).toBe(-45);
    expect([await live('in_1'), await live('in_2'), await live('in_3')]).toEqual([0, 15, 30]);
    expect(await balance()).toBe(0);
  });

  it('a returned month: what was used of it is paid by the next, and a month that paid and is returned is owed again', async () => {
    await month('in_1');
    await spend(20);
    await back('in_1');
    expect(await balance()).toBe(-20);
    await ends('in_1');
    await month('in_2');
    expect([await balance(), await shown(), await paid()]).toEqual([10, 10, [['in_2', 20]]]);
    expect(await back('in_2')).toEqual({ ok: true, user_id: BUYER, amount: 30, prev: 10, next: -20 });
    await ends('in_2');
    expect([await live('in_3'), await live('in_4'), await balance()]).toEqual([10, 30, 0]);
  });

  it('a pack that covers it pays nothing from a month, and one bought later pays as before', async () => {
    await pack(60, 'cs_1');
    await pack(60, 'cs_2');
    await spend(50);
    await month('in_1');
    await back('cs_1');
    expect([await balance(), await paid()]).toEqual([40, []]);
    await ends('in_1');
    expect(await balance()).toBe(10);
    await back('cs_2');
    expect(await balance()).toBe(-50);
    await pack(60, 'cs_3');
    await month('in_2');
    expect([await balance(), await paid()]).toEqual([40, []]);
  });

  it('asked twice, nothing twice; what is paid is no gift and no use: the pair comes to nought, and the older list does not hold it', async () => {
    await pack(60, 'cs_1');
    await spend(20);
    await back('cs_1');
    for (let i = 0; i < 2; i += 1) { await month('in_1'); await back('cs_1'); }
    expect([await balance(), await paid()]).toEqual([10, [['in_1', 20]]]);
    const pair = await q("select kind, amount, expires_at from public.credit_ledger where source = 'debt_payment' order by kind");
    expect(pair).toEqual([{ kind: 'grant', amount: 20, expires_at: null }, { kind: 'spend', amount: 20, expires_at: null }]);
    expect(await q("select 1 from public.credit_transactions where reason = 'debt_payment'")).toEqual([]);
    expect((await q('select sum(amount)::int as n from public.credit_transactions'))[0].n).toBe(10);
  });

  it('a spend takes in the same order as before: the month that ends first, then the next, then what lasts', async () => {
    await pack(60, 'cs_1');
    await spend(20);
    await back('cs_1');
    await month('in_b', 40);
    await month('in_a', 10);
    await pack(25, 'cs_2');
    await spend(60);
    const took = await q("select coalesce(g.metadata->>'stripe_invoice_id', 'lasting') as of, sum(a.amount)::int as n from public.credit_spend_allocations a join public.credit_ledger s on s.id = a.spend_id join public.credit_ledger g on g.id = a.grant_id where s.source = 'narrative' and s.created_at > (select created_at from public.credit_ledger where metadata->>'stripe_session_id' = 'cs_2') group by 1 order by 1");
    expect(took).toEqual([{ of: 'in_a', n: 30 }, { of: 'in_b', n: 10 }, { of: 'lasting', n: 20 }]);
    expect(await balance()).toBe(5);
  });

  it('what staff take from an account that has a month alone is paid by that month, and the next is whole', async () => {
    await month('in_1');
    expect(await staff(-10)).toMatchObject({ prev: 30, next: 20, delta: -10 });
    expect([await balance(), await shown(), await paid()]).toEqual([20, 20, [['in_1', 10]]]);
    expect(await press(1000)).toBe(20);
    await ends('in_1');
    expect([await balance(), await live('in_2'), await live('in_3'), await balance()]).toEqual([0, 30, 30, 0]);
    // What they give stands, and what they take from credits that last is taken from those.
    await staff(25);
    await month('in_4');
    await staff(-10);
    expect([await balance(), (await paid()).length]).toEqual([45, 1]);
    await ends('in_4');
    expect(await balance()).toBe(15);
  });

  it('a number that staff set below what a month gives is paid by that month, and the next is whole', async () => {
    const set = (to) => asServer('select public.service_set_credits($1, $2, $3) as r', [STAFF, BUYER, to]);
    await month('in_1');
    await set(10);
    expect([await balance(), await shown(), await paid()]).toEqual([10, 10, [['in_1', 20]]]);
    await ends('in_1');
    expect([await balance(), await live('in_2'), await balance()]).toEqual([0, 30, 0]);
    // Set above it, what they gave stands when the month has ended.
    await month('in_3');
    await set(50);
    await ends('in_3');
    expect([await balance(), (await paid()).length]).toEqual([20, 1]);
  });

  it('a staff account\'s own runs make no debt', async () => {
    await q("insert into public.credit_ledger (user_id, kind, amount, source, metadata) values ($1, 'spend', 20, 'narrative', '{\"elevated\": true}')", [BUYER]);
    await month('in_1');
    expect([await balance(), await paid()]).toEqual([30, []]);
  });

  it('nobody runs the payment by itself: not a visitor, an account or the server', async () => {
    for (const role of ['anon', 'authenticated', 'service_role']) {
      await db.exec(`set role ${role};`);
      try { await expect(q('select public._settle_credit_debt($1)', [BUYER])).rejects.toThrow(/permission denied/); } finally { await db.exec('reset role;'); }
    }
  });
});
