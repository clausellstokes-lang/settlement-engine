/**
 * tests/security/usageTotals.pglite.test.js: migration 262 on the whole chain. THE TOTALS OF A DAY AND THE FOURTEEN REPORTS: the new columns
 * hold their closed lists, a day rolled up twice reads the same, the prune takes only days that have totals, each report has its shape,
 * a filtered report folds what fewer than three people did, and the server's role alone may call any of it.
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
  'analytics_nightly_maintenance()', 'analytics_monthly_prune()', 'count_usage_lost(integer,integer,integer)',
  'usage_totals(date,date,text[],text[],text,boolean)', 'usage_people(text[],date,date,text[],text[],text,boolean)',
  'report_usage(text,timestamptz,timestamptz,jsonb)'];

describe('262: the totals of a day and the reports that read them', () => {
  let db;
  let failures;
  let seq = 0;
  const q = async (sql, params = []) => (await db.query(sql, params)).rows;
  const event = (name, props, { ago = 1, minutes = 1, who = 1, v = who, account = 'free', device = 'desktop', version = 'aaaa', corpus = 'production' } = {}) => q(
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
      await event('generation_completed', { tier: 'High Town', culture: 'norse', duration_ms: 900, crises: [['famine', 'under_siege'], ['famine'], []][who - 1] },
        { who, minutes: 4 });
      await event('tool_used', { tool: 'bookmark', act: 'open', part: 'economy' }, { who, minutes: 5 });
      await event('action_ended', { action: 'save', outcome: 'done', ms: 100 * who }, { who, minutes: 6 });
      await event('speed', { what: 'page_load', ms: 1000 * who }, { who, minutes: 7 });
    }
    await event('action_ended', { action: 'save', outcome: 'failed', reason: 'offline' }, { minutes: 8 });
    await event('tool_used', { tool: 'quill', act: 'open' }, { who: 4, account: 'founder', device: 'phone', version: 'bbbb' });
    await event('action_ended', { action: 'share', outcome: 'done' }, { who: 4, account: 'founder', device: 'phone', version: 'bbbb', minutes: 2 });
    await event('tool_used', { tool: 'Not A Code!', act: 'open' }, { who: 5, account: 'free', corpus: 'dogfood' });
    await event('tool_used', { tool: 'bookmark', act: 'open' }, { who: 1, ago: 0, v: 21 });
    await q(`insert into public.client_error_events(kind, message, stack, url, release, session_id, page, browser, seed, created_at)
      values ('window.error', 'Bad row 42', E'Error: Bad row 42\\n    at f (https://x.test/assets/index-abc.js:10:5)', 'https://x.test/', 'aaaa', $1, 'forge', 'chrome', 's1', $2),
             ('window.error', 'Bad row 7', null, 'https://x.test/', 'bbbb', $3, 'home', 'safari', 's2', $4)`, [visit(1), at(1, 9), visit(2), at(1, 10)]);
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
    await event('old_event', { mark: 'with' }, { ago: 120, version: 'old' });
    await event('old_event', { mark: 'without' }, { ago: 121, version: 'old' });
    await event('old_event', { mark: 'young' }, { ago: 90, version: 'old' });
    await q('select public.roll_up_usage($1)', [day(120)]);
    await q('select public.analytics_monthly_prune()');
    expect(await left()).toEqual(['without', 'young']);
    // the totals stand after their rows are gone, also when the day is asked for again
    const kept = await totals(120);
    expect(kept.length).toBeGreaterThan(0);
    await q('select public.roll_up_usage($1)', [day(120)]);
    expect(await totals(120)).toEqual(kept);
    // the night rolls the missed days up first, then deletes
    await q('select public.analytics_nightly_maintenance()');
    expect(await left()).toEqual(['young']);
    expect((await totals(121)).map((r) => r.code)).toContain('old_event');
    expect((await totals(90)).map((r) => r.code)).toContain('old_event');
  });

  it('the night rolls up the oldest missed days first and stops by the clock; the prune still runs, and the next night takes the rest', async () => {
    const [{ source }] = await q("select pg_get_functiondef('public.analytics_nightly_maintenance()'::regprocedure) as source");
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
        await q('select public.analytics_nightly_maintenance()');
        nights.push([await days(), await raw()]);
      }
      expect(nights).toEqual([[[day(130)], ['129', '60']], [[day(130), day(129)], ['60']], [[day(130), day(129), day(60)], ['60']]]);
    } finally { await db.exec('rollback'); }
  });

  it('the nightly job makes every call of 198, word for word and in its order, before the new steps', () => {
    const body = (file) => {
      const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf8');
      const start = sql.search(/^create or replace function public\.analytics_nightly_maintenance\(\)/m);
      expect(start, file).toBeGreaterThan(-1);
      const open = sql.indexOf('begin\n', start) + 'begin\n'.length;
      return sql.slice(open, sql.indexOf('\nend;\n$$;', open));
    };
    const earlier = body('198_retention_numbers.sql');
    expect(earlier.match(/perform public\.|refresh materialized view/g)).toHaveLength(7);
    expect(body('262_usage_totals.sql').startsWith(earlier)).toBe(true);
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
      expect((await report('days', { account: ['free'] })).map((r) => [r.day, r.visits])).toEqual([[day(2), 3], [day(1), 3], ['few', 1]]);
    });

    it('errors: grouped by their signature, with the visits, versions, pages, browsers, seeds and the stack', async () => {
      const [row, ...rest] = await report('errors');
      expect(rest).toEqual([]);
      expect(Object.keys(row).sort()).toEqual(['browsers', 'first_seen', 'last_seen', 'message', 'n', 'pages', 'place', 'seeds', 'signature', 'stack', 'versions', 'visits']);
      expect(row).toMatchObject({ signature: 'window.error: Bad row #', message: 'Bad row 7', place: 'index-abc.js:10:5', n: 2, visits: 2,
        versions: ['aaaa', 'bbbb'], pages: ['forge', 'home'], browsers: ['chrome', 'safari'], seeds: ['s1', 's2'] });
      expect(row.stack).toContain('at f (');
      expect(await report('errors', { device: ['desktop'] })).toMatchObject([{ signature: 'few', message: null, stack: null, seeds: [], n: 2 }]);
    });

    it('actions: tries by how they ended, the reasons, and the time of those that were done', async () => {
      expect(await report('actions')).toEqual([
        { action: 'save', tries: 4, done: 3, refused: 0, failed: 1, stopped: 0, p50_ms: 200, p95_ms: 290, reasons: [{ reason: 'offline', n: 1 }] },
        { action: 'share', tries: 1, done: 1, refused: 0, failed: 0, stopped: 0, p50_ms: null, p95_ms: null, reasons: [] },
      ]);
      expect(await report('actions', { version: 'aaaa' })).toMatchObject([{ action: 'save', tries: 4, reasons: [{ reason: 'few', n: 1 }] }]);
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
      expect((await report('forged')).filter((r) => r.field !== 'crisis')).toEqual([{ field: 'culture', value: 'norse', n: 3 }, { field: 'size', value: 'high_town', n: 3 }]);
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
      expect(await report('forged', { account: ['free'] })).toContainEqual({ field: 'few', value: 'few', n: 4 });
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
      expect(rest).toEqual([{ tool: 'few', act: null, part: null, n: 2, visits: 2 }]);
      expect(await report('forged', { device: ['phone'] })).toEqual([]);
      expect((await report('versions', { device: ['desktop', 'phone'] })).map((r) => r.version).sort()).toEqual(['aaaa', 'few']);
    });

    it('road, returns and versions', async () => {
      expect(await report('road')).toEqual([{ step: 'visit', visits: 8 }, { step: 'forged', visits: 3 }, { step: 'saved', visits: 3 },
        { step: 'shared', visits: 1 }, { step: 'came_back', visits: 4 }]);
      expect(await report('road', { account: ['free'] })).toEqual([{ step: 'visit', visits: 7 }, { step: 'forged', visits: 3 }, { step: 'saved', visits: 3 },
        { step: 'came_back', visits: 4 }, { step: 'few', visits: 0 }]);
      expect(await report('returns')).toEqual([
        { cohort: day(2), people: 3, day1: 3, day7: null, day30: null },
        { cohort: day(1), people: 1, day1: null, day7: null, day30: null },
      ]);
      expect(await report('versions')).toEqual([{ version: 'bbbb', first_seen: day(1), visits: 1 }, { version: 'aaaa', first_seen: day(2), visits: 7 }]);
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

    it('a range with nothing in it answers an empty list for every report, and an unknown name is refused', async () => {
      for (const name of ['headline', 'days', 'errors', 'actions', 'speed', 'tools', 'pages', 'road', 'forged', 'returns', 'ai', 'versions', 'lost']) {
        expect(await report(name, {}, at(60, 0), at(59, 0)), name).toEqual([]);
      }
      await expect(report('something')).rejects.toThrow('unknown report');
    });
  });

  it('the admin call knows the fourteen names the function answers to, and no other', () => {
    const edge = readFileSync(join(MIGRATIONS_DIR, '../functions/admin-actions/index.ts'), 'utf8');
    const sql = readFileSync(join(MIGRATIONS_DIR, '262_usage_totals.sql'), 'utf8');
    const list = /const USAGE_REPORTS[^[]*\[([^\]]*)\]/.exec(edge)[1].match(/[a-z]+/g);
    expect(list).toHaveLength(14);
    expect([...sql.matchAll(/if p_report = '([a-z]+)' then/g)].map((m) => m[1]).sort()).toEqual([...list].sort());
  });

  it('the server\'s role alone may call the functions or read the two tables', async () => {
    for (const fn of NEW_FUNCTIONS) {
      const [may] = await q(`select has_function_privilege('anon', $1, 'execute') as anon, has_function_privilege('authenticated', $1, 'execute') as user,
        has_function_privilege('service_role', $1, 'execute') as server`, [`public.${fn}`]);
      expect(may, fn).toEqual({ anon: false, user: false, server: true });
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
