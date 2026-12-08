#!/usr/bin/env node
/**
 * limits.mjs — ENGINE CHECK 4: guarantee 2's runs over HTTP against the stand-in (standin.mjs, this folder),
 * which calls the tree's REAL `handleEngineGenerate` and sets the platform's address header from the socket.
 * A distinct caller address is a distinct loopback source (127.0.0.x), bound per request.
 *
 *   node limits.mjs <seed.json> <scenario> [<scenario>...]  > out.jsonl
 *
 * Scenarios (each starts with the limiter reset and its clock at zero offset):
 *   minute:<who>:<addr>        7 generate calls in one minute, then the clock +60 s and one more
 *   day:<who>:<addr>           6 calls a minute (clock +60 s between) until a refusal in a fresh minute
 *   staff                      30 calls in one minute, then 250 across minutes: every status
 *   account-two-addrs          `free` from 127.0.0.2 and 127.0.0.3 alternately, 7 calls
 *   two-accounts-one-addr      `free` then `free2` from 127.0.0.5, 7 calls each
 *   two-addrs                  a visitor from 127.0.0.2 then 127.0.0.3, 7 calls each
 *   caller-headers             a visitor from 127.0.0.4, 7 calls, each sending its own address headers and a junk Bearer
 *   mixed-ops                  a visitor from 127.0.0.6: generate, derive and regenSection share one bucket
 *   caps                       every metered op (and stepMeta) at each cap and one byte past it
 *   refusals                   every refusal kind once, with the limiter counters and the cost-log rows before and after
 * One JSON line per call or per summary. Who: visitor | free | free2 | premium | staff | nosess | inactive.
 */
import http from 'node:http';
import fs from 'node:fs';

const API = { host: 'localhost', port: 54321 };
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const [seedFile, ...scenarios] = process.argv.slice(2);
const seed = JSON.parse(fs.readFileSync(seedFile, 'utf8'));
const tokenOf = (who) => (who === 'visitor' ? null : Object.entries(seed.tokens).find(([, u]) => u.key === who)?.[0]);
const idOf = (who) => Object.values(seed.tokens).find((u) => u.key === who)?.id;
const out = (o) => process.stdout.write(JSON.stringify(o) + '\n');

function request({ method = 'POST', path = '/functions/v1/engine-generate', body = null, headers = {}, addr = '127.0.0.1' }) {
  return new Promise((resolve, reject) => {
    const buf = body == null ? null : Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8');
    const req = http.request({ ...API, method, path, localAddress: addr,
      headers: { 'user-agent': UA, ...(buf ? { 'content-type': 'application/json', 'content-length': buf.length } : {}), ...headers } }, (res) => {
      const c = []; res.on('data', (d) => c.push(d)); res.on('end', () => {
        const text = Buffer.concat(c).toString('utf8'); let j = null; try { j = JSON.parse(text); } catch { /* not JSON */ }
        resolve({ status: res.statusCode, error: j?.error ?? null, maxBytes: j?.maxBytes ?? null, limits: j?.limits ?? null, bytesIn: buf ? buf.length : 0 });
      });
    });
    req.on('error', reject); if (buf) req.write(buf); req.end();
  });
}
const control = (p) => request({ method: 'GET', path: p });
async function controlJson(p) {
  return new Promise((resolve, reject) => http.get({ ...API, path: p }, (res) => { const c = []; res.on('data', (d) => c.push(d)); res.on('end', () => resolve(JSON.parse(Buffer.concat(c).toString('utf8')))); }).on('error', reject));
}
const reset = () => control('/__standin/reset-rate');
const tick = (s = 60) => control(`/__standin/clock?add=${s}`);
const auth = (who) => (tokenOf(who) ? { authorization: `Bearer ${tokenOf(who)}` } : {});
let n = 0;
const gen = (who, addr, extra = {}) => request({ body: { seed: `g2-${++n}`, config: {} }, headers: { ...auth(who), ...(extra.headers || {}) }, addr });

