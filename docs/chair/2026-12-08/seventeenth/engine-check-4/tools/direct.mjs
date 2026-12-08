#!/usr/bin/env node
/**
 * direct.mjs — ENGINE CHECK 4: guarantee 2's runs on the REAL `handleEngineGenerate` called in-process (no HTTP),
 * loaded through the repository's own loader (`e2e/support/engineFunction.js`) from the tree given, with a small
 * recording double of the service-role client. Here nothing stands in for the platform: each request carries
 * exactly the headers this script gives it, so the handler's OWN reading of them is what is measured.
 *
 *   node direct.mjs <tree> [address|bodyread|unavailable|keeps]...   > out.jsonl
 *
 *   address      7 generate calls per case: no edge header with caller-sent address headers varying; malformed
 *                edge headers varying; one edge address with every other header varying; an IPv6 edge address
 *   bodyread     a streamed body against the 1 MiB whole-body cap: declared past it; undeclared; declared
 *                short; honest. Counts the bytes the handler pulls from the stream.
 *   unavailable  no service-role client and no environment: the reply, and that nothing is written
 *   keeps        one call of each kind, with every write and rpc the double is asked for and every console
 *                line the handler prints, by kind
 */
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [tree, ...parts] = process.argv.slice(2);
const { loadEngineFunction } = await import(pathToFileURL(path.join(path.resolve(tree), 'e2e/support/engineFunction.js')).href);
const fn = await loadEngineFunction();
const out = (o) => process.stdout.write(JSON.stringify(o) + '\n');
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// ── the double ───────────────────────────────────────────────────────────────────────────────────────
const USERS = { 'tok-free': { id: 'u-free' }, 'tok-nosess': { id: 'u-nosess' }, 'tok-staff': { id: 'u-staff' } };
function makeDouble({ sessions = { 'u-free': 'sess-free', 'u-staff': 'sess-staff' }, roles = { 'u-staff': 'admin' }, failInsert = false } = {}) {
  const log = []; const counts = new Map();
  const tables = { current_account_session: Object.entries(sessions).map(([user_id, session_id]) => ({ user_id, session_id })) };
  const builder = (t) => {
    const st = { t, op: 'select', filters: [] };
    const q = {
      select() { return q; }, eq(c, v) { st.filters.push([c, v]); return q; }, maybeSingle() { return q; }, single() { return q; },
      insert(rows) { st.op = 'insert'; st.rows = rows; return q; },
      upsert(rows, o) { st.op = 'upsert'; st.rows = rows; st.opts = o; return q; },
      update(p) { st.op = 'update'; st.rows = p; return q; }, delete() { st.op = 'delete'; return q; },
      then(res, rej) {
        return Promise.resolve().then(() => {
          if (st.op !== 'select') {
            log.push({ kind: 'write', table: t, op: st.op, rows: st.rows, opts: st.opts ?? null });
            if (failInsert && t === 'analytics_events') return { data: null, error: { message: 'insert refused (double)' } };
            return { data: null, error: null };
          }
          log.push({ kind: 'read', table: t, filters: st.filters });
          if (t === 'profiles') { const id = st.filters.find(([c]) => c === 'id')?.[1]; return { data: roles[id] ? { role: roles[id] } : { role: 'user' }, error: null }; }
          if (t === 'current_account_session') { const id = st.filters.find(([c]) => c === 'user_id')?.[1]; return { data: tables.current_account_session.find((r) => r.user_id === id) ?? null, error: null }; }
          return { data: null, error: null };
        }).then(res, rej);
      },
    };
    return q;
  };
  const admin = {
    auth: { getUser: async (jwt) => { log.push({ kind: 'auth.getUser' }); const u = USERS[jwt]; return u ? { data: { user: u }, error: null } : { data: { user: null }, error: { message: 'bad jwt' } }; } },
    from: builder,
    rpc: async (name, a) => {
      log.push({ kind: 'rpc', name, args: a });
      if (name === 'ingest_check_rate') { const k = `${a.p_key}`; const n = (counts.get(k) || 0) + 1; counts.set(k, n); return { data: n <= a.p_max, error: null }; }
      if (name === 'account_is_active') return { data: true, error: null };
      return { data: null, error: { message: 'unknown rpc' } };
    },
  };
  return { admin, log, counts };
}
/** A JWT-shaped token with a session claim (the session gate decodes it); the double knows it by its whole text. */
const jwt = (sub, sid) => `${Buffer.from('{"alg":"none"}').toString('base64url')}.${Buffer.from(JSON.stringify({ sub, session_id: sid })).toString('base64url')}.x`;
USERS[jwt('u-free', 'sess-free')] = { id: 'u-free' };
USERS[jwt('u-nosess', 'sess-new')] = { id: 'u-nosess' };
USERS[jwt('u-staff', 'sess-staff')] = { id: 'u-staff' };

