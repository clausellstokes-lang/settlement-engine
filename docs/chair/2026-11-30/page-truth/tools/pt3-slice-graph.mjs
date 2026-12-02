// Reverse import graph over src/ and tests/: static `import … from`, `export … from`, bare `import '…'`,
// dynamic import('…') and vi.mock('…') specifiers that are relative. For each changed src file, BFS over
// importers; record the depth at which each TEST file first reaches it.
import { readdirSync, readFileSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
const ROOT = process.argv[2]; const changed = readFileSync(process.argv[3], 'utf8').trim().split('\n');
const files = [];
const walk = (d) => { for (const e of readdirSync(d)) { if (e === 'node_modules' || e.startsWith('.')) continue; const f = join(d, e); const st = statSync(f); if (st.isDirectory()) walk(f); else if (/\.(m?js|jsx|ts|tsx|cjs)$/.test(e)) files.push(f); } };
walk(join(ROOT, 'src')); walk(join(ROOT, 'tests'));
const RE = /(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|import\(\s*['"`]([^'"`$]+)['"`]\s*\)|vi\.(?:mock|doMock|importActual)\(\s*['"]([^'"]+)['"]/g;
const resolveSpec = (from, spec) => {
  if (!spec.startsWith('.')) return null;
  const base = resolve(dirname(from), spec);
  for (const c of [base, base + '.js', base + '.jsx', base + '.mjs', base + '.ts', base + '.tsx', join(base, 'index.js'), join(base, 'index.jsx')]) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
};
const rev = new Map();
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(RE)) { const spec = m[1] || m[2] || m[3] || m[4]; const t = resolveSpec(f, spec); if (!t) continue; if (!rev.has(t)) rev.set(t, new Set()); rev.get(t).add(f); }
}
const isTest = (f) => /\.test\.(m?js|jsx|ts|tsx)$/.test(f);
const out = {};
for (const c of changed) {
  const start = join(ROOT, c); const depth = new Map([[start, 0]]); const q = [start];
  while (q.length) { const x = q.shift(); for (const y of rev.get(x) || []) if (!depth.has(y)) { depth.set(y, depth.get(x) + 1); q.push(y); } }
  const tests = [...depth].filter(([f]) => isTest(f)).map(([f, d]) => [relative(ROOT, f), d]);
  out[c] = tests;
}
writeFileSync(process.argv[4], JSON.stringify(out));
const all = new Map(); for (const [c, ts] of Object.entries(out)) for (const [t, d] of ts) all.set(t, Math.min(all.get(t) ?? 99, d));
const by = (k) => [...all.values()].filter((d) => d <= k).length;
for (const [c, ts] of Object.entries(out)) console.log(c, 'd1', ts.filter(([, d]) => d === 1).length, 'd<=2', ts.filter(([, d]) => d <= 2).length, 'd<=3', ts.filter(([, d]) => d <= 3).length, 'all', ts.length);
console.log('UNION d1', by(1), 'd<=2', by(2), 'd<=3', by(3), 'all', all.size, 'of', files.filter(isTest).length, 'test files');
