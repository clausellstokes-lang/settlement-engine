/**
 * tests/security/usageTotals.pglite.test.js: migration 262 on the whole chain. THE TOTALS OF A DAY AND THE TWENTY REPORTS: the new columns
 * hold their closed lists, a day rolled up twice reads the same, the prune takes only days that have totals, each report has its shape,
 * a filtered report folds a row of which any side is fewer than three people and gives it no figures, a report of what people choose folds
 * always, and the server's role alone may call any of it.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootHostedChain, MIGRATIONS_DIR } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const DAY = 864e5;
const TODAY = Math.floor(Date.now() / DAY) * DAY;
/** The UTC day that lies `ago` days back, as YYYY-MM-DD. */
const day = (ago) => new Date(TODAY - ago * DAY).toISOString().slice(0, 10);
/** An instant of that day, `minutes` after its start. */
const at = (ago, minutes = 1) => new Date(TODAY - ago * DAY + minutes * 6e4).toISOString();
const uuid = (kind, n) => `00000000-0000-4000-8000-${kind}${String(n).padStart(11, '0')}`;
const person = (n) => uuid('a', n);
const visit = (n) => uuid('b', n);

const NEW_FUNCTIONS = ['usage_visits(timestamptz,timestamptz)', 'usage_errors(timestamptz,timestamptz)',
  'usage_rows(timestamptz,timestamptz,text[])', 'usage_day_totals(date)', 'roll_up_usage(date)', 'prune_rolled_up_events()',
  'usage_nightly()', 'analytics_monthly_prune()', 'purge_analytics_for_user(uuid)', 'usage_shown(jsonb,text)', 'count_usage_lost(integer,integer,integer)',
  'usage_totals(date,date,text[],text[],text,boolean,text[])', 'usage_people(text[],date,date,text[],text[],text,boolean,text)',
  'usage_counts(text,date,date,text[],text[],text,boolean,jsonb)', 'report_usage(text,timestamptz,timestamptz,jsonb)'];
/** Each one plain expression over its own arguments: it has no setting, so that a statement can take it in. */
const PLAIN_FUNCTIONS = ['usage_sides(text,text,text,text[],text[],text)', 'usage_value(text,text)'];
const V1 = 'aaaaaaaaaa';
const V2 = 'bbbbbbbbbb';
const OLD = '0123456789';

