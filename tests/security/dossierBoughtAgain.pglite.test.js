/**
 * tests/security/dossierBoughtAgain.pglite.test.js: migration 235, A REFUNDED BUYER WHO BUYS AGAIN GETS WHAT THEY PAID FOR, on the
 * WHOLE chain (MEND 1, unit (N); the twenty-fifth chair's order of 2026-12-22). The guarantees pinned here:
 *   N0  before 235 the second payment was declined and the buyer held nothing (the fault, run and not read).
 *   N1  refunded, then bought again: granted, the PDF's own right says yes, and this very payment's row is the buyer's to read.
 *   N2  the older payment's refund arriving late, or twice, leaves the new right; the new payment's own refund takes it.
 *   N3  the same payment granted twice grants once; a refunded payment granted again grants nothing, whatever was bought since.
 *   N4  a row that stands is left as it is; the second payment against it answers already_entitled, which the handler logs as an error.
 *   R1  a refund that comes before its grant leaves its mark: in either order, and run twice, no right stands for refunded money.
 *   R2  a purchase made without an account, claimed onto a settlement whose right was taken back, follows N1; onto a right that
 *       stands it is refused as before, its voucher kept; of two claims one wins, and the other's voucher stays whole.
 *   N5  each of the three functions is its last body (108, 109) with added lines alone; signature, search_path, definer's right and
 *       grants as they stood. The locks that settle two at the same moment are pinned by the text (one connection runs here).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const FNS = { // each: its signature, its last body before 235
  grant_dossier_entitlement: ['uuid,uuid,text,text', '108'],
  clawback_dossier_entitlement: ['text', '108'],
  claim_dossier_purchase_by_session: ['text,uuid,uuid', '109'],
};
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
    claim: (session, save = S, user = BUYER) => service('select public.claim_dossier_purchase_by_session($1, $2, $3) as r', [session, user, save]),
    // the webhook's own row for a purchase made without an account
    voucher: (session) => q(`insert into public.single_dossier_purchases (stripe_session_id, buyer_email_lower, checkout_token_hash) values ($1, 'zq@example.com', 'h') on conflict do nothing`, [session]),
    voucherIs: async (session) => (await q('select status, claimed_by, claimed_at is not null as at from public.single_dossier_purchases where stripe_session_id = $1', [session]))[0],
    shape: async () => Object.fromEntries(await Promise.all(Object.entries(FNS).map(async ([fn, [args]]) => [fn,
      (await q(`select proacl::text as acl, prosecdef, proconfig::text as config, provolatile from pg_proc where oid = $1::regprocedure`, [`public.${fn}(${args})`]))[0]]))),
  };
}

describe('before 235', () => {
  it('N0 the second payment is declined, the buyer holds nothing', async () => {
    const d = await boot(234);
    await d.grant('cs_a'); await d.refund('cs_a');
    expect(await d.grant('cs_b')).toEqual({ ok: false, reason: 'already_entitled' });
    expect(await d.opens()).toBe(false);
    // R1: a refund that finds nothing leaves nothing, and the grant after it stands; R2: a voucher is declined
    await d.refund('cs_early'); await d.q('delete from public.dossier_entitlements');
    expect((await d.grant('cs_early')).ok).toBe(true);
    expect(await d.opens(), 'a right for refunded money').toBe(true);
    await d.refund('cs_early'); await d.voucher('cs_v');
    expect(await d.claim('cs_v')).toEqual({ ok: false, reason: 'already_entitled' });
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

  it('R1 the refund first, then the grant; the grant first, then the refund; each twice: no right stands', async () => {
    await d.q('delete from public.dossier_entitlements'); await d.q('delete from public.single_dossier_purchases');
    for (let n = 0; n < 2; n += 1) expect(await d.refund('cs_r'), 'its answer as before').toEqual({ ok: true, entitlement_id: null });
    expect(await d.aside()).toEqual([{ stripe_session_id: 'cs_r', status: 'refunded', claimed_by: null, checkout_token_hash: null }]);
    for (let n = 0; n < 2; n += 1) expect(await d.grant('cs_r')).toEqual({ ok: false, reason: 'refunded' });
    expect([await d.opens(), (await d.rows()).length]).toEqual([false, 0]);
    // the other order; the right itself carries the reference, so nothing more is written
    await d.grant('cs_t');
    expect((await d.refund('cs_t')).entitlement_id).toBeTruthy();
    await d.refund('cs_t'); await d.grant('cs_t');
    expect(await d.opens()).toBe(false);
    expect((await d.aside()).map((r) => r.stripe_session_id)).toEqual(['cs_r']);
    // bought anew, it stands
    expect((await d.grant('cs_u')).ok).toBe(true);
    expect(await d.opens()).toBe(true);
  });

  it('R1 a purchase made without an account, refunded before it is recorded, can never be claimed', async () => {
    await d.refund('cs_v'); await d.voucher('cs_v');
    expect(await d.claim('cs_v')).toEqual({ ok: false, reason: 'refunded' });
    expect(await d.opens()).toBe(false);
  });

  it('R2 claimed onto a right that was taken back: it stands again by the voucher; the voucher\'s refund takes it', async () => {
    await d.voucher('cs_v');
    expect(await d.claim('cs_v')).toMatchObject({ ok: true });
    expect([await d.opens(), await d.opens(OTHER)]).toEqual([true, false]);
    expect(await d.rows()).toEqual([{ stripe_session_id: 'cs_v', status: 'active', source: 'claim', clawed_back_at: null }]);
    expect(await d.voucherIs('cs_v')).toEqual({ status: 'claimed', claimed_by: BUYER, at: true });
    expect((await d.voucherIs('cs_a')).status, 'the older reference').toBe('refunded');
    await d.refund('cs_a');
    expect(await d.opens(), 'the older refund again').toBe(true);
    expect(await d.claim('cs_v'), 'the same voucher again').toEqual({ ok: false, reason: 'already_claimed' });
    await d.refund('cs_v');
    expect(await d.opens()).toBe(false);
    expect(await d.claim('cs_v')).toEqual({ ok: false, reason: 'refunded' });
  });

  it('R2 of two claims one wins; the other\'s voucher stays whole, as against any right that stands', async () => {
    await d.voucher('cs_v'); await d.voucher('cs_w');
    expect((await d.claim('cs_v')).ok).toBe(true);
    const stood = await d.rows();
    expect(await d.claim('cs_w')).toEqual({ ok: false, reason: 'already_entitled' });
    expect(await d.voucherIs('cs_w')).toEqual({ status: 'unclaimed', claimed_by: null, at: false });
    expect(await d.rows()).toEqual(stood);
    expect(await d.claim('cs_w', S, OTHER), 'a stranger').toEqual({ ok: false, reason: 'save_not_found' });
  });

  it('N5 each its last body with added lines alone; the grants and the rest as they stood; no later file holds them', async () => {
    const files = readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith('.sql')).sort();
    const lines = (file, fn) => {
      const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf8');
      const at = sql.search(new RegExp(`^create or replace function public\\.${fn}\\(`, 'm'));
      return at < 0 ? null : sql.slice(at, sql.indexOf('$$;', at)).split('\n');
    };
    const after = await d.shape();
    expect(after).toEqual(before);
    for (const [fn, [, last]] of Object.entries(FNS)) {
      const holds = files.filter((f) => lines(f, fn));
      expect(holds.slice(-2).map((f) => f.slice(0, 3)), fn).toEqual([last, '235']);
      const now = lines(holds.at(-1), fn);
      let at = -1;
      const lost = lines(holds.at(-2), fn).filter((l) => { const k = now.indexOf(l, at + 1); if (k < 0) return true; at = k; return false; });
      expect(lost, fn).toEqual([]);
      expect(after[fn].acl, fn).toContain('service_role=X');
      expect(after[fn].acl, fn).not.toMatch(/(^|[{,])(anon|authenticated)?=X/); // anchored: the same list of grants is found to hold service_role=X on the line above
      expect(after[fn].config, fn).toContain('search_path=public, pg_temp');
    }
    // a grant and a refund of one payment take one lock, before either reads; a taken-back row is locked before it is raised
    const lock = "perform pg_advisory_xact_lock(hashtextextended('dossier:' || btrim(p_session_id), 0));";
    const body = (fn) => lines('235_dossier_bought_again.sql', fn).join('\n');
    for (const fn of ['grant_dossier_entitlement', 'clawback_dossier_entitlement']) {
      expect(body(fn).split(lock).length, fn).toBe(2);
      expect(body(fn).indexOf(lock), fn).toBeLessThan(body(fn).search(/ from public\.| update public\./));
    }
    for (const fn of ['grant_dossier_entitlement', 'claim_dossier_purchase_by_session']) expect(body(fn), fn).toMatch(/status = 'clawed_back'\s+for update;/);
  });
});
