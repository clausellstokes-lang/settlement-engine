/**
 * tests/security/settlementChanges.pglite.test.js: migration 265 on the whole chain, called as the browser calls it (role authenticated).
 * THE CHRONICLE'S OWN TABLE: a change is written for the signed-in maker alone, by the one function, and read by the maker alone; what was kept is
 * not rewritten; the time of a change is held to its bounds; nothing is cut; each refusal has a code of its own.
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';
import { FUNCTION_CLASSES, SIGNED_IN_ONLY } from './functionGrantClasses.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const FILE = 'supabase/migrations/265_settlement_changes.sql';
const CALL = 'add_settlement_change(uuid,jsonb)';

const id = (/** @type {number} */ n) => `c265c265-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [MAKER, OTHER, TOWN, SECOND, THEIRS] = [1, 2, 11, 12, 13].map(id);
const DAY = 24 * 60 * 60 * 1000;
const HEAD = { act: 'add', name: 'A "granary" & <mill>', of: 'institution' };

describe('265: every change of a settlement, one row each', () => {
  /** @type {any} */ let db;
  /** @type {any[]} */ let failures;
  const q = async (/** @type {string} */ sql, /** @type {any[]} */ params = []) => (await db.query(sql, params)).rows;
  /** As the browser: a signed-in person, or a visitor (null). */
  const as = async (/** @type {string | null} */ who, /** @type {string} */ sql, /** @type {any[]} */ params = []) => {
    await db.exec(`set test.uid = '${who ?? ''}'; set role ${who ? 'authenticated' : 'anon'};`);
    try { return await q(sql, params); } finally { await db.exec("reset role; set test.uid = '';"); }
  };
  const entry = (/** @type {any} */ more = {}) => ({ id: 'e1', at: new Date().toISOString(), kinds: ['institutions'], head: HEAD, things: null, ...more });
  const add = async (/** @type {string | null} */ who, /** @type {any} */ e = entry(), town = TOWN) =>
    (await as(who, 'select public.add_settlement_change($1, $2::jsonb) as id', [town, JSON.stringify(e)]))[0].id;
  /** The refusal a call ends in: its word and its number. */
  const refusal = (/** @type {Promise<any>} */ p) => p.then(() => 'no refusal', (e) => `${e.code} ${e.message}`);
  const kept = (town = TOWN) => q('select * from public.settlement_changes where settlement_id = $1 order by at desc, entry_id desc', [town]);
  const setTown = (/** @type {string} */ what) => q(`update public.settlements set ${what} where id = $1`, [TOWN]);

  beforeAll(async () => {
    ({ db, failures } = await bootHostedChain());
    for (const [u, mail] of [[MAKER, 'maker'], [OTHER, 'other']]) await q('insert into auth.users (id, email) values ($1, $2)', [u, `${mail}@example.test`]);
    await q("update public.profiles set tier = 'premium' where id in ($1, $2)", [MAKER, OTHER]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  afterAll(async () => { await db?.close(); });

  beforeEach(async () => {
    await db.exec('delete from public.settlements; delete from public.user_action_rate_limits; update public.profiles set banned_at = null, disabled_at = null, deleted_at = null;');
    for (const [s, u] of [[TOWN, MAKER], [SECOND, MAKER], [THEIRS, OTHER]]) {
      await q("insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, 'Ashford', 'village', '{\"name\":\"Ashford\"}')", [s, u]);
    }
  });

  it('the file applies whole, and a second time, and keeps what stands', async () => {
    expect(failures.filter((f) => f.file.startsWith('265_'))).toEqual([]);
    await add(MAKER);
    await db.exec(readFileSync(FILE, 'utf8'));
    expect(await kept()).toHaveLength(1);
    expect(await as(MAKER, 'select entry_id from public.settlement_changes')).toHaveLength(1);
  });

  describe('who reads and who writes', () => {
    it('the maker reads their own rows, newest first; nobody else reads one', async () => {
      const now = Date.now();
      for (const [e, ago, kinds] of /** @type {const} */ ([['old', 3 * DAY, ['people']], ['new', 0, ['goods', 'people']], ['mid', DAY, ['goods']]])) {
        await add(MAKER, entry({ id: e, at: new Date(now - ago).toISOString(), kinds }));
      }
      await add(MAKER, entry({ id: 'elsewhere' }), SECOND);
      await add(OTHER, entry({ id: 'theirs' }), THEIRS);
      const list = 'select entry_id as e from public.settlement_changes where settlement_id = $1 order by at desc, entry_id desc';
      expect((await as(MAKER, list, [TOWN])).map((r) => r.e)).toEqual(['new', 'mid', 'old']);
      expect((await as(MAKER, `select entry_id as e from public.settlement_changes where settlement_id = $1 and kinds && $2 order by at desc`, [TOWN, ['people']])).map((r) => r.e)).toEqual(['new', 'old']);
      expect((await as(OTHER, 'select entry_id as e from public.settlement_changes')).map((r) => r.e)).toEqual(['theirs']);
      expect(await as(OTHER, list, [TOWN])).toEqual([]);
      await expect(as(null, 'select entry_id from public.settlement_changes')).rejects.toThrow('permission denied');
    });

    it('nobody writes, changes or deletes a row directly', async () => {
      await add(MAKER);
      const [row] = await kept();
      for (const who of [MAKER, OTHER, null]) {
        for (const sql of ["insert into public.settlement_changes (settlement_id, entry_id, user_id, at, head) values ('" + TOWN + "', 'x', '" + MAKER + "', now(), '{}')",
          "update public.settlement_changes set head = '{}'", 'delete from public.settlement_changes', 'truncate public.settlement_changes']) {
          await expect(as(who, sql), `${who}: ${sql}`).rejects.toThrow('permission denied');
        }
      }
      expect(await kept()).toEqual([row]);
      const [t] = await q(`select c.relrowsecurity as secured, (select array_agg(p.cmd || ' ' || p.qual) from pg_policies p where p.tablename = 'settlement_changes') as rules
        from pg_class c where c.oid = 'public.settlement_changes'::regclass`);
      expect(t).toEqual({ secured: true, rules: ['SELECT (auth.uid() = user_id)'] });
    });

    it('a visitor cannot call the function; it is classed as the grants say, and its path is pinned', async () => {
      await expect(add(null)).rejects.toThrow('permission denied');
      const [f] = await q(`select has_function_privilege('anon', p.oid, 'execute') as anon, has_function_privilege('authenticated', p.oid, 'execute') as signed_in,
        prosecdef as definer, proconfig as config from pg_proc p where p.oid = $1::regprocedure`, [`public.${CALL}`]);
      expect(f).toEqual({ anon: false, signed_in: true, definer: true, config: ['search_path=public, pg_temp'] });
      expect([FUNCTION_CLASSES[CALL], CALL in SIGNED_IN_ONLY]).toEqual(['USER', true]);
    });

    it('another person\'s settlement, one that is not there, a locked one and one taken down: one refusal, and nothing written', async () => {
      const no = 'SC404 change_settlement';
      expect(await refusal(add(OTHER))).toBe(no);
      expect(await refusal(add(MAKER, entry(), id(99)))).toBe(no);
      await setTown("access_state = 'inactive_plan'");
      expect(await refusal(add(MAKER))).toBe(no);
      await setTown("access_state = 'active', admin_deleted_at = now()");
      expect(await refusal(add(MAKER))).toBe(no);
      expect(await kept()).toEqual([]);
      await setTown('admin_deleted_at = null');
      expect(await add(MAKER)).toBe('e1');
    });

    it('an account that is not active', async () => {
      await q('update public.profiles set disabled_at = now() where id = $1', [MAKER]);
      expect(await refusal(add(MAKER))).toBe('SC403 change_account');
      expect(await kept()).toEqual([]);
    });

    it('a signed-in call that names nobody', async () => {
      await db.exec("set test.uid = ''; set role authenticated;");
      try { expect(await refusal(q('select public.add_settlement_change($1, $2::jsonb)', [TOWN, JSON.stringify(entry())]))).toBe('SC401 change_signed_out'); } finally { await db.exec('reset role'); }
    });
  });

  describe('what is kept', () => {
    it('letter for letter, and the answer is the id', async () => {
      const things = { people: [{ name: 'Ëmma "the <b>Wall</b>"', was: null, now: 3.5, hidden: true, words: 'x\ny\t\\' }] };
      expect(await add(MAKER, entry({ id: 'älter:1', kinds: ['goods', 'people'], things }))).toBe('älter:1');
      const [row] = await kept();
      expect(row).toMatchObject({ settlement_id: TOWN, entry_id: 'älter:1', user_id: MAKER, kinds: ['goods', 'people'], head: HEAD, things });
    });

    it('the same id fills in what was open, and does nothing after', async () => {
      const at = new Date(Date.now() - 1000).toISOString();
      await add(MAKER, entry({ at }));
      await add(MAKER, entry({ at: new Date().toISOString(), kinds: ['people'], head: { n: 2 }, things: [1] }));
      const [filled] = await kept();
      expect(filled).toMatchObject({ kinds: ['people'], head: { n: 2 }, things: [1] });
      expect(new Date(filled.at).toISOString()).toBe(at); // the time stays the first one's
      await add(MAKER, entry({ kinds: ['goods'], head: { n: 3 }, things: [2] }));
      expect(await add(MAKER, entry({ head: { n: 4 } }))).toBe('e1');
      expect(await kept()).toEqual([filled]);
      // things that are there and empty are known too
      await add(MAKER, entry({ id: 'e2', things: [] }));
      await add(MAKER, entry({ id: 'e2', things: [1] }));
      expect((await q("select things from public.settlement_changes where entry_id = 'e2'"))[0].things).toEqual([]);
      // the same id under another settlement is another change
      await add(MAKER, entry(), SECOND);
      expect([(await kept()).length, (await kept(SECOND)).length]).toEqual([2, 1]);
    });

    it('its time: as it came within 30 days back, else now', async () => {
      const near = async (/** @type {string} */ e) => Math.abs(Date.now() - Number(new Date((await q('select at from public.settlement_changes where entry_id = $1', [e]))[0].at))) < 60_000;
      const waited = new Date(Date.now() - 29 * DAY).toISOString();
      await add(MAKER, entry({ id: 'waited', at: waited }));
      expect(new Date((await kept())[0].at).toISOString()).toBe(waited);
      const others = { ahead: new Date(Date.now() + 3_600_000).toISOString(), old: new Date(Date.now() - 31 * DAY).toISOString(), 'no time': undefined, words: 'last week', number: 5, endless: 'infinity', begun: '-infinity', none: null, list: [1] };
      for (const [e, at] of Object.entries(others)) {
        await add(MAKER, entry({ id: e, at }));
        expect(await near(e), e).toBe(true);
      }
    });
  });

  describe('what is refused, in words and whole', () => {
    it('what has not the form', async () => {
      const bad = { 'no entry': null, 'a list': [], 'no id': entry({ id: undefined }), 'an empty id': entry({ id: '' }), 'an id that is no text': entry({ id: 5 }), 'a long id': entry({ id: 'x'.repeat(161) }),
        'no head': entry({ head: undefined }), 'a head that is a text': entry({ head: 'x' }), 'things that are a text': entry({ things: 'x' }), 'things that are a number': entry({ things: 1 }),
        'no kinds': entry({ kinds: undefined }), 'kinds that are a text': entry({ kinds: 'people' }), 'a kind that is no text': entry({ kinds: [1] }), 'an empty kind': entry({ kinds: [''] }),
        'a long kind': entry({ kinds: ['x'.repeat(65)] }), 'many kinds': entry({ kinds: Array.from({ length: 65 }, (_, i) => `k${i}`) }) };
      for (const [what, e] of Object.entries(bad)) expect([what, await refusal(add(MAKER, e))]).toEqual([what, 'SC422 change_entry']);
      expect(await refusal(as(MAKER, 'select public.add_settlement_change($1, null)', [TOWN]))).toBe('SC422 change_entry');
      expect(await kept()).toEqual([]);
      expect(await add(MAKER, entry({ kinds: [] }))).toBe('e1'); // under no kind of the choice: a change all the same
    });

    it('an entry over 4 MB, never cut; one of 3 MB is kept whole', async () => {
      const words = (/** @type {number} */ mb) => ({ words: 'w'.repeat(mb * 1024 * 1024) });
      expect(await refusal(add(MAKER, entry({ things: words(4) })))).toBe('SC413 change_too_big');
      expect(await kept()).toEqual([]);
      await add(MAKER, entry({ things: words(3) }));
      expect((await q("select char_length(things ->> 'words') as n from public.settlement_changes"))[0].n).toBe(3 * 1024 * 1024);
    });

    const HOUR = { settlement_change: 600, settlement_change_big: 60 };
    const DAILY = { settlement_change_day: 4000, settlement_change_big_day: 200 };
    /** What the maker has spent, bound by bound. */
    const spent = async () => Object.fromEntries((await q('select action, count from public.user_action_rate_limits where user_key = $1 order by action', [MAKER])).map((r) => [r.action, r.count]));
    const big = (/** @type {string} */ name) => entry({ id: name, things: { words: 'w'.repeat(256 * 1024) } });

    it('each bound counts alone: the hour and the day, every change and the big ones', async () => {
      await add(MAKER, entry({ things: { words: 'w'.repeat(255 * 1024) } }));
      expect(await spent()).toEqual({ settlement_change: 1, settlement_change_day: 1 });
      await add(MAKER, big('b1'));
      expect(await spent()).toEqual({ settlement_change: 2, settlement_change_big: 1, settlement_change_big_day: 1, settlement_change_day: 2 });
      // the hour's window is the clock's hour, the day's the whole day
      const windows = await q("select action, window_start = to_timestamp(floor(extract(epoch from now()) / 3600) * 3600) as h, window_start = date_trunc('day', now(), 'UTC') as d from public.user_action_rate_limits");
      for (const w of windows) expect(w[w.action in HOUR ? 'h' : 'd'], w.action).toBe(true);
    });

    for (const [action, most] of Object.entries({ ...HOUR, ...DAILY })) {
      it(`the bound ${action}: ${most} are taken and no more; a refused call writes nothing and spends nothing`, async () => {
        const one = (/** @type {string} */ name) => (action.includes('big') ? big(name) : entry({ id: name }));
        await add(MAKER, one('first'));
        await q('update public.user_action_rate_limits set count = $2 where action = $1', [action, most - 1]);
        expect(await add(MAKER, one('last'))).toBe('last');
        const before = await spent();
        expect(before[action]).toBe(most);
        expect(await refusal(add(MAKER, one('over')))).toBe('SC429 change_limit');
        expect(await spent()).toEqual(before);
        expect((await kept()).map((r) => r.entry_id).sort()).toEqual(['first', 'last']);
        if (action.includes('big')) expect(await add(MAKER, entry({ id: 'small' }))).toBe('small'); // a small one still goes in
        expect(await add(OTHER, one('theirs'), THEIRS)).toBe('theirs'); // each person for themselves
      });
    }

    it('a call refused for another reason spends nothing', async () => {
      expect(await refusal(add(MAKER, entry(), THEIRS))).toBe('SC404 change_settlement');
      expect(await refusal(add(MAKER, entry({ head: null })))).toBe('SC422 change_entry');
      expect(await spent()).toEqual({});
    });
  });

  it('a settlement that is deleted takes its rows with it, and no other\'s', async () => {
    await add(MAKER);
    await add(MAKER, entry(), SECOND);
    await as(MAKER, 'delete from public.settlements where id = $1', [TOWN]);
    expect((await q('select settlement_id as s from public.settlement_changes')).map((r) => r.s)).toEqual([SECOND]);
  });

  it('a change of the Chronicle moves nothing of the settlement', async () => {
    const row = () => q('select to_jsonb(s) as s from public.settlements s where id = $1', [TOWN]);
    const before = await row();
    await add(MAKER, entry({ things: [1] }));
    expect(await row()).toEqual(before);
  });
});
