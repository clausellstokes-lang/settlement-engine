#!/usr/bin/env node
/**
 * standin.mjs — ENGINE CHECK 2's stand-in for the platform (the first reader's form, rebuilt).
 *
 *   node standin.mjs --root <tree> --dist <flagged client dir> [--api-port 54321] [--web-port 4173]
 *                    [--record <file.jsonl>] [--seed <seed.json>]
 *
 * WHAT IT IS. One local HTTP server standing where the project's API would be
 * (`VITE_SUPABASE_URL=http://localhost:<api-port>` in the client's build):
 *   /functions/v1/engine-generate  → the tree's REAL `handleEngineGenerate`, loaded through the
 *                                    repository's own loader (`e2e/support/engineFunction.js`, which
 *                                    bundles `supabase/functions/engine-generate/index.ts` with its two
 *                                    URL imports stubbed), called with a recording service-role double;
 *   /functions/v1/engine-version   → the tree's REAL `handleEngineVersion`, bundled the same way;
 *   /auth/v1/*, /rest/v1/*         → a recording double of the project's auth and database (an in-memory
 *                                    table store, filters eq/neq/in/is/gt/gte/lt/lte, insert, upsert,
 *                                    update, delete, rpc), seeded from --seed;
 * and a static server of the client's build on --web-port (SPA fallback to index.html).
 *
 * WHAT STANDS IN FOR THE PLATFORM: the function's client-address header `cf-connecting-ip` is SET by this
 * server from the socket's own remote address on every function call, replacing whatever the caller sent;
 * a caller picks its address only by binding a different loopback source (127.0.0.x). It proves nothing of
 * the platform's own header handling, of real sign-in, or of the hosted database.
 *
 * THE RECORD: every function call (op, status, error code, caller address and whether a Bearer was sent),
 * every write either side asks of the database double (table, rows, filters), every rpc (name, args), is
 * appended to --record as one JSON line. The rate limiter rpc (`ingest_check_rate`) is a fixed-window
 * counter with the migration's rule (count <= max after the increment).
 *
 * CONTROL (GET, this server only): /__standin/record (the record so far), /__standin/reset-rate,
 * /__standin/clock?add=<seconds> (moves the limiter's clock), /__standin/table?name=<t>, /__standin/mark?label=<s>.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true']);
  return acc;
}, []));
const ROOT = path.resolve(args.root || '.');
const DIST = path.resolve(args.dist || path.join(ROOT, 'dist'));
const API_PORT = Number(args['api-port'] || 54321);
const WEB_PORT = Number(args['web-port'] || 4173);
const RECORD = args.record || null;

// ── the record ──────────────────────────────────────────────────────────────────────────────
const recordLines = [];
function rec(kind, data) {
  const line = { t: new Date().toISOString(), kind, ...data };
  recordLines.push(line);
  if (RECORD) fs.appendFileSync(RECORD, JSON.stringify(line) + '\n');
}

// ── the database double ─────────────────────────────────────────────────────────────────────
/** @type {Map<string, any[]>} */
const tables = new Map();
const tokens = new Map(); // access token → user
if (args.seed) {
  const seed = JSON.parse(fs.readFileSync(args.seed, 'utf8'));
  for (const [t, rows] of Object.entries(seed.tables || {})) tables.set(t, rows.map((r) => ({ ...r })));
  for (const [tok, user] of Object.entries(seed.tokens || {})) tokens.set(tok, user);
}
const table = (t) => { if (!tables.has(t)) tables.set(t, []); return tables.get(t); };

function parseFilterValue(op, raw) {
  if (op === 'in') return raw.replace(/^\(|\)$/g, '').split(',').map((s) => s.replace(/^"|"$/g, ''));
  if (op === 'is') return raw === 'null' ? null : raw === 'true' ? true : raw === 'false' ? false : raw;
  return raw;
}
function matches(row, filters) {
  return filters.every(({ col, op, val }) => {
    const v = row[col];
    const s = v == null ? v : String(v);
    switch (op) {
      case 'eq': return s === String(val);
      case 'neq': return s !== String(val);
      case 'in': return val.includes(s);
      case 'is': return val === null ? v == null : v === val;
      case 'gt': return s != null && s > val;
      case 'gte': return s != null && s >= val;
      case 'lt': return s != null && s < val;
      case 'lte': return s != null && s <= val;
      default: return true; // a filter this double does not read passes
    }
  });
}
function upsertRows(t, rows, onConflict) {
  const keys = (onConflict || 'id').split(',');
  const out = [];
  for (const r of rows) {
    const found = table(t).find((x) => keys.every((k) => x[k] != null && String(x[k]) === String(r[k])));
    if (found) { Object.assign(found, r, { updated_at: new Date().toISOString() }); out.push(found); }
    else out.push(insertRow(t, r));
  }
  return out;
}
function insertRow(t, r) {
  const row = { id: r.id ?? crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...r };
  table(t).push(row);
  return row;
}

