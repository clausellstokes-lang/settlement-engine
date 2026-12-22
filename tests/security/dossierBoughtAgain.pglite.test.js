/**
 * tests/security/dossierBoughtAgain.pglite.test.js: migration 235, A REFUNDED BUYER WHO BUYS AGAIN GETS WHAT THEY PAID FOR, on the
 * WHOLE chain (MEND 1, unit (N); the twenty-fifth chair's order of 2026-12-22). The guarantees pinned here:
 *   N0  before 235 the second payment was declined and the buyer held nothing (the fault, run and not read).
 *   N1  refunded, then bought again: granted, the PDF's own right says yes, and this very payment's row is the buyer's to read.
 *   N2  the older payment's refund arriving late, or twice, leaves the new right; the new payment's own refund takes it.
 *   N3  the same payment granted twice grants once; a refunded payment granted again grants nothing, whatever was bought since.
 *   N4  a row that stands is left as it is; the second payment against it answers already_entitled, which the handler logs as an error.
 *   N5  235 is 108's body with added lines alone; signature, search_path, definer's right and grants as they stood.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const FN = 'public.grant_dossier_entitlement(uuid,uuid,text,text)';
const BUYER = '00000000-0000-0000-0000-000000002350';
const OTHER = '00000000-0000-0000-0000-000000002351';
const S = '00000000-0000-0000-0000-00000000235a';

async function boot(through) {
  const { db } = await chainDb({ through });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  // Supabase's default table privileges, which the chain does not model (row security decides the rows)
  await q('grant select on public.dossier_entitlements to authenticated');
  for (const id of [BUYER, OTHER]) await q('insert into auth.users(id) values ($1) on conflict do nothing', [id]);
  await q(`insert into public.settlements(id, user_id, name, tier, data) values ($1, $2, 'Zq Ford', 'town', '{}'::jsonb)`, [S, BUYER]);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'; set request.jwt.claim.role = '${role}'; set role ${role}`);
    try { return await fn(); } finally { await db.exec(`reset role; set test.uid = ''; set request.jwt.claim.role = ''`); }
  };
  const service = async (sql, args) => (await as('service_role', '', () => q(sql, args)))[0].r;
  return {
    q, as,
    grant: (session, user = BUYER) => service('select public.grant_dossier_entitlement($1, $2, $3, $4) as r', [user, S, session, 'purchase']),
    refund: (session) => service('select public.clawback_dossier_entitlement($1) as r', [session]),
    opens: async (uid = BUYER) => (await as('authenticated', uid, () => q('select public.has_dossier_entitlement($1) as r', [S])))[0].r,
    // the page's own question after a return (src/lib/dossierEntitlements.js)
    mine: async (session, uid = BUYER) => (await as('authenticated', uid, () => q(
      `select save_id from public.dossier_entitlements where stripe_session_id = $1 and status = 'active'`, [session])))[0]?.save_id ?? null,
    rows: () => q('select stripe_session_id, status, source, clawed_back_at from public.dossier_entitlements'),
    aside: () => q('select stripe_session_id, status, claimed_by, checkout_token_hash from public.single_dossier_purchases order by 1'),
    shape: async () => (await q(`select proacl::text as acl, prosecdef, proconfig::text as config, provolatile from pg_proc where oid = $1::regprocedure`, [FN]))[0],
  };
}

describe('before 235', () => {
  it('N0 the second payment is declined, the buyer holds nothing', async () => {
    const d = await boot(234);
    await d.grant('cs_a'); await d.refund('cs_a');
    expect(await d.grant('cs_b')).toEqual({ ok: false, reason: 'already_entitled' });
    expect(await d.opens()).toBe(false);
  }, PGLITE_BOOT_TIMEOUT_MS);
});

describe('from 235 on', () => {
  let d; let before;
  beforeEach(async () => {
    if (!d) { before = await (await boot(234)).shape(); d = await boot(235); }
    expect((await d.grant('cs_a')).ok).toBe(true);
    expect(await d.opens()).toBe(true);
    await d.refund('cs_a');
    expect(await d.opens()).toBe(false);
  }, PGLITE_BOOT_TIMEOUT_MS);
  afterEach(async () => { await d.q('delete from public.dossier_entitlements'); await d.q('delete from public.single_dossier_purchases'); });

  it('N1 bought again: granted, it opens, for the buyer alone; the older payment is kept as refunded', async () => {
    expect(await d.grant('cs_b')).toMatchObject({ ok: true, already_existed: false });
    expect([await d.opens(), await d.opens(OTHER)]).toEqual([true, false]);
    expect([await d.mine('cs_b'), await d.mine('cs_a'), await d.mine('cs_b', OTHER)]).toEqual([S, null, null]);
    expect(await d.rows()).toEqual([{ stripe_session_id: 'cs_b', status: 'active', source: 'purchase', clawed_back_at: null }]);
    expect(await d.aside()).toEqual([{ stripe_session_id: 'cs_a', status: 'refunded', claimed_by: BUYER, checkout_token_hash: null }]);
  });

  it('N2 the older refund, late and twice, leaves the new right; the new payment\'s own refund takes it', async () => {
    await d.grant('cs_b');
    for (let n = 0; n < 2; n += 1) expect(await d.refund('cs_a')).toEqual({ ok: true, entitlement_id: null });
    expect(await d.opens()).toBe(true);
    expect((await d.refund('cs_b')).entitlement_id).toBeTruthy();
    expect(await d.opens()).toBe(false);
  });

  it('N3 the same payment twice grants once; a refunded one grants nothing again, and a third purchase still does', async () => {
    const first = await d.grant('cs_b');
    expect(await d.grant('cs_b')).toEqual({ ok: true, already_existed: true, entitlement_id: first.entitlement_id });
    expect((await d.rows()).length).toBe(1);
    expect(await d.grant('cs_a'), 'the older payment while the new right stands').toEqual({ ok: false, reason: 'refunded' });
    await d.refund('cs_b');
    await d.grant('cs_a'); await d.grant('cs_b');
    expect(await d.opens(), 'both refunded, both sent again').toBe(false);
    expect((await d.grant('cs_c')).ok).toBe(true);
    expect(await d.opens()).toBe(true);
    expect((await d.aside()).map((r) => [r.stripe_session_id, r.status])).toEqual([['cs_a', 'refunded'], ['cs_b', 'refunded']]);
  });

  it('N4 a row that stands is left as it is, and the second payment has its word', async () => {
    await d.grant('cs_b');
    const stood = await d.rows();
    expect(await d.grant('cs_c')).toEqual({ ok: false, reason: 'already_entitled' });
    expect(await d.rows()).toEqual(stood);
    expect((await d.grant('cs_x', OTHER)).reason, 'a stranger').toBe('save_not_found');
  });

  it('N5 108\'s body with added lines alone; the grants and the rest as they stood; no later file holds it', async () => {
    const files = readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith('.sql')).sort();
    const lines = (file) => {
      const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf8');
      const at = sql.indexOf('create or replace function public.grant_dossier_entitlement(');
      return at < 0 ? null : sql.slice(at, sql.indexOf('$$;', at)).split('\n');
    };
    expect(files.filter((f) => lines(f)).map((f) => f.slice(0, 3))).toEqual(['108', '235']);
    const now = lines('235_dossier_bought_again.sql');
    let at = -1;
    const lost = lines('108_dossier_entitlements.sql').filter((l) => { const k = now.indexOf(l, at + 1); if (k < 0) return true; at = k; return false; });
    expect(lost).toEqual([]);
    const after = await d.shape();
    expect(after).toEqual(before);
    expect(after.acl).toContain('service_role=X');
    expect(after.acl).not.toMatch(/(^|[{,])(anon|authenticated)?=X/);
    expect(after.config).toContain('search_path=public, pg_temp');
  });
});
