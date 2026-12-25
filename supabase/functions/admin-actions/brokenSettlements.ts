/**
 * brokenSettlements.ts: the last reports of a settlement that broke, for "Broken settlements" on the staff page (get_client_error_dashboard).
 *
 * The reports are the rows of public.client_error_events (081, 262) whose kind begins with 'dossier.' (src/lib/reportKinds.js), the newest of
 * each fault, at most fifty, by the named columns alone. Beside a forge stand its settings: what the event of the SAME VISIT nearest to the report said of them, by the
 * fields below alone, each a code (src/lib/forgedValues.js :: saidOfSettings). A report without a visit has none. Only reads.
 */

/** The most settlements one answer holds. */
export const MOST = 50;
/** The reports read for them: one lasting fault sends a report at every load of the site, and would push the others out of the fifty. */
export const READ = 500;
const HOUR = 3_600_000;
/** How far from its report the event of a forge may lie. */
const NEAR = 10 * 60_000;

/** The fields of an event that are settings. */
export const SETTINGS = [
  'tier', 'culture', 'terrainType', 'tradeRouteAccess', 'monsterThreat', 'magicLevel', 'age', 'content', 'neighbour', 'resources', 'crises', 'chosen',
  'config_archetype', 'last_step', 'error_kind',
];

type Row = Record<string, unknown>;
// The one shape of the client this reads by; the service client and a test's stub both have it.
// deno-lint-ignore no-explicit-any
type Client = { from: (table: string) => any };

const at = (row: Row) => new Date(String(row.created_at)).getTime();
const code = (v: unknown) => typeof v === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(v);

/** The settings an event told, codes alone. */
function settingsOf(event: Row | undefined): Row | null {
  const props = (event?.props ?? {}) as Row;
  const said = Object.fromEntries(SETTINGS.map((key) => [key, Array.isArray(props[key]) ? (props[key] as unknown[]).filter(code) : props[key]])
    .filter(([, v]) => code(v) || (Array.isArray(v) && v.length > 0)));
  return Object.keys(said).length ? said : null;
}

/** Whether this report's forge told of itself by this event: one that failed, or one that was forged and is not whole. */
const FORGED = new Set(['dossier.forge.record', 'dossier.forge.check']);
const eventOf = (kind: string) => (FORGED.has(kind) ? 'generation_completed' : 'generation_failed');

/** One fault of one settlement: its kind and its seed; without a seed its kind, its message and its address. */
const oneOf = (row: Row) => JSON.stringify(row.seed ? [row.kind, row.seed] : [row.kind, null, row.message, row.url]);

/**
 * The newest report of each fault of each settlement, newest first, and how many settlements broke in the last hour: one known by its seed counts once,
 * whatever broke in it; the reports without a seed count once for each fault.
 */
export async function readBrokenSettlements(client: Client, now = Date.now()): Promise<{ broken: Row[]; lastHour: number }> {
  const { data, error } = await client.from('client_error_events')
    .select('id, created_at, kind, message, seed, release, page, url, browser, session_id')
    .like('kind', 'dossier.%').order('created_at', { ascending: false }).limit(READ);
  if (error) throw error;
  const all = (data ?? []) as Row[];
  const seen = new Set<string>();
  const rows = all.filter((row) => !seen.has(oneOf(row)) && seen.add(oneOf(row))).slice(0, MOST);
  const forged = rows.filter((row) => String(row.kind).startsWith('dossier.forge.') && row.session_id);
  let events: Row[] = [];
  if (forged.length) {
    const told = await client.from('analytics_events')
      .select('event, session_id, created_at, props')
      .in('event', ['generation_failed', 'generation_completed'])
      .in('session_id', [...new Set(forged.map((row) => row.session_id))])
      .gte('created_at', new Date(Math.min(...forged.map(at)) - NEAR).toISOString())
      .order('created_at', { ascending: false }).limit(500);
    // the reports stand without their settings where these cannot be read
    events = told.error ? [] : (told.data ?? []) as Row[];
  }
  const nearest = (row: Row) => events
    .filter((event) => event.session_id === row.session_id && event.event === eventOf(String(row.kind)) && Math.abs(at(event) - at(row)) <= NEAR)
    .sort((a, b) => Math.abs(at(a) - at(row)) - Math.abs(at(b) - at(row)))[0];
  const broken = rows.map((row) => ({
    id: row.id, time: row.created_at, kind: row.kind, message: row.message, seed: row.seed ?? null, version: row.release ?? null,
    page: row.page ?? null, address: row.url ?? null, browser: row.browser ?? null,
    settings: forged.includes(row) ? settingsOf(nearest(row)) : null,
  }));
  const recent = all.filter((row) => now - at(row) <= HOUR);
  return { broken, lastHour: new Set(recent.map((row) => row.seed ?? oneOf(row))).size };
}