// ── the rate limiter (migration 036's rule) ─────────────────────────────────────────────────
let clockOffsetSec = 0;
/** One injected fault at the platform's place (the next matching call), or null. */
let fault = null;
const counts = new Map();
function ingestCheckRate({ p_key, p_max, p_window_seconds }) {
  const now = Math.floor(Date.now() / 1000) + clockOffsetSec;
  const k = `${p_key}|${Math.floor(now / p_window_seconds)}`;
  const n = (counts.get(k) || 0) + 1;
  counts.set(k, n);
  return n <= p_max;
}

// ── the function's service-role double (its shape: index.ts :: EngineAdmin) ─────────────────
function builder(t, side) {
  const st = { t, filters: [], op: 'select', rows: null, patch: null, onConflict: null, single: false, maybe: false };
  const q = {
    select() { return q; },
    eq(col, val) { st.filters.push({ col, op: 'eq', val }); return q; },
    neq(col, val) { st.filters.push({ col, op: 'neq', val }); return q; },
    in(col, val) { st.filters.push({ col, op: 'in', val: val.map(String) }); return q; },
    is(col, val) { st.filters.push({ col, op: 'is', val }); return q; },
    order() { return q; }, limit() { return q; },
    insert(rows) { st.op = 'insert'; st.rows = Array.isArray(rows) ? rows : [rows]; return q; },
    upsert(rows, opts) { st.op = 'upsert'; st.rows = Array.isArray(rows) ? rows : [rows]; st.onConflict = opts?.onConflict; return q; },
    update(patch) { st.op = 'update'; st.patch = patch; return q; },
    delete() { st.op = 'delete'; return q; },
    single() { st.single = true; return q; },
    maybeSingle() { st.maybe = true; return q; },
    then(res, rej) { return Promise.resolve().then(() => run(st, side)).then(res, rej); },
  };
  return q;
}
function run(st, side) {
  if (st.op === 'select') {
    const rows = table(st.t).filter((r) => matches(r, st.filters));
    rec('db.read', { side, table: st.t, filters: st.filters, n: rows.length });
    if (st.single || st.maybe) return { data: rows[0] ?? null, error: st.single && !rows[0] ? { message: 'no rows' } : null };
    return { data: rows, error: null };
  }
  if (st.op === 'insert') { const out = st.rows.map((r) => insertRow(st.t, r)); rec('db.write', { side, op: 'insert', table: st.t, rows: st.rows }); return { data: out, error: null }; }
  if (st.op === 'upsert') { const out = upsertRows(st.t, st.rows, st.onConflict); rec('db.write', { side, op: 'upsert', table: st.t, rows: st.rows }); return { data: out, error: null }; }
  if (st.op === 'update') {
    const rows = table(st.t).filter((r) => matches(r, st.filters)); rows.forEach((r) => Object.assign(r, st.patch));
    rec('db.write', { side, op: 'update', table: st.t, filters: st.filters, patch: st.patch }); return { data: rows, error: null };
  }
  const keep = table(st.t).filter((r) => !matches(r, st.filters));
  rec('db.write', { side, op: 'delete', table: st.t, filters: st.filters, n: table(st.t).length - keep.length });
  tables.set(st.t, keep); return { data: null, error: null };
}
const fnAdmin = {
  auth: {
    getUser: async (jwt) => {
      const user = tokens.get(jwt) || null;
      rec('fn.auth.getUser', { known: Boolean(user) });
      return user ? { data: { user }, error: null } : { data: { user: null }, error: { message: 'invalid JWT' } };
    },
  },
  from: (t) => builder(t, 'fn'),
  rpc: async (fn, a) => {
    rec('db.rpc', { side: 'fn', fn, args: a });
    if (fn === 'ingest_check_rate') return { data: ingestCheckRate(a), error: null };
    if (fn === 'account_is_active') return { data: true, error: null };
    return { data: null, error: { message: `rpc ${fn} not in the stand-in` } };
  },
};

