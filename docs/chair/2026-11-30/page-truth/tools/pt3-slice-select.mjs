// The literal slice: tests that import a changed module directly (depth 1), or import a module that
// RE-EXPORTS from it (`export … from '<changed>'`, one hop). Plus the depth-3 closure of the named files.
import { readdirSync, readFileSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
const ROOT = process.argv[2]; const changed = readFileSync(process.argv[3], 'utf8').trim().split('\n');
const deep = new Set(process.argv[5].split(','));
const out = JSON.parse(readFileSync(process.argv[4], 'utf8'));
const files = []; const walk = (d) => { for (const e of readdirSync(d)) { if (e === 'node_modules' || e.startsWith('.')) continue; const f = join(d, e); if (statSync(f).isDirectory()) walk(f); else if (/\.(m?js|jsx|ts|tsx|cjs)$/.test(e)) files.push(f); } };
walk(join(ROOT, 'src')); walk(join(ROOT, 'tests'));
const res = (from, spec) => { if (!spec.startsWith('.')) return null; const b = resolve(dirname(from), spec); for (const c of [b, b + '.js', b + '.jsx', b + '.mjs', join(b, 'index.js')]) if (existsSync(c) && statSync(c).isFile()) return c; return null; };
const reexporters = new Map();
for (const f of files) { if (!f.includes('/src/')) continue; const s = readFileSync(f, 'utf8'); for (const m of s.matchAll(/export\s[^;'"]*?from\s*['"]([^'"]+)['"]/g)) { const t = res(f, m[1]); if (t) { const k = relative(ROOT, t); if (!reexporters.has(k)) reexporters.set(k, new Set()); reexporters.get(k).add(relative(ROOT, f)); } } }
const sel = new Map();
for (const c of changed) {
  const d1 = out[c].filter(([, d]) => d === 1).map(([t]) => t);
  d1.forEach((t) => sel.set(t, (sel.get(t) || '') + ` d1:${c}`));
  const viaRe = new Set();
  for (const y of reexporters.get(c) || []) for (const f of files) { if (!/\.test\./.test(f)) continue; const s = readFileSync(f, 'utf8'); for (const m of s.matchAll(/(?:import|export)\s[^;'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g)) { const t = res(f, m[1] || m[2]); if (t && relative(ROOT, t) === y) viaRe.add(relative(ROOT, f)); } }
  viaRe.forEach((t) => sel.set(t, (sel.get(t) || '') + ` re:${c}`));
  if (deep.has(c)) out[c].filter(([, d]) => d <= 3).forEach(([t, d]) => sel.set(t, (sel.get(t) || '') + ` d${d}:${c}`));
  console.log(c, 'reexporters', JSON.stringify([...(reexporters.get(c) || [])]), 'd1', d1.length, 'viaRe', viaRe.size);
}
writeFileSync(process.argv[6], [...sel.keys()].sort().join('\n') + '\n');
writeFileSync(process.argv[6] + '.why.tsv', [...sel].sort().map(([t, w]) => `${t}\t${w.trim()}`).join('\n') + '\n');
console.log('SLICE', sel.size);
