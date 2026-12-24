/**
 * tests/security/settlementVersions.pglite.test.js: migration 266 on the whole chain, called as the browser calls it (role authenticated).
 * A SETTLEMENT'S VERSIONS: one on every day it changed, at nine in New York; one for each snapshot; each for 30 days, read by the maker alone. A restore
 * lays the whole state and gives back letter for letter what stood; what is closed stays closed, and what comes back closed that day comes back closed.
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';
import { FUNCTION_CLASSES, SIGNED_IN_ONLY } from './functionGrantClasses.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const FILE = 'supabase/migrations/266_settlement_versions.sql';

const id = (/** @type {number} */ n) => `c266c266-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [MAKER, OTHER, TOWN, SECOND, THEIRS] = [1, 2, 11, 12, 13].map(id);
const DAY = 24 * 60 * 60 * 1000;
/** The morning n days from now, at 14:30 UTC: past nine in New York, summer and winter. */
const morning = (/** @type {number} */ n) => { const d = new Date(Date.now() + n * DAY); d.setUTCHours(14, 30, 0, 0); return d.toISOString(); };
const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));

const card = (/** @type {string} */ n, more = {}) => ({ id: n, name: `Name ${n}`, description: `Words of ${n}.`, ...more });
/** A town with cards of every kind, each known by its own id. */
const town = (more = {}) => ({
  name: 'Ashford', arrivalScene: 'You arrive at dusk.',
  npcs: [card('p1', { name: 'Ada Moor' }), card('p2', { name: 'Bo Reed' })],
  institutions: [card('i1', { category: 'civic' }), card('i2', { category: 'civic' })],
  history: { historicalEvents: [card('e1'), card('e2')], currentTensions: [card('t1'), card('t2')] },
  relationships: [card('r1', { npc1Name: 'Ada Moor', npc2Name: 'Bo Reed', type: 'kin' })],
  powerStructure: { factions: [{ faction: 'Council', desc: 'Words of the council.' }, { faction: 'Guild', desc: 'Words of the guild.' }], conflicts: [{ id: 'c1', parties: ['Council', 'Guild'], issue: 'Words of c1.', stakes: 'x' }] },
  ...more,
});
const HIDDEN = ['card:event:e1', 'card:tension:t1', 'card:relationship:r1', 'card:conflict:c1', 'card:institution:i1'];
/** The town without the cards of HIDDEN. */
const without = (/** @type {any} */ t) => {
  const d = clone(t);
  const drop = (/** @type {any[]} */ l) => l.filter((c) => !['e1', 't1', 'r1', 'c1', 'i1'].includes(c.id));
  d.institutions = drop(d.institutions); d.relationships = drop(d.relationships); d.powerStructure.conflicts = drop(d.powerStructure.conflicts);
  d.history.historicalEvents = drop(d.history.historicalEvents); d.history.currentTensions = drop(d.history.currentTensions);
  return d;
};
const words = (/** @type {string} */ part, /** @type {string} */ field, /** @type {string} */ html) => ({ part, field: [field], html });

describe('266: a settlement\'s versions', () => {
  /** @type {any} */ let db;
  /** @type {any[]} */ let failures;
  const q = async (/** @type {string} */ sql, /** @type {any[]} */ params = []) => (await db.query(sql, params)).rows;
  /** As the browser: a signed-in person, or a visitor (null). */
  const as = async (/** @type {string | null} */ who, /** @type {string} */ sql, /** @type {any[]} */ params = []) => {
    await db.exec(`set test.uid = '${who ?? ''}'; set role ${who ? 'authenticated' : 'anon'};`);
    try { return await q(sql, params); } finally { await db.exec("reset role; set test.uid = '';"); }
  };
  const refusal = (/** @type {Promise<any>} */ p) => p.then(() => 'no refusal', (e) => `${e.code} ${e.message}`);
  const row = async (town_ = TOWN) => (await q('select to_jsonb(s) as s, s.updated_at::text as seen from public.settlements s where id = $1', [town_])).map((r) => ({ ...r.s, seen: r.seen }))[0];
  const versions = (town_ = TOWN) => q('select * from public.settlement_versions where settlement_id = $1 order by taken_at desc, id desc', [town_]);
  const mark = async (town_ = TOWN) => (await q('select seen_updated_at::text as seen, hash from public.settlement_version_marks where settlement_id = $1', [town_]))[0];
  const run = async (/** @type {string} */ at) => (await q('select public.keep_daily_versions($1) as say', [at]))[0].say;
  const again = () => q("update public.system_config set value = value || '{\"lastFinishedOn\": null}' where key = 'settlement_versions'");
  const snapshot = async (who = /** @type {string | null} */ (MAKER), town_ = TOWN) => (await as(who, 'select public.take_settlement_snapshot($1) as v', [town_]))[0].v;
  const rename = async (/** @type {string} */ v, /** @type {any} */ name, who = /** @type {string | null} */ (MAKER)) => (await as(who, 'select public.name_settlement_version($1, $2) as n', [v, name]))[0].n;
  const copyOf = async (/** @type {string} */ v) => (await as(MAKER, 'select copy from public.settlement_versions where id = $1', [v]))[0].copy;
  /** The maker's own save of the record, as the page writes it. */
  const save = (/** @type {any} */ data, town_ = TOWN) => as(MAKER, 'update public.settlements set data = $2::jsonb where id = $1', [town_, JSON.stringify(data)]);
  const setTown = (/** @type {string} */ what, town_ = TOWN) => q(`update public.settlements set ${what} where id = $1`, [town_]);
  const eye = (/** @type {string} */ address, /** @type {boolean} */ closed) => as(MAKER, 'select public.set_dossier_eye($1, $2, $3)', [TOWN, address, closed]);
  /** The addresses closed on the row as it stands. */
  const shut = async () => (await q('select public._settlement_closed(gallery_member_overrides) as c from public.settlements where id = $1', [TOWN]))[0].c;
  /** The addresses kept of the cards that left the row closed. */
  const keptHides = async () => (await q('select address as a from public.settlement_closed_cards where settlement_id = $1 order by 1', [TOWN])).map((r) => r.a);
  const lay = async (/** @type {any} */ state, seen = /** @type {string | null} */ (null), who = /** @type {string | null} */ (MAKER), town_ = TOWN) =>
    (await as(who, 'select public.restore_settlement_state($1, $2, $3::jsonb) as r', [town_, seen ?? (await row(town_))?.seen ?? null, JSON.stringify(state)]))[0].r;
  /** The state a page holds of the row as it stands, for Undo. */
  const stateNow = async () => {
    const r = await row();
    const ai = r.ai_data;
    return { name: r.name, tier: r.tier, data: r.data, neighbour_links: r.neighbour_links, dossier_edits: r.dossier_edits, campaign_state: {}, closed: await shut(),
      narration: ai?.aiSettlement || ai?.aiDailyLife ? Object.fromEntries(['aiSettlement', 'aiDailyLife', 'narrativeMode', 'narrativeGeneratedAt', 'narrativeSourceFingerprint'].map((k) => [k, ai[k] ?? null])) : null };
  };

  beforeAll(async () => {
    ({ db, failures } = await bootHostedChain());
    for (const [u, mail] of [[MAKER, 'maker'], [OTHER, 'other']]) await q('insert into auth.users (id, email) values ($1, $2)', [u, `${mail}@example.test`]);
    await q("update public.profiles set tier = 'premium' where id in ($1, $2)", [MAKER, OTHER]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  afterAll(async () => { await db?.close(); });

  beforeEach(async () => {
    await db.exec(`delete from public.saved_maps; delete from public.settlements; delete from public.user_action_rate_limits;
      update public.profiles set banned_at = null, disabled_at = null, deleted_at = null;
      update public.system_config set value = value || jsonb_build_object('enabled', true, 'lastFinishedOn', null, 'openedAt', now() - interval '1 hour') where key = 'settlement_versions';`);
    for (const [s, u] of [[TOWN, MAKER], [SECOND, MAKER], [THEIRS, OTHER]]) {
      await q("insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, 'Ashford', 'village', $3::jsonb)", [s, u, JSON.stringify(town())]);
    }
  });

  it('the file applies whole, and a second time, and keeps what stands', async () => {
    expect(failures.filter((f) => f.file.startsWith('266_'))).toEqual([]);
    await snapshot();
    const [{ value }] = await q("select value from public.system_config where key = 'settlement_versions'");
    await db.exec(readFileSync(FILE, 'utf8'));
    expect(await versions()).toHaveLength(1);
    expect((await q("select value from public.system_config where key = 'settlement_versions'"))[0].value).toEqual(value);
    expect(await q("select schedule, command from cron.job where jobname = 'settlement-versions-daily'")).toEqual([{ schedule: '* 13-16 * * *', command: 'select public.keep_daily_versions();' }]);
  });

  describe('the guard: nine o\'clock in New York or later, once a day', () => {
    const CFG = { enabled: true, timezone: 'America/New_York', hour: 9, lastFinishedOn: null, openedAt: '2026-01-01T00:00:00Z' };
    const ask = async (/** @type {string} */ at, /** @type {any} */ cfg = CFG) => (await q('select public._settlement_versions_should_run($1::jsonb, $2) as say', [JSON.stringify(cfg), at]))[0].say;

    it('summer, winter and the two days the clocks change', async () => {
      const [no, yes] = ['skipped_hour', 'ok'];
      for (const [at, say] of [
        ['2026-07-15T12:59:59Z', no], ['2026-07-15T13:00:00Z', yes], ['2026-07-15T13:59:00Z', yes], ['2026-07-15T14:00:00Z', yes],
        ['2026-12-15T12:59:00Z', no], ['2026-12-15T13:00:00Z', no], ['2026-12-15T13:59:59Z', no], ['2026-12-15T14:00:00Z', yes],
        ['2026-03-07T13:59:00Z', no], ['2026-03-07T14:00:00Z', yes], ['2026-03-08T12:59:00Z', no], ['2026-03-08T13:00:00Z', yes],
        ['2026-10-31T12:59:00Z', no], ['2026-10-31T13:00:00Z', yes], ['2026-11-01T13:59:00Z', no], ['2026-11-01T14:00:00Z', yes],
      ]) expect([at, await ask(at)]).toEqual([at, say]);
    });

    it('a missed hour is made good later that morning; a finished day is not begun again; the next one is', async () => {
      expect(await ask('2026-12-15T16:30:00Z')).toBe('ok'); // 11:30
      const done = { ...CFG, lastFinishedOn: '2026-12-15' };
      expect(await ask('2026-12-15T16:30:00Z', done)).toBe('skipped_already');
      expect(await ask('2026-12-16T14:00:00Z', done)).toBe('ok');
      expect(await ask('2026-12-16T03:00:00Z', done)).toBe('skipped_already'); // still the 15th there
    });

    it('switched off, or settings that cannot be read: no run, and nothing raised', async () => {
      const at = '2026-12-15T15:00:00Z';
      expect(await ask(at, { ...CFG, enabled: false })).toBe('disabled');
      expect(await ask(at, { ...CFG, enabled: 'yes' })).toBe('disabled');
      for (const bad of [null, [], 'x', {}, { ...CFG, timezone: 'Nowhere/None' }, { ...CFG, timezone: null }, { ...CFG, hour: 'nine' }, { ...CFG, hour: null }, { ...CFG, openedAt: null }, { ...CFG, openedAt: 'x' }]) {
        expect([JSON.stringify(bad), await ask(at, bad)]).toEqual([JSON.stringify(bad), 'not_configured']);
      }
      await q("update public.system_config set value = value || '{\"enabled\": false}' where key = 'settlement_versions'");
      expect(await run(morning(1))).toBe('disabled');
      expect(await versions()).toEqual([]);
    });
  });

  describe('every morning', () => {
    it('a change makes one version, no change makes none, two runs make one', async () => {
      expect(await run(morning(1))).toBe('finished');
      const [first] = await versions();
      expect(first).toMatchObject({ user_id: MAKER, kind: 'daily', name: null, old_id: null });
      expect(first.copy).toEqual({ name: 'Ashford', tier: 'village', data: town(), dossier_edits: [], narration: null, closed: [] });
      expect(Number(first.gone_at) - Number(first.taken_at)).toBe(30 * DAY);
      expect(await run(morning(1))).toBe('skipped_already');
      await again();
      expect(await run(morning(1))).toBe('finished');
      expect(await run(morning(2))).toBe('finished');
      expect(await versions()).toHaveLength(1);
      await save(town({ arrivalScene: 'You arrive at dawn.' }));
      expect(await run(morning(3))).toBe('finished');
      expect((await versions()).map((v) => v.copy.data.arrivalScene)).toEqual(['You arrive at dawn.', 'You arrive at dusk.']);
      expect(await versions(SECOND)).toHaveLength(1);
    });

    it('the job writes nothing on a settlement', async () => {
      const before = await q('select to_jsonb(s) as s from public.settlements s order by id');
      await run(morning(1));
      expect(await q('select to_jsonb(s) as s from public.settlements s order by id')).toEqual(before);
    });

    it('sharing, an eye, a note, the staff, a plan, the Chronicle and the old list move the date and make no version', async () => {
      await setTown("ai_data = '{\"dossierNotes\": {\"a\": 1}}', campaign_state = '{\"phase\": \"canon\"}'");
      await run(morning(1));
      let day = 1;
      const mine = (/** @type {string} */ sql, /** @type {any[]} */ p = [TOWN]) => () => as(MAKER, sql, p);
      for (const [what, act] of /** @type {Array<[string, () => Promise<any>]>} */ ([
        ['shared', mine('select public.publish_settlement($1)')],
        ['the page updated', mine('select public.update_shared_page($1)')],
        ['the Sharing fields', mine("update public.settlements set gallery_title = 'A title', gallery_summary = 'x' where id = $1")],
        ['sharing stopped', mine('select public.stop_sharing_settlement($1)')],
        ['the link', mine('select public.share_settlement_unlisted($1)')],
        ['an eye', () => eye('card:event:e2', true)],
        ['curated', () => setTown('is_curated = true')],
        ['taken down and back', async () => { await setTown('admin_deleted_at = now()'); await setTown('admin_deleted_at = null'); }],
        ['a plan ended and back', async () => { await setTown("access_state = 'inactive_plan'"); await setTown("access_state = 'active'"); }],
        ['a line of the Chronicle', mine("update public.settlements set campaign_state = campaign_state || '{\"changeLog\": [1]}' where id = $1")],
        ['a note', mine("update public.settlements set ai_data = ai_data || '{\"dossierNotes\": {\"a\": 2}}' where id = $1")],
        ['the old list', mine("update public.settlements set version_history = '[]' where id = $1")],
        ['the stamp for readers', mine("update public.settlements set data = data || '{\"publicProse\": {\"v\": 1}}' where id = $1")],
      ])) {
        const { seen } = await row();
        await act();
        expect([what, (await row()).seen !== seen]).toEqual([what, true]);
        expect([what, await run(morning(day += 1)), (await versions()).length]).toEqual([what, 'finished', 1]);
        expect((await mark()).seen).toBe((await row()).seen);
      }
    });

    it('the name, the size, the maker\'s own words and the narration are changes', async () => {
      await run(morning(1));
      let day = 1;
      for (const what of ["name = 'Newford'", "tier = 'town'", `dossier_edits = '${JSON.stringify([words('part:overview.arrival', 'arrivalScene', '<p>Mine</p>')])}'`, "ai_data = '{\"aiSettlement\": {\"name\": \"x\"}, \"narrativeMode\": \"narrated\"}'"]) {
        await setTown(what);
        await run(morning(day += 1));
        expect([what, (await versions()).length]).toEqual([what, day]);
      }
    });

    it('what stands at the opening is marked and not copied; its first change is', async () => {
      const opening = "(select (value ->> 'openedAt')::timestamptz from public.system_config where key = 'settlement_versions')";
      await q('delete from public.settlements where id = $1', [TOWN]);
      await q(`insert into public.settlements (id, user_id, name, tier, data, updated_at) values ($1, $2, 'Ashford', 'village', $3::jsonb, ${opening} - interval '3 days')`, [TOWN, MAKER, JSON.stringify(town())]);
      expect(await run(morning(1))).toBe('finished');
      expect(await mark()).toEqual({ seen: (await row()).seen, hash: null });
      expect(await versions()).toEqual([]);
      expect(await versions(SECOND)).toHaveLength(1); // changed since the opening
      await run(morning(2));
      expect(await versions()).toEqual([]);
      await save(town({ arrivalScene: 'New.' }));
      await run(morning(3));
      expect(await versions()).toHaveLength(1);
    });

    it('a change that lands after its settlement was copied is kept the next morning', async () => {
      await run(morning(1));
      const seen = await mark();
      await save(town({ arrivalScene: 'Ten past nine.' }));
      await again(); // the run of the next minute, the day not finished yet
      expect(await run(morning(1))).toBe('finished');
      expect([await mark(), (await versions()).length]).toEqual([seen, 1]);
      await run(morning(2));
      expect((await versions()).map((v) => v.copy.data.arrivalScene)).toEqual(['Ten past nine.', 'You arrive at dusk.']);
    });

    it('one that is locked, taken down or of a deleted account is not copied', async () => {
      await setTown("access_state = 'inactive_plan'");
      await setTown('admin_deleted_at = now()', SECOND);
      await q('update public.profiles set deleted_at = now() where id = $1', [OTHER]);
      expect(await run(morning(1))).toBe('finished');
      expect(await q('select 1 from public.settlement_versions')).toEqual([]);
      await setTown("access_state = 'active'");
      await run(morning(2));
      expect(await versions()).toHaveLength(1); // on its return it goes on
    });

    it('one that cannot be kept, and one deleted meanwhile, do not hold up the others', async () => {
      await db.exec(`create function public._t266_bad() returns trigger language plpgsql as $f$ begin
          if new.settlement_id = '${TOWN}' then raise exception 'no'; end if;
          delete from public.settlements where id = '${THEIRS}'; return new; end $f$;
        create trigger t266_bad before insert on public.settlement_versions for each row execute function public._t266_bad();`);
      try {
        for (const [t, ago] of [[TOWN, 3], [SECOND, 2], [THEIRS, 1]]) {
          await q('delete from public.settlements where id = $1', [t]);
          await q("insert into public.settlements (id, user_id, name, tier, data, updated_at) values ($1, $2, 'Ashford', 'village', $3::jsonb, now() - $4 * interval '1 minute')", [t, t === THEIRS ? OTHER : MAKER, JSON.stringify(town()), ago]);
        }
        expect(await run(morning(1))).toBe('more');
        expect(await run(morning(1))).toBe('finished');
        expect([(await versions()).length, (await versions(SECOND)).length]).toEqual([0, 1]);
        expect(await mark()).toEqual({ seen: (await row()).seen, hash: null });
      } finally { await db.exec('drop trigger t266_bad on public.settlement_versions; drop function public._t266_bad();'); }
      await save(town({ arrivalScene: 'New.' }));
      await run(morning(2));
      expect(await versions()).toHaveLength(1);
    });

    it('a run without time left says so, and the next one goes on', async () => {
      await db.exec(`create function public._t266_slow() returns trigger language plpgsql as $f$ begin perform pg_sleep(5.1); return new; end $f$;
        create trigger t266_slow before insert on public.settlement_versions for each row execute function public._t266_slow();`);
      try { expect(await run(morning(1))).toBe('more'); } finally { await db.exec('drop trigger t266_slow on public.settlement_versions; drop function public._t266_slow();'); }
      expect(await q('select 1 from public.settlement_versions')).toHaveLength(1);
      expect(await run(morning(1))).toBe('finished');
      expect(await q('select 1 from public.settlement_versions')).toHaveLength(3);
    }, 30_000);
  });

  describe('30 days', () => {
    it('more than 5,000 that are over are gone that morning, on a day without a change; the rest stand', async () => {
      await run(morning(1));
      await q(`insert into public.settlement_versions (settlement_id, user_id, taken_at, gone_at, kind, copy)
        select $1, $2, now() - interval '31 days', now() - interval '1 day', 'hand', '{}' from generate_series(1, 5001)`, [TOWN, MAKER]);
      expect(await as(MAKER, 'select 1 from public.settlement_versions where settlement_id = $1', [TOWN])).toHaveLength(1); // read no more, deleted or not
      expect(await run(morning(2))).toBe('finished');
      expect(await versions()).toHaveLength(1);
      expect(await run(morning(32))).toBe('finished');
      expect(await versions()).toEqual([]);
      await run(morning(33));
      expect(await versions()).toEqual([]); // and nothing is copied again for want of an old one
    });
  });

  describe('the snapshots from before', () => {
    const at = (/** @type {number} */ days) => Date.now() - days * DAY;
    const old = (/** @type {string} */ n, /** @type {any} */ more = {}) => ({ id: n, ts: at(5), kind: 'manual', label: 'Before the siege', settlement: town({ arrivalScene: n }), ...more });
    const put = (/** @type {any} */ list) => q('update public.settlements set version_history = $2::jsonb where id = $1', [TOWN, JSON.stringify(list)]);
    const earlier = async () => (await versions()).filter((v) => v.kind === 'earlier');

    it('come over once with their own day and name, the record alone, and stay 30 days from the opening', async () => {
      const [{ open }] = await q("select (value ->> 'openedAt')::timestamptz as open from public.system_config where key = 'settlement_versions'");
      await put([old('s1'), old('s2', { ts: at(40), label: '  ' }), 'x', { id: 's3' }, old('s4', { ts: 'yesterday', label: 'L'.repeat(200) }), old('s5', { ts: at(-9), id: undefined }), old('s1', { label: 'twice' })]);
      expect(await run(morning(1))).toBe('finished');
      const list = Object.fromEntries((await earlier()).map((v) => [v.copy.data.arrivalScene, v]));
      expect(Object.keys(list).sort()).toEqual(['s1', 's2', 's4', 's5']);
      expect(list.s1).toMatchObject({ user_id: MAKER, name: 'Before the siege', old_id: 's1', copy: { data: town({ arrivalScene: 's1' }) } });
      expect(Object.keys(list.s1.copy)).toEqual(['data']);
      expect(Math.abs(Number(list.s1.taken_at) - at(5))).toBeLessThan(60_000);
      expect([list.s2.name, list.s4.name]).toEqual([null, 'L'.repeat(80)]);
      expect([list.s4.taken_at, list.s5.taken_at]).toEqual([open, open]); // no time of its own, or one to come
      for (const v of Object.values(list)) expect(Number(v.gone_at)).toBe(Number(open) + 30 * DAY);
      // once more, and with one that an open page of the old program wrote
      await put([old('s1'), old('s6')]);
      await run(morning(2));
      await again();
      await run(morning(2));
      expect((await earlier()).map((v) => v.copy.data.arrivalScene).sort()).toEqual(['s1', 's2', 's4', 's5', 's6']);
    });

    it('after 30 days from the opening none comes over, and what was gone stays gone', async () => {
      await put([old('s1')]);
      await run(morning(1));
      expect(await earlier()).toHaveLength(1);
      await put([old('s1'), old('s7')]);
      await run(morning(31));
      expect(await earlier()).toEqual([]);
    });
  });

  describe('a snapshot by hand', () => {
    it('is the settlement as it stands, and nine o\'clock makes no second copy of the same', async () => {
      await setTown(`dossier_edits = '${JSON.stringify([words('part:overview.arrival', 'arrivalScene', '<p>Mine &amp; "mine"</p>')])}',
        ai_data = '{"aiSettlement": {"name": "Told", "publicProse": {"v": 1}}, "aiDailyLife": {"dawn": "x"}, "narrativeMode": "narrated", "narrativeGeneratedAt": "2026-12-01", "narrativeSourceFingerprint": "f", "dossierNotes": {"a": "secret note"}, "chronicle": [1]}',
        data = data || '{"publicProse": {"v": 1}}', campaign_state = '{"phase": "canon", "eventLog": [1]}'`);
      await eye('card:event:e1', true);
      await eye('card:npc:p1', true);
      await eye('card:event:e2', true);
      await eye('card:event:e2', false);
      const v = await snapshot();
      expect(v).toEqual({ id: expect.any(String), taken_at: expect.any(String), kind: 'hand', name: null });
      expect(await copyOf(v.id)).toEqual({
        name: 'Ashford', tier: 'village', data: town(), dossier_edits: [words('part:overview.arrival', 'arrivalScene', '<p>Mine &amp; "mine"</p>')],
        narration: { aiSettlement: { name: 'Told' }, aiDailyLife: { dawn: 'x' }, narrativeMode: 'narrated', narrativeGeneratedAt: '2026-12-01', narrativeSourceFingerprint: 'f' },
        closed: ['card:event:e1', 'card:npc:p1'],
      });
      await run(morning(1));
      expect(await versions()).toHaveLength(1);
      await save(town({ arrivalScene: 'New.' }));
      await run(morning(2));
      expect((await versions()).map((x) => x.kind)).toEqual(['daily', 'hand']);
    });

    it('30 in one hour, 60 in one day; 100 of one settlement; none over 4 MB; a refused call spends nothing', async () => {
      await snapshot();
      await q("update public.user_action_rate_limits set count = 29 where action = 'settlement_snapshot'");
      await snapshot();
      const spent = async () => Object.fromEntries((await q('select action, count from public.user_action_rate_limits')).map((r) => [r.action, r.count]));
      expect(await refusal(snapshot())).toBe('SV429 version_limit');
      expect(await versions()).toHaveLength(2);
      expect(await spent()).toEqual({ settlement_snapshot: 30, settlement_snapshot_day: 2 });
      await q("update public.user_action_rate_limits set count = case action when 'settlement_snapshot' then 5 else 59 end");
      await snapshot();
      expect(await refusal(snapshot())).toBe('SV429 version_limit');
      expect(await spent()).toEqual({ settlement_snapshot: 6, settlement_snapshot_day: 60 });
      expect(await versions()).toHaveLength(3);
      await q('delete from public.user_action_rate_limits');
      await q(`insert into public.settlement_versions (settlement_id, user_id, taken_at, gone_at, kind, copy) select $1, $2, now(), now() + interval '1 day', 'hand', '{}' from generate_series(1, 96)`, [TOWN, MAKER]);
      await snapshot();
      expect(await refusal(snapshot())).toBe('SV409 version_full');
      expect((await snapshot(MAKER, SECOND)).kind).toBe('hand');
      await q("update public.settlement_versions set gone_at = now() where id = (select id from public.settlement_versions where settlement_id = $1 limit 1)", [TOWN]);
      expect((await snapshot()).kind).toBe('hand'); // the oldest is gone
      await q('delete from public.settlement_versions');
      await save({ name: 'x', words: 'w'.repeat(4 * 1024 * 1024) });
      expect(await refusal(snapshot())).toBe('SV413 version_too_big');
      expect(await versions()).toEqual([]);
    });

    it('its name: on one line, trimmed, at most 80 characters, none where it is empty; a snapshot\'s alone', async () => {
      const { id: v } = await snapshot();
      expect(await rename(v, '  Before\n the   "siege" ')).toBe('Before the "siege"');
      expect((await as(MAKER, 'select name from public.settlement_versions where id = $1', [v]))[0].name).toBe('Before the "siege"');
      expect(await rename(v, 'n'.repeat(200))).toBe('n'.repeat(80));
      for (const none of ['  ', '', null]) expect(await rename(v, none)).toBe(null);
      const no = 'SV404 version_settlement';
      expect(await refusal(rename(v, 'x', OTHER))).toBe(no);
      expect(await refusal(rename(id(99), 'x'))).toBe(no);
      await save(town({ arrivalScene: 'New.' }));
      await run(morning(1));
      const daily = (await versions()).find((x) => x.kind === 'daily');
      expect(await refusal(rename(daily.id, 'x'))).toBe(no);
      await q("update public.user_action_rate_limits set count = 120 where action = 'settlement_version_name'");
      expect(await refusal(rename(v, 'x'))).toBe('SV429 version_limit');
      await q('update public.settlement_versions set gone_at = now() where id = $1', [v]);
      expect(await refusal(rename(v, 'x'))).toBe(no);
      expect((await versions()).map((x) => x.name)).toEqual([null, null]);
    });
  });

  describe('who reads and who calls', () => {
    it('the maker reads their own versions; nobody else reads one, and nobody writes one or reads the marks', async () => {
      await snapshot();
      await snapshot(OTHER, THEIRS);
      const list = 'select settlement_id as s from public.settlement_versions';
      expect((await as(MAKER, list)).map((r) => r.s)).toEqual([TOWN]);
      expect((await as(OTHER, list)).map((r) => r.s)).toEqual([THEIRS]);
      expect(await as(OTHER, 'select copy from public.settlement_versions where settlement_id = $1', [TOWN])).toEqual([]);
      await expect(as(null, list)).rejects.toThrow('permission denied');
      const stood = await q('select * from public.settlement_versions order by id');
      for (const who of [MAKER, OTHER, null]) {
        for (const sql of [`insert into public.settlement_versions (settlement_id, user_id, taken_at, gone_at, kind, copy) values ('${TOWN}', '${MAKER}', now(), now(), 'hand', '{}')`,
          "update public.settlement_versions set gone_at = now() + interval '1 year'", 'delete from public.settlement_versions', 'truncate public.settlement_versions',
          'select 1 from public.settlement_version_marks', 'delete from public.settlement_version_marks']) {
          await expect(as(who, sql), `${who}: ${sql}`).rejects.toThrow('permission denied');
        }
      }
      expect(await q('select * from public.settlement_versions order by id')).toEqual(stood);
      expect(await q("select tablename as t, cmd || ' ' || qual as rule from pg_policies where tablename like 'settlement_version%'"))
        .toEqual([{ t: 'settlement_versions', rule: 'SELECT ((auth.uid() = user_id) AND (gone_at > now()))' }]);
      expect(await q("select relname as t from pg_class where relname in ('settlement_versions', 'settlement_version_marks') and relrowsecurity")).toHaveLength(2);
    });

    it('each function is given to whom its class says, a visitor to none, and its path is pinned', async () => {
      const mine = { 'take_settlement_snapshot(uuid)': 'USER', 'name_settlement_version(uuid,text)': 'USER', 'restore_settlement_state(uuid,timestamp with time zone,jsonb)': 'USER',
        'keep_daily_versions(timestamp with time zone)': 'SERVER', '_settlement_versions_should_run(jsonb,timestamp with time zone)': 'SERVER',
        '_settlement_version_copy(settlements)': 'NOBODY', '_settlement_version_hash(jsonb)': 'NOBODY', '_settlement_closed(jsonb)': 'NOBODY' };
      for (const [f, cls] of Object.entries(mine)) {
        const [g] = await q(`select has_function_privilege('anon', p.oid, 'execute') as anon, has_function_privilege('authenticated', p.oid, 'execute') as signed_in,
          proconfig as config from pg_proc p where p.oid = $1::regprocedure`, [`public.${f}`]);
        expect([f, g]).toEqual([f, { anon: false, signed_in: cls === 'USER', config: ['search_path=public, pg_temp'] }]);
        expect([f, FUNCTION_CLASSES[f], f in SIGNED_IN_ONLY]).toEqual([f, cls, cls === 'USER']);
      }
      for (const who of [null, MAKER]) await expect(as(who, 'select public.keep_daily_versions()')).rejects.toThrow('permission denied');
      await expect(snapshot(null)).rejects.toThrow('permission denied');
      await expect(rename(id(99), 'x', null)).rejects.toThrow('permission denied');
      await expect(lay({}, null, null)).rejects.toThrow('permission denied');
    });

    it('another person\'s settlement, one that is not there, a locked one, one taken down: refused, and nothing written', async () => {
      const { id: v } = await snapshot();
      const no = 'SV404 version_settlement';
      const state = { name: 'Theirs now' };
      const all = async (/** @type {string} */ who) => [await refusal(snapshot(who)), await refusal(lay(state, null, who)), await refusal(rename(v, 'x', who))];
      expect(await all(OTHER)).toEqual([no, no, no]);
      expect([await refusal(snapshot(MAKER, id(99))), await refusal(lay(state, null, MAKER, id(99)))]).toEqual([no, no]);
      for (const what of ["access_state = 'inactive_plan'", "access_state = 'active', admin_deleted_at = now()"]) {
        await setTown(what);
        expect([what, ...await all(MAKER)]).toEqual([what, no, no, no]);
      }
      expect([(await row()).name, (await versions()).length, (await versions())[0].name]).toEqual(['Ashford', 1, null]);
      await setTown('admin_deleted_at = null');
      expect((await lay(state)).name).toBe('Theirs now');
    });

    it('an account that is not active, and a call that names nobody', async () => {
      const { id: v } = await snapshot();
      await q('update public.profiles set disabled_at = now() where id = $1', [MAKER]);
      for (const p of [() => snapshot(), () => rename(v, 'x'), () => lay({ name: 'x' })]) expect(await refusal(p())).toBe('SV403 version_account');
      await db.exec("set test.uid = ''; set role authenticated;");
      try {
        for (const [sql, ...p] of [['select public.take_settlement_snapshot($1)', TOWN], ["select public.name_settlement_version($1, 'x')", v], ["select public.restore_settlement_state($1, now(), '{}')", TOWN]]) {
          expect(await refusal(q(sql, p))).toBe('SV401 version_signed_out');
        }
      } finally { await db.exec('reset role'); }
    });
  });

  describe('a restore, its undo and its redo', () => {
    const NARRATION = { aiSettlement: { name: 'Told', publicProse: { v: 1 } }, aiDailyLife: { dawn: 'x' }, narrativeMode: 'narrated', narrativeGeneratedAt: '2026-12-01', narrativeSourceFingerprint: 'f' };
    const setAi = (/** @type {any} */ ai) => q('update public.settlements set ai_data = $2::jsonb where id = $1', [TOWN, JSON.stringify(ai)]);
    const setWords = (/** @type {any[]} */ list) => q('update public.settlements set dossier_edits = $2::jsonb where id = $1', [TOWN, JSON.stringify(list)]);
    /** The page's half: the copy of a version, with today's links over it. */
    const stateOf = async (/** @type {string} */ v) => ({ ...await copyOf(v), neighbour_links: (await row()).neighbour_links, campaign_state: {} });
    const whole = async () => { const r = await row(); return { name: r.name, tier: r.tier, data: r.data, neighbour_links: r.neighbour_links, ai_data: r.ai_data, dossier_edits: r.dossier_edits }; };

    it('give back letter for letter what stood', async () => {
      const mine = [words('part:overview.arrival', 'arrivalScene', '<p>Mine &amp; "mine"</p>'), words('card:event:e1', 'description', '<p>E1</p>'), words('card:event:gone', 'description', '<p>of a card that is not there</p>')];
      await setAi({ ...NARRATION, dossierNotes: { a: 'then' }, chronicle: [1] });
      await setWords(mine);
      const { id: v } = await snapshot();
      // today: another name, size, record, words, narration
      const other = [words('card:event:e2', 'description', '<p>E2</p>'), words('card:event:e1', 'description', '<p>left of a deleted card</p>')];
      await q("update public.settlements set name = 'Newford \"x\"', tier = 'town', neighbour_links = '[{\"id\": 1}]' where id = $1", [TOWN]);
      await save(without(town({ arrivalScene: 'Today.' })));
      await setWords(other);
      await setAi({ ...NARRATION, aiSettlement: { name: 'Told anew' }, narrativeSourceFingerprint: 'g', dossierNotes: { a: 'now' }, chronicle: [1, 2] });
      const stood = await whole();
      const before = await stateNow();
      const then = await stateOf(v);

      const answer = await lay(then);
      const laid = await whole();
      expect(laid).toEqual({ name: 'Ashford', tier: 'village', data: town(), neighbour_links: [{ id: 1 }], dossier_edits: mine,
        ai_data: { ...then.narration, dossierNotes: { a: 'now' }, chronicle: [1, 2] } });
      const { seen, ...r } = await row();
      expect(answer).toEqual(Object.fromEntries(['updated_at', 'name', 'tier', 'data', 'neighbour_links', 'ai_data', 'campaign_state', 'dossier_edits', 'gallery_member_overrides'].map((k) => [k, r[k]])));
      const after = await stateNow();
      // the time that was answered is the time the next one is asked with
      await lay(before, answer.updated_at);
      expect(await whole()).toEqual(stood);
      await lay(after);
      expect(await whole()).toEqual(laid);
      expect(seen).not.toBe((await row()).seen);
    });

    it('a row that moved since it was read: nothing is written', async () => {
      const { seen } = await row();
      await save(town({ arrivalScene: 'From another device.' }));
      const stood = await row();
      for (const s of [seen, '2026-01-01T00:00:00Z']) expect(await lay({ name: 'x', data: town(), dossier_edits: [] }, s)).toEqual({ moved: true });
      expect(await as(MAKER, "select public.restore_settlement_state($1, null, '{\"name\": \"x\"}') as r", [TOWN])).toEqual([{ r: { moved: true } }]);
      expect(await row()).toEqual(stood);
    });

    it('a key that is not named is not written; a state that has not the form is refused whole', async () => {
      await setAi(NARRATION);
      await setWords([words('part:overview.arrival', 'arrivalScene', '<p>Mine</p>')]);
      await setTown("campaign_state = '{\"phase\": \"canon\", \"systemState\": {\"a\": 1}}', neighbour_links = '[1]'");
      const stood = await whole();
      await lay({ name: 'Newford' });
      expect(await whole()).toEqual({ ...stood, name: 'Newford' });
      await lay({ data: town({ arrivalScene: 'Old.' }) }); // a snapshot from before names the record alone
      expect(await whole()).toEqual({ ...stood, name: 'Newford', data: town({ arrivalScene: 'Old.' }) });
      expect((await row()).campaign_state).toEqual({ phase: 'canon', systemState: { a: 1 } });
      const now = await row();
      for (const bad of [null, [], 'x', { name: ' ' }, { name: null }, { tier: 5 }, { tier: '' }, { data: null }, { data: [] }, { dossier_edits: null }, { dossier_edits: {} }, { narration: 'x' }, { closed: 'card:event:e1' },
        { name: 'x', dossier_edits: ['x'] }, { name: 'x', dossier_edits: [{ part: 5 }] }, { name: 'x', dossier_edits: [words('part:overview.arrival', 'arrivalScene', '<script>x</script>')] }]) {
        expect([JSON.stringify(bad), await refusal(lay(bad))]).toEqual([JSON.stringify(bad), 'SV422 version_state']);
      }
      expect(await row()).toEqual(now);
      await q("update public.user_action_rate_limits set count = 120 where action = 'settlement_restore'");
      expect(await refusal(lay({ name: 'x' }))).toBe('SV429 version_limit');
    });

    it('a state without narration leaves today\'s on the row, put away; the notes and all else kept beside it stay', async () => {
      const mine = { dossierNotes: { a: 1 }, chronicle: [1], pinnedNpcs: ['p1'], eventNarrativeSnapshots: [2] };
      const { id: bare } = await snapshot();
      await setAi({ ...NARRATION, ...mine });
      await lay(await stateOf(bare));
      expect((await row()).ai_data).toEqual({ ...NARRATION, ...mine, narrativeMode: 'raw' });
      await lay({ narration: { aiSettlement: null, aiDailyLife: null, narrativeMode: 'raw' } });
      expect((await row()).ai_data).toEqual({ ...NARRATION, ...mine, narrativeMode: 'raw' });
      await setAi(mine);
      await lay({ narration: null });
      expect((await row()).ai_data).toEqual(mine);
      await setTown('ai_data = null');
      await lay({ narration: null });
      expect((await row()).ai_data).toBe(null);
      await lay({ narration: { aiSettlement: { name: 'Told' }, narrativeMode: 'narrated' } });
      expect((await row()).ai_data).toEqual({ aiSettlement: { name: 'Told' }, narrativeMode: 'narrated' });
    });

    it('in play: the phase, the event log, the locks and the Chronicle stay; the worked-out state goes', async () => {
      const own = { phase: 'canon', eventLog: [{ id: 1 }], locks: { a: true }, changeLog: [1], canonizedAt: '2026-01-01' };
      await q('update public.settlements set campaign_state = $2::jsonb where id = $1', [TOWN, JSON.stringify({ ...own, systemState: { a: 1 }, editedAt: 'then' })]);
      await lay({ data: town(), campaign_state: { phase: 'draft', eventLog: [], systemState: { b: 1 }, editedAt: 'x' } });
      const { editedAt, ...rest } = (await row()).campaign_state;
      expect(rest).toEqual(own);
      expect(Math.abs(Date.parse(editedAt) - Date.now())).toBeLessThan(60_000);
      expect(editedAt).toBe(new Date(editedAt).toISOString());
      await setTown('campaign_state = null');
      await lay({ campaign_state: {} });
      expect((await row()).campaign_state).toBe(null);
    });

    it('the words: all but what the check refuses, each at its own card where two powers have changed names since', async () => {
      const held = [words('card:event:gone', 'description', '<p>no such card</p>'), words('card:event:e2', 'description', '<p>E2</p>')];
      const refused = [words('card:event:e1', 'lastingEffects', '<p>a field without words</p>'), words('part:no.such', 'x', '<p>no such part</p>'), words('card:institution:i1', 'description', '<p>a house</p>')];
      expect((await lay({ dossier_edits: [refused[0], held[0], refused[1], held[1], refused[2]] })).dossier_edits).toEqual(held);
      // an entry the row holds is not judged again (242)
      const d = town();
      delete d.history.historicalEvents[1].description;
      await save(d);
      expect((await lay({ dossier_edits: held })).dossier_edits).toEqual(held);
      // an institution's words that a row holds from before the check are never laid again, and refuse nothing
      await db.exec('alter table public.settlements disable trigger user');
      await setWords([refused[2]]);
      await db.exec('alter table public.settlements enable trigger user');
      expect((await lay({ dossier_edits: [refused[2], held[0]] })).dossier_edits).toEqual([held[0]]);

      const powers = (/** @type {string} */ a, /** @type {string} */ b) => ({ ...town().powerStructure, conflicts: [], factions: [{ id: 'f1', faction: a, desc: 'One.' }, { id: 'f2', faction: b, desc: 'Two.' }] });
      const two = [words('card:faction:faction.council', 'desc', '<p>first</p>'), words('card:faction:faction.guild', 'desc', '<p>second</p>')];
      await save(town({ powerStructure: powers('Council', 'Guild') }));
      await setWords(two);
      const { id: v } = await snapshot();
      await save(town({ powerStructure: powers('Guild', 'Council') }));
      const swapped = (await row()).dossier_edits;
      expect(swapped).not.toEqual(two); // 259 moved them with their powers
      const before = await stateNow();
      await lay(await stateOf(v));
      expect((await row()).dossier_edits).toEqual(two);
      await lay(before);
      expect((await row()).dossier_edits).toEqual(swapped);
    });

    /** The settlement as a visitor reads it in a shared map with its campaign. */
    const inMap = async () => {
      if (!(await q('select 1 from public.saved_maps')).length) {
        await q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
          values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, 'a-realm')`, [MAKER, JSON.stringify({ campaign: { settlementIds: [TOWN] } })]);
      }
      return JSON.stringify((await as(null, "select public.get_gallery_map('a-realm') as m"))[0].m.members[0].settlement);
    };
    const onPage = async () => {
      const { public_slug: slug } = await row();
      return JSON.stringify(await as(null, 'select public.get_gallery_dossier($1) as d', [slug]));
    };

    describe('the reader\'s face holds', () => {
      const HELD = ['e1', 't1', 'r1', 'c1', 'i1'].map((n) => `Words of ${n}`);
      const told = (/** @type {string} */ text) => HELD.filter((w) => text.includes(w));
      /** As the page deletes cards: the record without them, their eyes with them, and the shared page updated. */
      const del = async () => {
        await save(without((await row()).data));
        for (const a of HIDDEN) await eye(a, false);
        await as(MAKER, 'select public.update_shared_page($1)', [TOWN]);
        expect(await shut()).toEqual([]);
      };

      it('cards that were closed and deleted come back closed: by restore, by undo and by redo', async () => {
        await as(MAKER, 'select public.publish_settlement($1)', [TOWN]);
        expect(told(await inMap()).length).toBeGreaterThan(3); // open: what the cases below ask is asked of something
        for (const a of HIDDEN) await eye(a, true);
        expect(told(await inMap())).toEqual([]);
        const { id: v } = await snapshot();
        const withThem = await stateNow();
        await del();
        const changed = without(town());
        changed.history.historicalEvents[0].description = 'Other words of e2.';
        await save(changed);
        const bare = await stateNow();

        await lay(await stateOf(v)); // restore
        expect(await shut()).toEqual([...HIDDEN].sort()); // and e2, which only changed, is open
        expect([told(await inMap()), (await inMap()).includes('Words of e2')]).toEqual([[], true]);
        await as(MAKER, 'select public.update_shared_page($1)', [TOWN]);
        expect([told(await onPage()), (await onPage()).includes('Words of e2')]).toEqual([[], true]);

        await lay(bare); // undo
        await as(MAKER, 'select public.update_shared_page($1)', [TOWN]); // which lets go of the eyes of absent cards
        for (const a of await shut()) await eye(a, false);
        await lay(withThem); // redo, and an undo that brings cards back
        expect(await shut()).toEqual([...HIDDEN].sort());
        expect(told(await inMap())).toEqual([]);
      });

      it('of a snapshot from before, every card that comes back is closed', async () => {
        const full = town();
        const few = without(full);
        few.npcs = few.npcs.slice(1);
        few.powerStructure.factions = few.powerStructure.factions.slice(1);
        await save(few);
        await lay({ data: full });
        expect(await shut()).toEqual([...HIDDEN, 'card:faction:faction.council', 'card:npc:p1'].sort());
        await save(few);
        await setTown("gallery_member_overrides = '{}'");
        await lay({ data: full, closed: null });
        expect(await shut()).toEqual([...HIDDEN, 'card:faction:faction.council', 'card:npc:p1'].sort());
      });

      it('one that was open that day comes back open; a card that stands keeps today\'s eye, open or closed', async () => {
        await eye('card:event:e1', true); // closed then
        await eye('card:tension:t2', true);
        const { id: v } = await snapshot();
        expect((await copyOf(v)).closed).toEqual(['card:event:e1', 'card:tension:t2']);
        await eye('card:event:e1', false);
        await eye('card:tension:t2', false); // open today
        await eye('card:event:e2', true); // closed today
        const d = town();
        d.institutions = d.institutions.slice(1);
        await save(d);
        await lay(await stateOf(v));
        expect((await row()).data).toEqual(town());
        expect(await shut()).toEqual(['card:event:e2']);
      });

      it('a card that was open that day, closed later and then deleted comes back closed', async () => {
        await as(MAKER, 'select public.publish_settlement($1)', [TOWN]);
        const { id: v } = await snapshot();
        expect((await copyOf(v)).closed).toEqual([]);
        for (const a of HIDDEN) await eye(a, true);
        expect(await keptHides()).toEqual([]); // nothing left yet
        await del();
        expect(await keptHides()).toEqual([...HIDDEN].sort());
        const bare = await stateNow();
        await lay(await stateOf(v));
        expect((await row()).data).toEqual(town());
        expect(await shut()).toEqual([...HIDDEN].sort());
        expect(told(await inMap())).toEqual([]);
        await as(MAKER, 'select public.update_shared_page($1)', [TOWN]);
        expect([told(await onPage()), (await onPage()).includes('Words of e2')]).toEqual([[], true]);
        await lay(bare);
        await as(MAKER, 'select public.update_shared_page($1)', [TOWN]);
        await lay(await stateOf(v)); // a second time
        expect(await shut()).toEqual([...HIDDEN].sort());
      });

      it('the shared page\'s update alone lets go of the hide, and it is kept all the same', async () => {
        await as(MAKER, 'select public.publish_settlement($1)', [TOWN]);
        const { id: v } = await snapshot();
        for (const a of HIDDEN) await eye(a, true);
        await save(without(town()));
        await as(MAKER, 'select public.update_shared_page($1)', [TOWN]);
        expect([await shut(), await keptHides()]).toEqual([[], [...HIDDEN].sort()]);
        await lay(await stateOf(v));
        expect(await shut()).toEqual([...HIDDEN].sort());
      });

      it('a person and their secret, closed later and gone with the person, come back closed', async () => {
        const { id: v } = await snapshot();
        await eye('card:npc:p2', true);
        await eye('field:npc:p1:secret', true);
        await save(town({ npcs: [] }));
        for (const a of ['card:npc:p2', 'field:npc:p1:secret']) await eye(a, false);
        await lay(await stateOf(v));
        expect((await row()).data).toEqual(town());
        expect(await shut()).toEqual(['card:npc:p2', 'field:npc:p1:secret']);
      });

      it('one its maker opened again is not kept, and an undo brings it back open', async () => {
        const { id: v } = await snapshot();
        await eye('card:event:e1', true);
        await eye('card:event:e1', false); // opened by hand while it stands
        expect(await keptHides()).toEqual([]);
        await save(without(town()));
        await lay(await stateOf(v));
        expect(await shut()).toEqual([]);

        // closed, gone, back, opened by hand, gone: the last word is open
        await eye('card:event:e1', true);
        await save(without(town()));
        await eye('card:event:e1', false);
        expect(await keptHides()).toEqual(['card:event:e1']);
        await lay(await stateOf(v));
        expect(await shut()).toEqual(['card:event:e1']);
        await eye('card:event:e1', false);
        expect(await keptHides()).toEqual([]);
        await save(without(town()));
        await lay(await stateOf(v));
        expect(await shut()).toEqual([]);

        // one that stands open today, however it came back, goes and returns with a restore and its undo as it stood
        await eye('card:event:e1', true);
        await save(without(town()));
        const { id: few } = await snapshot();
        await eye('card:event:e1', false);
        await save(town());
        const before = await stateNow();
        await lay(await stateOf(few));
        await lay(before);
        expect(await shut()).toEqual([]);
      });

      it('what is kept of a hide is its settlement\'s alone, stays 30 days, and goes with the settlement and with the account', async () => {
        const gone = async (/** @type {string} */ who, /** @type {string} */ t) => {
          await as(who, 'select public.set_dossier_eye($1, $2, $3)', [t, 'card:event:e1', true]);
          await save(without(town()), t);
          if (who !== MAKER) await as(who, 'update public.settlements set data = $2::jsonb where id = $1', [t, JSON.stringify(without(town()))]);
          await as(who, 'select public.set_dossier_eye($1, $2, $3)', [t, 'card:event:e1', false]);
        };
        const all = async () => (await q('select settlement_id as s from public.settlement_closed_cards order by 1')).map((r) => r.s);
        const { id: v } = await snapshot(MAKER, TOWN);
        await gone(MAKER, SECOND);
        await gone(OTHER, THEIRS);
        await save(without(town()));
        await lay(await stateOf(v));
        expect(await shut()).toEqual([]); // the other settlements' hides close nothing here
        await gone(MAKER, TOWN);
        expect(await all()).toEqual([TOWN, SECOND, THEIRS]);
        for (const who of [MAKER, OTHER, null]) {
          for (const sql of ['select * from', 'delete from']) expect(await refusal(as(who, `${sql} public.settlement_closed_cards`))).toMatch(/^42501 /);
        }
        await run(morning(29));
        expect(await all()).toHaveLength(3);
        await q('delete from public.settlements where id = $1', [TOWN]);
        expect(await all()).toEqual([SECOND, THEIRS]);
        await q('update public.profiles set deleted_at = now() where id = $1', [MAKER]);
        expect(await all()).toEqual([THEIRS]);
        await again();
        await run(morning(32));
        expect(await all()).toEqual([]);
      });

      it('a secret and a person\'s own entry come back closed as they were', async () => {
        await eye('field:npc:p1:secret', true);
        await setTown("gallery_member_overrides = gallery_member_overrides || '{\"p2\": {\"revealDm\": false}}'");
        const then = await stateNow();
        expect(then.closed).toEqual(['card:npc:p2', 'field:npc:p1:secret']);
        await save(town({ npcs: [] }));
        await setTown("gallery_member_overrides = '{}'");
        await lay(then);
        expect(await shut()).toEqual(['card:npc:p2', 'field:npc:p1:secret']);
      });

      it('the hides that stand today go with their cards, as at every save of the maker', async () => {
        const powers = (/** @type {string} */ b) => town({ powerStructure: { factions: [{ id: 'f1', faction: 'Council', desc: 'One.' }, { id: 'f2', faction: b, desc: 'Two.' }] } });
        await save(powers('Guild'));
        const { id: v } = await snapshot();
        await save(powers('New Guild'));
        await eye('card:faction:faction.new_guild', true);
        await lay(await stateOf(v)); // open that day, closed today, under another name
        expect(await shut()).toContain('card:faction:faction.guild');
      });

      it('nothing of a share is written but the eyes that close', async () => {
        await as(MAKER, 'select public.publish_settlement($1)', [TOWN]);
        await eye('card:event:e1', true);
        const { id: v } = await snapshot();
        await del();
        const before = await row();
        await lay(await stateOf(v));
        const after = await row();
        const moved = Object.keys(after).filter((k) => JSON.stringify(after[k]) !== JSON.stringify(before[k])).sort();
        expect(moved).toEqual(['data', 'gallery_member_overrides', 'seen', 'updated_at']);
        expect(after.shared_copy).toEqual(before.shared_copy);
      });
    });

    describe('what its maker closed, and has not opened again themselves, is closed after it', () => {
      const person = (/** @type {string} */ n, /** @type {string} */ name, more = {}) => ({ id: n, name, personality: `Nature of ${name}.`, ...more });
      const tie = (/** @type {string} */ n, /** @type {string} */ a, /** @type {string} */ b, /** @type {string} */ w, type = 'kin') => ({ id: n, npc1Name: a, npc2Name: b, type, description: w });
      const powers = (/** @type {any[]} */ ...factions) => town({ powerStructure: { factions, conflicts: [] } });
      const noId = (/** @type {any} */ c) => { const rest = { ...c }; delete rest.id; return rest; };
      const press = () => as(MAKER, 'select public.update_shared_page($1)', [TOWN]);
      const show = (/** @type {string} */ address) => setTown(`gallery_member_overrides = '${JSON.stringify({ $veil: { v: 1, deltas: [{ address, hidden: false }] } })}'`);
      const cannotTell = async () => (await q('select 1 from public.settlement_version_marks where settlement_id = $1 and cannot_tell_until > now() + interval \'719 hours\'', [TOWN])).length;
      /** The town without its first event. */
      const gone = () => town({ history: { historicalEvents: [card('e2')], currentTensions: [card('t1'), card('t2')] } });
      /** On the shared map and on the shared page, before the page is updated and after it: how often the words are served. */
      const served = async (/** @type {string} */ what) => {
        const before = [await inMap(), await onPage()];
        await press();
        return [...before, await inMap(), await onPage()].filter((t) => t.includes(what)).length;
      };
      /** A copy taken of `then`; the town goes on by `since`; the copy is laid. */
      const go = async (/** @type {any} */ then, /** @type {() => Promise<any>} */ since) => {
        await save(then);
        await press();
        const { id: v } = await snapshot();
        await since();
        await lay(await stateOf(v));
        expect((await row()).data).toEqual(then);
      };

      beforeEach(() => as(MAKER, 'select public.publish_settlement($1)', [TOWN]));

      it('an open card is served on the map and on the page, a closed one on neither', async () => {
        expect(await served('Words of e1.')).toBe(4);
        await eye('card:event:e1', true);
        expect(await served('Words of e1.')).toBe(0);
      });

      it('an event that left the record closed comes back closed: by restore, by undo and by redo', async () => {
        const { id: v } = await snapshot();
        await eye('card:event:e1', true);
        await save(gone());
        await eye('card:event:e1', false); // the page takes the eye with the card
        await press();
        const today = await stateNow();
        for (const state of [await stateOf(v), today, await stateOf(v)]) {
          await lay(state);
          expect(await served('Words of e1.')).toBe(0);
        }
        expect(await shut()).toEqual(['card:event:e1']);
      });

      it('a house that left the record closed, and one closed field of a power, whose hides the page has dropped since', async () => {
        await go(town(), async () => {
          await eye('card:institution:i1', true);
          await eye('field:faction:faction.guild:description', true);
          await save({ ...powers({ faction: 'Council', desc: 'Words of the council.' }), institutions: [card('i2', { category: 'civic' })] });
          await press();
          expect(await shut()).toEqual([]);
        });
        expect(await shut()).toEqual(['card:institution:i1', 'field:faction:faction.guild:description']);
        expect(await served('Words of i1.')).toBe(0);
        expect(await served('Words of the guild.')).toBe(0);
      });

      it('a power closed that day comes back closed over an open one that took its name', async () => {
        await eye('card:faction:faction.guild', true);
        await go(town(), async () => {
          await save(powers({ faction: 'Council', desc: 'x' }));
          await press();
          await save(powers({ faction: 'Council', desc: 'x' }, { faction: 'Guild', desc: 'A new guild.' }));
        });
        expect(await shut()).toContain('card:faction:faction.guild');
        expect(await served('Words of the guild.')).toBe(0);
      });

      it('a person closed that day comes back closed where another person stands at their id today; so does one of a snapshot from before', async () => {
        const then = town({ npcs: [person('n1', 'Ada Moor'), person('n2', 'Bo Reed')], relationships: [] });
        const since = async () => {
          await save(town({ npcs: [person('n1', 'Cyr Vale'), person('n2', 'Dana Holt')], relationships: [] }));
          await eye('card:npc:n2', false);
        };
        await save(then);
        await eye('card:npc:n2', true);
        await go(then, since);
        expect(await served('Nature of Bo Reed.')).toBe(0);
        await since();
        await lay({ data: then });
        expect(await served('Nature of Bo Reed.')).toBe(0);
      });

      it('a person closed since that day comes back closed, though the person who has their id today was opened', async () => {
        await go(town({ npcs: [person('n1', 'Ada Moor'), person('n2', 'Bo Reed')], relationships: [] }), async () => {
          await eye('card:npc:n2', true);
          await save(town({ npcs: [person('n1', 'Ada Moor'), person('n2', 'Dana Holt')], relationships: [] }));
          await eye('card:npc:n2', false);
        });
        expect(await shut()).toEqual(['card:npc:n2']);
        expect(await served('Nature of Bo Reed.')).toBe(0);
      });

      it('a tie closed at another address is closed at the one it comes back to, whether it stands closed today or left closed', async () => {
        const then = town({ relationships: [tie('r1', 'Ada Moor', 'Bo Reed', 'The first.'), tie('r2', 'Ada Moor', 'Cyr Vale', 'The second.')] });
        const since = async () => {
          await save(town({ relationships: [tie('r1', 'Ada Moor', 'Cyr Vale', 'The second.')] }));
          await eye('card:relationship:r1', true);
        };
        await go(then, since);
        expect(await shut()).toContain('card:relationship:r2');
        expect(await served('The second.')).toBe(0);
        await setTown("gallery_member_overrides = '{}'");
        await go(then, async () => { await since(); await save(town({ relationships: [] })); await press(); });
        expect(await shut()).toContain('card:relationship:r2');
        expect(await served('The second.')).toBe(0);
      });

      it('a person\'s closed secret is closed at the id they come back to', async () => {
        const secret = (/** @type {string} */ n, /** @type {string} */ name) => person(n, name, { secret: { what: `Secret of ${name}.` } });
        await setTown('gallery_share_dm = true');
        await go(town({ npcs: [secret('n1', 'Ada Moor'), secret('n2', 'Bo Reed')], relationships: [] }), async () => {
          await save(town({ npcs: [secret('n1', 'Cyr Vale'), secret('n3', 'Bo Reed')], relationships: [] }));
          await eye('field:npc:n3:secret', true);
        });
        expect(await served('Secret of Bo Reed.')).toBe(0);
        expect(await served('Secret of Ada Moor.')).toBeGreaterThan(0);
      });

      it('cards known by their names alone, renamed and then closed, are closed under the name they come back to, whether their other words changed or not', async () => {
        const then = { ...powers({ faction: 'Guild', desc: 'Words of the guild.' }), npcs: [noId(person('', 'Ada Moor')), noId(person('', 'Bo Reed'))], relationships: [],
          institutions: [noId(card('i1', { category: 'civic' })), noId(card('i2', { category: 'civic' }))], history: { historicalEvents: [noId(card('e1')), noId(card('e2'))], currentTensions: [] } };
        const names = ['card:npc:npc.bo_reeve', 'card:faction:faction.new_guild', 'card:event:event.another-name', 'card:institution:another-house'];
        const want = ['card:event:event.name-e1', 'card:faction:faction.guild', 'card:institution:name-i1', 'card:npc:npc.bo_reed'];
        for (const more of [{}, { note: 'Reworded since.' }]) {
          const now = clone(then);
          Object.assign(now.npcs[1], { name: 'Bo Reeve' }, more);
          Object.assign(now.powerStructure.factions[0], { faction: 'New Guild', formerNames: ['Guild'] }, more);
          Object.assign(now.history.historicalEvents[0], { name: 'Another name' }, more);
          Object.assign(now.institutions[0], { name: 'Another house' }, more);
          const since = async () => {
            await save(now);
            for (const a of names) await eye(a, true);
          };
          const left = async () => {
            await since();
            // what stands today under its own name is none of them, whatever it says now
            const e2 = { ...then.history.historicalEvents[1], description: 'Other words.' };
            await save({ ...then, npcs: [then.npcs[0]], institutions: [then.institutions[1]], history: { historicalEvents: [e2], currentTensions: [] }, powerStructure: { factions: [], conflicts: [] } });
            await setTown("gallery_member_overrides = '{}'");
          };
          for (const way of [since, left]) {
            await setTown("gallery_member_overrides = '{}'");
            await q('delete from public.settlement_closed_cards');
            await go(then, way);
            expect((await shut()).filter((/** @type {string} */ a) => !names.includes(a))).toEqual(want);
          }
          for (const w of ['Words of the guild.', 'Nature of Bo Reed.', 'Words of e1.', 'Words of i1.']) expect(await served(w)).toBe(0);
          for (const w of ['Nature of Ada Moor.', 'Words of e2.', 'Words of i2.']) expect(await served(w)).toBeGreaterThan(0);
        }
      });

      it('what a maker shows is shown over the words they showed it on: a tie of debt, a power of crime', async () => {
        const debt = (/** @type {string} */ to, /** @type {string} */ w) => town({ relationships: [tie('r1', 'Ada Moor', to, w, 'debtor_creditor')] });
        await go(debt('Cyr Vale', 'Ada owes Cyr.'), async () => {
          await save(debt('Bo Reed', 'Ada owes Bo.'));
          await show('card:relationship:r1');
          expect(await served('Ada owes Bo.')).toBeGreaterThan(0);
        });
        expect(await served('Ada owes Cyr.')).toBe(0);
        const crime = (/** @type {string} */ w) => powers({ faction: 'Knives', category: 'criminal', desc: w });
        await go(crime('Earlier words.'), async () => {
          await save(crime('Later words.'));
          await show('field:faction:faction.knives:description');
          expect(await served('Later words.')).toBeGreaterThan(0);
        });
        expect(await served('Earlier words.')).toBe(0);
      });

      it('a state that names nothing as closed opens nothing', async () => {
        await eye('card:event:e1', true);
        const { id: v } = await snapshot();
        await save(gone());
        await eye('card:event:e1', false);
        await lay({ ...await stateOf(v), closed: [] });
        expect(await served('Words of e1.')).toBe(0);
      });

      it('a card its maker has opened again comes back open; other words of it, closed that day, come back closed', async () => {
        const { id: before } = await snapshot();
        await eye('card:event:e1', true);
        const { id: v } = await snapshot();
        await save(gone());
        await lay(await stateOf(v)); // back, closed
        await eye('card:event:e1', false); // opened where it stands
        expect(await keptHides()).toEqual([]);
        await lay(await stateOf(v));
        expect(await shut()).toEqual([]); // letter for letter the one that stands: today's eye
        await save(gone());
        await lay(await stateOf(before));
        expect(await shut()).toEqual([]);
        await save(town({ history: { ...town().history, historicalEvents: [card('e1', { description: 'Other words.' }), card('e2')] } }));
        await lay(await stateOf(v));
        expect(await shut()).toEqual(['card:event:e1']);
      });

      it('the list of hides is full: refused, and nothing written; every hide stands', async () => {
        const { id: v } = await snapshot();
        await save(gone());
        const deltas = [{ address: 'card:event:e2', hidden: true }, ...Array.from({ length: 1999 }, (_, i) => ({ address: `card:rumor:x${i}`, hidden: true }))];
        await setTown(`gallery_member_overrides = '${JSON.stringify({ $veil: { v: 1, deltas } })}'`);
        const before = await row();
        expect(await refusal(lay({ ...await stateOf(v), closed: ['card:event:e1'] }))).toBe('SV413 version_too_big');
        expect(await row()).toEqual(before);
        expect(await shut()).toHaveLength(2000);
      });

      it('where the closed cards cannot be kept, the save stands and whatever comes back comes back closed', async () => {
        const { id: v } = await snapshot();
        await eye('card:event:e1', true);
        await db.exec("create or replace function public._settlement_card_whose(kind text, card jsonb) returns text language plpgsql stable as $$ begin raise exception 'planted'; end; $$;");
        const less = { ...gone(), institutions: [card('i2', { category: 'civic' })] };
        await save(less);
        await db.exec(readFileSync(FILE, 'utf8'));
        expect((await row()).data).toEqual(less);
        expect([await keptHides(), await cannotTell()]).toEqual([[], 1]);
        await setTown("gallery_member_overrides = '{}'");
        await lay(await stateOf(v)); // it says that nothing was closed
        expect(await shut()).toEqual(['card:event:e1', 'card:institution:i1']);
        // 30 days later no version from before stands, and the settlement can tell again
        await q("update public.settlement_version_marks set cannot_tell_until = now() where settlement_id = $1", [TOWN]);
        await save(less);
        await setTown("gallery_member_overrides = '{}'");
        await q('delete from public.settlement_closed_cards');
        await lay(await stateOf(v));
        expect(await shut()).toEqual([]);
      });

      it('2,000 are kept; one more, and the settlement cannot tell', async () => {
        await q(`insert into public.settlement_closed_cards (settlement_id, address, whose, gone_at)
          select $1, 'card:event:x' || n, 'event:x', now() + interval '1 day' from generate_series(1, 1999) as n`, [TOWN]);
        await eye('card:event:e1', true);
        await eye('card:event:e2', true);
        await save(gone());
        expect([(await keptHides()).length, await cannotTell()]).toEqual([2000, 0]);
        await save(town({ history: { historicalEvents: [], currentTensions: [] } }));
        expect([(await keptHides()).length, await cannotTell()]).toEqual([2000, 1]);
      });

      it('nothing is kept where no closed card leaves', async () => {
        await save(gone()); // open
        await eye('card:event:e2', true);
        await save(town({ arrivalScene: 'Another arrival.', history: gone().history }));
        expect([await keptHides(), await cannotTell()]).toEqual([[], 0]);
        await save(town({ history: { historicalEvents: [], currentTensions: [] } }));
        expect(await keptHides()).toEqual(['card:event:e2']);
      });
    });
  });

  describe('what goes with them', () => {
    it('a settlement that is deleted takes its versions and its mark, and no other\'s', async () => {
      await run(morning(1));
      await as(MAKER, 'delete from public.settlements where id = $1', [TOWN]);
      expect((await q('select settlement_id as s from public.settlement_versions order by 1')).map((r) => r.s)).toEqual([SECOND, THEIRS]);
      expect((await q('select settlement_id as s from public.settlement_version_marks order by 1')).map((r) => r.s)).toEqual([SECOND, THEIRS]);
    });

    it('an account that is deleted: its versions and its Chronicle at once, nobody else\'s, and none comes back', async () => {
      await setTown("version_history = '[{\"id\": \"s1\", \"ts\": 1, \"settlement\": {\"name\": \"x\"}}]'");
      await run(morning(1));
      expect(await versions()).toHaveLength(2);
      for (const [who, t] of [[MAKER, TOWN], [OTHER, THEIRS]]) {
        await as(who, 'select public.add_settlement_change($1, $2::jsonb)', [t, JSON.stringify({ id: 'e1', at: null, kinds: [], head: {}, things: null })]);
      }
      await q('update public.profiles set deleted_at = now() where id = $1', [MAKER]);
      const left = async () => [(await q('select user_id as u from public.settlement_versions')).map((r) => r.u), (await q('select user_id as u from public.settlement_changes')).map((r) => r.u)];
      expect(await left()).toEqual([[OTHER], [OTHER]]);
      await setTown("name = 'Touched'");
      expect(await run(morning(2))).toBe('finished');
      expect(await left()).toEqual([[OTHER], [OTHER]]);
    });

    it('without pg_cron the file goes through, and the job is called by hand', async () => {
      await db.exec('drop schema cron cascade;');
      await db.exec(readFileSync(FILE, 'utf8'));
      expect(await run(morning(1))).toBe('finished');
      expect(await versions()).toHaveLength(1);
    });
  });
});