// ── the real handlers ───────────────────────────────────────────────────────────────────────
const { loadEngineFunction } = await import(pathToFileURL(path.join(ROOT, 'e2e/support/engineFunction.js')).href);
const engineGenerate = await loadEngineFunction();
const { build } = await import(pathToFileURL(path.join(ROOT, 'node_modules/esbuild/lib/main.js')).href);
const evOut = path.join(fs.mkdtempSync(path.join(ROOT, '..', 'standin-ev-')), 'engineVersion.mjs');
await build({
  entryPoints: [path.join(ROOT, 'supabase/functions/engine-version/index.ts')], outfile: evOut, bundle: true,
  format: 'esm', platform: 'node', target: 'node20', logLevel: 'silent',
  plugins: [{ name: 'deno-url-stubs', setup(b) {
    b.onResolve({ filter: /^https:\/\// }, (a) => ({ path: a.path, namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export function serve() {}', loader: 'js' }));
  } }],
});
const engineVersion = await import(pathToFileURL(evOut).href);
rec('standin.start', { root: ROOT, dist: DIST, engineVersion: engineGenerate.ENGINE_VERSION });

// ── the API server ──────────────────────────────────────────────────────────────────────────
const readBody = (req) => new Promise((res) => { const c = []; req.on('data', (d) => c.push(d)); req.on('end', () => res(Buffer.concat(c))); });
function cors(req) {
  return {
    'access-control-allow-origin': req.headers.origin || '*',
    'access-control-allow-headers': req.headers['access-control-request-headers'] || '*',
    'access-control-allow-methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
    'access-control-expose-headers': 'content-range,x-total-count',
  };
}
function send(res, req, status, body, extra = {}) {
  const text = body == null ? '' : typeof body === 'string' ? body : JSON.stringify(body);
  res.writeHead(status, { 'content-type': 'application/json', ...cors(req), ...extra });
  res.end(text);
}
const api = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${API_PORT}`);
  const p = url.pathname;
  try {
    if (p.startsWith('/__standin/')) {
      if (p === '/__standin/record') return send(res, req, 200, recordLines);
      if (p === '/__standin/reset-rate') { counts.clear(); clockOffsetSec = 0; return send(res, req, 200, { ok: true }); }
      if (p === '/__standin/clock') { clockOffsetSec += Number(url.searchParams.get('add') || 0); return send(res, req, 200, { clockOffsetSec }); }
      if (p === '/__standin/table') return send(res, req, 200, table(url.searchParams.get('name')));
      if (p === '/__standin/mark') { rec('mark', { label: url.searchParams.get('label') }); return send(res, req, 200, { ok: true }); }
      if (p === '/__standin/fault') { fault = { op: url.searchParams.get('op'), kind: url.searchParams.get('kind'), left: Number(url.searchParams.get('times') || 1) }; return send(res, req, 200, fault); }
      if (p === '/__standin/supersede') { const r = table('current_account_session').find((x) => x.user_id === url.searchParams.get('user')); if (r) r.session_id = url.searchParams.get('sid') || 'another-device'; return send(res, req, 200, { ok: Boolean(r) }); }
      return send(res, req, 404, { error: 'unknown control' });
    }
    if (p.startsWith('/functions/v1/')) {
      const name = p.slice('/functions/v1/'.length);
      const body = req.method === 'GET' || req.method === 'HEAD' ? null : await readBody(req);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (k !== 'cf-connecting-ip') headers.set(k, Array.isArray(v) ? v.join(', ') : v);
      const addr = (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
      headers.set('cf-connecting-ip', addr); // THE PLATFORM'S OWN HEADER, set here from the socket
      const request = new Request(`http://localhost:${API_PORT}${req.url}`, { method: req.method, headers, ...(body ? { body } : {}) });
      let callOp = null; try { callOp = body && body.length ? (JSON.parse(body.toString('utf8')).op || 'generate') : null; } catch { /* unreadable */ }
      if (fault && fault.left > 0 && name === 'engine-generate' && req.method === 'POST' && (!fault.op || fault.op === callOp)) {
        fault.left -= 1;
        rec('fn.fault', { op: callOp, fault: fault.kind });
        const h = { ...cors(req), 'content-type': 'application/json' };
        if (fault.kind === 'reset') { req.socket.destroy(); return; }
        if (fault.kind === '503') { res.writeHead(503, h); return res.end(JSON.stringify({ error: 'unavailable' })); }
        if (fault.kind === '500text') { res.writeHead(500, { ...h, 'content-type': 'text/plain' }); return res.end('Internal Server Error'); }
        if (fault.kind === '200text') { res.writeHead(200, { ...h, 'content-type': 'text/html' }); return res.end('<html>not json</html>'); }
        if (fault.kind === '200noparts') { res.writeHead(200, h); return res.end(JSON.stringify({ engineVersion: engineGenerate.ENGINE_VERSION })); }
        if (fault.kind === '200nosection') { res.writeHead(200, h); return res.end(JSON.stringify({ parts: {}, engineVersion: engineGenerate.ENGINE_VERSION })); }
      }
      let response;
      if (name === 'engine-generate') response = await engineGenerate.handleEngineGenerate(request, { adminClient: () => fnAdmin });
      else if (name === 'engine-version') response = await engineVersion.handleEngineVersion(request);
      else { rec('fn.other', { name, method: req.method, bytesIn: body ? body.length : 0 }); if (req.method === 'OPTIONS') { res.writeHead(204, cors(req)); return res.end(); } return send(res, req, 202, { ok: true }); }
      const out = Buffer.from(await response.arrayBuffer());
      let op = null; let code = null;
      try { op = body && body.length ? (JSON.parse(body.toString('utf8')).op || 'generate') : null; } catch { op = 'unreadable'; }
      let digest = null;
      try { const j = JSON.parse(out.toString('utf8')); code = j.error ?? null; digest = { town: j.settlement?.name ?? null, seed: j.settlement?.seed ?? j.settlement?._seed ?? null, parts: j.parts ? Object.keys(j.parts) : null, scope: j.settlement?.customContentProvenance?.scope ?? null }; } catch { /* not JSON */ }
      rec('fn.call', { name, method: req.method, op, status: response.status, reqSha: body ? crypto.createHash('sha256').update(body).digest('hex').slice(0, 16) : null, resSha: crypto.createHash('sha256').update(out).digest('hex').slice(0, 16), carriesStored: body ? /Aurora/.test(body.toString('utf8')) : false, reqKeys: (() => { try { const j = JSON.parse(body.toString('utf8')); return Object.keys(j).concat(Object.keys(j.config || {}).filter((k) => /custom|content|tunable|environment|provenance/i.test(k)).map((k) => 'config.' + k)); } catch { return null; } })(), code, addr, bearer: /^Bearer /.test(req.headers.authorization || ''), bytesIn: body ? body.length : 0, bytesOut: out.length, digest,
        sentClientAddrHeaders: ['cf-connecting-ip', 'x-forwarded-for', 'x-real-ip'].filter((h) => req.headers[h] != null) });
      res.writeHead(response.status, Object.fromEntries(response.headers.entries()));
      return res.end(out);
    }
    if (req.method === 'OPTIONS') { res.writeHead(204, cors(req)); return res.end(); }
    if (p.startsWith('/auth/v1/')) {
      const bearer = (req.headers.authorization || '').replace(/^Bearer /, '');
      const body = await readBody(req);
      rec('auth', { path: p, method: req.method, known: tokens.has(bearer) });
      if (p === '/auth/v1/user') return tokens.has(bearer) ? send(res, req, 200, tokens.get(bearer)) : send(res, req, 401, { msg: 'invalid' });
      if (p === '/auth/v1/logout') { res.writeHead(204, cors(req)); return res.end(); }
      if (p === '/auth/v1/token') {
        const grant = url.searchParams.get('grant_type');
        const j = body.length ? JSON.parse(body.toString('utf8')) : {};
        const hit = [...tokens.entries()].find(([tok, u]) => (grant === 'password' && u.email === j.email) || (grant === 'refresh_token' && j.refresh_token === `refresh-${tok}`));
        if (!hit) return send(res, req, 400, { error: 'invalid_grant', error_description: 'Invalid login credentials' });
        const [tok, user] = hit;
        return send(res, req, 200, { access_token: tok, token_type: 'bearer', expires_in: 31536000, expires_at: Math.floor(Date.now() / 1000) + 31536000, refresh_token: `refresh-${tok}`, user });
      }
      return send(res, req, 200, {});
    }
    if (p.startsWith('/rest/v1/rpc/')) {
      const fn = p.slice('/rest/v1/rpc/'.length);
      const body = await readBody(req);
      const a = body.length ? JSON.parse(body.toString('utf8')) : {};
      rec('db.rpc', { side: 'client', fn, args: a });
      const answers = { get_credit_balance: 0, welcome_credit_available: false, has_surveyor_entitlement: true, account_is_active: true };
      return send(res, req, 200, fn in answers ? answers[fn] : null);
    }
    if (p.startsWith('/rest/v1/')) {
      const t = p.slice('/rest/v1/'.length);
      const filters = [];
      for (const [k, v] of url.searchParams.entries()) {
        if (['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(k)) continue;
        const m = /^(eq|neq|in|is|gt|gte|lt|lte|like|ilike|cs|cd|not)\.(.*)$/.exec(v);
        if (m) filters.push({ col: k, op: m[1], val: parseFilterValue(m[1], decodeURIComponent(m[2])) });
      }
      const prefer = String(req.headers.prefer || '');
      const wantsObject = /vnd\.pgrst\.object/.test(String(req.headers.accept || ''));
      const repr = /return=representation/.test(prefer);
      if (req.method === 'GET' || req.method === 'HEAD') {
        let rows = table(t).filter((r) => matches(r, filters));
        // ENGINE CHECK 3: the content tables answer the caller's own rows only (row security's owner rule).
        if (/^(custom_content|content_environment)/.test(t)) { const who = tokens.get((req.headers.authorization || '').replace(/^Bearer /, '')); rows = rows.filter((r) => !('owner_id' in r) || (who && r.owner_id === who.id)); }
        if (t === 'settlements') { const who = tokens.get((req.headers.authorization || '').replace(/^Bearer /, '')); rows = rows.filter((r) => who && r.user_id === who.id); }
        const limit = Number(url.searchParams.get('limit') || 0); if (limit) rows = rows.slice(0, limit);
        rec('db.read', { side: 'client', table: t, filters, n: rows.length });
        if (wantsObject) return rows.length === 1 ? send(res, req, 200, rows[0]) : send(res, req, 406, { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned', details: `The result contains ${rows.length} rows` });
        return send(res, req, 200, rows, { 'content-range': `0-${Math.max(rows.length - 1, 0)}/${rows.length}` });
      }
      const raw = await readBody(req);
      const bodyJson = raw.length ? JSON.parse(raw.toString('utf8')) : null;
      let out = [];
      if (req.method === 'POST') {
        const rows = Array.isArray(bodyJson) ? bodyJson : [bodyJson];
        out = /resolution=merge-duplicates/.test(prefer) ? upsertRows(t, rows, url.searchParams.get('on_conflict')) : rows.map((r) => insertRow(t, r));
        rec('db.write', { side: 'client', op: /merge-duplicates/.test(prefer) ? 'upsert' : 'insert', table: t, rows, bodySha256: crypto.createHash('sha256').update(raw).digest('hex'), bodyBytes: raw.length });
      } else if (req.method === 'PATCH') {
        out = table(t).filter((r) => matches(r, filters)); out.forEach((r) => Object.assign(r, bodyJson, { updated_at: new Date().toISOString() }));
        rec('db.write', { side: 'client', op: 'update', table: t, filters, patch: bodyJson, bodySha256: crypto.createHash('sha256').update(raw).digest('hex'), bodyBytes: raw.length });
      } else if (req.method === 'DELETE') {
        const keep = table(t).filter((r) => !matches(r, filters)); out = table(t).filter((r) => matches(r, filters)); tables.set(t, keep);
        rec('db.write', { side: 'client', op: 'delete', table: t, filters, n: out.length });
      }
      if (!repr) { res.writeHead(201, cors(req)); return res.end(); }
      return wantsObject ? send(res, req, 201, out[0] ?? null) : send(res, req, 201, out);
    }
    return send(res, req, 404, { error: 'not in the stand-in' });
  } catch (e) {
    rec('standin.error', { path: p, message: String(e && e.message || e) });
    return send(res, req, 500, { error: 'standin_error', message: String(e && e.message || e) });
  }
});
api.listen(API_PORT, '0.0.0.0');

// ── the client's build ──────────────────────────────────────────────────────────────────────
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon',
  '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json', '.map': 'application/json', '.wasm': 'application/wasm' };
http.createServer((req, res) => {
  const u = new URL(req.url, `http://localhost:${WEB_PORT}`);
  let f = path.join(DIST, decodeURIComponent(u.pathname));
  if (!f.startsWith(DIST)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.extname(u.pathname) ? null : path.join(DIST, 'index.html');
  if (!f || !fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(WEB_PORT, '0.0.0.0');
console.log(`standin: api http://localhost:${API_PORT}  web http://localhost:${WEB_PORT}  engineVersion ${engineGenerate.ENGINE_VERSION}`);
