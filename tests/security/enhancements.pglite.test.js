/**
 * tests/security/enhancements.pglite.test.js: migration 271 on the whole chain, called as the browser and the server call it.
 *   1. THE SPEND AT A NAMED PRICE leaves the same rows as spend_credits (245) for the same price: random runs of grants and spends, walked twice.
 *   2. Its belts: a signed-in active account of a standing session, a price from 1 to 80, a run of its own that works, the staff never debited, and
 *      a refund that gives back exactly what was taken.
 *   3. A RUN ends once: finished, with the enhancement and its two versions, or given back whole; one at a time; one that died is given back by itself.
 *   4. THE KEPT ENHANCEMENTS and their versions are read by their maker alone; they go with their settlement and their account.
 *   5. NOTHING IS FREE: the claim is closed to every caller, and a sign-up gives no credit.
 * The readers' doors and the players' copy: enhancementsReadersFace.pglite.test.js.
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';

import { CREDIT_CARRIES_USD, MOST_CREDITS } from '../../supabase/functions/_shared/enhancePrice.ts';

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
  let presses = 0;
  /** A run that works, of no settlement in particular, so that many may stand. @returns {Promise<string>} */
  const aRun = async (/** @type {string} */ who, asked = 5) => (await q("insert into public.settlement_enhancement_runs (user_id, request_key, choice, asked) values ($1, $2, 'fine', $3) returning id", [who, `r${presses += 1}`, asked]))[0].id;
  const spendAt = async (/** @type {number | null} */ cost, /** @type {string | null} */ who = MAKER, feature = 'narrative', /** @type {string | null | undefined} */ run = undefined) =>
    (await as(who, 'select public.spend_credits_at($1, $2, $3) as r', [feature, cost, run === undefined ? await aRun(who ?? MAKER, cost && cost > 0 && cost <= 80 ? cost : 5) : run]))[0].r;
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
    return q('insert into public.settlement_enhancements (settlement_id, user_id, choice, credits, spend_id, copy) values ($1, $2, $3, $4, $5, $6::jsonb) returning id, made_at',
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
    await db.exec(`delete from public.settlements; delete from public.settlement_enhancement_runs; delete from public.credit_spend_allocations; delete from public.credit_ledger; delete from public.credit_transactions;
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
        for (const [k, call] of [[1, "public.spend_credits('narrative')"], [2, `public.spend_credits_at('narrative', ${PRICE}, $1)`]]) {
          const who = id(1000 * Number(k) + run);
          await q('insert into auth.users (id, email) values ($1, $2)', [who, `r${k}-${run}@example.test`]);
          await q('delete from public.credit_ledger where user_id = $1', [who]);
          await q('delete from public.credit_transactions where user_id = $1', [who]);
          const told = [];
          for (const [i, step] of steps.entries()) {
            if (step) await grant(who, step.grant, step.source, step.days);
            else {
              const [{ r }] = await as(who, `select ${call} as r`, k === 2 ? [await aRun(who)] : []);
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

    it('takes a price from 1 to 80 and no other, and charges nothing but an enhancement', async () => {
      await grant(MAKER, 100);
      for (const cost of [0, -5, 81, 100000, null]) expect(await refusal(spendAt(cost)), String(cost)).toBe('cost out of range');
      expect(await refusal(spendAt(5, MAKER, 'chronicle'))).toBe('unknown feature: chronicle');
      expect(await balance()).toBe(100);
      expect((await spendAt(80)).balance).toBe(20);
      expect((await spendAt(1)).balance).toBe(19);
    });

    it('spends for a run of the caller\'s own that works and has no spend yet, and for no other; the run knows of it', async () => {
      await grant(MAKER, 100);
      const run = await aRun(MAKER);
      const theirs = await aRun(OTHER);
      for (const [other, why] of [[theirs, 'another person\'s'], [null, 'none'], [id(77), 'one that is not there']]) expect(await refusal(spendAt(5, MAKER, 'narrative', other)), why).toBe('no such run');
      const { spend_id } = await spendAt(5, MAKER, 'narrative', run);
      expect(await q('select spend_id, credits from public.settlement_enhancement_runs where id = $1', [run])).toEqual([{ spend_id, credits: 5 }]);
      expect(await refusal(spendAt(5, MAKER, 'narrative', run))).toBe('no such run'); // it has one
      const over = await aRun(MAKER);
      await q("update public.settlement_enhancement_runs set state = 'given_back' where id = $1", [over]);
      expect(await refusal(spendAt(5, MAKER, 'narrative', over))).toBe('no such run');
      expect(await balance()).toBe(95);
    });

    it('THE PRICE IS THE RUN\'S OWN: the right run at any other cost is refused, and nothing is written', async () => {
      await grant(MAKER, 100);
      const run = await aRun(MAKER, 12);
      for (const cost of [1, 11, 13, 60]) expect(await refusal(spendAt(cost, MAKER, 'narrative', run)), String(cost)).toBe('no such run');
      expect([await balance(), await q("select 1 from public.credit_ledger where kind = 'spend'"), await q('select spend_id, credits from public.settlement_enhancement_runs where id = $1', [run])]).toEqual([100, [], [{ spend_id: null, credits: 0 }]]);
      expect((await spendAt(12, MAKER, 'narrative', run)).balance).toBe(88);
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
      expect(await refusal(asServer("select public.spend_credits_at('narrative', 5, null)"))).toMatch(/permission denied|not authenticated/);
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

    it('nobody writes, changes or deletes one directly, its maker and the service key neither, and a run is read by nobody', async () => {
      await keep();
      await aRun(MAKER);
      for (const sql of ['select 1 from public.settlement_enhancement_runs', 'delete from public.settlement_enhancement_runs', "update public.settlement_enhancement_runs set state = 'given_back'"]) {
        for (const p of [as(MAKER, sql), as(null, sql), asServer(sql)]) expect(await refusal(p), sql).toMatch(/permission denied/);
      }
      for (const sql of [
        `insert into public.settlement_enhancements (settlement_id, user_id, choice, credits, copy) values ('${TOWN}', '${MAKER}', 'fine', 1, '{}')`,
        "update public.settlement_enhancements set credits = 0", 'delete from public.settlement_enhancements', 'truncate public.settlement_enhancements',
      ]) {
        expect(await refusal(as(MAKER, sql)), sql).toMatch(/permission denied/);
        expect(await refusal(as(null, sql)), sql).toMatch(/permission denied/);
        expect(await refusal(asServer(sql)), sql).toMatch(/permission denied/);
      }
      expect(await q('select credits from public.settlement_enhancements')).toEqual([{ credits: 11 }]);
    });

    it('a copy over 4 MB, another choice and a price out of range are refused', async () => {
      const wide = (/** @type {number} */ bytes) => ({ ...COPY, data: { text: 'x'.repeat(bytes) } });
      expect(await refusal(keep({ copy: wide(4 * 1024 * 1024) }))).toMatch(/settlement_enhancements_copy_size/);
      await keep({ copy: wide(3 * 1024 * 1024) });
      expect(await refusal(keep({ choice: 'best' }))).toMatch(/check constraint/);
      expect(await refusal(keep({ credits: 81 }))).toMatch(/check constraint/);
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

  describe('a run', () => {
    const NARRATED = { name: 'Ashford', thesis: 'T.', arrivalScene: 'New words.', publicProse: { v: 1 } };
    const WORDS = { words: [{ part: 'part:overview.arrival', field: ['arrivalScene'], was: 'Old words.', text: 'New words.' }], over: [] };
    const DATA = { name: 'Ashford', arrivalScene: 'Old words.', publicProse: { v: 1 } };
    const begin = async (/** @type {any} */ over = {}) => {
      const b = { user: MAKER, town: TOWN, key: `k${presses += 1}`, choice: 'fine', asked: 9, continues: null, ...over };
      return (await asServer('select public.begin_enhancement($1, $2, $3, $4, $5, $6) as r', [b.user, b.town, b.key, b.choice, b.asked, b.continues]))[0].r;
    };
    const finish = async (/** @type {string} */ run, /** @type {any} */ data = DATA, /** @type {number | null} */ back = 0) => (await asServer('select public.finish_enhancement($1, $2::jsonb, $3::jsonb, $4, $5::jsonb, $6::jsonb, $7) as r',
      [run, JSON.stringify(data), JSON.stringify(NARRATED), 'print-of-it', JSON.stringify(WORDS), JSON.stringify({ seconds: 41.5, tokens_in: 100, tokens_out: 20, bill_usd: 0.5, parts_asked: 6, parts_plain: 1, texts_asked: 60, texts_plain: 4, corrected: 2 }), back]))[0].r;
    const giveBack = async (/** @type {string} */ run, how = 'broke off') => (await asServer('select public.give_back_enhancement($1, $2) as r', [run, how]))[0].r;
    const state = async (/** @type {string | null} */ key, town = TOWN, who = MAKER) => (await asServer('select public.enhancement_run_state($1, $2, $3) as r', [who, town, key]))[0].r;
    const runs = () => q('select * from public.settlement_enhancement_runs order by begun_at, id');
    const versions = () => q('select * from public.settlement_versions order by taken_at, kind');
    const age = (/** @type {string} */ run, /** @type {number} */ seconds) => q('update public.settlement_enhancement_runs set begun_at = begun_at - make_interval(secs => $2) where id = $1', [run, seconds]);
    beforeEach(async () => {
      await db.exec('delete from public.user_action_rate_limits');
      await q('update public.settlements set data = $2::jsonb where id = $1', [TOWN, JSON.stringify(DATA)]);
      await grant(MAKER, 40);
    });

    it('finished: the enhancement and its two versions, each as it was and as it is, and nothing on the settlement', async () => {
      await q("update public.settlements set ai_data = '{\"aiSettlement\": {\"thesis\": \"Older.\"}, \"aiDailyLife\": {\"dawn\": \"D.\"}, \"narrativeMode\": \"narrated\", \"dossierNotes\": {\"n\": \"Mine.\"}}' where id = $1", [TOWN]);
      const row = (await q('select to_jsonb(s) as s from public.settlements s where id = $1', [TOWN]))[0].s;
      const { ok, run } = await begin();
      expect(ok).toBe(true);
      const { spend_id } = await spendAt(9, MAKER, 'narrative', run);
      const done = await finish(run);
      expect(done).toEqual({ id: expect.any(String), made_at: expect.any(String), choice: 'fine', credits: 9, credits_back: 0, versions: { before: expect.any(String), enhanced: expect.any(String) } });
      const [e] = await as(MAKER, 'select * from public.settlement_enhancements');
      expect([e.id, e.credits, e.spend_id, e.laid, e.continues_from]).toEqual([done.id, 9, spend_id, false, null]);
      const told = { aiSettlement: { name: 'Ashford', thesis: 'T.', arrivalScene: 'New words.' }, aiDailyLife: { dawn: 'D.' }, narrativeMode: 'narrated', narrativeGeneratedAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/),
        narrativeSourceFingerprint: 'print-of-it', enhancement: { id: done.id, made_at: done.made_at, choice: 'fine', ...WORDS } };
      expect(e.copy).toEqual({ name: 'Ashford', tier: 'village', data: { name: 'Ashford', arrivalScene: 'Old words.' }, dossier_edits: [], narration: told });
      const [before, after] = await as(MAKER, 'select * from public.settlement_versions order by taken_at');
      expect([before.kind, before.id, after.kind, after.id]).toEqual(['before', done.versions.before, 'enhanced', done.versions.enhanced]);
      expect(before.copy.narration.aiSettlement).toEqual({ thesis: 'Older.' });
      expect(after.copy).toEqual({ ...before.copy, narration: told });
      for (const v of [before, after]) expect([v.enhancement_id, v.gone_at - v.taken_at]).toEqual([done.id, 720 * 3600 * 1000]);
      const [r] = await runs();
      expect(r).toMatchObject({ state: 'finished', enhancement_id: done.id, before: null, how: 'finished', tokens_in: 100, texts_asked: 60, texts_plain: 4, corrected: 2, credits: 9, credits_back: 0, asked: 9 });
      expect((await q('select to_jsonb(s) as s from public.settlements s where id = $1', [TOWN]))[0].s).toEqual(row);
      expect([await balance(), await giveBack(run), await balance()]).toEqual([31, false, 31]); // what is finished is not given back
      expect(await finish(run)).toBeNull();
      expect(await versions()).toHaveLength(2);
    });

    it('all three rows or none', async () => {
      const { run } = await begin();
      await spendAt(9, MAKER, 'narrative', run);
      expect(await refusal(finish(run, { ...DATA, text: 'x'.repeat(4 * 1024 * 1024) }))).toMatch(/settlement_enhancements_copy_size/);
      expect([await q('select 1 from public.settlement_enhancements'), await versions(), (await runs())[0].state]).toEqual([[], [], 'working']);
      await db.exec("create function public._stop_it() returns trigger language plpgsql as $f$ begin if new.kind = 'enhanced' then raise exception 'stopped'; end if; return new; end $f$; create trigger stop_it before insert on public.settlement_versions for each row execute function public._stop_it();");
      try { expect(await refusal(finish(run))).toBe('stopped'); } finally { await db.exec('drop trigger stop_it on public.settlement_versions; drop function public._stop_it();'); }
      expect([await q('select 1 from public.settlement_enhancements'), await versions(), (await runs())[0].state]).toEqual([[], [], 'working']);
      expect(await giveBack(run)).toBe(true);
      expect(await balance()).toBe(40);
    });

    it('given back: whole and once, and a run that is given back is never finished', async () => {
      const { run } = await begin();
      await spendAt(9, MAKER, 'narrative', run);
      expect(await balance()).toBe(31);
      expect([await giveBack(run), await giveBack(run)]).toEqual([true, true]);
      expect(await balance()).toBe(40);
      expect(await q("select amount from public.credit_ledger where source = 'refund'")).toEqual([{ amount: 9 }]);
      expect(await finish(run)).toBeNull();
      expect([await versions(), await q('select 1 from public.settlement_enhancements')]).toEqual([[], []]);
      expect((await runs())[0]).toMatchObject({ state: 'given_back', how: 'broke off', before: null, credits: 0, credits_back: 9 });
      expect((await state(null)).creditsBack).toBe(9);
    });

    it('A PART THAT COULD NOT BE WRITTEN: its share comes back with the end of the run, in the same transaction, once, and never more than was paid', async () => {
      const shares = () => q("select l.amount, l.metadata ->> 'share_of' as share_of, l.metadata ->> 'reason' as reason from public.credit_ledger l where l.source = 'part_refund'");
      const whole = (/** @type {string} */ spend) => asServer("select public.refund_credits($1, 'by hand')", [spend]);
      const listed = () => q("select amount, reason from public.credit_transactions where reason in ('refund', 'part_refund') order by created_at, id");
      const shown = async () => (await q('select credits from public.profiles where id = $1', [MAKER]))[0].credits;
      for (const [asked, kept, paid] of /** @type {Array<[number | null, number, number]>} */ ([[null, 0, 9], [-3, 0, 9], [0, 0, 9], [2, 2, 7], [9, 9, 0], [500, 9, 0]])) {
        const { run } = await begin();
        const { spend_id } = await spendAt(9, MAKER, 'narrative', run);
        const done = await finish(run, DATA, asked);
        expect([done.credits, done.credits_back, await balance(), await shown()], String(asked)).toEqual([paid, kept, 31 + kept, kept ? 31 + kept : 31]);
        expect(await q('select credits from public.settlement_enhancements where id = $1', [done.id])).toEqual([{ credits: paid }]);
        expect(await q('select credits, credits_back, asked from public.settlement_enhancement_runs where id = $1', [run])).toEqual([{ credits: paid, credits_back: kept, asked: 9 }]);
        expect((await state(null)).creditsBack).toBe(kept);
        expect(await shares()).toEqual(kept ? [{ amount: kept, share_of: spend_id, reason: 'a part was not written' }] : []);
        // a second ending, of either kind, changes nothing
        expect([await finish(run, DATA, 9), await giveBack(run), await balance(), await shares()]).toEqual([null, false, 31 + kept, await shares()]);
        // the whole refund after a share gives the rest, and a third nothing
        await whole(spend_id);
        await whole(spend_id);
        expect([await balance(), await shown()]).toEqual([40, 40]);
        expect(await listed()).toEqual([...(kept ? [{ amount: kept, reason: 'part_refund' }] : []), ...(kept < 9 ? [{ amount: 9 - kept, reason: 'refund' }] : [])]);
        await db.exec('delete from public.credit_spend_allocations; delete from public.credit_ledger; delete from public.credit_transactions; delete from public.settlement_enhancement_runs; delete from public.settlement_enhancements;');
        await grant(MAKER, 40);
      }
    });

    it('a share comes back with the enhancement or not at all; none after a whole refund, none of the staff, and no second one of the same spend', async () => {
      const { run } = await begin();
      const { spend_id } = await spendAt(9, MAKER, 'narrative', run);
      expect(await refusal(finish(run, { ...DATA, text: 'x'.repeat(4 * 1024 * 1024) }, 3))).toMatch(/settlement_enhancements_copy_size/);
      expect([await balance(), await q("select 1 from public.credit_ledger where source = 'part_refund'")]).toEqual([31, []]);
      await asServer("select public.refund_credits($1, 'by hand')", [spend_id]);
      expect([(await finish(run, DATA, 3)).credits_back, await balance()]).toEqual([0, 40]);
      const again = await begin();
      const spend = await spendAt(9, MAKER, 'narrative', again.run);
      await finish(again.run, DATA, 3);
      expect(await refusal(q("insert into public.credit_ledger (user_id, kind, amount, source, metadata) values ($1, 'grant', 1, 'part_refund', jsonb_build_object('share_of', $2::text))", [MAKER, spend.spend_id]))).toMatch(/one_share_per_spend/);
      expect(await refusal(q('update public.settlement_enhancement_runs set credits_back = 4 where id = $1', [again.run]))).toMatch(/never_more_back/);
      await q('update public.settlements set user_id = $2 where id = $1', [TOWN, STAFF]);
      const staffs = await begin({ user: STAFF });
      await spendAt(9, STAFF, 'narrative', staffs.run);
      expect([(await finish(staffs.run, DATA, 5)).credits_back, await balance(STAFF)]).toEqual([0, 0]);
    });

    it('one at a time for a settlement; another settlement, and the same one after its end, may run', async () => {
      const first = await begin();
      expect(await begin()).toEqual({ ok: false, reason: 'running' });
      expect((await begin({ user: OTHER, town: THEIRS })).ok).toBe(true);
      await giveBack(first.run);
      expect((await begin()).ok).toBe(true);
    });

    it('one that died: after 150 seconds its credits go back by themselves, by the job, by the next press or by a question after it; not before', async () => {
      expect(await q("select schedule, command from cron.job where jobname = 'enhancements-given-back'")).toEqual([{ schedule: '* * * * *', command: 'select public.give_back_dead_enhancements();' }]);
      for (const wake of [
        () => q('select public.give_back_dead_enhancements() as n'), // as the job: with no sign-in at all
        () => begin(),
        () => state(null),
      ]) {
        const { run } = await begin();
        await spendAt(9, MAKER, 'narrative', run);
        await age(run, 149);
        await q('select public.give_back_dead_enhancements()');
        expect([(await q('select state from public.settlement_enhancement_runs where id = $1', [run]))[0].state, await balance()]).toEqual(['working', 31]);
        await age(run, 2);
        await wake();
        expect(await q('select state, how from public.settlement_enhancement_runs where id = $1', [run])).toEqual([{ state: 'given_back', how: 'died' }]);
        expect(await balance()).toBe(40);
        await q('delete from public.settlement_enhancement_runs');
      }
      // and nobody was lent the server's role for it: an empty one left on the connection would close refund_credits to the server itself
      expect((await q("select current_setting('request.jwt.claim.role', true) as r"))[0].r).toBeNull();
    });

    it('one that died before its charge, and the staff\'s, give nothing back', async () => {
      const { run } = await begin();
      await age(run, 200);
      expect((await q('select public.give_back_dead_enhancements() as n'))[0].n).toBe(1);
      await q('update public.settlements set user_id = $2 where id = $1', [TOWN, STAFF]);
      const staffs = await begin({ user: STAFF });
      await spendAt(9, STAFF, 'narrative', staffs.run);
      expect((await runs()).at(-1)).toMatchObject({ credits: 0, spend_id: expect.any(String) });
      await giveBack(staffs.run);
      expect([await balance(STAFF), await q("select 1 from public.credit_ledger where source = 'refund'")]).toEqual([0, []]);
    });

    it('begins on nothing but a saved settlement of that account that can be changed, under 4 MB, once for one press', async () => {
      const none = { ok: false, reason: 'not_saved' };
      expect([await begin({ town: THEIRS }), await begin({ town: id(99) })]).toEqual([none, none]);
      for (const what of ["access_state = 'locked'", 'admin_deleted_at = now()']) {
        const [{ access_state, admin_deleted_at }] = await q('select access_state, admin_deleted_at from public.settlements where id = $1', [TOWN]);
        const set = await refusal(q(`update public.settlements set ${what} where id = $1`, [TOWN]));
        if (set === 'no refusal') expect(await begin(), what).toEqual(none);
        await q('update public.settlements set access_state = $2, admin_deleted_at = $3 where id = $1', [TOWN, access_state, admin_deleted_at]);
      }
      expect((await begin({ key: 'same' })).ok).toBe(true);
      expect(await begin({ key: 'same' })).toEqual({ ok: false, reason: 'repeated' });
      await q("update public.settlements set data = jsonb_build_object('text', repeat('x', 4 * 1024 * 1024)) where id = $1", [THEIRS]);
      expect(await begin({ user: OTHER, town: THEIRS })).toEqual({ ok: false, reason: 'too_big' });
      expect(await balance()).toBe(40);
    });

    it('goes on from an earlier enhancement of the same settlement and account alone, and the row says which until that one is gone', async () => {
      const unknown = { ok: false, reason: 'continues_unknown' };
      const [{ id: theirs }] = await keep({ settlement_id: THEIRS, user_id: OTHER });
      expect([await begin({ continues: theirs }), await begin({ continues: id(98) })]).toEqual([unknown, unknown]);
      const [{ id: earlier }] = await keep();
      const { run } = await begin({ continues: earlier });
      const { id: later } = await finish(run);
      expect(await q('select continues_from from public.settlement_enhancements where id = $1', [later])).toEqual([{ continues_from: earlier }]);
      expect((await runs())[0].continues).toBe(true);
      await q('delete from public.settlement_enhancements where id = $1', [earlier]);
      expect(await q('select continues_from from public.settlement_enhancements where id = $1', [later])).toEqual([{ continues_from: null }]);
    });

    it('its settlement is deleted while it works: nothing is kept, and it is given back', async () => {
      const { run } = await begin();
      await spendAt(9, MAKER, 'narrative', run);
      await q('delete from public.settlements where id = $1', [TOWN]);
      expect(await finish(run)).toBeNull();
      expect([await giveBack(run), await balance()]).toEqual([true, 40]);
    });

    it('says how it stands to its own maker: by the press\'s key, or the settlement\'s newest', async () => {
      expect(await state('nobody\'s')).toEqual({ state: 'unknown', creditsBack: 0, enhancement: null });
      const { run } = await begin({ key: 'mine' });
      expect(await state('mine')).toEqual({ state: 'working', creditsBack: 0, enhancement: null });
      expect(await state('mine', TOWN, OTHER)).toEqual({ state: 'unknown', creditsBack: 0, enhancement: null });
      const done = await finish(run);
      const { credits_back, ...row } = done;
      const told = { ...row, laid: false, continues_from: null };
      expect(await state('mine')).toEqual({ state: 'finished', creditsBack: credits_back, enhancement: told });
      expect(await state(null)).toEqual({ state: 'finished', creditsBack: credits_back, enhancement: told });
      expect((await as(MAKER, 'select public.mark_enhancement_laid($1) as r', [done.id]))[0].r).toBe(true);
      expect((await as(OTHER, 'select public.mark_enhancement_laid($1) as r', [done.id]))[0].r).toBe(false);
      expect((await state(null)).enhancement.laid).toBe(true);
      const second = await begin({ key: 'second' });
      await giveBack(second.run);
      expect(await state('second')).toEqual({ state: 'given_back', creditsBack: 0, enhancement: null });
      expect(await state(null)).toEqual({ state: 'given_back', creditsBack: 0, enhancement: { ...told, laid: true } });
      await q('update public.settlement_versions set gone_at = now() - interval \'1 minute\'');
      expect((await state('mine')).enhancement.versions).toEqual({ before: null, enhanced: null });
    });

    it('the server alone begins, finishes, gives back and asks', async () => {
      for (const call of [`enhancement_stands_on('${MAKER}', '${TOWN}')`, `begin_enhancement('${MAKER}', '${TOWN}', 'k', 'fine', 5)`, `finish_enhancement('${id(1)}', '{}', '{}', '', '{}', '{}')`, `give_back_enhancement('${id(1)}')`, 'give_back_dead_enhancements()', `enhancement_run_state('${MAKER}', '${TOWN}', null)`]) {
        for (const who of [MAKER, null]) expect(await refusal(as(who, `select public.${call}`)), call).toMatch(/permission denied/);
      }
      expect(await refusal(as(null, `select public.mark_enhancement_laid('${id(1)}')`))).toMatch(/permission denied/);
    });

    describe('its two versions', () => {
      const made = async () => { const { run } = await begin(); return finish(run); };
      const lay = async (/** @type {any} */ state) => (await as(MAKER, 'select public.restore_settlement_state($1, $2, $3::jsonb) as r',
        [TOWN, (await q('select updated_at::text as t from public.settlements where id = $1', [TOWN]))[0].t, JSON.stringify(state)]))[0].r;

      it('go after 30 days with the job that takes every version, and are read by nobody but their maker', async () => {
        await made();
        expect(await as(OTHER, 'select id from public.settlement_versions')).toEqual([]);
        expect(await as(MAKER, 'select id from public.settlement_versions')).toHaveLength(2);
        await q("update public.system_config set value = value || '{\"enabled\": true, \"lastFinishedOn\": null}' where key = 'settlement_versions'");
        const later = async (/** @type {number} */ days) => { const d = new Date(Date.now() + days * 864e5); d.setUTCHours(14, 30, 0, 0); await q('select public.keep_daily_versions($1)', [d.toISOString()]); await q("update public.system_config set value = value || '{\"lastFinishedOn\": null}' where key = 'settlement_versions'"); };
        await later(29);
        expect((await versions()).filter((v) => v.enhancement_id)).toHaveLength(2);
        await later(31);
        expect((await versions()).filter((v) => v.enhancement_id)).toEqual([]);
        expect(await q('select 1 from public.settlement_enhancements')).toHaveLength(1); // the enhancement stays, for its two PDFs
      });

      it('take no name, do not count among the 100 taken by hand, and stand under one enhancement once', async () => {
        const { versions: v } = await made();
        expect(await refusal(as(MAKER, "select public.name_settlement_version($1, 'Mine')", [v.enhanced]))).toBe('version_settlement');
        await q(`insert into public.settlement_versions (settlement_id, user_id, taken_at, gone_at, kind, copy) select '${TOWN}', '${MAKER}', now(), now() + interval '1 day', 'hand', '{}' from generate_series(1, 99)`);
        expect((await as(MAKER, 'select public.take_settlement_snapshot($1) as r', [TOWN]))[0].r.kind).toBe('hand');
        const [{ enhancement_id: e }] = await q('select enhancement_id from public.settlement_versions where id = $1', [v.before]);
        const add = (/** @type {string} */ kind, /** @type {string | null} */ of) => refusal(q("insert into public.settlement_versions (settlement_id, user_id, taken_at, gone_at, kind, enhancement_id, copy) values ($1, $2, now(), now() + interval '1 day', $3, $4, '{}')", [TOWN, MAKER, kind, of]));
        expect(await add('before', e)).toMatch(/one_of_each/);
        for (const [kind, of] of [['before', null], ['enhanced', null], ['hand', e]]) expect(await add(kind, of), kind).toMatch(/enhancement_check/);
      });

      it('restored: from before, today\'s enhancement is put away and not deleted; from after, it is laid with what it wrote', async () => {
        await made();
        const [before, after] = (await versions()).map((v) => v.copy);
        await lay(after);
        const row = async () => (await q('select data, ai_data from public.settlements where id = $1', [TOWN]))[0];
        expect((await row()).ai_data).toMatchObject({ aiSettlement: { thesis: 'T.' }, narrativeMode: 'narrated', narrativeSourceFingerprint: 'print-of-it', enhancement: WORDS });
        await lay(before);
        const { data, ai_data } = await row();
        expect(data.arrivalScene).toBe('Old words.');
        expect(ai_data).toMatchObject({ aiSettlement: { thesis: 'T.' }, narrativeMode: 'raw', enhancement: WORDS });
        // a narration from before the enhancements, laid over one: what the enhancement wrote goes with it
        await lay({ narration: { aiSettlement: { thesis: 'Older.' }, narrativeMode: 'narrated' } });
        expect((await row()).ai_data).toMatchObject({ aiSettlement: { thesis: 'Older.' }, enhancement: null });
      });

      it('a version taken since holds the enhancement beside the narration, and an older narration\'s copy is as 266 made it', async () => {
        await made();
        const [, after] = (await versions()).map((v) => v.copy);
        await lay(after);
        await as(MAKER, 'select public.take_settlement_snapshot($1)', [TOWN]);
        expect((await versions()).find((v) => v.kind === 'hand').copy.narration.enhancement).toEqual(after.narration.enhancement);
        await q("update public.settlements set ai_data = '{\"aiSettlement\": {\"thesis\": \"Older.\"}}' where id = $1", [TOWN]);
        const copy = (await q('select public._settlement_version_copy(s, 0) as c from public.settlements s where id = $1', [TOWN]))[0].c;
        expect(Object.keys(copy.narration).sort()).toEqual(['aiDailyLife', 'aiSettlement', 'narrativeGeneratedAt', 'narrativeMode', 'narrativeSourceFingerprint']);
      });
    });

    it('an account that is deleted: its enhancements and their versions at once; its runs keep their numbers and name nobody', async () => {
      const { run } = await begin();
      await finish(run);
      await q('update public.profiles set deleted_at = now() where id = $1', [MAKER]);
      expect([await q('select 1 from public.settlement_enhancements'), await versions()]).toEqual([[], []]);
      const [r] = await runs();
      expect(r).toMatchObject({ user_id: null, state: 'finished', tokens_in: 100, enhancement_id: null, before: null, request_key: r.id });
    });

    it('what is held back from readers is told to the writer by name: a closed card, a power hidden in the record, a closed single text', async () => {
      const town = { name: 'Ashford', arrivalScene: 'Old words.', npcs: [{ id: 'n1', name: 'Ana' }, { id: 'n2', name: 'Bo' }],
        institutions: [{ id: 'h1', name: 'Tallow Hall', category: 'economy' }, { id: 'h2', name: 'Lantern Cellar', category: 'criminal' }],
        powerStructure: { factions: [{ faction: 'Merchant League', power: 40 }, { faction: 'Raven Court', power: 30, hidden: true }] } };
      await q('update public.settlements set data = $2::jsonb where id = $1', [TOWN, JSON.stringify(town)]);
      await as(MAKER, 'select public.set_dossier_eye($1, $2, true)', [TOWN, 'card:npc:n2']);
      await as(MAKER, 'select public.set_dossier_eye($1, $2, true)', [TOWN, 'block:overview.arrival']);
      const [{ h }] = await q('select public._enhancement_held(s) as h from public.settlements s where id = $1', [TOWN]);
      expect(h.cards.map((/** @type {any} */ c) => c.name).sort()).toEqual(['Bo', 'Lantern Cellar', 'Raven Court']);
      expect(h.texts).toEqual(['part:overview.arrival']);
      const on = (/** @type {string | null} */ earlier = null, who = MAKER) => asServer('select public.enhancement_stands_on($1, $2, $3) as r', [who, TOWN, earlier]).then((r) => r[0]?.r ?? null);
      expect(await on()).toEqual({ dossier_edits: [], held: h, continues: null });
      expect(await on(null, OTHER)).toBeNull();
    });

    it('what a run goes on from: the earlier enhancement of this settlement and account, with the changes logged since, the oldest first', async () => {
      const [{ id: earlier }] = await keep();
      await q("update public.settlement_enhancements set made_at = now() - interval '2 days' where id = $1", [earlier]);
      for (const [entry, days] of [['late', 0], ['early', 1], ['before', 3]]) await q("insert into public.settlement_changes (settlement_id, entry_id, user_id, at, head) values ($1, $2, $3, now() - make_interval(days => $4::int), $5::jsonb)",
        [TOWN, entry, MAKER, days, JSON.stringify({ acts: [{ act: 'add', of: 'person', name: entry }], own: [] })]);
      const on = async (/** @type {string} */ from, who = MAKER, town = TOWN) => (await asServer('select public.enhancement_stands_on($1, $2, $3) as r', [who, town, from]))[0]?.r?.continues ?? null;
      const c = await on(earlier);
      expect([c.data, c.narration]).toEqual([COPY.data, COPY.narration]);
      expect(c.changes.map((/** @type {any} */ x) => x.acts[0].name)).toEqual(['early', 'late']);
      expect([await on(id(97)), await on(earlier, OTHER, THEIRS)]).toEqual([null, null]);
    });
  });

  describe('THE ACCOUNT\'S OWN DAY (247)', () => {
    /** The most a run can be reserved at: the dearest price there is, whatever the settlement. */
    const MOST = MOST_CREDITS * CREDIT_CARRIES_USD;
    const reserve = async (who) => (await asServer('select public.reserve_ai_spend($1, $2) as r', [who, MOST]))[0].r;
    beforeEach(() => db.exec('delete from public.ai_spend_reservations; delete from public.ai_usage_events; delete from public.money_events;'));
    it('holds three runs of the dearest choice on the largest settlement, for a free account that has bought credits as for one that pays by the month; one for any other', async () => {
      await q("insert into public.money_events (event_key, user_id, occurred_at, kind, amount_cents, description) values ('sess:a', $1, now(), 'credit_pack', 499, 'Credit pack (25 credits)'), ('sess:b', $2, now(), 'subscription_start', 599, 'x')", [MAKER, OTHER]);
      await q("update public.profiles set tier = 'free' where id = $1", [MAKER]);
      for (const who of [MAKER, OTHER]) {
        await db.exec('delete from public.ai_spend_reservations'); // the site's own day is another number, and not asked about here
        const told = [];
        for (let i = 0; i < 4; i += 1) told.push(await reserve(who));
        expect(told.map((r) => r.allowed)).toEqual([true, true, true, false]);
        expect(told[3].reason).toBe('account_day');
      }
      await q("update public.profiles set tier = 'premium' where id = $1", [MAKER]);
      await db.exec('delete from public.ai_spend_reservations; delete from public.money_events;');
      expect([(await reserve(MAKER)).allowed, (await reserve(MAKER)).reason]).toEqual([true, 'account_day']);
    });
    it('a higher number that the operator set stays, and a lower one rises, when the file is run again', async () => {
      const [{ value }] = await q("select value from public.system_config where key = 'ai_account_day'");
      try {
        await q("update public.system_config set value = '{\"unpaid_usd\": 2, \"paid_usd\": 90, \"note\": 1}' where key = 'ai_account_day'");
        await db.exec(readFileSync(FILE, 'utf8'));
        expect((await q("select value from public.system_config where key = 'ai_account_day'"))[0].value).toEqual({ unpaid_usd: 9, paid_usd: 90, note: 1 });
      } finally { await q("update public.system_config set value = $1::jsonb where key = 'ai_account_day'", [JSON.stringify(value)]); }
    });
  });

  it('A RUN ENDS ITSELF BEFORE THE DATABASE GIVES IT BACK: the function\'s own limit is under the longest a run may live, which is said once', async () => {
    const [{ s: longest }] = await q('select extract(epoch from public._enhancement_run_longest())::int as s');
    const own = Number(readFileSync('supabase/functions/generate-narrative/index.ts', 'utf8').match(/^const RUN_DEADLINE_MS = ([\d_]+);$/m)[1].replaceAll('_', ''));
    expect([longest, own < longest * 1000 - 15_000]).toEqual([150, true]); // room for the row, the versions and a slow answer
    expect(readFileSync(FILE, 'utf8').match(/interval '150/g)).toHaveLength(1);
  });

  describe('a pack that is returned', () => {
    /** As the payment's own notice asks: the word of the server stands in its key. */
    const asWebhook = async (sql, params) => {
      await db.exec("set request.jwt.claim.role = 'service_role';");
      try { return await asServer(sql, params); } finally { await db.exec("reset request.jwt.claim.role;"); }
    };
    const pack = (who, credits, session) => asWebhook("select public.system_grant_credits($1, $2, 'purchase', $3::jsonb) as r", [who, credits, JSON.stringify({ stripe_session_id: session })]);
    const back = async (session, why = 'full_refund') => (await asWebhook('select public.system_clawback_credits($1, $2) as r', [session, why]))[0].r;
    it('UNTOUCHED, beside other credits: a full refund takes the whole pack back once, and not one of the others', async () => {
      await grant(MAKER, 9, 'promo');
      await pack(MAKER, 25, 'cs_first');
      await pack(MAKER, 60, 'cs_back');
      await spendAt(5);
      expect(await balance()).toBe(89);
      expect(await back('cs_back')).toMatchObject({ ok: true, amount: 60, prev: 89, next: 29 });
      expect([await balance(), (await back('cs_back')).reason, await balance()]).toEqual([29, 'already_clawed_back', 29]);
      expect((await spendAt(29)).balance).toBe(0); // what is left can be spent to the last
      expect((await spendAt(1)).ok).toBe(false);
    });
    it('AS IT STANDS, not changed here: a refund of a PART takes the whole pack back all the same, the rest of the refund nothing more; what was spent of it stands as a debt', async () => {
      await pack(MAKER, 25, 'cs_part');
      await spendAt(10);
      expect(await back('cs_part', 'partial_refund')).toMatchObject({ ok: true, amount: 25, next: -10 });
      expect((await back('cs_part')).reason).toBe('already_clawed_back');
      await pack(MAKER, 25, 'cs_next');
      expect(await balance()).toBe(15);
    });
  });

  it('THE NUMBERS: runs by choice with what they took and cost, packs, credits, PDFs and texts, for two days both counted; for the server alone', async () => {
    const numbers = async (a, b) => (await asServer('select public.enhancement_numbers($1, $2) as n', [a, b]))[0].n;
    const RUN = "insert into public.settlement_enhancement_runs (user_id, request_key, choice, asked, credits, state, begun_at, seconds, bill_usd, continues, texts_asked, texts_plain, corrected) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 40, 3, 2)";
    const rows = [['fine', 9, 'finished', '2026-03-01T00:00:00Z', 40, 0.4], ['fine', 9, 'finished', '2026-03-02T23:59:59Z', 60, 0.5], ['fine', 9, 'given_back', '2026-03-02T10:00:00Z', 130, 0.1], ['quick', 5, 'finished', '2026-03-01T10:00:00Z', 30, 0.2], ['quick', 5, 'finished', '2026-03-03T00:00:00Z', 30, 9]];
    for (const [i, [choice, asked, state, at, seconds, bill]] of rows.entries()) await q(RUN, [MAKER, `n${i}`, choice, asked, asked, state, at, seconds, bill, i === 1]);
    await q("insert into public.money_events (event_key, user_id, occurred_at, kind, amount_cents, description, status) values ('n:a', $1, '2026-03-01', 'credit_pack', 499, 'Credit pack (25 credits)', 'paid'), ('n:b', $1, '2026-03-02', 'credit_pack', 499, 'Credit pack (25 credits)', 'refunded'), ('n:c', $1, '2026-03-02', 'credit_pack', 1999, 'Credit pack (130 credits)', 'paid'), ('n:d', $1, '2026-03-02', 'subscription_start', 599, 'x', 'paid')", [MAKER]);
    for (const [kind, source, amount] of [['grant', 'purchase', 180], ['grant', 'promo', 7], ['grant', 'refund', 9], ['spend', 'narrative', 23], ['spend', 'purchase_clawback', 25]]) await q("insert into public.credit_ledger (user_id, kind, source, amount, created_at) values ($1, $2, $3, $4, '2026-03-02')", [MAKER, kind, source, amount]);
    await q("update public.profiles set credits = 155 where id = $1", [MAKER]);
    await q("update public.profiles set credits = 1000 where id = $1", [STAFF]);
    for (const [event, props] of [['enhancement_pdf', { kind: 'full', outcome: 'made' }], ['enhancement_pdf', { kind: 'players', outcome: 'made' }], ['enhancement_pdf', { kind: 'players', outcome: 'failed' }], ['enhancement_text_edited', { kind: 'person' }]]) {
      await q("insert into public.analytics_events (event, props, created_at, session_id, consent_tier, batch_id, seq) values ($1, $2::jsonb, '2026-03-02', gen_random_uuid(), 'product', gen_random_uuid(), 1)", [event, JSON.stringify(props)]);
    }
    const n = await numbers('2026-03-01', '2026-03-02');
    expect(n.choices).toEqual([
      expect.objectContaining({ choice: 'quick', ordered: 1, finished: 1, given_back: 0, credits: 5, bill_usd: 0.2, bill_usd_per_credit: 0.04 }),
      expect.objectContaining({ choice: 'fine', ordered: 3, finished: 2, given_back: 1, continued: 1, credits: 18, bill_usd: 1, bill_usd_per_credit: 0.0556, seconds_middle: 50, seconds_slowest_of_ten: 58, texts_asked: 120, texts_plain: 9, corrected: 6 }),
    ]);
    expect(n.packs).toEqual([{ credits: 25, sold: 2, cents: 998, returned: 1 }, { credits: 130, sold: 1, cents: 1999, returned: 0 }]);
    expect(n.credits).toEqual({ bought: 180, spent: 23, given_back: 9, returned: 25, outstanding: 155 });
    expect([n.pdfs, n.texts_edited]).toEqual([{ full: 1, players: 1 }, 1]);
    expect(await numbers('2020-01-01', '2020-01-02')).toMatchObject({ choices: [], packs: [], texts_edited: 0 });
    for (const who of [MAKER, STAFF, null]) expect(await refusal(as(who, "select public.enhancement_numbers('2026-03-01', '2026-03-02')"))).toMatch(/permission denied/);
    await q('delete from public.analytics_events');
  });

  describe('nothing is free', () => {
    it('the claim, its release and its question are closed to every caller', async () => {
      for (const call of [`claim_free_narrative('${MAKER}')`, `release_free_narrative('${MAKER}')`, `free_narrative_available('${MAKER}')`]) {
        for (const p of [as(MAKER, `select public.${call}`), as(null, `select public.${call}`), asServer(`select public.${call}`)]) expect(await refusal(p), call).toMatch(/permission denied/);
      }
    });
    it('a sign-up makes its profile and no credit; what an account holds already stays', async () => {
      await grant(OTHER, 3, 'welcome');
      const born = id(500 + presses);
      await q('insert into auth.users (id, email) values ($1, $2)', [born, 'born@example.test']);
      expect(await q('select tier, credits, account_number is not null as numbered from public.profiles where id = $1', [born])).toEqual([{ tier: 'free', credits: 0, numbered: true }]);
      expect([await q('select 1 from public.credit_ledger where user_id = $1', [born]), await q('select 1 from public.credit_transactions where user_id = $1', [born])]).toEqual([[], []]);
      expect(await balance(OTHER)).toBe(3);
    });
  });
});
