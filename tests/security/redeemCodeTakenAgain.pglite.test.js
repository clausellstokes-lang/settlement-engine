/**
 * redeemCodeTakenAgain.pglite.test.js: migration 239 EXECUTED on the real 107 and 112 (MEND 2 (S)).
 * A code whose checkout was turned back can be used again; a code that was bought with never can. The caller's half (the older
 * session ended at the payment service first) runs in supabase/functions/create-checkout/index.test.ts.
 */
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const sql = (...p) => readFileSync(resolve(process.cwd(), 'supabase', ...p), 'utf-8');
const UP = sql('migrations', '239_redeem_code_taken_again.sql');
const DOWN = sql('rollback', '239_redeem_code_taken_again.down.sql');
const ADA = '11111111-1111-1111-1111-111111111111';
const BEA = '22222222-2222-2222-2222-222222222222';

let db;
const as = async (role, uid, text, params) => {
  await db.exec(`reset role; set request.jwt.claim.role = '${role}'; set test.uid = '${uid}';`);
  return (await db.query(text, params)).rows[0].r;
};
const reserve = (user, mode = null) => as('service_role', '', 'select public.reserve_redemption($1, $2, $3) as r', ['BACK1', user, mode]);
const bind = (id, session) => as('service_role', '', 'select public.bind_redemption_session($1, $2) as r', [id, session]);
const apply = (session) => as('service_role', '', 'select public.apply_redemption($1) as r', [session]);
const revert = (session) => as('service_role', '', 'select public.revert_redemption($1) as r', [session]);
const validate = (user) => as('authenticated', user, 'select public.validate_redeem_code($1) as r', ['BACK1']);
const rows = async () => (await db.query('select id, user_id, status, stripe_session_id from public.redemptions order by user_id')).rows;
const seats = async () => (await db.query(`select uses_count from public.redeem_codes where code = 'BACK1'`)).rows[0].uses_count;
const code = (over = {}) => {
  const c = { applies_to: 'any', max_uses: 1, active: true, expires_at: null, ...over };
  return db.query(`insert into public.redeem_codes (code, kind, stripe_coupon_id, applies_to, max_uses, active, expires_at)
    values ('BACK1', 'free_month', 'coup_x', $1, $2, $3, $4)`, [c.applies_to, c.max_uses, c.active, c.expires_at]);
};
/** Ada's checkout opened with the code, on the session named. */
const opened = async (session, user = ADA) => { const r = await reserve(user); expect(r.ok).toBe(true); expect((await bind(r.redemption_id, session)).ok).toBe(true); return r; };