async function scenario(name) {
  await reset();
  const [kind, who, addr] = name.split(':');
  if (kind === 'minute') {
    const st = []; let refusal = null;
    for (let i = 0; i < 7; i++) { const r = await gen(who, addr); st.push(r.status); if (r.status === 429) refusal = r; }
    await tick(60); const after = await gen(who, addr);
    out({ scenario: name, statuses: st.join(','), refusal, nextMinute: after.status });
  } else if (kind === 'day') {
    let served = 0; let refused = null; let minutes = 0;
    while (!refused && minutes < 40) {
      for (let i = 0; i < 6; i++) { const r = await gen(who, addr); if (r.status === 200) served++; else { refused = { ...r, inMinute: i + 1 }; break; } }
      await tick(60); minutes++;
    }
    out({ scenario: name, servedBeforeRefusal: served, minutes, refusal: refused });
  } else if (kind === 'staff') {
    const st = {}; for (let i = 0; i < 30; i++) { const r = await gen('staff', '127.0.0.7'); st[r.status] = (st[r.status] || 0) + 1; }
    const day = {}; for (let i = 0; i < 250; i++) { const r = await gen('staff', '127.0.0.7'); day[r.status] = (day[r.status] || 0) + 1; if (i % 25 === 24) await tick(60); }
    out({ scenario: name, oneMinute30: st, day250: day });
  } else if (kind === 'account-two-addrs') {
    const st = []; for (let i = 0; i < 7; i++) st.push((await gen('free', i % 2 ? '127.0.0.3' : '127.0.0.2')).status);
    out({ scenario: name, statuses: st.join(',') });
  } else if (kind === 'two-accounts-one-addr') {
    const a = []; const b = [];
    for (let i = 0; i < 7; i++) a.push((await gen('free', '127.0.0.5')).status);
    for (let i = 0; i < 7; i++) b.push((await gen('free2', '127.0.0.5')).status);
    out({ scenario: name, free: a.join(','), free2: b.join(',') });
  } else if (kind === 'two-addrs') {
    const a = []; const b = [];
    for (let i = 0; i < 7; i++) a.push((await gen('visitor', '127.0.0.2')).status);
    for (let i = 0; i < 7; i++) b.push((await gen('visitor', '127.0.0.3')).status);
    out({ scenario: name, addr2: a.join(','), addr3: b.join(',') });
  } else if (kind === 'caller-headers') {
    const st = [];
    for (let i = 0; i < 7; i++) {
      const fake = `198.51.100.${10 + i}`;
      st.push((await gen('visitor', '127.0.0.4', { headers: {
        'cf-connecting-ip': fake, 'x-forwarded-for': `${fake}, 203.0.113.${i}`, 'x-real-ip': fake, 'true-client-ip': fake,
        forwarded: `for=${fake}`, 'x-client-ip': fake, 'x-envoy-external-address': fake, 'fly-client-ip': fake,
        authorization: `Bearer junk-token-${i}`, apikey: `junk-apikey-${i}`,
      } })).status);
    }
    const keys = Object.keys(await controlJson('/__standin/counts'));
    out({ scenario: name, statuses: st.join(','), limiterKeys: keys });
  } else if (kind === 'mixed-ops') {
    const big = await request({ body: { seed: 'mix-0', config: {} }, addr: '127.0.0.9' }); // a town to carry (another address)
    await reset();
    const town = await new Promise((resolve) => {
      const buf = Buffer.from(JSON.stringify({ seed: 'mix-0', config: {} }));
      const req = http.request({ ...API, method: 'POST', path: '/functions/v1/engine-generate', localAddress: '127.0.0.9', headers: { 'user-agent': UA, 'content-type': 'application/json', 'content-length': buf.length } },
        (res) => { const c = []; res.on('data', (d) => c.push(d)); res.on('end', () => resolve(JSON.parse(Buffer.concat(c).toString('utf8')).settlement)); });
      req.write(buf); req.end();
    });
    await reset();
    const ops = [
      { seed: 'mix-1', config: {} }, { op: 'derive', seed: 'mix-2', config: {} }, { op: 'regenSection', section: 'npcs', settlement: town, config: {}, seed: 'mix-3' },
      { seed: 'mix-4', config: {} }, { op: 'derive', seed: 'mix-5', config: {} }, { op: 'regenSection', section: 'history', settlement: town, config: {}, seed: 'mix-6' },
      { op: 'regenSection', section: 'npcs', settlement: town, config: {}, seed: 'mix-7' }, { op: 'stepMeta' },
    ];
    const st = []; for (const b of ops) st.push(`${b.op || 'generate'}:${(await request({ body: b, addr: '127.0.0.6' })).status}`);
    out({ scenario: name, firstTownStatus: big.status, calls: st.join(',') });
  } else if (kind === 'caps') {
    await caps();
  } else if (kind === 'refusals') {
    await refusals();
  } else out({ scenario: name, error: 'unknown scenario' });
}