describe('262: the totals of a day and the reports that read them', () => {
  let db;
  let failures;
  let seq = 0;
  const q = async (sql, params = []) => (await db.query(sql, params)).rows;
  const event = (name, props, { ago = 1, minutes = 1, who = 1, v = who, account = 'free', device = 'desktop', version = V1, corpus = 'production' } = {}) => q(
    `insert into public.analytics_events(event, actor_id, session_id, props, consent_tier, app_version, created_at, batch_id, seq, corpus, account, device, browser)
     values ($1, $2, $3, $4::jsonb, 'product', $5, $6, gen_random_uuid(), $7, $8, $9, $10, 'chrome')`,
    [name, who && person(who), v && visit(v), JSON.stringify(props), version, at(ago, minutes), (seq += 1), corpus, account, device]);
  const report = async (name, filter = {}, from = at(10, 0), to = at(-1, 0)) =>
    (await q('select public.report_usage($1, $2, $3, $4::jsonb) as r', [name, from, to, JSON.stringify(filter)]))[0].r;
  const totals = (ago) => q('select * from public.usage_daily where day = $1 order by what, code, detail, account, device, version', [day(ago)]);

  beforeAll(async () => {
    ({ db, failures } = await bootHostedChain({ upTo: 262 }));
    // Three people of the free kind, one founder on a phone, one of the staff. All first came two days ago, the founder yesterday.
    for (const n of [1, 2, 3, 4, 5]) {
      await q('insert into public.analytics_device_links(device_key, actor_id, created_at) values ($1, $2, $3)', [`d${n}`, person(n), at(n === 4 ? 1 : 2)]);
    }
    for (const who of [1, 2, 3]) {
      await event('page_viewed', { page: 'home' }, { ago: 2, who, v: 10 + who });
      await event('page_viewed', { page: 'home' }, { who, minutes: 1 });
      await event('page_left', { page: 'home', s: 12.5 }, { who, minutes: 2 });
      await event('page_viewed', { page: 'forge', from: 'home' }, { who, minutes: 3 });
      await event('generation_completed', { tier: 'Town', culture: 'norse', duration_ms: 900, crises: [['famine', 'under_siege'], ['famine'], []][who - 1] },
        { who, minutes: 4 });
      await event('tool_used', { tool: 'bookmark', act: 'open', part: 'economy' }, { who, minutes: 5 });
      await event('action_ended', { action: 'save', outcome: 'done', ms: 100 * who }, { who, minutes: 6 });
      await event('speed', { what: 'page_load', ms: 1000 * who }, { who, minutes: 7 });
    }
    await event('action_ended', { action: 'save', outcome: 'failed', reason: 'offline' }, { minutes: 8 });
    await event('tool_used', { tool: 'quill', act: 'open' }, { who: 4, account: 'founder', device: 'phone', version: V2 });
    await event('action_ended', { action: 'share', outcome: 'done' }, { who: 4, account: 'founder', device: 'phone', version: V2, minutes: 2 });
    await event('tool_used', { tool: 'Not A Code!', act: 'open' }, { who: 5, account: 'free', corpus: 'dogfood' });
    await event('tool_used', { tool: 'bookmark', act: 'open' }, { who: 1, ago: 0, v: 21 });
    await q(`insert into public.client_error_events(kind, message, stack, url, release, session_id, page, browser, seed, created_at)
      values ('window.error', 'Bad row 42', E'Error: Bad row 42\\n    at f (https://x.test/assets/index-abc.js:10:5)', 'https://x.test/', '${V1}', $1, 'forge', 'chrome', 's1', $2),
             ('window.error', 'Bad row 7', null, 'https://x.test/', '${V2}', $3, 'home', 'safari', 's2', $4)`, [visit(1), at(1, 9), visit(2), at(1, 10)]);
    for (const ago of [2, 1]) await q('select public.roll_up_usage($1)', [day(ago)]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the file applies whole', () => {
    expect(failures.filter((f) => f.file.startsWith('262_'))).toEqual([]);
  });

  it('the three new columns hold their closed lists, and nothing said is allowed', async () => {
    const insert = (column, value) => q(`insert into public.analytics_events(event, consent_tier, batch_id, seq, created_at, corpus, ${column})
      values ('probe_event', 'product', gen_random_uuid(), 0, now() - interval '200 days', 'production', $1) returning id`, [value]);
    const lists = {
      device: ['phone', 'tablet', 'desktop', null],
      account: ['signed_out', 'free', 'cartographer', 'founder', 'staff', null],
      browser: ['chrome', 'safari', 'firefox', 'edge', 'samsung', 'other', null],
    };
    for (const [column, values] of Object.entries(lists)) {
      for (const value of values) expect(await insert(column, value), `${column}: ${value}`).toHaveLength(1);
      await expect(insert(column, 'something'), column).rejects.toThrow(`analytics_events_${column}_known`);
    }
    await q("delete from public.analytics_events where event = 'probe_event'");
    const checks = await q("select convalidated from pg_constraint where conname like 'analytics_events_%_known'");
    expect(checks.map((c) => c.convalidated)).toEqual([true, true, true]);
    const added = await q("select column_name, data_type from information_schema.columns where table_schema = 'public' and table_name = 'client_error_events' and column_name in ('session_id', 'page', 'browser', 'seed') order by 1");
    expect(added.map((c) => `${c.column_name} ${c.data_type}`)).toEqual(['browser text', 'page text', 'seed text', 'session_id uuid']);
  });

  it('a day rolled up twice gives the same totals; the current day and an empty day give none', async () => {
    const before = await totals(1);
    expect(before.length).toBeGreaterThan(10);
    const [{ n }] = await q('select public.roll_up_usage($1) as n', [day(1)]);
    expect(n).toBe(before.length);
    expect(await totals(1)).toEqual(before);
    for (const ago of [0, 5]) {
      expect((await q('select public.roll_up_usage($1) as n', [day(ago)]))[0].n).toBe(0);
      expect(await totals(ago)).toEqual([]);
    }
  });

  it('a total holds codes and counts, and no ID of an account, a visitor or a visit', async () => {
    const columns = (await q("select column_name, data_type from information_schema.columns where table_schema = 'public' and table_name = 'usage_daily' order by ordinal_position"));
    expect(columns.map((c) => c.column_name)).toEqual(['day', 'what', 'code', 'detail', 'account', 'device', 'version', 'n', 'visits', 'people', 'p50_ms', 'p95_ms']);
    expect(columns.map((c) => c.data_type)).toContain('integer');
    expect(columns.map((c) => c.data_type)).not.toContain('uuid'); // anchored: the integer columns are found above
    const all = JSON.stringify(await q('select * from public.usage_daily'));
    expect(all).toContain('bookmark');
    expect(all).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-4/); // anchored: the bookmark's total is found above
    expect(all).toContain('"code":"other"');
    expect(all).not.toContain('Not A Code'); // anchored: it is counted as "other", found above
  });

  it('the prune takes a day that has totals and leaves a day that has none, by the night and by the month', async () => {
    await q("insert into public.analytics_retention_cohorts(cohort_day, day_offset, actors) values ($1, 0, 1) on conflict do nothing", [day(2)]);
    const left = async () => (await q("select props ->> 'mark' as mark from public.analytics_events where event = 'old_event' order by 1")).map((r) => r.mark);
    await event('old_event', { mark: 'with' }, { ago: 120, version: OLD });
    await event('old_event', { mark: 'without' }, { ago: 121, version: OLD });
    await event('old_event', { mark: 'young' }, { ago: 90, version: OLD });
    await q('select public.roll_up_usage($1)', [day(120)]);
    await q('select public.analytics_monthly_prune()');
    expect(await left()).toEqual(['without', 'young']);
    // the totals stand after their rows are gone, also when the day is asked for again
    const kept = await totals(120);
    expect(kept.length).toBeGreaterThan(0);
    await q('select public.roll_up_usage($1)', [day(120)]);
    expect(await totals(120)).toEqual(kept);
    // the night rolls the missed days up first, then deletes
    await q('select public.usage_nightly()');
    expect(await left()).toEqual(['young']);
    expect((await totals(121)).map((r) => r.code)).toContain('old_event');
    expect((await totals(90)).map((r) => r.code)).toContain('old_event');
  });

  it('the night rolls up the oldest missed days first and stops by the clock; the prune still runs, and the next night takes the rest', async () => {
    const [{ source }] = await q("select pg_get_functiondef('public.usage_nightly()'::regprocedure) as source");
    expect(source).toContain("exit when clock_timestamp() > v_start + interval '60 seconds'");
    const days = async () => (await q("select distinct day::text as day from public.usage_daily where code = 'missed_day' order by 1")).map((r) => r.day);
    const raw = async () => (await q("select props ->> 'ago' as ago from public.analytics_events where event = 'missed_day' order by id")).map((r) => r.ago);
    await db.exec('begin');
    try {
      for (const ago of [130, 129, 60]) await event('missed_day', { ago }, { ago });
      // the same job with a shorter clock, and a roll-up that takes longer than that clock for a day that has events
      await db.exec(source.replace("interval '60 seconds'", "interval '1 second'"));
      const [{ rollup }] = await q("select pg_get_functiondef('public.roll_up_usage(date)'::regprocedure) as rollup");
      expect(rollup.split('  delete from public.usage_daily where day = p_day;')).toHaveLength(2);
      await db.exec(rollup.replace('  delete from public.usage_daily where day = p_day;', '  perform pg_sleep(1.1);\n  delete from public.usage_daily where day = p_day;'));
      const nights = [];
      for (let night = 0; night < 3; night += 1) {
        await q('select public.usage_nightly()');
        nights.push([await days(), await raw()]);
      }
      expect(nights).toEqual([[[day(130)], ['129', '60']], [[day(130), day(129)], ['60']], [[day(130), day(129), day(60)], ['60']]]);
    } finally { await db.exec('rollback'); }
  });

  it('the night deletes the views of earlier days and the callers\' counts older than two days, and no other', async () => {
    await db.exec('begin');
    try {
      await q("insert into auth.users (id, email) values ($1, 'keeper@example.test')", [person(26)]);
      await q("insert into public.settlements (user_id, name, tier, data, is_public, public_slug) values ($1, 'town', 'village', '{}', true, 'old-rows')", [person(26)]);
      await q(`insert into public.gallery_views (settlement_id, viewer_key, viewed_on)
        select s.id, 'v' || d, (now() at time zone 'utc')::date - d from public.settlements s, generate_series(0, 2) d where s.public_slug = 'old-rows'`);
      await q("insert into public.ingest_rate_buckets (bucket_key, window_start) select 'w' || h, now() - h * interval '1 hour' from unnest(array[1, 47, 49, 200]) h");
      await q('select public.usage_nightly()');
      expect(await q('select viewer_key from public.gallery_views order by 1')).toEqual([{ viewer_key: 'v0' }]);
      expect(await q("select bucket_key from public.ingest_rate_buckets where bucket_key like 'w%' order by 1")).toEqual([{ bucket_key: 'w1' }, { bucket_key: 'w47' }]);
    } finally { await db.exec('rollback'); }
  });

  it('the month deletes whatever is older than 400 days, a day without totals as well', async () => {
    const left = async () => (await q("select props ->> 'mark' as mark from public.analytics_events where event = 'very_old_event' order by 1")).map((r) => r.mark);
    await db.exec('begin');
    try {
      await event('very_old_event', { mark: 'day 401' }, { ago: 401 });
      await event('very_old_event', { mark: 'day 399' }, { ago: 399 });
      expect(await totals(401)).toEqual([]); // anchored: the event of day 399, which has no totals either, is found to stay below
      expect((await q('select public.analytics_monthly_prune() as n'))[0].n).toBeGreaterThan(0);
      expect(await left()).toEqual(['day 399']);
    } finally { await db.exec('rollback'); }
  });

  it('the totals have a nightly job of their own, and 198\'s job stands as it was, whatever happens in theirs', async () => {
    const jobs = await q("select jobname, schedule, command from cron.job where jobname in ('analytics-rollup-daily', 'usage-totals-daily') order by 1");
    expect(jobs).toEqual([
      { jobname: 'analytics-rollup-daily', schedule: '25 3 * * *', command: 'select public.analytics_nightly_maintenance();' },
      { jobname: 'usage-totals-daily', schedule: '40 3 * * *', command: 'select public.usage_nightly();' },
    ]);
    const earlier = readFileSync(join(MIGRATIONS_DIR, '198_retention_numbers.sql'), 'utf8');
    const start = earlier.search(/^create or replace function public\.analytics_nightly_maintenance\(\)/m);
    expect(start).toBeGreaterThan(-1);
    const body = earlier.slice(earlier.indexOf('$$', start) + 2, earlier.indexOf('\n$$;', start) + 1);
    expect(body.match(/perform public\.|refresh materialized view/g)).toHaveLength(7);
    expect((await q("select prosrc from pg_proc where oid = 'public.analytics_nightly_maintenance()'::regprocedure"))[0].prosrc).toBe(body);
    for (const code of ['57014', 'P0004', 'P0001']) {
      await db.exec('begin');
      try {
        await event('missed_day', {}, { ago: 60 });
        await db.exec(`create or replace function public.roll_up_usage(p_day date) returns integer language plpgsql as $f$ begin raise exception 'stopped' using errcode = '${code}'; end $f$`);
        await q('delete from public.analytics_retention_cohorts');
        await q('select public.analytics_nightly_maintenance()');
        expect((await q('select count(*)::int as n from public.analytics_retention_cohorts'))[0].n, code).toBeGreaterThan(0);
        if (code === 'P0001') await q('select public.usage_nightly()');
        else await expect(q('select public.usage_nightly()'), code).rejects.toThrow('stopped');
      } finally { await db.exec('rollback'); }
    }
  });

  it('a total holds the closed lists: a typed word, a name or an ID is counted as "other", and a version no build stamps as none', async () => {
    const id = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
    const plain = id.replaceAll('-', '');
    await db.exec('begin');
    try {
      await event('generation_completed', { tier: 'city', culture: 'Harrow of Lady Mirelle', terrainType: id, tradeRouteAccess: 'Mirelles Way', magicLevel: 'high', monsterThreat: 'Lord Vane',
        prosperity: 'Moderate', config_archetype: 'my cat Tom', population_band: 'criminal-leaning', crises: ['famine', 'Lady Mirelle'] }, { ago: 70, version: 'the mirelle one' });
      await event('tool_used', { tool: plain, act: id.replaceAll('-', '_'), part: plain }, { ago: 70, version: id });
      await event('page_viewed', { page: plain, from: 'home' }, { ago: 70, version: plain });
      await q('select public.roll_up_usage($1)', [day(70)]);
      const rows = await totals(70);
      expect(rows.filter((r) => r.what === 'forged').map((r) => `${r.code} ${r.detail}`)).toEqual(['crisis famine', 'crisis other', 'culture other', 'magic high', 'monsters other',
        'population other', 'priorities other', 'prosperity moderate', 'size city', 'terrain other', 'trade_route other']);
      expect(rows.filter((r) => ['tool_used', 'page_viewed', 'page_from', 'visit_end'].includes(r.what)).map((r) => `${r.what} ${r.code} ${r.detail}`))
        .toEqual(['page_from other home', 'page_viewed other ', 'tool_used other other:other', 'visit_end other ']);
      expect(new Set(rows.map((r) => r.version))).toEqual(new Set(['']));
      expect(JSON.stringify(rows)).not.toMatch(/mirelle|vane|tom|3f2504e0/i); // anchored: every one of them is counted as "other", found above
    } finally { await db.exec('rollback'); }
  });

  it('the person of a visit is the account\'s own ID, and closing the account deletes what its visits sent, not what another account sent', async () => {
    const [one, other] = [uuid('c', 8), uuid('c', 9)];
    await db.exec('begin');
    try {
      for (const [user, actor] of [[one, 38], [other, 39]]) {
        await q('insert into auth.users(id, email) values ($1, $2)', [user, `${actor}@x.test`]);
        await q('insert into public.analytics_identity_links(user_id, actor_id) values ($1, $2)', [user, person(actor)]);
      }
      const said = (mark, who, v) => event('closing_event', { mark }, { ago: 40, who, v });
      await said('signed in', 38, 80);
      await said('on leaving, by the device', 40, 80);
      await said('the other account, same visit', 39, 80);
      await said('the device, another visit', 40, 81);
      await said('signed in, another visit', 38, 82);
      await said('on leaving that one', 41, 82);
      const visits = await q('select visit, person from public.usage_visits($1, $2) order by visit', [at(40, 0), at(39, 0)]);
      expect(visits).toEqual([{ visit: visit(80), person: person(39) }, { visit: visit(81), person: person(40) }, { visit: visit(82), person: person(38) }]);
      const [{ gone }] = await q('select public.purge_analytics_for_user($1) as gone', [one]);
      expect(gone).toMatchObject({ events: 4, actor: person(38) });
      expect((await q("select props ->> 'mark' as mark from public.analytics_events where event = 'closing_event' order by id")).map((r) => r.mark))
        .toEqual(['the other account, same visit', 'the device, another visit']);
      expect(await q('select user_id from public.analytics_identity_links where user_id = any($1::uuid[])', [[one, other]])).toEqual([{ user_id: other }]);
    } finally { await db.exec('rollback'); }
  });

  it('events stored, refused and dropped add up in the day', async () => {
    await q('select public.count_usage_lost(10, 2, 1)');
    await q('select public.count_usage_lost(5, null, -3)');
    expect(await report('lost')).toEqual([{ day: day(0), stored: 15, refused: 2, dropped: 1 }]);
  });

  describe('the reports', () => {
    it('headline: one row; people and those who came back are counted from raw events; staff are left out unless asked for', async () => {
      const row = { visits: 8, people: 4, returning: 3, forged: 3, saved: 3, shared: 1, narrated: 0, failures: 1, tries: 5, errors: 2, error_visits: 2 };
      expect(await report('headline')).toEqual([row]);
      expect(await report('headline', { staff: true })).toEqual([{ ...row, visits: 9, people: 5, returning: 4 }]);
      expect(await report('headline', { account: ['founder'] })).toEqual([{ code: 'few', ...Object.fromEntries(Object.keys(row).map((k) => [k, null])) }]);
    });

    it('days: stored days and the current one alike', async () => {
      expect(await report('days')).toEqual([
        { day: day(2), visits: 3, forged: 0, saved: 0, shared: 0, failures: 0, errors: 0 },
        { day: day(1), visits: 4, forged: 3, saved: 3, shared: 1, failures: 1, errors: 2 },
        { day: day(0), visits: 1, forged: 0, saved: 0, shared: 0, failures: 0, errors: 0 },
      ]);
      expect((await report('days', { account: ['free'] })).map((r) => [r.day, r.visits])).toEqual([[day(2), 3], ['few', null]]);
    });

    it('errors: grouped by their signature, with the visits, versions, pages, browsers, seeds and the stack', async () => {
      const [row, ...rest] = await report('errors');
      expect(rest).toEqual([]);
      expect(Object.keys(row).sort()).toEqual(['browsers', 'first_seen', 'last_seen', 'message', 'n', 'pages', 'place', 'seeds', 'signature', 'stack', 'versions', 'visits']);
      expect(row).toMatchObject({ signature: 'window.error: Bad row #', message: 'Bad row 7', place: 'index-abc.js:10:5', n: 2, visits: 2,
        versions: [V1, V2], pages: ['forge', 'home'], browsers: ['chrome', 'safari'], seeds: ['s1', 's2'] });
      expect(row.stack).toContain('at f (');
      expect(await report('errors', { device: ['desktop'] })).toEqual([{ signature: 'few', message: null, place: null, n: null, visits: null, first_seen: null, last_seen: null,
        versions: [], pages: [], browsers: [], seeds: [], stack: null }]);
    });

    it('actions: tries by how they ended, the reasons, and the time of those that were done', async () => {
      expect(await report('actions')).toEqual([
        { action: 'save', tries: 4, done: 3, refused: 0, failed: 1, stopped: 0, p50_ms: 200, p95_ms: 290, reasons: [{ reason: 'offline', n: 1 }] },
        { action: 'share', tries: 1, done: 1, refused: 0, failed: 0, stopped: 0, p50_ms: null, p95_ms: null, reasons: [] },
      ]);
      expect(await report('actions', { version: V1 })).toMatchObject([{ action: 'save', tries: 4, reasons: [{ reason: 'few', n: null }] }]);
    });

    it('speed, tools, pages and what is forged', async () => {
      expect(await report('speed')).toEqual([{ what: 'page_load', n: 3, p50_ms: 2000, p95_ms: 2900 }]);
      expect(await report('tools')).toEqual([
        { tool: 'bookmark', act: 'open', part: 'economy', n: 3, visits: 3 },
        { tool: 'bookmark', act: 'open', part: null, n: 1, visits: 1 },
        { tool: 'quill', act: 'open', part: null, n: 1, visits: 1 },
      ]);
      expect(await report('pages')).toEqual([
        { page: 'home', views: 6, visits: 6, p50_s: 12.5, ended_here: 3 },
        { page: 'forge', views: 3, visits: 3, p50_s: null, ended_here: 3 },
      ]);
      expect((await report('forged')).filter((r) => r.field !== 'crisis')).toEqual([{ field: 'culture', value: 'norse', n: 3 }, { field: 'size', value: 'town', n: 3 }]);
    });

    it('forged: a settlement counts once under each of its crises, one without under none, and one whose event does not say under no crisis', async () => {
      const crises = async () => (await report('forged')).filter((r) => r.field === 'crisis').map((r) => [r.value, r.n]);
      const said = [['famine', 2], ['none', 1], ['under_siege', 1]];
      expect(await crises()).toEqual(said);
      await db.exec('begin');
      try {
        await event('generation_completed', { tier: 'thorp' }, { ago: 0, v: 21 });
        await event('generation_completed', { tier: 'thorp', crises: 'famine' }, { ago: 0, v: 21 });
        expect(await report('forged')).toContainEqual({ field: 'size', value: 'thorp', n: 2 });
        expect(await crises()).toEqual(said);
      } finally { await db.exec('rollback'); }
      expect(await report('forged', { account: ['free'] })).toContainEqual({ field: 'few', value: 'few', n: null });
    });

    it('usage_rows makes the kinds asked for, the same rows as without asking', async () => {
      const range = [at(3, 0), at(-1, 0)];
      const rows = async (what) => (await q('select r::text as r, r.what from public.usage_rows($1, $2, $3::text[]) r order by 1', [...range, what]));
      const all = await rows(null);
      const kinds = [...new Set(all.map((r) => r.what))].sort();
      expect(kinds).toEqual(['action_ended', 'client_error', 'event', 'forged', 'page_from', 'page_left', 'page_viewed', 'speed', 'tool_used', 'visit', 'visit_end']);
      for (const kind of kinds) expect(await rows([kind]), kind).toEqual(all.filter((r) => r.what === kind));
      expect(await rows(['forged', 'event', 'page_from'])).toEqual(all.filter((r) => ['forged', 'event', 'page_from'].includes(r.what)));
    });

    it('a filtered report folds what fewer than three people did into one row', async () => {
      const [first, ...rest] = await report('tools', { account: ['free', 'founder'] });
      expect(first).toEqual({ tool: 'bookmark', act: 'open', part: 'economy', n: 3, visits: 3 });
      expect(rest).toEqual([{ tool: 'few', act: null, part: null, n: null, visits: null }]);
      expect(await report('forged', { device: ['phone'] })).toEqual([]);
      expect((await report('versions', { device: ['desktop', 'phone'] })).map((r) => r.version).sort()).toEqual([V1, 'few']);
    });

    it('the row named few has its name alone in every report: no figure and no time', async () => {
      const only = (row) => Object.entries(row).filter(([, v]) => v !== null && !(Array.isArray(v) && v.length === 0)).map(([, v]) => v);
      const names = ['headline', 'days', 'errors', 'actions', 'speed', 'tools', 'pages', 'road', 'forged', 'returns', 'versions'];
      for (const filter of [{ account: ['founder'] }, { device: ['phone'] }, { version: V2 }, { account: ['free'], version: V2 }]) {
        let seen = 0;
        for (const name of names) {
          const few = (await report(name, filter)).filter((r) => Object.values(r).includes('few'));
          expect(few.length, name).toBeLessThan(2);
          for (const row of few) expect(new Set(only(row)), `${name} ${JSON.stringify(row)}`).toEqual(new Set(['few']));
          seen += few.length;
        }
        expect(seen, JSON.stringify(filter)).toBeGreaterThan(0);
      }
    });

    it('a filtered row is shown when no side of the filter is one or two people, and folded when one is', async () => {
      const visits = async (filter) => (await report('headline', filter)).map((r) => [r.code, r.visits])[0];
      const rowOf = async (name, filter, key, code) => (await report(name, filter)).find((r) => r[key] === code);
      const [free, both] = [{ account: ['free'] }, { account: ['free', 'founder'] }];
      const asked = async () => ({
        headline: [await visits({}), await visits(free), await visits(both), await visits({ device: ['desktop', 'phone'] })].map((v) => v[1]),
        day: [(await rowOf('days', free, 'day', day(1)))?.visits, (await rowOf('days', both, 'day', day(1)))?.visits],
        quill: [(await rowOf('tools', both, 'tool', 'quill'))?.n, (await rowOf('tools', free, 'tool', 'quill'))?.n],
        bookmark: (await rowOf('tools', free, 'tool', 'bookmark'))?.n,
        page: [(await rowOf('pages', free, 'page', 'home'))?.views, (await rowOf('pages', both, 'page', 'home'))?.views],
        speed: [(await rowOf('speed', free, 'what', 'page_load'))?.n, (await rowOf('speed', both, 'what', 'page_load'))?.n],
        road: [(await rowOf('road', free, 'step', 'visit'))?.visits, (await rowOf('road', both, 'step', 'visit'))?.visits],
        cohort: [(await rowOf('returns', free, 'cohort', day(2)))?.people, (await rowOf('returns', both, 'cohort', day(2)))?.people],
      });
      await db.exec('begin');
      try {
        // two of the free kind open a page a founder opens as well
        await event('page_viewed', { page: 'home' }, { who: 4, account: 'founder', device: 'phone', version: V2, minutes: 20 });
        await event('speed', { what: 'page_load', ms: 900 }, { who: 4, account: 'founder', device: 'phone', version: V2, minutes: 21 });
        await q('select public.roll_up_usage($1)', [day(1)]);
        expect(await asked()).toEqual({ headline: [8, null, null, null], day: [undefined, undefined], quill: [undefined, undefined], bookmark: 3, page: [undefined, undefined],
          speed: [undefined, undefined], road: [undefined, undefined], cohort: [3, 3] });
        // two more founders, and every side is three people
        for (const who of [6, 7]) {
          const more = { who, account: 'founder', device: 'phone', version: V2 };
          await q('insert into public.analytics_device_links(device_key, actor_id, created_at) values ($1, $2, $3)', [`d${who}`, person(who), at(1)]);
          await event('page_viewed', { page: 'home' }, { ...more, minutes: 20 });
          await event('speed', { what: 'page_load', ms: 900 }, { ...more, minutes: 21 });
          await event('tool_used', { tool: 'quill', act: 'open' }, { ...more, minutes: 22 });
        }
        await q('select public.roll_up_usage($1)', [day(1)]);
        expect(await asked()).toEqual({ headline: [10, 7, 10, 10], day: [3, 6], quill: [3, undefined], bookmark: 3, page: [6, 9], speed: [3, 6], road: [7, 10], cohort: [3, 3] });
      } finally { await db.exec('rollback'); }
    });

    it('road, returns and versions', async () => {
      expect(await report('road')).toEqual([{ step: 'visit', visits: 8 }, { step: 'forged', visits: 3 }, { step: 'saved', visits: 3 },
        { step: 'shared', visits: 1 }, { step: 'came_back', visits: 4 }]);
      expect(await report('road', { account: ['free'] })).toEqual([{ step: 'forged', visits: 3 }, { step: 'saved', visits: 3 }, { step: 'came_back', visits: 4 }, { step: 'few', visits: null }]);
      expect(await report('returns')).toEqual([
        { cohort: day(2), people: 3, day1: 3, day7: null, day30: null },
        { cohort: day(1), people: 1, day1: null, day7: null, day30: null },
      ]);
      expect(await report('versions')).toEqual([{ version: V2, first_seen: day(1), visits: 1 }, { version: V1, first_seen: day(2), visits: 7 }]);
    });

    it('ai: the calls, the failed ones, the credits spent once and the cost', async () => {
      const user = uuid('c', 1);
      await q("insert into auth.users(id, email) values ($1, 'one@x.test') on conflict do nothing", [user]);
      await q("insert into public.profiles(id, email) values ($1, 'one@x.test') on conflict do nothing", [user]);
      const [{ id }] = await q("insert into public.credit_ledger(user_id, kind, amount, source) values ($1, 'spend', 4, 'narrative') returning id", [user]);
      for (const ok of [true, false]) {
        await q(`insert into public.ai_usage_events(user_id, feature, provider, model, estimated_cost_usd, ok, spend_id, created_at)
          values ($1, 'narrative', 'anthropic', 'm', 0.25, $2, $3, $4)`, [user, ok, id, at(1)]);
      }
      expect(await report('ai')).toEqual([{ task: 'narrative', calls: 2, failed: 1, credits: 4, cost_usd: 0.5 }]);
      expect((await report('ai', { account: ['free'] })).map((r) => r.task)).toEqual(['few']);
      expect(await report('ai', { device: ['phone'] })).toEqual([]);
    });

    it('jobs: nothing without the timer\'s log; with it, the last run, the last good one and the failures', async () => {
      expect(await report('jobs')).toEqual([]);
      await db.exec('create table cron.job_run_details (jobid bigint, status text, start_time timestamptz, end_time timestamptz)');
      await q(`insert into cron.job_run_details select jobid, x.status, x.t, x.t from cron.job, (values ('succeeded', $1::timestamptz), ('failed', $2::timestamptz)) as x(status, t)
        where jobname = 'analytics-rollup-daily'`, [at(2), at(1)]);
      const row = (await report('jobs')).find((r) => r.job === 'analytics-rollup-daily');
      expect(Object.keys(row).sort()).toEqual(['failures', 'job', 'last_ok', 'last_run']);
      expect([Date.parse(row.last_ok), Date.parse(row.last_run), row.failures]).toEqual([Date.parse(at(2)), Date.parse(at(1)), 1]);
    });

    describe('what people choose', () => {
      const FORGE = { tier: 'village', culture: 'norse', terrainType: 'hills', tradeRouteAccess: 'road', monsterThreat: 'frontier', magicLevel: 'low', config_archetype: 'criminal-leaning',
        age: '50_to_199', content: 'grounded', neighbour: 'no', resources: 'left', crises: ['under_siege', 'famine'], chosen: ['size', 'crisis'] };
      const VISITED = { field: 'plot_hook', page: 'editing', shown: ['line0001', 'line0002'], tried: ['line0001'], kept: ['line0001'], end: 'kept', again: 2,
        size: 'village', culture: 'norse', terrain: 'hills', trade_route: 'road', crises: [] };
      const PICKED = { kind: 'institution', added: ['town_granary'], removed: ['old_mill'], size: 'village', culture: 'norse', terrain: 'hills', trade_route: 'road', crises: [] };
      /** Runs with events of its own, on a day of its own, and takes them back. */
      const within = async (body) => { await db.exec('begin'); try { await body(); } finally { await db.exec('rollback'); } };
      const rowsOf = async (ago, what) => (await q('select * from public.usage_rows($1, $2, $3::text[]) order by code, detail', [at(ago, 0), at(ago - 1, 0), [what]]));
      const few = (...keys) => ({ ...Object.fromEntries(keys.map((k) => [k, null])), [keys[0]]: 'few' });

      it('each new kind of row: codes in a fixed order, the kind of account, and neither the device nor the version', () => within(async () => {
        await event('generation_completed', FORGE, { ago: 6 });
        await event('generation_completed', { ...FORGE, chosen: undefined }, { ago: 6 }); // from before the event said it
        await event('generation_completed', { ...FORGE, chosen: undefined, sample: true }, { ago: 6 });
        await event('suggestions_seen', VISITED, { ago: 6 });
        await event('names_picked', PICKED, { ago: 6 });
        const said = async (what) => (await rowsOf(6, what)).map((r) => [r.code, r.detail, r.account, r.device, r.version]);
        expect(await said('combo')).toEqual([['100010000000', 'village:norse:hills:road:famine+under_siege:frontier:low:criminal_leaning:50_to_199:grounded:no:left', 'free', '', '']]);
        expect(await said('chosen')).toEqual([['crisis', 'famine'], ['crisis', 'under_siege'], ['size', 'village']].map((r) => [...r, 'free', 'desktop', V1]));
        expect(await said('suggestion')).toEqual(['line0001:kept', 'line0001:shown', 'line0001:tried', 'line0002:shown'].map((d) => ['plot_hook', `${d}:village:norse`, 'free', '', '']));
        expect(await said('suggestion_end')).toEqual([['plot_hook', 'kept:village:norse:hills:road:none', 'free', '', '']]);
        expect(await said('pick')).toEqual([['institution', 'added:town_granary:village:norse', 'free', '', ''], ['institution', 'removed:old_mill:village:norse', 'free', '', '']]);
        // the sample is no forged settlement; the older event is one
        expect((await said('forged')).filter((r) => r[0] === 'size')).toHaveLength(2);
        expect((await said('forged')).filter((r) => r[0] === 'age')).toHaveLength(2);
      }));

      it('combos: any fields put together, as they came out or as chosen; a settlement counts once, with two crises as well', () => within(async () => {
        for (const who of [1, 2, 3]) await event('generation_completed', FORGE, { ago: 1, who, minutes: 30 });
        await event('generation_completed', { ...FORGE, culture: 'celtic', chosen: ['size', 'culture'] }, { ago: 1, who: 1, minutes: 31 });
        await q('select public.roll_up_usage($1)', [day(1)]);
        for (const who of [1, 2, 3]) await event('generation_completed', { ...FORGE, crises: [] }, { ago: 0, who, v: 20 + who, minutes: 0 });
        const shared = { size: 'village', terrain: 'hills', trade_route: 'road' };
        const out = await report('combos');
        expect(out).toHaveLength(3);
        expect(out).toEqual(expect.arrayContaining([{ ...shared, culture: 'norse', crisis: 'famine+under_siege', n: 3 }, { ...shared, culture: 'norse', crisis: 'none', n: 3 }]));
        expect(out.at(-1)).toEqual({ code: 'few', n: null });
        expect(await report('combos', { fields: ['size'] })).toEqual([{ size: 'village', n: 7 }]);
        expect(await report('combos', { fields: ['age', 'size'], way: 'chosen' })).toEqual([{ size: 'village', age: null, n: 7 }]);
        expect(await report('combos', { fields: ['size', 'culture'], way: 'chosen' })).toEqual([{ size: 'village', culture: null, n: 6 }, { code: 'few', n: null }]);
        // the device and the version are not known here, so they are not asked; the kind of account is
        expect(await report('combos', { fields: ['size'], device: ['phone'], version: V2 })).toEqual([{ size: 'village', n: 7 }]);
        expect(await report('combos', { fields: ['size'], account: ['founder'] })).toEqual([]);
        expect(await report('chosen')).toEqual([{ field: 'crisis', value: 'famine', n: 3 }, { field: 'crisis', value: 'none', n: 3 }, { field: 'crisis', value: 'under_siege', n: 3 },
          { field: 'size', value: 'village', n: 7 }, { field: 'few', value: 'few', n: null }]);
      }));

      it('suggestions and picks: offered, how it ended, each line shown, tried and kept, also one nobody takes; by size and culture', () => within(async () => {
        for (const who of [1, 2, 3]) {
          await event('suggestions_seen', { ...VISITED, end: ['kept', 'own', 'cancelled'][who - 1], tried: who === 1 ? ['line0001'] : [], kept: who === 1 ? ['line0001'] : [] }, { ago: 0, who, v: 20 + who, minutes: 0 });
          await event('names_picked', PICKED, { ago: 0, who, v: 20 + who, minutes: 0 });
        }
        await event('suggestions_seen', { ...VISITED, shown: ['line0003'], tried: [], kept: [], end: 'unchanged', size: 'city' }, { ago: 0, who: 1, v: 21, minutes: 0 });
        expect(await report('suggestions')).toEqual([{ field: 'plot_hook', offered: 4, kept: 1, own: 1, unchanged: 1, cancelled: 1 }]);
        expect(await report('suggestions', { size: 'village', culture: 'norse' })).toEqual([{ field: 'plot_hook', offered: 3, kept: 1, own: 1, unchanged: 0, cancelled: 1 }]);
        expect(await report('suggestions', { size: 'city' })).toEqual([few('field', 'offered', 'kept', 'own', 'unchanged', 'cancelled')]);
        expect(await report('suggestions', { culture: 'celtic' })).toEqual([]);
        expect(await report('suggestions', { field: 'plot_hook' })).toEqual([{ line: 'line0001', shown: 3, tried: 1, kept: 1 }, { line: 'line0002', shown: 3, tried: 0, kept: 0 }, few('line', 'shown', 'tried', 'kept')]);
        expect(await report('suggestions', { field: 'something_else' })).toEqual([]);
        expect(await report('picks')).toEqual([{ kind: 'institution', name: 'old_mill', added: 0, removed: 3 }, { kind: 'institution', name: 'town_granary', added: 3, removed: 0 }]);
      }));

      it('what is set in a settlement itself: each part with its new value, the name and the number of people without one, the resources by act', () => within(async () => {
        const SET = { parts: ['name', 'size', 'population', 'terrain', 'route', 'threat', 'resources'], size: 'city', terrain: 'hills', route: 'port', threat: 'plagued', added: ['iron_deposits', 'iron_deposits'], abundant: ['iron_deposits'], removed: ['old_forest'], depleted: [] };
        await event('place_changed', SET, { ago: 6 });
        expect((await rowsOf(6, 'place')).map((r) => [r.code, r.detail, r.account, r.device, r.version])).toEqual([['abundant', 'iron_deposits'], ['added', 'iron_deposits'], ['name', ''], ['population', ''],
          ['removed', 'old_forest'], ['route', 'port'], ['size', 'city'], ['terrain', 'hills'], ['threat', 'plagued']].map((r) => [...r, 'free', '', '']));
        for (const who of [1, 2, 3]) await event('place_changed', { parts: ['name', 'terrain'], terrain: who < 3 ? 'forest' : 'desert' }, { ago: 0, who, v: 20 + who, minutes: 0 });
        expect(await report('place', {}, at(1, 0))).toEqual([{ part: 'name', value: null, n: 3 }, few('part', 'value', 'n')].map((r) => (r.part === 'few' ? { ...r, value: 'few' } : r)));
        await event('place_changed', { parts: ['terrain'], terrain: 'forest' }, { ago: 0, who: 3, v: 23, minutes: 0 });
        // the size and the culture of other reports are not asked here
        expect((await report('place', { size: 'city', culture: 'norse' }, at(1, 0))).map((r) => [r.part, r.value, r.n])).toEqual([['name', null, 3], ['terrain', 'forest', 3], ['few', 'few', null]]);
      }));

      it('how settlements stand: a row a field, by size, by crisis and by moment, and fewer than three people are folded', () => within(async () => {
        const STANDS = { moment: 'forged', size: 'village', culture: 'norse', terrain: 'hills', trade_route: 'road', crises: ['under_siege', 'famine'], dearer: '10_to_24', health: 'strained', lead: 'far', conflicts: '3_to_5' };
        await event('settlement_measured', STANDS, { ago: 6 });
        const said = async (ago) => (await rowsOf(ago, 'balance')).map((r) => [r.code, r.detail, r.account, r.device, r.version]);
        expect(await said(6)).toEqual([['conflicts', '3_to_5'], ['dearer', '10_to_24'], ['health', 'strained'], ['lead', 'far']].map(([f, v]) => [f, `${v}:village:several:forged`, 'free', '', '']));
        for (const who of [1, 2, 3]) {
          await event('settlement_measured', { ...STANDS, crises: [] }, { ago: 0, who, v: 20 + who, minutes: 0 });
          await event('settlement_measured', { moment: 'changed', size: 'city', crises: ['famine'], health: who < 3 ? 'critical' : 'stable' }, { ago: 0, who, v: 20 + who, minutes: 0 });
        }
        const ask = async (filter = {}) => (await report('balance', filter, at(1, 0))).map((r) => [r.field, r.value, r.n]);
        const calm = [['conflicts', '3_to_5', 3], ['dearer', '10_to_24', 3], ['health', 'strained', 3], ['lead', 'far', 3]];
        expect(await ask()).toEqual([...calm, ['few', 'few', null]]);
        for (const filter of [{ size: 'village' }, { crisis: 'none' }, { moment: 'forged' }, { size: 'village', crisis: 'none', moment: 'forged', culture: 'celtic' }]) expect(await ask(filter), JSON.stringify(filter)).toEqual(calm);
        for (const filter of [{ size: 'city' }, { crisis: 'famine' }, { moment: 'changed' }]) expect(await ask(filter), JSON.stringify(filter)).toEqual([['few', 'few', null]]);
        expect(await ask({ crisis: 'several' })).toEqual([]);
        await q('select public.roll_up_usage($1)', [day(6)]);
        expect((await report('balance', { crisis: 'several' })).at(-1)).toEqual({ field: 'few', value: 'few', n: null });
      }));

      it('a row of one or two people is folded without any filter, however often they did it, and a row of three is shown', () => within(async () => {
        const all = async () => [await report('combos'), await report('chosen'), await report('suggestions'), await report('suggestions', { field: 'plot_hook' }), await report('picks')];
        const send = async (who) => { await event('generation_completed', FORGE, { ago: 0, who, v: 20 + who, minutes: 0 }); await event('suggestions_seen', VISITED, { ago: 0, who, v: 20 + who, minutes: 0 }); await event('names_picked', PICKED, { ago: 0, who, v: 20 + who, minutes: 0 }); };
        for (const who of [1, 2, 1, 2, 1, 2]) await send(who);
        const folded = await all();
        for (const rows of folded) {
          expect(rows).toHaveLength(1);
          expect(new Set(Object.values(rows[0]))).toEqual(new Set(['few', null]));
        }
        await send(3);
        for (const rows of await all()) expect(JSON.stringify(rows)).not.toContain('few'); // anchored: every one of them holds it above
        // one person on the other side of a filter by account folds the row on both sides
        await event('generation_completed', FORGE, { ago: 0, who: 4, v: 24, account: 'founder', minutes: 0 });
        expect(await report('combos', { account: ['free'] })).toEqual([{ code: 'few', n: null }]);
      }));

      it('on days without raw events three person-days are asked for, and one person\'s many rows of a day are one', () => within(async () => {
        for (const [ago, who] of [[150, 1], [151, 2], [152, 1]]) {
          for (const terrainType of ['hills', 'forest', 'desert']) await event('generation_completed', { ...FORGE, terrainType }, { ago, who, v: 200 + ago });
          await q('select public.roll_up_usage($1)', [day(ago)]);
        }
        await q('delete from public.analytics_events where created_at < $1', [at(100, 0)]);
        const over = (from) => report('combos', { fields: ['size'] }, at(from, 0), at(149, 0));
        expect(await over(151)).toEqual([{ code: 'few', n: null }]);
        expect(await over(152)).toEqual([{ size: 'village', n: 9 }]);
      }));

      it('an event that brings text in the place of codes leaves none of it', () => within(async () => {
        const text = 'Lady Mirelle of Harrow';
        const id = '3f2504e04f8941d39a0c0305e82c3301';
        for (const who of [1, 2, 3]) {
          const seat = { ago: 1, who, minutes: 40 };
          await event('generation_completed', { ...FORGE, tier: text, culture: text, age: '1204 years', content: text, neighbour: text, resources: { text }, crises: [text, { text }], chosen: [text, 'size', 7] }, seat);
          await event('generation_completed', { ...FORGE, chosen: 'size' }, seat);
          await event('suggestions_seen', { field: text, shown: [text, 'mirelle!', { text }, id.slice(0, 12)], tried: text, kept: { text }, end: text, size: text, culture: id, terrain: text, trade_route: text, crises: text }, seat);
          await event('names_picked', { kind: text, added: [text, id], removed: text, size: text }, seat);
          await event('names_picked', { added: ['town_granary'] }, seat); // of no kind: not counted
          await event('place_changed', { parts: [text, 'name'], size: text, terrain: text, route: { text }, threat: id, added: [text, id], removed: text }, seat);
          await event('settlement_measured', { moment: text, size: text, crises: [text], health: text, safety: { text }, name: text, lead: '' }, seat);
        }
        await q('select public.roll_up_usage($1)', [day(1)]);
        const kinds = ['combo', 'chosen', 'suggestion', 'suggestion_end', 'pick', 'place', 'balance'];
        const rows = (await totals(1)).filter((r) => kinds.includes(r.what));
        expect(rows.map((r) => [r.what, r.code, r.detail])).toEqual([
          ['balance', 'health', 'other:other:other:other'], ['balance', 'safety', 'other:other:other:other'],
          ['chosen', 'size', 'other'],
          ['combo', '100000000000', 'other:other:hills:road:other:frontier:low:criminal_leaning:other:other:other:other'],
          ['pick', 'other', 'added:other:other:'],
          ['place', 'added', 'other'], ['place', 'name', ''], ['place', 'route', 'other'], ['place', 'size', 'other'], ['place', 'terrain', 'other'], ['place', 'threat', 'other'],
          ['suggestion', 'other', 'other:shown:other:other'], ['suggestion_end', 'other', 'other:other:other:other:other:'],
        ]);
        const read = JSON.stringify([rows, await report('combos'), await report('chosen'), await report('suggestions'), await report('suggestions', { field: 'other' }), await report('picks'), await report('place'), await report('balance')]);
        expect(read).toContain('criminal_leaning');
        expect(read).not.toMatch(/mirelle|harrow|1204|3f2504e0/i); // anchored: what stood beside it is found in the line above
        // what a filter brings is compared, never read as anything else
        expect(await report('combos', { fields: ["size'; drop table public.usage_daily; --"], way: text })).toEqual([]);
        expect(await report('suggestions', { field: text, size: text, culture: text })).toEqual([]);
      }));

      it('at most 200 rows, the most frequent first, the row few among them', () => within(async () => {
        await q(`insert into public.usage_daily(day, what, code, detail, account, n, visits, people)
          select $1::date, 'pick', 'good', 'added:good_' || g || ':village:norse', 'free', g, 3, 3 from generate_series(1, 260) g`, [day(200)]);
        await q("insert into public.usage_daily(day, what, code, detail, account, n, visits, people) values ($1, 'pick', 'good', 'added:rare:village:norse', 'free', 900, 1, 1)", [day(200)]);
        const rows = await report('picks', {}, at(201, 0), at(199, 0));
        expect(rows).toHaveLength(200);
        expect(rows[0]).toEqual({ kind: 'good', name: 'good_260', added: 260, removed: 0 });
        expect(rows.at(-1)).toEqual({ kind: 'few', name: 'few', added: null, removed: null });
      }));
    });

    it('a range with nothing in it answers an empty list for every report, and an unknown name is refused', async () => {
      for (const name of ['headline', 'days', 'errors', 'actions', 'speed', 'tools', 'pages', 'road', 'forged', 'returns', 'ai', 'versions', 'lost', 'combos', 'chosen', 'suggestions', 'picks', 'place', 'balance']) {
        expect(await report(name, {}, at(60, 0), at(59, 0)), name).toEqual([]);
      }
      await expect(report('something')).rejects.toThrow('unknown report');
    });
  });

  it('the admin call knows the twenty names the function answers to, and no other', () => {
    const edge = readFileSync(join(MIGRATIONS_DIR, '../functions/admin-actions/index.ts'), 'utf8');
    const sql = readFileSync(join(MIGRATIONS_DIR, '262_usage_totals.sql'), 'utf8');
    const list = /const USAGE_REPORTS[^[]*\[([^\]]*)\]/.exec(edge)[1].match(/[a-z]+/g);
    expect(list).toHaveLength(20);
    expect([...sql.matchAll(/if p_report = '([a-z]+)'(?: and [^;]*?)? then/g)].map((m) => m[1]).filter((name, i, all) => all.indexOf(name) === i).sort()).toEqual([...list].sort());
  });

  it('the server\'s role alone may call the functions or read the two tables', async () => {
    for (const fn of NEW_FUNCTIONS) {
      const [may] = await q(`select has_function_privilege('anon', $1, 'execute') as anon, has_function_privilege('authenticated', $1, 'execute') as user,
        has_function_privilege('service_role', $1, 'execute') as server`, [`public.${fn}`]);
      expect(may, fn).toEqual({ anon: false, user: false, server: true });
    }
    for (const fn of PLAIN_FUNCTIONS) {
      const [plain] = await q(`select has_function_privilege('anon', $1, 'execute') as anon, has_function_privilege('authenticated', $1, 'execute') as user,
        has_function_privilege('service_role', $1, 'execute') as server, (select prosecdef from pg_proc where oid = $1::regprocedure) as definer`, [`public.${fn}`]);
      expect(plain, fn).toEqual({ anon: false, user: false, server: true, definer: false });
    }
    const paths = await q(`select p.proname from pg_proc p where p.oid = any($1::regprocedure[]) and not exists
      (select 1 from unnest(p.proconfig) c where c like 'search_path=%pg_temp')`, [NEW_FUNCTIONS.map((fn) => `public.${fn}`)]);
    expect(paths).toEqual([]);
    for (const table of ['usage_daily', 'usage_lost_daily']) {
      const [t] = await q(`select c.relrowsecurity as secured, (select count(*)::int from pg_policy where polrelid = c.oid) as policies,
        has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as user,
        has_table_privilege('service_role', c.oid, 'select') as server from pg_class c where c.oid = $1::regclass`, [`public.${table}`]);
      expect(t, table).toEqual({ secured: true, policies: 0, anon: false, user: false, server: true });
    }
    await db.exec('set role service_role');
    try { expect((await report('headline'))[0].visits).toBe(8); } finally { await db.exec('reset role'); }
  });
});
