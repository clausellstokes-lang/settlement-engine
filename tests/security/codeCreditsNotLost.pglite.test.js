/**
 * codeCreditsNotLost.pglite.test.js: migration 246, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js): the credits of a redeem code are given once for its checkout, however often its
 * notice is heard. The seat's claim and the grant are run as they stand.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const BUYER = '24630000-0000-4000-8000-000000000001';
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const asServer = async (sql, params) => {
  await db.exec("set request.jwt.claim.role = 'service_role'; set role service_role;");
  try { return (await q(sql, params))[0].r; } finally { await db.exec('reset role; reset request.jwt.claim.role;'); }
};
const apply = (session) => asServer('select public.apply_redemption($1) as r', [session]);
const give = (session) => asServer("select public.system_grant_credits($1, 10, 'redeem_code', $2::jsonb) as r", [BUYER, JSON.stringify({ stripe_session_id: session })]);

beforeAll(async () => {
  ({ db } = await bootHostedChain());
  await db.exec(`insert into auth.users (id, email) values ('${BUYER}', 'buyer@example.test');
    insert into public.redeem_codes (code, kind, credit_amount, max_uses) values ('SFC-TEN', 'credits', 10, 5), ('SFC-MONTH', 'credits', 10, 5);
    insert into public.redemptions (code, user_id, stripe_session_id, status) values ('SFC-TEN', '${BUYER}', 'cs_1', 'reserved'), ('SFC-MONTH', '${BUYER}', 'cs_2', 'reverted');`);
  await q('update public.profiles set credits = 0 where id = $1', [BUYER]);
  await q('delete from public.credit_ledger where user_id = $1', [BUYER]);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

describe('the credits of a redeem code', () => {
  it('its seat answers the same for its own checkout again, and for no other; the credits are given once', async () => {
    const first = await apply('cs_1');
    expect(first).toMatchObject({ ok: true, user_id: BUYER, kind: 'credits', credit_amount: 10 });
    const when = (await q("select applied_at from public.redemptions where stripe_session_id = 'cs_1'"))[0].applied_at;
    expect(await apply('cs_1')).toEqual(first);
    expect((await q("select applied_at from public.redemptions where stripe_session_id = 'cs_1'"))[0].applied_at).toEqual(when);
    for (const other of ['cs_2', 'cs_nobody']) expect(await apply(other)).toEqual({ ok: false, reason: 'no_reserved_redemption' });
    for (let i = 0; i < 2; i += 1) expect(await give('cs_1')).toBe(10);
    expect(await give('cs_3')).toBe(20);
  });
});
