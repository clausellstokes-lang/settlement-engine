/**
 * forge-sample/usage.mjs: what the site would have sent of a run, taken through the server's own check of an event into the whole chain of
 * migrations on a database of its own, rolled up and read by the site's reports, and held against the tool's own counts of what it did.
 *   node scripts/forge-sample/usage.mjs --in DIR (written by run.mjs --events) --report report.json --out usage.json
 * Nothing leaves this machine. Three doors stand open for it: the count of requests of one address, the clock between two requests, and the
 * day of each visit, which is spread over the days before today, since a day is only rolled up when it is over.
 */
import { createReadStream, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const value = (/** @type {string} */ name) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? '' : process.argv[i + 1]; };
const root = resolve(fileURLToPath(new URL('../..', import.meta.url))); process.chdir(root);
const DAYS = 20; const say = console.log.bind(console); const began = Date.now(); const took = () => `${Math.round((Date.now() - began) / 1000)} s`; const realNow = Date.now.bind(Date);
/** @type {any} */ (globalThis).Deno = { env: { get: (/** @type {string} */ k) => ({ SUPABASE_URL: 'http://here', SUPABASE_SERVICE_ROLE_KEY: 'here', ANALYTICS_HASH_PEPPER: 'here' })[k] } };

/** The server's own function, its two far imports stood in for. */
async function serverDoor() {
  const out = join(mkdtempSync(join(tmpdir(), 'forge-sample-')), 'ingest.mjs');
  await build({ entryPoints: [join(root, 'supabase/functions/ingest-events/index.ts')], bundle: true, format: 'esm', platform: 'neutral', target: 'node22', outfile: out, logLevel: 'error',
    plugins: [{ name: 'far', setup(b) { b.onResolve({ filter: /^https:/ }, (a) => ({ path: a.path, namespace: 'far' })); b.onLoad({ filter: /.*/, namespace: 'far' }, () => ({ contents: 'export const serve = () => {}; export const createClient = () => { throw new Error("no far database"); };' })); } }] });
  return import(pathToFileURL(out).href);
}
/** The few calls the function makes of its database client, on this one. @param {any} db */
function client(db) {
  const answer = async (/** @type {() => Promise<any>} */ f) => { try { return { data: await f(), error: null }; } catch (e) { return { data: null, error: { message: /** @type {any} */ (e).message, code: /** @type {any} */ (e).code } }; } };
  const put = (/** @type {string} */ table, /** @type {any[]} */ rows, end = '') => { const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))].map((c) => `"${c}"`).join(', '); return db.query(`insert into public.${table}(${cols}) select ${cols} from jsonb_populate_recordset(null::public.${table}, $1::jsonb)${end}`, [JSON.stringify(rows)]); };
  return {
    auth: { getUser: async () => ({ data: { user: null } }) },
    rpc: (/** @type {string} */ name, /** @type {any} */ args = {}) => (name === 'ingest_check_rate' ? Promise.resolve({ data: true, error: null })
      : answer(async () => (await db.query(`select public.${name}(${Object.keys(args).map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`, Object.values(args))).rows[0]?.r)),
    from: (/** @type {string} */ table) => ({
      upsert: (/** @type {any[]} */ rows, /** @type {any} */ o) => answer(() => put(table, rows, ` on conflict (${o.onConflict}) do nothing`)),
      insert: (/** @type {any} */ row) => answer(() => put(table, [row].flat())),
      select: (/** @type {string} */ what) => ({ eq: (/** @type {string} */ col, /** @type {any} */ v) => ({ maybeSingle: () => answer(async () => (await db.query(`select ${what} from public.${table} where ${col} = $1`, [v])).rows[0] ?? null) }) }),
    }),
  };
}

const { bootHostedChain } = await import(pathToFileURL(join(root, 'tests/security/hostedDefaultHarness.js')).href);
const [{ db, failures }, door] = await Promise.all([bootHostedChain(), serverDoor()]); say(`the chain stands, ${took()}, ${failures.filter((/** @type {any} */ f) => !/pg_cron/.test(f.err)).length} statements failed`);
door.__setSupabaseFactory(() => client(db)); console.log = () => {}; console.error = () => {}; console.warn = () => {};

