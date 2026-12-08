// DOORS CHECK 2 — compares the draw harness's three dumps (closed, opened, base).
// node drawCompare.mjs <closed.json> <opened.json> <base.json>
import { readFileSync } from 'node:fs';
const [cPath, oPath, bPath] = process.argv.slice(2);
const load = (p) => JSON.parse(readFileSync(p, 'utf8'));
const C = load(cPath), O = load(oPath), B = load(bPath);
const key = (r) => `${r.tier}|${r.seed}|${r.state}|${r.kind}|${r.rep}`;
const idx = (d) => new Map(d.runs.map((r) => [key(r), r]));
const IC = idx(C), IO = idx(O), IB = idx(B);
function diffPaths(a, b, path = '$', out = []) {
  if (out.length > 12) return out;
  if (a === b) return out;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') { out.push(path); return out; }
  if (Array.isArray(a) !== Array.isArray(b)) { out.push(path); return out; }
  const ks = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of ks) diffPaths(a[k], b[k], `${path}.${k}`, out);
  return out;
}
const get = (I, tier, seed, state, kind, rep = 0) => I.get(`${tier}|${seed}|${state}|${kind}|${rep}`);
const tiers = [...new Set(C.runs.map((r) => r.tier))], seeds = [...new Set(C.runs.map((r) => r.seed))];
const rows = [];
function cmp(label, I1, s1, I2, s2, expectEqual) {
  let n = 0, eq = 0; const firstDiff = [];
  for (const t of tiers) for (const s of seeds) for (const k of ['birth', 'reroll']) {
    const a = get(I1, t, s, s1, k), b = get(I2, t, s, s2, k);
    if (!a || !b) continue; n += 1;
    if (a.json === b.json) eq += 1; else if (firstDiff.length < 1) firstDiff.push(`${t}/${s}/${k}: ${diffPaths(JSON.parse(a.json), JSON.parse(b.json)).slice(0, 6).join(', ')}`);
  }
  const pass = expectEqual ? eq === n : eq === 0;
  rows.push({ label, n, byteEqual: eq, expect: expectEqual ? 'all equal' : 'all differ', pass, firstDiff: firstDiff[0] || '' });
}
// controls: the same state twice in one mode
for (const [m, I] of [['closed', IC], ['opened', IO], ['base', IB]]) for (const st of ['empty·unset', 'lib·on']) {
  let n = 0, eq = 0;
  for (const t of tiers) for (const s of seeds) for (const k of ['birth', 'reroll']) { const a = get(I, t, s, st, k, 0), b = get(I, t, s, st, k, 1); n += 1; if (a.json === b.json) eq += 1; }
  rows.push({ label: `control ${m}: ${st} run twice`, n, byteEqual: eq, expect: 'all equal', pass: eq === n, firstDiff: '' });
}
// CLOSED: a library and a switch on or unset answer as an account holding nothing
for (const [s1, s2] of [['lib·on', 'empty·on'], ['lib·unset', 'empty·unset'], ['lib·on·patron', 'empty·on'], ['lib·unset·patron', 'empty·unset'], ['lib·on·campaign', 'empty·on']]) cmp(`closed ${s1} = closed ${s2}`, IC, s1, IC, s2, true);
cmp('closed lib·on = closed empty·unset (switch value differs)', IC, 'lib·on', IC, 'empty·unset', true);
// CLOSED: switch off answers as on the base
cmp('closed lib·off = base lib·off', IC, 'lib·off', IB, 'lib·off', true);
cmp('closed empty·off = base empty·off', IC, 'empty·off', IB, 'empty·off', true);
// CLOSED: an account holding nothing answers as on the base
for (const st of ['empty·unset', 'empty·on']) cmp(`closed ${st} = base ${st}`, IC, st, IB, st, true);
// OPENED: every state is the base's, byte for byte
for (const st of ['empty·unset', 'empty·on', 'empty·off', 'lib·on', 'lib·unset', 'lib·off', 'lib·on·patron', 'lib·unset·patron', 'lib·on·campaign']) cmp(`opened ${st} = base ${st}`, IO, st, IB, st, true);
// anti-vacuity: on the base the library is drawn
cmp('anti-vacuity: base lib·on differs from base empty·on', IB, 'lib·on', IB, 'empty·on', false);
cmp('anti-vacuity: base lib·on·patron differs from base lib·on', IB, 'lib·on·patron', IB, 'lib·on', false);
cmp('anti-vacuity: base lib·on·campaign differs from base lib·on', IB, 'lib·on·campaign', IB, 'lib·on', false);
const stored = (d) => d.runs.every((r) => r.storedEqual);
rows.push({ label: 'stored switch, library, environment, pins, patron untouched (closed / opened / base)', n: C.runs.length, byteEqual: [stored(C), stored(O), stored(B)].join(' / '), expect: 'true / true / true', pass: stored(C) && stored(O) && stored(B), firstDiff: '' });
const stampOf = (I, st) => JSON.stringify(JSON.parse(get(I, tiers[0], seeds[0], st, 'birth').json).customContentProvenance ?? null);
console.log(JSON.stringify(rows, null, 1));
console.log('STAMPS (first tier/seed birth):');
for (const st of ['empty·unset', 'lib·on', 'lib·off', 'lib·on·campaign']) console.log(` closed ${st}: ${stampOf(IC, st)}\n opened ${st}: ${stampOf(IO, st)}\n base   ${st}: ${stampOf(IB, st)}`);
console.log(`ALL PASS: ${rows.every((r) => r.pass)} (${rows.filter((r) => r.pass).length}/${rows.length})`);
