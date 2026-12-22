/**
 * theCounts.pglite.test.js: migration 250, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js).
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const DAY = '2026-06-01';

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