// ── caps: each metered op at each cap and one byte past it ─────────────────────────────────────────────
/** The handler's own measure of a body's rest (index.ts): config without its toggle bags, the op's record bags dropped. */
const RECORD_BAGS = { generate: [], derive: ['pins'], regenSection: ['settlement', 'locks'] };
const TOGGLES = ['_institutionToggles', '_categoryToggles', '_goodsToggles', '_servicesToggles'];
function restBytes(body) {
  const op = body.op === undefined ? 'generate' : body.op;
  const rest = { ...body.config }; for (const t of TOGGLES) delete rest[t];
  const outer = { ...body, config: rest }; for (const b of RECORD_BAGS[op] || []) delete outer[b];
  return Buffer.byteLength(JSON.stringify(outer), 'utf8');
}
/** Pad a string field so that measure(body) === target exactly (the char repeats `ch`, of `w` UTF-8 bytes). */
function padTo(make, measure, target, ch = 'a') {
  const w = Buffer.byteLength(ch, 'utf8');
  let k = 0; let b = make(''); const base = measure(b);
  k = Math.floor((target - base) / w); b = make(ch.repeat(Math.max(0, k)));
  let fill = target - measure(b); // 0..w-1 left: top up with single-byte chars
  if (fill > 0) b = make(ch.repeat(k) + 'a'.repeat(fill));
  if (measure(b) !== target) throw new Error(`pad miss ${measure(b)} vs ${target}`);
  return b;
}
const whole = (b) => Buffer.byteLength(JSON.stringify(b), 'utf8');
async function caps() {
  const town = (await new Promise((resolve) => {
    const buf = Buffer.from(JSON.stringify({ seed: 'caps-town', config: {} }));
    const req = http.request({ ...API, method: 'POST', path: '/functions/v1/engine-generate', localAddress: '127.0.0.8', headers: { 'user-agent': UA, 'content-type': 'application/json', 'content-length': buf.length } },
      (res) => { const c = []; res.on('data', (d) => c.push(d)); res.on('end', () => resolve(JSON.parse(Buffer.concat(c).toString('utf8')).settlement)); });
    req.write(buf); req.end();
  }));
  const cases = [
    // [label, maker(fill) → body, measure, target]
    ['generate whole (toggle bag)', (f) => ({ seed: 'c1', config: { _institutionToggles: { x: f } } }), whole, 262144],
    ['generate rest (config key)', (f) => ({ seed: 'c2', config: { note: f } }), restBytes, 32768],
    ['generate rest (top-level key)', (f) => ({ seed: 'c3', config: {}, extra: f }), restBytes, 32768],
    ['generate rest (2-byte chars)', (f) => ({ seed: 'c4', config: { note: f } }), restBytes, 32768, 'é'],
    ['derive whole (pins)', (f) => ({ op: 'derive', seed: 'c5', config: {}, pins: { x: f } }), whole, 1048576],
    ['derive whole (toggle bag)', (f) => ({ op: 'derive', seed: 'c6', config: { _goodsToggles: { x: f } } }), whole, 1048576],
    ['derive rest (config key)', (f) => ({ op: 'derive', seed: 'c7', config: { note: f } }), restBytes, 32768],
    ['derive rest (top-level key)', (f) => ({ op: 'derive', seed: 'c8', config: {}, extra: f }), restBytes, 32768],
    ['regenSection whole (settlement)', (f) => ({ op: 'regenSection', section: 'npcs', settlement: { ...town, padding: f }, config: {}, seed: 'c9' }), whole, 1048576],
    ['regenSection whole (locks)', (f) => ({ op: 'regenSection', section: 'npcs', settlement: town, locks: { x: f }, config: {}, seed: 'c10' }), whole, 1048576],
    ['regenSection rest (config key)', (f) => ({ op: 'regenSection', section: 'history', settlement: town, config: { note: f }, seed: 'c11' }), restBytes, 32768],
    ['regenSection rest (top-level key)', (f) => ({ op: 'regenSection', section: 'history', settlement: town, config: {}, seed: 'c12', extra: f }), restBytes, 32768],
    ['stepMeta whole', (f) => ({ op: 'stepMeta', extra: f }), whole, 262144],
  ];
  let a = 20;
  for (const [label, make, measure, target, ch] of cases) {
    for (const t of [target, target + 1]) {
      const body = padTo(make, measure, t, ch || 'a');
      await reset();
      const r = await request({ body, addr: `127.0.1.${a++}` });
      out({ cap: label, measured: measure(body), wholeBytes: whole(body), status: r.status, error: r.error, maxBytes: r.maxBytes });
    }
  }
}

