/**
 * tests/security/enhancements.pglite.test.js: migration 271 on the whole chain, called as the browser and the server call it.
 *   1. THE SPEND AT A NAMED PRICE leaves the same rows as spend_credits (245) for the same price: random runs of grants and spends, walked twice.
 *   2. Its belts: a signed-in active account of a standing session, a price from 1 to 60, the staff never debited, and a refund that gives back
 *      exactly what was taken.
 *   3. THE KEPT ENHANCEMENTS are read by their maker alone and written by the service key alone; they go with their settlement and their account.
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const FILE = 'supabase/migrations/271_enhancements.sql';
const id = (/** @type {number} */ n) => `c271c271-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [MAKER, OTHER, STAFF, TOWN, THEIRS] = [1, 2, 3, 11, 12].map(id);

describe('271: enhancements', () => {
  /** @type {any} */ let db;
  /** @type {any[]} */ let failures;
  const q = async (/** @type {string} */ sql, /** @type {any[]} */ params = []) => (await db.query(sql, params)).rows;
  const as = async (/** @type {string | null} */ who, /** @type {string} */ sql, /** @type {any[]} */ params = []) => {
    await db.exec(`set test.uid = '${who ?? ''}'; set role ${who ? 'authenticated' : 'anon'};`);
    try { return await q(sql, params); } finally { await db.exec("reset role; set test.uid = '';"); }
  };
  const asServer = async (/** @type {string} */ sql, /** @type {any[]} */ params = []) => {
    await db.exec("set role service_role; set test.uid = ''; set test.role = 'service_role';");
    try { return await q(sql, params); } finally { await db.exec("reset role; set test.role = '';"); }
  };
  const refusal = (/** @type {Promise<any>} */ p) => p.then(() => 'no refusal', (e) => String(e.message));
  const grant = (/** @type {string} */ who, /** @type {number} */ amount, source = 'purchase', /** @type {number | null} */ days = null) =>
    q("insert into public.credit_ledger (user_id, kind, amount, source, expires_at) values ($1, 'grant', $2, $3, now() + make_interval(days => $4::int))", [who, amount, source, days]);
  const spendAt = async (/** @type {number | null} */ cost, /** @type {string | null} */ who = MAKER, feature = 'narrative') =>
    (await as(who, 'select public.spend_credits_at($1, $2) as r', [feature, cost]))[0].r;
  const balance = async (who = MAKER) => (await q('select public.get_credit_balance($1) as b', [who]))[0].b;
  /** Every row an account is left with, ids read as places. */
  const left = async (/** @type {string} */ who) => (await q(`with l as (
      select x.*, row_number() over (partition by x.kind order by x.created_at, x.id) as place from public.credit_ledger x where x.user_id = $1)
    select jsonb_build_object(
      'ledger', (select jsonb_agg(jsonb_build_array(l.kind, l.place, l.amount, l.source, l.metadata - 'refund_of') order by l.kind, l.place) from l),
      'taken', (select jsonb_agg(jsonb_build_array(p.place, g.place, c.amount) order by p.place, g.place)
                  from public.credit_spend_allocations c join l p on p.id = c.spend_id join l g on g.id = c.grant_id),
      'listed', (select jsonb_agg(jsonb_build_array(t.amount, t.reason) order by t.created_at, t.id) from public.credit_transactions t where t.user_id = $1),
      'shown', (select credits from public.profiles where id = $1)) as rows`, [who]))[0].rows;
  const COPY = { name: 'Ashford', tier: 'village', data: { name: 'Ashford' }, dossier_edits: [], narration: { aiSettlement: { name: 'Ashford', thesis: 'T.' }, aiDailyLife: null } };
  const keep = (over = {}) => {
    const r = { settlement_id: TOWN, user_id: MAKER, choice: 'fine', credits: 11, spend_id: null, copy: COPY, ...over };
    return asServer('insert into public.settlement_enhancements (settlement_id, user_id, choice, credits, spend_id, copy) values ($1, $2, $3, $4, $5, $6::jsonb) returning id, made_at',
      [r.settlement_id, r.user_id, r.choice, r.credits, r.spend_id, JSON.stringify(r.copy)]);
  };

  beforeAll(async () => {
    ({ db, failures } = await bootHostedChain());
    for (const [u, mail] of [[MAKER, 'maker'], [OTHER, 'other'], [STAFF, 'staff']]) await q('insert into auth.users (id, email) values ($1, $2)', [u, `${mail}@example.test`]);
    await q("update public.profiles set tier = 'premium'");
    await q("update public.profiles set role = 'admin' where id = $1", [STAFF]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  afterAll(async () => { await db?.close(); });
  beforeEach(async () => {
    await db.exec(`delete from public.settlements; delete from public.credit_spend_allocations; delete from public.credit_ledger; delete from public.credit_transactions;
      update public.profiles set banned_at = null, disabled_at = null, deleted_at = null, credits = 0;`);
    for (const [s, u] of [[TOWN, MAKER], [THEIRS, OTHER]]) await q("insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, 'Ashford', 'village', '{}')", [s, u]);
  });

  it('the file applies whole, and a second time, and keeps what stands', async () => {
    expect(failures.filter((f) => f.file.startsWith('271_'))).toEqual([]);
    await keep();
    await db.exec(readFileSync(FILE, 'utf8'));
    expect(await q('select 1 from public.settlement_enhancements')).toHaveLength(1);
  });

  describe('the spend at a named price', () => {
    it('leaves the same rows and gives the same answers as spend_credits, for the same price, over random runs of grants and spends', async () => {
      const PRICE = 5; // what spend_credits asks for 'narrative'
      let a = 271;
      const next = () => { a = (Math.imul(a, 1103515245) + 12345) & 0x7fffffff; return a / 0x7fffffff; };
      const seen = new Set();
      for (let run = 0; run < 40; run += 1) {
        const steps = Array.from({ length: 4 + Math.floor(next() * 6) }, (_, i) => (i === 0 || next() < 0.4
          ? { grant: 1 + Math.floor(next() * 12), source: ['purchase', 'monthly_allowance', 'promo'][Math.floor(next() * 3)], days: [null, -1, 3, 30][Math.floor(next() * 4)] } : null));
        const passes = [];
        for (const [k, call] of [[1, "public.spend_credits('narrative')"], [2, `public.spend_credits_at('narrative', ${PRICE})`]]) {
          const who = id(1000 * Number(k) + run);
          await q('insert into auth.users (id, email) values ($1, $2)', [who, `r${k}-${run}@example.test`]);
          await q('delete from public.credit_ledger where user_id = $1', [who]);
          await q('delete from public.credit_transactions where user_id = $1', [who]);
          const told = [];
          for (const [i, step] of steps.entries()) {
            if (step) await grant(who, step.grant, step.source, step.days);
            else {
              const [{ r }] = await as(who, `select ${call} as r`);
              told.push({ ...r, spend_id: typeof r.spend_id });
              seen.add(r.ok);
            }
            // each step's rows at a minute of their own, so that no two share an instant
            for (const t of ['credit_ledger', 'credit_transactions']) {
              await q(`update public.${t} set created_at = timestamptz '2026-01-01' + make_interval(mins => $2) where user_id = $1 and created_at > timestamptz '2026-02-01'`, [who, i]);
            }
          }
          passes.push({ told, rows: await left(who) });
        }
        expect(passes[1], `run ${run}`).toEqual(passes[0]);
      }
      expect([...seen].sort()).toEqual([false, true]); // both answers were met
    }, PGLITE_BOOT_TIMEOUT_MS);

    it('takes a price from 1 to 60 and no other, and charges nothing but an enhancement', async () => {
      await grant(MAKER, 100);
      for (const cost of [0, -5, 61, 100000, null]) expect(await refusal(spendAt(cost)), String(cost)).toBe('cost out of range');
      expect(await refusal(spendAt(5, MAKER, 'chronicle'))).toBe('unknown feature: chronicle');
      expect(await balance()).toBe(100);
      expect((await spendAt(60)).balance).toBe(40);
      expect((await spendAt(1)).balance).toBe(39);
    });

    it('spends the monthly allowance first, then what ends soonest, across grants', async () => {
      await grant(MAKER, 6, 'purchase');
      await grant(MAKER, 4, 'purchase', 5);
      await grant(MAKER, 3, 'monthly_allowance', 20);
      await spendAt(9);
      const taken = await q('select g.source, g.expires_at is not null as ends, a.amount from public.credit_spend_allocations a join public.credit_ledger g on g.id = a.grant_id order by a.amount');
      expect(taken).toEqual([{ source: 'purchase', ends: false, amount: 2 }, { source: 'monthly_allowance', ends: true, amount: 3 }, { source: 'purchase', ends: true, amount: 4 }]);
      expect((await left(MAKER)).listed).toEqual([[-9, 'narrative']]);
    });

    it('too few credits: an answer with the balance, and no row', async () => {
      await grant(MAKER, 10);
      expect(await spendAt(11)).toEqual({ ok: false, reason: 'insufficient_funds', balance: 10 });
      expect(await q("select 1 from public.credit_ledger where kind = 'spend'")).toEqual([]);
    });

    it('nobody without a sign-in, no closed account and no superseded session spends', async () => {
      await grant(MAKER, 20);
      expect(await refusal(spendAt(5, null))).toMatch(/permission denied|not authenticated/);
      expect(await refusal(asServer("select public.spend_credits_at('narrative', 5)"))).toMatch(/permission denied|not authenticated/);
      await q('update public.profiles set banned_at = now() where id = $1', [MAKER]);
      expect(await refusal(spendAt(5))).toBe('account is not active');
      await q('update public.profiles set banned_at = null where id = $1', [MAKER]);
      const [{ body }] = await q("select pg_get_functiondef('public.assert_current_session()'::regprocedure) as body");
      await db.exec("create or replace function public.assert_current_session() returns void language plpgsql as $f$ begin raise exception 'session_superseded'; end $f$;");
      try { expect(await refusal(spendAt(5))).toBe('session_superseded'); } finally { await db.exec(body); }
      expect(await balance()).toBe(20);
    });

    it('the staff are never debited', async () => {
      await grant(STAFF, 7);
      const r = await spendAt(20, STAFF);
      expect(r).toEqual({ ok: true, balance: -2, spend_id: expect.any(String), elevated: true });
      expect([await balance(STAFF), await q('select 1 from public.credit_transactions')]).toEqual([7, []]);
    });

    it('a refund gives back exactly what was taken, once', async () => {
      await grant(MAKER, 30);
      const { spend_id } = await spendAt(17);
      expect(await balance()).toBe(13);
      await asServer("select public.refund_credits($1, 'generation failed mid-stream')", [spend_id]);
      expect(await balance()).toBe(30);
      await asServer("select public.refund_credits($1, 'again')", [spend_id]).catch(() => {});
      expect(await balance()).toBe(30);
    });
  });

  describe('the kept enhancements', () => {
    it('are read by their maker alone', async () => {
      const [{ id: row }] = await keep();
      expect((await as(MAKER, 'select id, choice, credits, copy from public.settlement_enhancements'))).toEqual([{ id: row, choice: 'fine', credits: 11, copy: COPY }]);
      expect(await as(OTHER, 'select id from public.settlement_enhancements')).toEqual([]);
      expect(await refusal(as(null, 'select id from public.settlement_enhancements'))).toMatch(/permission denied/);
    });

    it('nobody writes, changes or deletes one directly, its maker neither, and the service key only adds', async () => {
      await keep();
      for (const sql of [
        `insert into public.settlement_enhancements (settlement_id, user_id, choice, credits, copy) values ('${TOWN}', '${MAKER}', 'fine', 1, '{}')`,
        "update public.settlement_enhancements set credits = 0", 'delete from public.settlement_enhancements', 'truncate public.settlement_enhancements',
      ]) {
        expect(await refusal(as(MAKER, sql)), sql).toMatch(/permission denied/);
        expect(await refusal(as(null, sql)), sql).toMatch(/permission denied/);
        if (!sql.startsWith('insert')) expect(await refusal(asServer(sql)), sql).toMatch(/permission denied/);
      }
      expect(await q('select credits from public.settlement_enhancements')).toEqual([{ credits: 11 }]);
    });

    it('a copy over 4 MB, another choice and a price out of range are refused', async () => {
      const wide = (/** @type {number} */ bytes) => ({ ...COPY, data: { text: 'x'.repeat(bytes) } });
      expect(await refusal(keep({ copy: wide(4 * 1024 * 1024) }))).toMatch(/settlement_enhancements_copy_size/);
      await keep({ copy: wide(3 * 1024 * 1024) });
      expect(await refusal(keep({ choice: 'best' }))).toMatch(/check constraint/);
      expect(await refusal(keep({ credits: 61 }))).toMatch(/check constraint/);
      expect(await refusal(keep({ copy: null }))).toMatch(/null value|check constraint/);
      expect(await q('select 1 from public.settlement_enhancements')).toHaveLength(1);
    });

    it('go with their settlement, and with their account; another account\'s stay', async () => {
      await keep();
      await keep();
      const [{ id: theirs }] = await keep({ settlement_id: THEIRS, user_id: OTHER });
      expect(await as(MAKER, 'select 1 from public.settlement_enhancements where settlement_id = $1', [TOWN])).toHaveLength(2);
      await as(MAKER, 'delete from public.settlements where id = $1', [TOWN]);
      const rows = () => q('select id from public.settlement_enhancements');
      if ((await q('select 1 from public.settlements where id = $1', [TOWN])).length) await q('delete from public.settlements where id = $1', [TOWN]);
      expect(await rows()).toEqual([{ id: theirs }]);
      await q("insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, 'Ashford', 'village', '{}')", [TOWN, MAKER]);
      await keep();
      await q('update public.profiles set deleted_at = now() where id = $1', [MAKER]);
      expect(await rows()).toEqual([{ id: theirs }]);
    });

    it('nothing is kept for a settlement that has gone', async () => {
      expect(await refusal(keep({ settlement_id: id(99) }))).toMatch(/foreign key/);
    });
  });
});
