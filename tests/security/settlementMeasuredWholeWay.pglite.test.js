/**
 * settlementMeasuredWholeWay.pglite.test.js: HOW A SETTLEMENT STANDS, THE WHOLE WAY ONCE. Sixty settlements of the forge are measured by the
 * helper the site calls, their events go through the ingest function as it stands (its contract is the source that its built copy is made
 * from), into the tables of the whole chain, through usage_rows, the day's totals and the report; and each figure is held against a plain count
 * of the sixty, with and without a size, a crisis and a moment. What fewer than three people stand behind is in the row "few" alone.
 */
import { join, resolve } from 'node:path';
import { build } from 'esbuild';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

const sent = vi.hoisted(() => ({ events: [] }));
vi.mock('../../src/lib/analytics.js', async (importOriginal) => ({ ...(await importOriginal()), track: (event, props) => { sent.events.push({ event, props }); } }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { CRISIS_KINDS } from '../../src/domain/facts/crisisKind.js';
import { EVENTS_REV } from '../../src/lib/analyticsEvents.js';
import { balanceOf, measured } from '../../src/lib/balanceCodes.js';
import { BALANCE_VALUES, FORGED_VALUES } from '../../src/lib/forgedValues.js';
import { forgedTown } from '../helpers/forgedForPrices.js';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const ROOT = resolve(__dirname, '../..');
const DAY = 864e5;
const TODAY = Math.floor(Date.now() / DAY) * DAY;
const at = (ago) => new Date(TODAY - ago * DAY).toISOString();
const day = (ago) => at(ago).slice(0, 10);

/** The ingest function, with its two remote imports stood in for and the event contract read from its source. */
async function ingestFunction() {
  const out = await build({
    entryPoints: [join(ROOT, 'supabase/functions/ingest-events/index.ts')], bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent',
    plugins: [{ name: 'here', setup(b) {
      b.onResolve({ filter: /^https:/ }, ({ path }) => ({ path, namespace: 'remote' }));
      b.onLoad({ filter: /.*/, namespace: 'remote' }, () => ({ contents: 'export const serve = () => {}; export const createClient = () => { throw new Error("no server here"); };' }));
      b.onResolve({ filter: /analyticsEventsBundle\.js$/ }, () => ({ path: join(ROOT, 'src/lib/analyticsEvents.js') }));
    } }],
  });
  return import(/* @vite-ignore */ `data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
}

/** The few calls the function makes of its server's client, answered by the real tables. */
function clientOf(db) {
  const asked = async (sql, params) => { try { return { data: (await db.query(sql, params)).rows, error: null }; } catch (e) { return { data: null, error: { message: e.message, code: e.code } }; } };
  const put = (table, row, more = '') => {
    const keys = Object.keys(row);
    const value = (v) => (v && typeof v === 'object' ? JSON.stringify(v) : v);
    return asked(`insert into public.${table}(${keys.join(', ')}) values (${keys.map((_, i) => `$${i + 1}`).join(', ')}) ${more}`, keys.map((k) => value(row[k])));
  };
  return {
    rpc: async (name, args) => {
      const keys = Object.keys(args);
      const { data, error } = await asked(`select public.${name}(${keys.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`, keys.map((k) => args[k]));
      return { data: data?.[0]?.r, error };
    },
    from: (table) => ({
      select: (column) => ({ eq: (key, value) => ({ maybeSingle: async () => { const { data, error } = await asked(`select ${column} from public.${table} where ${key} = $1`, [value]); return { data: data?.[0] ?? null, error }; } }) }),
      insert: (row) => put(table, row),
      upsert: async (rows, { onConflict }) => {
        for (const row of rows) { const { error } = await put(table, row, `on conflict (${onConflict}) do nothing`); if (error) return { error }; }
        return { error: null };
      },
    }),
  };
}

/** Sixty measured settlements: who made each, and what was said of it. @type {{ who: number, props: Record<string, any> }[]} */
const SIXTY = [];
const PEOPLE = 5;
/** What the report must say: each field's values with how many, by a plain count; what fewer than three people made is set aside. */
function counted(ask = {}) {
  const crisisOf = ({ crises }) => (crises.length ? (crises.length > 1 ? 'several' : crises[0]) : 'none');
  const asked = SIXTY.filter(({ props }) => (!ask.size || props.size === ask.size) && (!ask.crisis || crisisOf(props) === ask.crisis) && (!ask.moment || props.moment === ask.moment));
  const all = new Map();
  for (const { who, props } of asked) {
    for (const field of Object.keys(BALANCE_VALUES)) {
      if (props[field] === undefined) continue;
      const key = `${field}/${props[field]}`;
      const held = all.get(key) ?? { n: 0, people: new Set() };
      held.n += 1; held.people.add(who); all.set(key, held);
    }
  }
  const shown = [...all].filter(([, r]) => r.people.size >= 3).map(([key, r]) => [key, r.n]);
  return { shown: Object.fromEntries(shown), few: shown.length < all.size, rows: all.size };
}

describe('sixty settlements from the forge to the report', () => {
  let db;
  const q = async (sql, params = []) => (await db.query(sql, params)).rows;
  const report = async (ask, from, to) => {
    const rows = (await q("select public.report_usage('balance', $1, $2, $3::jsonb) as r", [from, to, JSON.stringify(ask)]))[0].r;
    return { shown: Object.fromEntries(rows.filter((r) => r.field !== 'few').map((r) => [`${r.field}/${r.value}`, r.n])), few: rows.filter((r) => r.field === 'few') };
  };
  const ASKS = [{}, { size: 'town' }, { crisis: 'none' }, { crisis: 'several' }, { size: 'city', crisis: 'none' }, { moment: 'changed' }, { size: 'metropolis', crisis: 'famine', moment: 'forged' }];

  beforeAll(async () => {
    vi.stubGlobal('Deno', { env: { get: (name) => ({ SUPABASE_URL: 'http://here', SUPABASE_SERVICE_ROLE_KEY: 'key', ANALYTICS_HASH_PEPPER: 'pepper' })[name] } });
    const [chain, ingest] = await Promise.all([bootHostedChain({ upTo: 262 }), ingestFunction()]);
    db = chain.db;
    ingest.__setSupabaseFactory(() => clientOf(db));
    const crises = [[], [], [], [], ['famine'], ['famine'], ['under_siege', 'famine'], ['plague_onset', 'indebted'], [CRISIS_KINDS[0]], [CRISIS_KINDS.at(-1)]];
    for (const [i, selectedStresses] of crises.entries()) {
      for (const [j, settType] of FORGED_VALUES.tier.entries()) {
        const town = await forgedTown(`whole-way-${i}-${settType}`, { settType, selectedStresses });
        measured((i + j) % 3 ? 'forged' : 'changed', town);
        SIXTY.push({ who: (i * 7 + j) % PEOPLE, props: sent.events.at(-1).props });
      }
    }
    for (let who = 0; who < PEOPLE; who += 1) {
      const events = SIXTY.filter((s) => s.who === who).map(({ props }, i) => ({ event: 'settlement_measured', props, seq: i + 1, ts: Date.now() }));
      const res = await ingest.handleIngestEvents(new Request('http://here/ingest-events', { method: 'POST', headers: { 'user-agent': 'Mozilla/5.0 (X11) Chrome/120', 'cf-connecting-ip': `10.0.0.${who + 1}` },
        body: JSON.stringify({ deviceToken: `device-${who}`, sessionId: `00000000-0000-4000-8000-00000000000${who}`, eventsRev: EVENTS_REV, corpus: 'production', device: 'desktop', account: 'free', browser: 'chrome', events }) }));
      expect(await res.json()).toEqual({ accepted: { events: events.length, edits: 0, snapshots: 0, pulseEffects: 0 }, rejected: [] });
    }
    // they were made yesterday, so that the day is over and can be totalled
    await q("update public.analytics_events set created_at = $1 where event = 'settlement_measured'", [new Date(TODAY - DAY / 2).toISOString()]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  afterAll(() => { vi.unstubAllGlobals(); });

  it('every one is stored, with the codes it was measured by and nothing beside them', async () => {
    expect(SIXTY).toHaveLength(60);
    const stored = (await q("select props from public.analytics_events where event = 'settlement_measured'")).map((r) => JSON.stringify(Object.entries(r.props).filter(([k]) => k !== '_vband').sort()));
    expect(stored.sort()).toEqual(SIXTY.map(({ props }) => JSON.stringify(Object.entries(props).sort())).sort());
    expect((await q('select count(distinct actor_id)::integer as n from public.analytics_events'))[0].n).toBe(PEOPLE);
  });

  it('usage_rows and the day\'s totals hold the plain count', async () => {
    const direct = {};
    for (const { props } of SIXTY) for (const field of Object.keys(BALANCE_VALUES)) if (props[field] !== undefined) direct[`${field}/${props[field]}`] = (direct[`${field}/${props[field]}`] ?? 0) + 1;
    expect(Object.keys(direct).length).toBeGreaterThan(40);
    const held = async (from) => Object.fromEntries((await q(`select code || '/' || split_part(detail, ':', 1) as key, ${from} group by 1`)).map((r) => [r.key, r.n]));
    expect(await held(`count(*)::integer as n from public.usage_rows('${at(1)}', '${at(0)}', array['balance'])`)).toEqual(direct);
    expect(await held(`sum(n)::integer as n from public.usage_day_totals('${day(1)}') where what = 'balance'`)).toEqual(direct);
    await q('select public.roll_up_usage($1)', [day(1)]);
    expect(await held("sum(n)::integer as n from public.usage_daily where what = 'balance'")).toEqual(direct);
  });

  it.each(ASKS.map((ask) => [JSON.stringify(ask), ask]))('the report says the same, asked %s', async (_, ask) => {
    const want = counted(ask);
    const got = await report(ask, at(3), at(0));
    expect(got.shown).toEqual(want.shown);
    expect(got.few).toEqual(want.few ? [{ field: 'few', value: 'few', n: null }] : []);
  });

  it('the questions asked above meet figures, folded rows, and a question that few people answer alone', () => {
    const wants = ASKS.map(counted);
    expect(wants.filter((w) => Object.keys(w.shown).length > 5).length).toBeGreaterThan(3);
    expect(wants.filter((w) => w.few).length).toBeGreaterThan(3);
    expect(wants.at(-1)).toMatchObject({ shown: {}, few: true });
  });

  it('what the site measures is what the settlement says of itself', async () => {
    const town = await forgedTown('whole-way-0-town', { settType: 'town', selectedStresses: [] });
    expect(SIXTY.find(({ props }) => props.size === 'town').props).toMatchObject(balanceOf(town));
  });
});
