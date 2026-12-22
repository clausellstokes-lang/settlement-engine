/**
 * theCounts.pglite.test.js: migration 250, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js).
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const DAY = '2026-06-01';
const ANNA = '25000000-0000-4000-8000-000000000001';

let chain;
let db;
let seq = 0;

const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const event = async (name, props, day = DAY) => {
  seq += 1;
  await q(`insert into public.analytics_events (event, props, consent_tier, batch_id, seq, created_at) values ($1, $2::jsonb, 'product', gen_random_uuid(), $3, $4::date + interval '10 hours')`, [name, JSON.stringify(props), seq, day]);
};
/** What a prop may hold beside its own word or number: nothing, null, each other type, and long ones. */
const SHAPES = [undefined, null, '', 'unknown', 'none', 'false', 'many', '12 or so', 'NaN', 'Infinity', '-', '1e3', '.5', true, false, 0, -2, 7.25, 1e300, [], [null], ['a', 'a', null, 3], {}, { a: 1 },
  Array.from({ length: 40 }, (_, i) => `${i}-${Math.sin(i + 1)}-${Math.cos(i + 1)}-${Math.tan(i + 1)}`)];

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`insert into auth.users (id, email) values ('${ANNA}', 'member@example.test');`);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });
beforeEach(async () => { await db.exec("begin; set local timezone = 'UTC'"); });
afterEach(async () => { await db.exec('rollback'); });

describe('the chain with 250', () => {
  it('replays; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('250_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });
});

describe("the night's count", () => {
  const night = async () => Number((await q('select public.rollup_analytics_v2_daily($1) as n', [DAY]))[0].n);
  const counted = async (metric) => (await q('select dims, value::int as n from public.analytics_daily_rollups where day = $1 and metric = $2 order by dims::text', [DAY, metric])).map((r) => [r.dims, r.n]);

  it('puts an event without a word beside those that hold the word it is written with', async () => {
    for (const props of [{}, { config_archetype: 'unknown', tier: 'unknown', is_regeneration: false }, { config_archetype: 'martial', tier: 'town', is_regeneration: true }]) await event('generation_completed', props);
    for (const props of [{}, { sim_config: { preset_id: 'none' } }, { sim_config: { preset_id: 'siege', flags_on: ['seasons'] }, movers_active: ['caravans'] }]) await event('world_pulse_advanced', props);
    for (const props of [{}, { topology_class: 'unknown' }, { topology_class: 'hub', settlement_count_band: '5_9' }]) await event('world_canonized', props);
    for (const props of [{}, { proposal_type: 'unknown' }, { proposal_type: 'war' }]) await event('world_pulse_proposal_applied', props);
    await event('world_pulse_proposal_dismissed', { proposal_type: 'war' });
    for (let run = 0; run < 2; run += 1) {
      expect(await night()).toBe(13);
      expect(await counted('construction_archetype')).toEqual([[{ tier: 'town', archetype: 'martial' }, 1], [{ tier: 'unknown', archetype: 'unknown' }, 2]]);
      expect(await counted('construction_mode')).toEqual([[{ is_regeneration: 'false' }, 2], [{ is_regeneration: 'true' }, 1]]);
      expect(await counted('realm_preset_adoption')).toEqual([[{ preset_id: 'none' }, 2], [{ preset_id: 'siege' }, 1]]);
      expect(await counted('realm_flag_adoption')).toEqual([[{ flag: 'seasons' }, 1]]);
      expect(await counted('realm_topology')).toEqual([[{ topology_class: 'hub', settlement_count_band: '5_9' }, 1], [{ topology_class: 'unknown', settlement_count_band: 'unknown' }, 2]]);
      expect(await counted('approval_decision')).toEqual([[{ decision: 'applied', proposal_type: 'unknown' }, 2], [{ decision: 'applied', proposal_type: 'war' }, 1], [{ decision: 'dismissed', proposal_type: 'war' }, 1]]);
      expect(await counted('tuning_mover_adoption')).toEqual([[{ mover: 'caravans' }, 1]]);
    }
  });

  it('finishes whatever an event holds, and counts every event once', async () => {
    for (const shape of SHAPES) {
      await event('generation_completed', { config_archetype: shape, tier: shape, is_regeneration: shape });
      await event('world_pulse_advanced', { sim_config: { preset_id: shape, flags_on: shape }, movers_active: shape });
      await event('world_pulse_advanced', { sim_config: shape });
      await event('world_canonized', { topology_class: shape, settlement_count_band: shape });
      await event('world_pulse_proposal_applied', { proposal_type: shape });
    }
    let at = 7;
    const long = Array.from({ length: 7000 }, () => { at = (at * 48271) % 2147483647; return String.fromCharCode(48 + (at % 75)); }).join('');
    for (const [name, props] of [['generation_completed', { tier: long }], ['world_pulse_advanced', { sim_config: { preset_id: long } }], ['world_pulse_advanced', { sim_config: { flags_on: [long] } }],
      ['world_pulse_advanced', { movers_active: [long] }], ['world_canonized', { topology_class: long }], ['world_pulse_proposal_applied', { proposal_type: long }]]) await event(name, props);
    expect(await night()).toBeGreaterThan(20);
    const total = async (metric) => (await counted(metric)).reduce((sum, [, n]) => sum + n, 0);
    for (const metric of ['construction_archetype', 'construction_mode', 'realm_topology', 'approval_decision']) expect(await total(metric), metric).toBe(SHAPES.length + 1);
    expect(await total('realm_preset_adoption')).toBe(2 * SHAPES.length + 3);
  });
});