describe('239: a redeem code whose checkout was turned back', () => {
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`
      create schema auth;
      create function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('test.uid', true), '')::uuid $f$;
      create function auth.role() returns text language sql stable as $f$ select 'anon'::text $f$;
      create table auth.users (id uuid primary key);
      create role authenticated; create role anon; create role service_role;
      create table public.profiles (id uuid primary key, account_number text, banned_at timestamptz, disabled_at timestamptz, deleted_at timestamptz);
      create function public.account_is_active(p_uid uuid) returns boolean language sql stable as $f$ select exists (select 1 from public.profiles where id = p_uid) $f$;
    `);
    await db.exec(sql('migrations', '107_referral_redeem.sql'));
    await db.exec(sql('migrations', '112_reserve_redemption_mode_gate.sql'));
    await db.query('insert into auth.users values ($1), ($2)', [ADA, BEA]);
    await db.query('insert into public.profiles (id) values ($1), ($2)', [ADA, BEA]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  beforeEach(async () => { await db.exec('reset role; truncate public.redemptions, public.redeem_codes cascade;'); await db.exec(UP); });

  it('the fault, before 239: turned back, the code is refused as used though nothing was bought', async () => {
    await db.exec(DOWN);
    await code();
    await opened('cs_1');
    await revert('cs_1');
    expect(await validate(ADA)).toMatchObject({ valid: false, reason: 'already_used' });
    expect(await reserve(ADA)).toEqual({ ok: false, reason: 'already_used' });
  });

  it('(a) turned back, it is taken again: the same row, its session cleared, one seat, as often as it is turned back', async () => {
    await code();
    const first = await opened('cs_1');
    for (const next of ['cs_2', 'cs_3']) {
      expect((await revert(next === 'cs_2' ? 'cs_1' : 'cs_2')).ok).toBe(true);
      expect(await seats()).toBe(0);
      expect(await validate(ADA)).toEqual({ valid: true, kind: 'free_month', reason: null });
      const again = await reserve(ADA);
      expect(again).toMatchObject({ ok: true, redemption_id: first.redemption_id, stripe_coupon_id: 'coup_x' });
      expect(await rows()).toEqual([{ id: first.redemption_id, user_id: ADA, status: 'reserved', stripe_session_id: null }]);
      expect(await seats()).toBe(1);
      expect((await bind(again.redemption_id, next)).ok).toBe(true);
    }
    // The older session's own late expiry finds no row of its own: the seat now held is not touched.
    expect((await revert('cs_1')).ok).toBe(false);
    expect(await seats()).toBe(1);
    expect((await apply('cs_3')).ok).toBe(true);
    expect((await rows())[0].status).toBe('applied');
  });

  it('(a) the seat it gave back may be gone: then it is not taken, and the row stands as it was', async () => {
    await code();
    await opened('cs_1');
    await revert('cs_1');
    await opened('cs_b', BEA);
    expect(await reserve(ADA)).toEqual({ ok: false, reason: 'invalid_code' });
    expect(await seats()).toBe(1);
    expect((await rows()).map((r) => r.status)).toEqual(['reverted', 'reserved']);
  });

  it('(a) turned back and then asked for in the wrong kind of purchase: refused, no seat held, still to be taken', async () => {
    await code({ applies_to: 'subscription' });
    await opened('cs_1');
    await revert('cs_1');
    expect(await reserve(ADA, 'payment')).toMatchObject({ ok: false, reason: 'mode_mismatch' });
    expect(await seats()).toBe(0);
    expect((await reserve(ADA, 'subscription')).ok).toBe(true);
  });

  it('(b) still held by an older checkout: nothing is taken, and the server is told which session to end', async () => {
    await code();
    await opened('cs_1');
    const before = await rows();
    expect(await reserve(ADA)).toEqual({ ok: false, reason: 'checkout_open', stripe_session_id: 'cs_1' });
    expect([await rows(), await seats()]).toEqual([before, 1]);
    // Its session ended, its row reverted, the same call takes it.
    await revert('cs_1');
    expect((await reserve(ADA)).ok).toBe(true);
    expect(await seats()).toBe(1);
    // Between its two steps the row holds no session: there is none to end, and it is not taken.
    expect(await reserve(ADA)).toEqual({ ok: false, reason: 'checkout_open', stripe_session_id: null });
  });

  it('(b) no older checkout is ended for a code that would be refused anyway', async () => {
    await code({ applies_to: 'subscription' });
    await opened('cs_1');
    expect((await reserve(ADA, 'payment')).reason).toBe('mode_mismatch');
    await db.exec(`update public.redeem_codes set active = false`);
    expect(await reserve(ADA, 'subscription')).toEqual({ ok: false, reason: 'invalid_code' });
    await db.exec(`update public.redeem_codes set active = true, expires_at = now() - interval '1 minute'`);
    expect(await reserve(ADA, 'subscription')).toEqual({ ok: false, reason: 'invalid_code' });
  });

  it('(c) "already used" is said of a code that was bought with alone; a last seat one\'s own open checkout holds is no refusal', async () => {
    await code();
    await opened('cs_1');
    expect(await validate(ADA)).toMatchObject({ valid: true });
    expect(await validate(BEA)).toEqual({ valid: false, kind: null, reason: 'invalid_code' }); // to another the seat is gone, and no more is said
    await apply('cs_1');
    expect(await validate(ADA)).toEqual({ valid: false, kind: null, reason: 'already_used' });
  });

  it('a code that was bought with is never taken twice, and no late event of its session opens it', async () => {
    await code({ max_uses: 9 });
    await opened('cs_1');
    await apply('cs_1');
    expect((await revert('cs_1')).ok).toBe(false);
    for (let i = 0; i < 3; i += 1) expect(await reserve(ADA)).toEqual({ ok: false, reason: 'already_used' });
    expect(await seats()).toBe(1);
    expect((await rows())[0]).toMatchObject({ status: 'applied', stripe_session_id: 'cs_1' });
  });

  it('two tabs at once meet on the row\'s own lock, taken before anything is counted (one connection here, so the lock is pinned)', () => {
    const body = UP.slice(UP.indexOf('create or replace function public.reserve_redemption'), UP.indexOf('$$;'));
    const lock = body.search(/from public\.redemptions\s+where code = v_key and user_id = p_user\s+for update;/);
    expect(lock).toBeGreaterThan(0);
    expect(body.indexOf('set uses_count = uses_count + 1')).toBeGreaterThan(lock);
    expect(body).toMatch(/set status = 'reserved',\s+stripe_session_id = null\s+where id = v_own\.id\s+and status = 'reverted'/);
  });

  it('who may call them is as it was: the server alone reserves, and the check is a signed-in person\'s', async () => {
    const may = async (role, fn) => (await db.query('select has_function_privilege($1, $2, \'execute\') as r', [role, fn])).rows[0].r;
    for (const [fn, want] of [['public.reserve_redemption(text,uuid,text)', [false, false, true]], ['public.validate_redeem_code(text)', [false, true]]]) {
      const roles = ['anon', 'authenticated', 'service_role'].slice(0, want.length);
      expect(await Promise.all(roles.map((r) => may(r, fn)))).toEqual(want);
    }
    await expect(as('authenticated', ADA, 'select public.reserve_redemption($1, $2, $3) as r', ['BACK1', ADA, null])).rejects.toThrow(/service-role only/);
  });
});