const uuid = (/** @type {number} */ n) => `00000000-0000-4000-8000-b${String(n).padStart(11, '0')}`;
let clock = realNow(); Date.now = () => clock; const sent = { asked: 0, stored: 0, refused: /** @type {Record<string, number>} */ ({}), requests: 0, unanswered: 0 }; let batch = 0; let rows = 0;
async function visit(/** @type {number} */ row, /** @type {any[]} */ events) {
  for (let i = 0; i < events.length; i += 50) {
    clock += 61_000; batch += 1; const part = events.slice(i, i + 50); sent.asked += part.length; sent.requests += 1;
    const res = await door.handleIngestEvents(new Request('http://here/ingest-events', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://settlementforge.com', 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', 'x-forwarded-for': '203.0.113.7' },
      body: JSON.stringify({ deviceToken: `sample-${row}`, sessionId: uuid(row), batchId: `00000000-0000-4000-8000-c${String(batch).padStart(11, '0')}`, consent: 'product', corpus: 'production', device: 'desktop', account: 'cartographer', browser: 'chrome', appVersion: 'aaaaaaaaaa', events: part.map((e, k) => ({ event: e.event, props: e.props, ts: clock, seq: i + k + 1 })) }) }));
    if (res.status !== 202) { sent.unanswered += 1; sent.refused[`status ${res.status}`] = (sent.refused[`status ${res.status}`] || 0) + part.length; continue; }
    const told = await res.json(); sent.stored += told.accepted.events; for (const r of told.rejected) sent.refused[r.reason] = (sent.refused[r.reason] || 0) + 1;
  }
}
for (const f of readdirSync(value('in')).filter((x) => /^events-.*\.jsonl$/.test(x)).sort()) {
  let row = -1; let held = /** @type {any[]} */ ([]);
  for await (const line of createInterface({ input: createReadStream(join(value('in'), f)) })) { if (!line) continue; const e = JSON.parse(line); if (e.row !== row) { if (held.length) { await visit(row, held); rows += 1; } row = e.row; held = []; } held.push(e); }
  if (held.length) { await visit(row, held); rows += 1; }
}
Date.now = realNow; say(`${rows} visits, ${sent.stored} of ${sent.asked} events stored, ${took()}`);
const today = new Date(new Date().toISOString().slice(0, 10)).getTime(); const day = (/** @type {number} */ ago) => new Date(today - ago * 864e5).toISOString();
await db.query('update public.analytics_events set created_at = $1::timestamptz - make_interval(days => 1 + (right(session_id::text, 9)::bigint % $2)::int) + interval \'1 hour\'', [day(0), DAYS]);
for (let ago = DAYS; ago >= 1; ago -= 1) await db.query('select public.roll_up_usage($1::date)', [day(ago).slice(0, 10)]);
say(`rolled up, ${took()}`);
const report = async (/** @type {string} */ name, filter = {}) => (await db.query('select public.report_usage($1, $2, $3, $4::jsonb) as r', [name, day(DAYS + 2), day(-1), JSON.stringify(filter)])).rows[0].r ?? [];

