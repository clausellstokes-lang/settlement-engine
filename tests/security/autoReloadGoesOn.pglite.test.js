/**
 * autoReloadGoesOn.pglite.test.js: migration 246, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js): an attempt left open does not end an account's automatic reloads. The claim, the
 * payment's own claim and the grant are run as they stand.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const BUYER = '24620000-0000-4000-8000-000000000001';
const OTHER = '24620000-0000-4000-8000-000000000002';
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const asServer = async (sql, params) => {
  await db.exec("set request.jwt.claim.role = 'service_role'; set role service_role;");
  try { return (await q(sql, params))[0].r; } finally { await db.exec('reset role; reset request.jwt.claim.role;'); }
};
const claim = (who = BUYER) => asServer('select public.claim_auto_reload_attempt($1, 499, 25) as r', [who]);
const left = async (state, age, payment = null, who = BUYER) => (await q(
  "insert into public.credit_auto_reload_attempts (user_id, state, credits_delta, amount_cents, month_bucket, stripe_payment_intent_id, created_at) values ($1, $2, 25, 499, to_char(now() at time zone 'utc', 'YYYY-MM'), $3, now() - $4::interval) returning id",
  [who, state, payment, age]))[0].id;
const at = async (id) => (await q('select state, failure_reason as why, resolved_at is not null as resolved from public.credit_auto_reload_attempts where id = $1', [id]))[0];

beforeAll(async () => {
  ({ db } = await bootHostedChain());
  await db.exec(`insert into auth.users (id, email) values ('${BUYER}', 'buyer@example.test'), ('${OTHER}', 'other@example.test');`);
  for (const id of [BUYER, OTHER]) await q('insert into public.credit_auto_reload_settings (user_id, enabled, threshold_credits, target_credits, monthly_cap_cents) values ($1, true, 10, 35, 5000)', [id]);
}, PGLITE_BOOT_TIMEOUT_MS);
beforeEach(async () => { await db.exec('delete from public.credit_auto_reload_attempts; delete from public.credit_grant_idempotency; delete from public.credit_ledger;'); });
afterAll(async () => { await db?.close(); });

describe('an attempt left open', () => {
  it('that names no payment is closed after an hour, and any after 72 hours; the reload goes on at once', async () => {
    for (const [state, age, payment] of [['pending', '61 minutes', null], ['requires_action', '61 minutes', null], ['pending', '73 hours', 'pi_a'], ['requires_action', '73 hours', 'pi_b']]) {
      const id = await left(state, age, payment);
      expect(await claim(), `${state}, ${age}`).toMatchObject({ ok: true });
      expect(await at(id)).toEqual({ state: 'failed', why: 'expired', resolved: true });
      await db.exec('delete from public.credit_auto_reload_attempts;');
    }
  });

  it('that is younger, or that names a payment and may still be answered, holds its place; so does another account\'s', async () => {
    for (const [state, age, payment] of [['pending', '59 minutes', null], ['requires_action', '71 hours', 'pi_a'], ['pending', '2 hours', 'pi_b']]) {
      const id = await left(state, age, payment);
      expect(await claim(), `${state}, ${age}`).toMatchObject({ ok: false, reason: 'open_attempt' });
      expect((await at(id)).state).toBe(state);
      await db.exec('delete from public.credit_auto_reload_attempts;');
    }
    const theirs = await left('pending', '80 hours', null, OTHER);
    expect(await claim()).toMatchObject({ ok: true });
    expect((await at(theirs)).state).toBe('pending');
  });

  it('a returned or disputed reload switches the reload of its own account off, in the same reversal; a returned pack does not', async () => {
    const on = async (who) => (await q('select enabled from public.credit_auto_reload_settings where user_id = $1', [who]))[0].enabled;
    const give = (source, metadata) => asServer('select public.system_grant_credits($1, 25, $2, $3::jsonb) as r', [BUYER, source, JSON.stringify(metadata)]);
    const back = (key) => asServer('select public.system_clawback_credits($1) as r', [key]);
    await give('purchase', { stripe_session_id: 'cs_1' });
    await give('auto_reload', { stripe_payment_intent_id: 'pi_1' });
    await back('cs_1');
    expect([await on(BUYER), await on(OTHER)]).toEqual([true, true]);
    expect((await back('pi_1')).ok).toBe(true);
    expect([await on(BUYER), await on(OTHER)]).toEqual([false, true]);
    expect(await claim()).toMatchObject({ ok: false, reason: 'disabled' });
    // Switched on again by its owner, it stays on: the same return heard again takes nothing and switches nothing.
    await q('update public.credit_auto_reload_settings set enabled = true where user_id = $1', [BUYER]);
    await back('pi_1');
    expect(await on(BUYER)).toBe(true);
  });

  it('and closed, is still settled by a payment that succeeds late: once', async () => {
    const id = await left('pending', '61 minutes');
    await claim();
    expect((await at(id)).state).toBe('failed');
    const late = (payment) => asServer('select public.claim_auto_reload_payment_intent($1, $2, $3, 499, 25) as r', [id, BUYER, payment]);
    expect(await late('pi_late')).toEqual({ ok: true, state: 'failed' });
    expect(await late('pi_late')).toEqual({ ok: true, state: 'failed' });
    expect(await late('pi_another')).toMatchObject({ ok: false });
    for (let i = 0; i < 2; i += 1) await asServer("select public.system_grant_credits($1, 25, 'auto_reload', '{\"stripe_payment_intent_id\": \"pi_late\"}'::jsonb) as r", [BUYER]);
    expect((await q('select public.get_credit_balance($1) as n', [BUYER]))[0].n).toBe(25);
  });
});