function req({ body = { seed: 's', config: {} }, headers = {}, method = 'POST' } = {}) {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return new Request('http://edge.test/functions/v1/engine-generate', { method, headers: { 'user-agent': UA, 'content-type': 'application/json', ...headers }, ...(method === 'POST' ? { body: text } : {}) });
}
async function call(r, double) {
  const res = await fn.handleEngineGenerate(r, double ? { adminClient: () => double.admin } : {});
  const text = await res.text(); let j = null; try { j = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, error: j?.error ?? null, maxBytes: j?.maxBytes ?? null };
}

// ── address ──────────────────────────────────────────────────────────────────────────────────────────
async function address() {
  const cases = {
    'no edge header; x-forwarded-for varies': (i) => ({ 'x-forwarded-for': `198.51.100.${i}` }),
    'no edge header; x-real-ip varies': (i) => ({ 'x-real-ip': `198.51.100.${i}` }),
    'malformed edge header varies': (i) => ({ 'cf-connecting-ip': ['unknown', '1.2.3', '256.1.1.1', '1.2.3.4, 5.6.7.8', '1.2.3.4:443', '[2001:db8::1]', 'fe80::1%eth0'][i] }),
    'one edge address; every other header varies': (i) => ({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': `198.51.100.${i}`, 'x-real-ip': `198.51.100.${i}`, 'true-client-ip': `198.51.100.${i}`, forwarded: `for=198.51.100.${i}`, authorization: `Bearer junk-${i}`, apikey: `k-${i}`, 'user-agent': `${UA} v${i}` }),
    'one IPv6 edge address': () => ({ 'cf-connecting-ip': '2001:db8:1:2::7' }),
  };
  for (const [label, h] of Object.entries(cases)) {
    const d = makeDouble(); const st = [];
    for (let i = 0; i < 7; i++) st.push((await call(req({ body: { seed: `a${i}`, config: {} }, headers: h(i) }), d)).status);
    const keys = [...new Set(d.log.filter((x) => x.kind === 'rpc' && x.name === 'ingest_check_rate').map((x) => x.args.p_key))];
    const rowsWithAddress = d.log.filter((x) => x.kind === 'write' && /\d+\.\d+\.\d+\.\d+|2001:db8/.test(JSON.stringify(x.rows))).length;
    out({ part: 'address', case: label, statuses: st.join(','), limiterKeys: keys, writesHoldingAnAddress: rowsWithAddress });
  }
}

// ── bodyread ─────────────────────────────────────────────────────────────────────────────────────────
function streamOf(totalBytes, chunk = 65536) {
  let sent = 0; const pulled = { bytes: 0 };
  const body = new ReadableStream({
    pull(c) {
      if (sent >= totalBytes) { c.close(); return; }
      const n = Math.min(chunk, totalBytes - sent); sent += n; pulled.bytes = sent; c.enqueue(new Uint8Array(n).fill(0x20));
    },
  }, { highWaterMark: 0 }); // no pull before the handler reads: every byte counted was asked for
  return { body, pulled };
}
async function bodyread() {
  const CAP = 1048576;
  const mk = (stream, headers) => {
    try { return new Request('http://edge.test/x', { method: 'POST', body: stream, duplex: 'half', headers: { 'user-agent': UA, ...headers } }); }
    catch (e) { return { error: String(e) }; }
  };
  for (const [label, total, headers] of [
    ['declared past the cap', 2 * CAP, { 'content-length': String(CAP + 1) }],
    ['undeclared, 2 MiB', 2 * CAP, {}],
    ['declared 100, 2 MiB sent', 2 * CAP, { 'content-length': '100' }],
  ]) {
    const { body, pulled } = streamOf(total); const r = mk(body, headers);
    const declaredSeen = r.headers ? r.headers.get('content-length') : null;
    const res = r.error ? { error: r.error } : await call(r, makeDouble());
    out({ part: 'bodyread', case: label, declaredHeaderAsTheHandlerSeesIt: declaredSeen, ...res, bytesPulled: pulled.bytes, capPlusOneChunk: CAP + 65536 });
  }
  // honest: a real generate body, streamed in 7-byte chunks, no declared length
  const text = JSON.stringify({ seed: 'honest', config: {} }); const enc = new TextEncoder().encode(text); let at = 0;
  const honest = new ReadableStream({ pull(c) { if (at >= enc.length) { c.close(); return; } c.enqueue(enc.slice(at, at + 7)); at += 7; } });
  out({ part: 'bodyread', case: 'honest streamed generate', ...(await call(new Request('http://edge.test/x', { method: 'POST', body: honest, duplex: 'half', headers: { 'user-agent': UA } }), makeDouble())) });
}

// ── unavailable ──────────────────────────────────────────────────────────────────────────────────────
async function unavailable() {
  const lines = []; const orig = console.error; console.error = (...a) => lines.push(a.join(' ').slice(0, 300));
  const r = await call(req(), null); console.error = orig;
  out({ part: 'unavailable', ...r, consoleLines: lines.length, consoleFirst: lines[0] ?? null });
}

// ── keeps ────────────────────────────────────────────────────────────────────────────────────────────
async function keeps() {
  const kinds = [
    ['visitor generate 200', {}, req({ headers: { 'cf-connecting-ip': '203.0.113.7' } })],
    ['account generate 200', {}, req({ headers: { 'cf-connecting-ip': '203.0.113.8', authorization: `Bearer ${jwt('u-free', 'sess-free')}` } })],
    ['staff generate 200', {}, req({ headers: { 'cf-connecting-ip': '203.0.113.9', authorization: `Bearer ${jwt('u-staff', 'sess-staff')}` } })],
    ['account with no session row, generate 200', {}, req({ headers: { 'cf-connecting-ip': '203.0.113.10', authorization: `Bearer ${jwt('u-nosess', 'sess-new')}` } })],
    ['superseded session 401', { sessions: { 'u-free': 'sess-other' } }, req({ headers: { 'cf-connecting-ip': '203.0.113.11', authorization: `Bearer ${jwt('u-free', 'sess-free')}` } })],
    ['account generate 422 (the generator throws on an object settType)', {}, req({ body: { seed: 'k', config: { settType: {} } }, headers: { 'cf-connecting-ip': '203.0.113.12', authorization: `Bearer ${jwt('u-free', 'sess-free')}` } })],
    ['visitor stepMeta 200', {}, req({ body: { op: 'stepMeta' }, headers: { 'cf-connecting-ip': '203.0.113.16' } })],
    ['visitor derive 200', {}, req({ body: { op: 'derive', seed: 'k2', config: {} }, headers: { 'cf-connecting-ip': '203.0.113.17' } })],
    ['visitor generate, the cost-log insert refused', { failInsert: true }, req({ headers: { 'cf-connecting-ip': '203.0.113.13' } })],
    ['bot 403', {}, req({ headers: { 'cf-connecting-ip': '203.0.113.14', 'user-agent': 'python-requests/2.31' } })],
    ['shape 400', {}, req({ body: { seed: '', config: {} }, headers: { 'cf-connecting-ip': '203.0.113.15' } })],
  ];
  for (const [label, opts, r] of kinds) {
    const d = makeDouble(opts); const lines = [];
    const orig = { e: console.error, w: console.warn, l: console.log, i: console.info };
    for (const k of ['error', 'warn', 'log', 'info']) console[k] = (...a) => lines.push(`${k}: ${a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')}`.slice(0, 400));
    let res; try { res = await call(r, d); } finally { console.error = orig.e; console.warn = orig.w; console.log = orig.l; console.info = orig.i; }
    const writes = d.log.filter((x) => x.kind === 'write').map((x) => ({ table: x.table, op: x.op, fields: Object.keys(Array.isArray(x.rows) ? x.rows[0] : x.rows || {}), props: x.rows?.props ? Object.keys(x.rows.props) : undefined }));
    const rpcs = d.log.filter((x) => x.kind === 'rpc').map((x) => `${x.name}${x.args?.p_key ? '(' + x.args.p_key.replace(/[0-9a-f]{16}/, '<16hex>') + ')' : ''}`);
    out({ part: 'keeps', kind: label, status: res.status, writes, rpcs, consoleLines: lines });
  }
}

for (const p of parts) await ({ address, bodyread, unavailable, keeps })[p]();