// what the tool did, by its own count, beside what each report says of it
const did = /** @type {Record<string, number>} */ (JSON.parse(readFileSync(value('report'), 'utf8')).counts); const own = (/** @type {string} */ k) => did[`did|${k}`] || 0;
const under = (/** @type {string} */ k) => Object.entries(did).filter(([n]) => n.startsWith(`did|${k}`)).reduce((n, [, v]) => n + v, 0);
const lines = /** @type {any[]} */ ([]); const who = (/** @type {string} */ k) => did[`who|${k}`] || 0;
/** One figure of the tool beside what a report says of it; `cause` where the report means it so. */
const hold = (/** @type {string} */ where, /** @type {string} */ what, /** @type {number} */ tool, /** @type {number} */ said, cause = '') => lines.push({ report: where, what, tool, said, same: tool === said, ...(tool === said || !cause ? {} : { cause }) });
const all = /** @type {Record<string, any>} */ ({}); for (const name of ['headline', 'days', 'errors', 'actions', 'speed', 'tools', 'pages', 'road', 'forged', 'chosen', 'suggestions', 'picks', 'returns', 'ai', 'jobs', 'versions', 'lost']) { try { all[name] = await report(name); } catch (e) { all[name] = { fault: /** @type {Error} */ (e).message }; } }
all.combos = await report('combos', { fields: ['size', 'culture'] }); all['pairs of what is chosen'] = await report('combos', { fields: ['size', 'culture'], way: 'chosen' });
const [head = {}] = all.headline; hold('headline', 'forged', own('forged'), head.forged); hold('headline', 'saved', own('saved'), head.saved); hold('headline', 'visits', rows, head.visits); hold('headline', 'people', rows, head.people);
hold('days', 'forged', own('forged'), all.days.reduce((/** @type {number} */ n, /** @type {any} */ d) => n + d.forged, 0));
const act = (/** @type {string} */ a) => all.actions.find((/** @type {any} */ x) => x.code === a || x.action === a) ?? {};
hold('actions', 'forge, done', own('forged'), act('forge').done ?? 0); hold('actions', 'save, done', own('saved'), act('save').done ?? 0); hold('actions', 'a change, saved', own('saved a change'), act('save_changes').done ?? 0); hold('actions', 'a change, refused', under('refused a change'), act('save_changes').refused ?? 0);
hold('actions', 'a section dealt again', own('re-rolled a section'), act('reroll').done ?? act('regenerate').done ?? act('re_roll').done ?? 0);
const step = (/** @type {string} */ s) => all.road.find((/** @type {any} */ x) => x.code === s || x.step === s)?.visits ?? 0; hold('road', 'visits that forged', rows, step('forged'));
const FOLDED = 'folded: fewer than three people'; const OTHER = 'said as other';
for (const name of ['forged', 'chosen']) {
  const said = new Map(); for (const r of all[name]) said.set(`${r.field ?? r.code}|${r.value}`, (said.get(`${r.field ?? r.code}|${r.value}`) || 0) + r.n);
  for (const [k, n] of Object.entries(did).filter(([x]) => x.startsWith(`did|${name}|`))) { const at = k.slice(5 + name.length); const got = said.get(at) ?? 0; said.delete(at);
    const laid = name === 'chosen' ? own(`laid by a character|${at}`) : 0; hold(name, at.replace('|', ': '), n, got, !got && who(`${name}|${at}`) < 3 ? FOLDED : laid && got > n ? 'a ready-made character lays it on the page' : ''); }
  for (const [k, n] of said) if (n) hold(name, k.replace('|', ': '), 0, n, /^priorities/.test(k) ? 'the tool does not name the leaning of the sliders' : '');
}
for (const kind of ['institution', 'good', 'crisis', 'government', 'ruler']) for (const way of ['added', 'removed']) {
  const said = new Map(all.picks.filter((/** @type {any} */ r) => (r.kind ?? r.code) === kind).map((/** @type {any} */ r) => [r.name, r[way] ?? 0])); const other = said.get('other') ?? 0; said.delete('other'); let unsaid = 0;
  for (const [k, n] of Object.entries(did).filter(([x]) => x.startsWith(`did|pick|${kind}|${way}|`))) { const name = k.slice(`did|pick|${kind}|${way}|`.length); const got = said.get(name) ?? 0; said.delete(name); if (!got) unsaid += n; hold('picks', `${kind}, ${way}, ${name}`, n, got, got ? '' : who(k.slice(4)) < 3 ? FOLDED : other ? OTHER : 'below the two hundredth line'); }
  for (const [name, n] of said) if (n) hold('picks', `${kind}, ${way}, ${name}`, 0, n);
  if (other) hold('picks', `${kind}, ${way}, other`, unsaid, other, 'what is not shown by its name, folded names among it');
}
hold('suggestions', 'a field with ready lines, left by Save', Object.entries(did).filter(([k]) => /^did\|ready lines/.test(k)).reduce((n, [, v]) => n + v, 0), all.suggestions.reduce((/** @type {number} */ n, /** @type {any} */ r) => n + (r.offered || 0), 0));
writeFileSync(value('out'), JSON.stringify({ rows, sent, lines, reports: all }, null, 1));
say(`${lines.filter((l) => l.same).length} figures the same, ${lines.filter((l) => l.cause).length} apart by a known cause, ${lines.filter((l) => !l.same && !l.cause).length} apart, ${took()}`); process.exit(0);
