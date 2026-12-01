// READER 128: node rd-reach.mjs <tree root> <changed module path>... — the test files that reach a changed module through
// RELATIVE imports (static, re-export, dynamic import('...'), and vi.mock/vi.importActual paths), transitively. A reader's
// static over-approximation: a test that reaches a module this way may still not execute it.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
const [root, ...changed] = process.argv.slice(2);
const walk = (d, out = []) => { for (const e of readdirSync(d)) { if (e === 'node_modules' || e.startsWith('.')) continue; const p = join(d, e); const s = statSync(p); if (s.isDirectory()) walk(p, out); else if (/\.(js|jsx|mjs|cjs|ts|tsx)$/.test(e)) out.push(p); } return out; };
const files = [...walk(join(root, 'src')), ...walk(join(root, 'tests')), ...(existsSync(join(root, 'scripts')) ? walk(join(root, 'scripts')) : [])];
const RE = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|vi\.mock\(\s*|importActual\(\s*|require\(\s*)['"`](\.{1,2}\/[^'"`]+)['"`]/g;
const exts = ['', '.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '/index.js', '/index.jsx'];
const res = (from, spec) => { const b = resolve(dirname(from), spec); for (const e of exts) { const p = b + e; if (existsSync(p) && statSync(p).isFile()) return p; } return null; };
const rev = new Map();
for (const f of files) {
  let src; try { src = readFileSync(f, 'utf8'); } catch { continue; }
  for (const m of src.matchAll(RE)) { const t = res(f, m[1]); if (!t) continue; if (!rev.has(t)) rev.set(t, new Set()); rev.get(t).add(f); }
}
const seen = new Set(); const q = changed.map((c) => resolve(root, c));
for (const c of q) seen.add(c);
while (q.length) { const x = q.pop(); for (const y of rev.get(x) || []) if (!seen.has(y)) { seen.add(y); q.push(y); } }
const tests = [...seen].map((p) => relative(root, p)).filter((p) => p.startsWith('tests/') && /\.(test|spec)\.(js|jsx|mjs|ts|tsx)$/.test(p)).sort();
for (const t of tests) console.log(t);
