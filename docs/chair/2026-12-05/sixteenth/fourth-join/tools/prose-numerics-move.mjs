// prose-numerics-move.mjs <repoRoot> (JOINER 10): the proseNumerics live scan (the test's own walk and scanner) against the committed
// baseline; compares the multisets of (path, category, snippet) and prints every row whose line moved.
// Run: node docs/chair/2026-12-05/sixteenth/fourth-join/tools/prose-numerics-move.mjs "$PWD". "multiset equal: true" with equal counts = a pure move (the ruling: re-key ONCE at the final tree).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2];
const { scanProseNumericsSource } = await import(pathToFileURL(join(ROOT, 'tests/helpers/proseNumericsWalk.js')).href);
const GEN = new Set(['src/components/home/landingFixture.js']);
const walk = (d, o = []) => { for (const e of readdirSync(d)) { const a = join(d, e); if (statSync(a).isDirectory()) walk(a, o); else if (/\.(?:js|jsx)$/.test(e)) { const r = relative(ROOT, a).replace(/\\/g, '/'); if (!GEN.has(r)) o.push(a); } } return o; };
const live = [];
for (const a of walk(join(ROOT, 'src')).sort()) live.push(...scanProseNumericsSource({ source: readFileSync(a, 'utf8'), path: relative(ROOT, a).replace(/\\/g, '/') }).hits);
const base = JSON.parse(readFileSync(join(ROOT, 'tests/lint/.prose-numerics-baseline.json'), 'utf8'));
const key = (r) => JSON.stringify([r.path, r.category, r.snippet]);
const ms = (rows) => { const m = new Map(); for (const r of rows) m.set(key(r), (m.get(key(r)) || 0) + 1); return m; };
const L = ms(live), B = ms(base);
const keys = new Set([...L.keys(), ...B.keys()]);
const diff = [...keys].filter((k) => (L.get(k) || 0) !== (B.get(k) || 0)).map((k) => ({ k, live: L.get(k) || 0, base: B.get(k) || 0 }));
console.log(`live ${live.length}, baseline ${base.length}, multiset equal: ${diff.length === 0}`);
for (const d of diff) console.log('  MULTISET DIFF', d.k, 'live', d.live, 'baseline', d.base);
const fields = Object.keys(base[0]).join(',');
console.log('row fields:', fields, '| other fields than path,line,category,snippet:', Object.keys(base[0]).filter((f) => !['path', 'line', 'category', 'snippet'].includes(f)).join(',') || 'none');
let moved = 0; const byFile = {};
for (let i = 0; i < Math.max(live.length, base.length); i++) {
  const a = base[i], b = live[i];
  if (JSON.stringify(a) !== JSON.stringify(b)) { moved++; const p = (b || a).path; byFile[p] = byFile[p] || []; byFile[p].push(`${a?.line}->${b?.line}`); }
}
console.log(`positions differing: ${moved}`);
for (const [p, v] of Object.entries(byFile)) console.log(`  ${p}: ${v.length} (${v.join(' ')})`);
