/**
 * paidTokenKeepsItsMark.pglite.test.js: migration 246, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js): the nightly sweep of the settlements that PDF checkouts carry, as it stands.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const asServer = async (sql, params) => {
  await db.exec("set request.jwt.claim.role = 'service_role'; set role service_role;");
  try { return await q(sql, params); } finally { await db.exec('reset role; reset request.jwt.claim.role;'); }
};

beforeAll(async () => { ({ db } = await bootHostedChain()); }, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

describe('the nightly sweep of what PDF checkouts carry', () => {
  it('past the window an unpaid row goes, and a paid one keeps its mark and nothing of the settlement; within it all stand', async () => {
    const put = (token, paid, days) => asServer(
      "insert into public.dossier_purchases (checkout_token, settlement, byte_size, stripe_session_id, created_at) values ($1, $2, 20, $3, now() - make_interval(days => $4))",
      [token, JSON.stringify({ name: 'Zq Ford' }), paid ? `cs_${token}` : null, days]);
    for (const [token, paid, days] of [['new_paid', true, 29], ['new_unpaid', false, 29], ['old_paid', true, 31], ['old_unpaid', false, 31]]) await put(token, paid, days);
    // A purchase that carried no settlement leaves its mark alone.
    await asServer("insert into public.dossier_purchases (checkout_token, settlement, stripe_session_id, created_at) values ('mark', null, 'cs_mark', now() - interval '40 days')");
    expect((await asServer('select public.purge_dossier_purchases() as n'))[0].n).toBe(2);
    expect((await asServer('select public.purge_dossier_purchases() as n'))[0].n).toBe(0);
    const rows = await asServer('select checkout_token as t, settlement as s, byte_size as b, stripe_session_id as paid from public.dossier_purchases order by 1');
    expect(rows).toEqual([
      { t: 'mark', s: null, b: null, paid: 'cs_mark' },
      { t: 'new_paid', s: { name: 'Zq Ford' }, b: 20, paid: 'cs_new_paid' },
      { t: 'new_unpaid', s: { name: 'Zq Ford' }, b: 20, paid: null },
      { t: 'old_paid', s: null, b: null, paid: 'cs_old_paid' },
    ]);
    // The first settlement stands: a kept mark takes no other one.
    await asServer("insert into public.dossier_purchases (checkout_token, settlement) values ('old_paid', '{\"name\": \"Another\"}') on conflict (checkout_token) do nothing");
    expect((await asServer("select settlement as s from public.dossier_purchases where checkout_token = 'old_paid'"))[0].s).toBeNull();
  });

  it("is the server's alone, table and sweep: a visitor and a signed-in account are refused", async () => {
    for (const role of ['anon', 'authenticated']) {
      await db.exec(`set role ${role};`);
      try {
        await expect(q('select public.purge_dossier_purchases()')).rejects.toThrow(/permission denied/);
        expect(await q('select checkout_token from public.dossier_purchases').catch(() => [])).toEqual([]);
      } finally { await db.exec('reset role;'); }
    }
  });
});