// ── refusals: what each refused call costs (limiter counters, cost-log rows, other writes) ────────────────
async function snapshot() {
  const counts = await controlJson('/__standin/counts');
  const rows = await controlJson('/__standin/table?name=analytics_events');
  const rec = await controlJson('/__standin/record');
  return { counts, rows: rows.length, recLen: rec.length, rec };
}
function delta(before, after) {
  const keys = new Set([...Object.keys(before.counts), ...Object.keys(after.counts)]);
  const moved = {};
  for (const k of keys) { const d = (after.counts[k] || 0) - (before.counts[k] || 0); if (d) moved[k.replace(/\|\d+$/, '')] = d; }
  const fresh = after.rec.slice(before.recLen);
  const writes = fresh.filter((x) => x.kind === 'db.write' && x.side === 'fn').map((x) => `${x.table}:${x.op}`);
  return { limiter: moved, costRows: after.rows - before.rows, fnWrites: writes };
}
async function refusals() {
  const sup = idOf('premium');
  const kinds = [
    ['bot 403', { headers: { 'user-agent': 'curl/8.5.0' }, body: { seed: 'r1', config: {} } }],
    ['method 405', { method: 'GET' }],
    ['whole 413', { body: { op: 'derive', seed: 'r2', config: {}, pins: { x: 'a'.repeat(1048576) } } }],
    ['generate 413', { body: { seed: 'r3', config: { _categoryToggles: { x: 'a'.repeat(262144) } } } }],
    ['rest 413', { body: { seed: 'r4', config: { note: 'a'.repeat(32768) } } }],
    ['invalid_json 400', { body: '{"seed":' }],
    ['invalid_op 400', { body: { op: 'nope', seed: 'r5', config: {} } }],
    ['invalid_seed 400', { body: { seed: '', config: {} } }],
    ['invalid_config 400', { body: { seed: 'r6', config: [] } }],
    ['invalid_section 400', { body: { op: 'regenSection', section: 'trade', settlement: {}, config: {}, seed: 'r7' } }],
    ['version 409', { body: { seed: 'r8', config: {}, engineVersion: '0000000000000000' } }],
    ['superseded 401 (premium)', { who: 'premium', body: { seed: 'r9', config: {} }, before: async () => control(`/__standin/supersede?user=${sup}&sid=another-device`) }],
    ['inactive 403', { who: 'inactive', body: { seed: 'r10', config: {} } }],
    ['generator 422 (an object settType)', { body: { seed: 'r11', config: { settType: {} } } }],
    ['limiter error 429 (fail closed; the dial errs, the gate answers)', { body: { seed: 'r12', config: {} }, before: async () => control('/__standin/limiter-fault?times=1') }],
    ['limiter error 429 (fail closed; the dial and the gate both err)', { body: { seed: 'r13', config: {} }, before: async () => control('/__standin/limiter-fault?times=2') }],
  ];
  let a = 40;
  for (const [label, k] of kinds) {
    await reset();
    if (k.before) await k.before();
    const addr = `127.0.2.${a++}`;
    const b = await snapshot();
    const r = await request({ method: k.method || 'POST', body: k.body ?? null, headers: { ...auth(k.who || 'visitor'), ...(k.headers || {}) }, addr });
    const after = await snapshot();
    out({ refusal: label, status: r.status, error: r.error, ...delta(b, after) });
  }
  // 429 by the minute: 6 served, then 20 refused in the same minute, then the next minute
  for (const who of ['visitor', 'free']) {
    await reset(); const addr = `127.0.3.${a++}`;
    const b0 = await snapshot(); for (let i = 0; i < 6; i++) await gen(who, addr);
    const b1 = await snapshot(); const st = []; for (let i = 0; i < 20; i++) st.push((await gen(who, addr)).status);
    const b2 = await snapshot();
    await tick(60); const st2 = []; for (let i = 0; i < 8; i++) st2.push((await gen(who, addr)).status);
    const b3 = await snapshot();
    out({ refusal: `minute 429 ×20 (${who})`, served6: delta(b0, b1), refused20: { statuses: [...new Set(st)].join('/'), ...delta(b1, b2) }, nextMinute8: { statuses: st2.join(','), ...delta(b2, b3) } });
  }
  // 429 by the day, and whether minute refusals spent the day: 6 served + 20 refused in minute one, then 6 a minute
  await reset(); const addr = `127.0.3.${a++}`;
  let served = 0; let refusedMinute = 0;
  for (let i = 0; i < 26; i++) { const r = await gen('visitor', addr); if (r.status === 200) served++; else refusedMinute++; }
  await tick(60);
  let refused = null; let minutes = 1;
  while (!refused && minutes < 40) {
    for (let i = 0; i < 6; i++) { const r = await gen('visitor', addr); if (r.status === 200) served++; else { refused = r; break; } }
    if (!refused) { await tick(60); minutes++; }
  }
  const b4 = await snapshot(); const more = []; for (let i = 0; i < 5; i++) more.push((await gen('visitor', addr)).status);
  const b5 = await snapshot();
  out({ refusal: 'day 429 after 20 minute refusals', refusedInMinuteOne: refusedMinute, servedBeforeDayRefusal: served, minutes, dayRefusal: refused, fiveMore: { statuses: more.join(','), ...delta(b4, b5) } });
}

for (const s of scenarios) await scenario(s);