const trend = async (metric) => Number((await q("select value from public.report_trend($1, 'day', $2, $2)", [metric, DAY]))[0].value);
const summary = async () => Object.fromEntries((await q('select metric, current_value, prior_value from public.report_summary($1, $1)', [DAY])).map((r) => [r.metric, r.current_value === null ? null : Number(r.current_value)]));

describe('the trend reports', () => {
  const COUNTS = ['institution_count', 'npc_count', 'faction_count', 'condition_count', 'stressor_count'];
  it('average the numbers, whatever else an event holds in their place', async () => {
    for (const n of [4, 7, '10']) await event('generation_completed', Object.fromEntries(COUNTS.map((c) => [c, n])));
    for (const word of [undefined, null, '', 'many', '12 or so', 'NaN', 'Infinity', '-', true, [], {}]) await event('generation_completed', Object.fromEntries(COUNTS.map((c) => [c, word])));
    for (const count of COUNTS) expect(await trend(`avg_${count}`), count).toBe(7);
    expect(await summary()).toMatchObject({ generations: 14, avg_institutions: 7, avg_npcs: 7, avg_factions: 7 });
    for (const shape of SHAPES.slice(0, -1)) await event('generation_completed', Object.fromEntries(COUNTS.map((c) => [c, shape])));
    for (const count of COUNTS) expect(await trend(`avg_${count}`), count).toBeGreaterThan(0);
    expect((await summary()).generations).toBe(13 + SHAPES.length);
  });

  it('add up what spreads, whatever else an event holds in its place', async () => {
    const KEYS = ['impact_count', 'direct_impact_count', 'wave_impact_count', 'wave_depth_max'];
    for (const n of [3, 5]) await event('regional_propagation_applied', { trigger_genesis: 'edit', ...Object.fromEntries(KEYS.map((k) => [k, n])) });
    for (const word of ['many', '', null, true, {}]) await event('regional_propagation_applied', { trigger_genesis: 'edit', ...Object.fromEntries(KEYS.map((k) => [k, word])) });
    const [row] = await q('select * from public.report_regional_propagation($1, $1)', [DAY]);
    expect(Object.values(row).map((v, i) => (i ? Number(v) : v))).toEqual(['edit', 7, 8, 8, 8, 5]);
  });
});

describe('what a count names', () => {
  it('the saves are the settlements put in the Library that day', async () => {
    await db.exec('set local session_replication_role = replica');
    await q(`insert into public.settlements (user_id, name, tier, data, created_at) select $1, 'town', 'village', '{}', d from unnest(array['${DAY} 01:00Z', '${DAY} 23:00Z', '2026-05-31 12:00Z', '2026-06-02 00:00Z']::timestamptz[]) d`, [ANNA]);
    await db.exec('set local session_replication_role = origin');
    expect(await trend('saves')).toBe(2);
    expect((await q('select current_value::int as c, prior_value::int as p from public.report_summary($1, $1) where metric = $2', [DAY, 'saves']))[0]).toEqual({ c: 2, p: 1 });
  });

  it("a day's credit spends are the ledger's, on a day with events and on a day without", async () => {
    await event('ai_generation_started', {});
    await event('ai_generation_completed', {}, '2026-06-03');
    await db.exec('set local session_replication_role = replica');
    await q(`insert into public.credit_ledger (user_id, kind, amount, source, created_at) select $1, k, 1, 'test', d::timestamptz from (values ('spend', '${DAY} 01:00Z'), ('spend', '${DAY} 02:00Z'), ('grant', '${DAY} 03:00Z'), ('spend', '2026-06-02 01:00Z')) v(k, d)`, [ANNA]);
    await db.exec('set local session_replication_role = origin');
    expect((await q("select to_char(day, 'YYYY-MM-DD') as day, ai_started::int, ai_completed::int, ai_failed::int, credit_spends::int from public.report_ai_usage($1, '2026-06-04')", [DAY])).map((r) => Object.values(r)))
      .toEqual([[DAY, 1, 0, 0, 2], ['2026-06-02', 0, 0, 0, 1], ['2026-06-03', 0, 1, 0, 0]]);
    for (const role of ['anon', 'authenticated']) {
      await db.exec(`savepoint one; set local role ${role}`);
      await expect(q('select 1 from public.v_ai_usage'), role).rejects.toThrow(/permission denied/);
      await db.exec('rollback to savepoint one');
    }
  });
});

describe('a limit in the settings', () => {
  const read = async (window, limit) => {
    await q(`insert into public.system_config (key, value) values ('ai_user_rate_limit', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify({ window_seconds: window, per_user_limit: limit })]);
    const [{ r }] = await q('select public.consume_ai_generate_rate_limit($1) as r', [ANNA]);
    return [r.window_seconds, r.limit, r.allowed];
  };
  it('is read whatever its size, and as before where it is a number of the usual size or no number', async () => {
    expect(await read(3600, 5)).toEqual([3600, 5, true]);
    expect(await read('3600', '2147483647')).toEqual([3600, 2147483647, true]);
    expect(await read(3600, 2147483648)).toEqual([3600, 2147483647, true]);
    expect(await read('99999999999999999999', '99999999999999999999')).toEqual([2147483647, 2147483647, true]);
    expect(await read('soon', -4)).toEqual([86400, 60, true]);
    expect(await read(0, 0)).toEqual([86400, 60, true]);
  });
});
