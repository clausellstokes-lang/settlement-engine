// READER 127-5 (8): THE SLICE, reconstructed: every test file under tests/ whose STATIC import closure (relative imports, the
// repository's own resolution: .js/.jsx/.mjs/index.js) reaches a src file that 127-33 to 127-36 changed (git diff 61c58ed56..tip).
// usage: node slice5.mjs <tree> <out.txt>
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
const [TREE, OUT] = process.argv.slice(2);
const changed = new Set(execFileSync('git', ['diff', '--name-only', '61c58ed5603c5b8ece01a1eec164f833e1dd632b', 'c89b504dc807e1eced8c7e6cf50a1eca0ea8b4e1', '--', 'src'], { cwd: TREE, encoding: 'utf8' }).trim().split('\n').map((f) => resolve(TREE, f)));
const RE = /(?:^|[^\w$.])(?:import|export)\s*(?:[^'"()]*?\sfrom\s*)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|vi\.mock\(\s*['"]([^'"]+)['"]/g;
const res = (from, spec) => { if (!spec.startsWith('.')) return null; const b = resolve(dirname(from), spec); for (const c of [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`, join(b, 'index.js'), join(b, 'index.jsx')]) { try { if (statSync(c).isFile()) return c; } catch { /* */ } } return null; };
const deps = new Map();
const depsOf = (f) => { if (deps.has(f)) return deps.get(f); let src = ''; try { src = readFileSync(f, 'utf8'); } catch { /* */ } const out = []; for (const m of src.matchAll(RE)) { const r = res(f, m[1] || m[2] || m[3] || ''); if (r) out.push(r); } deps.set(f, out); return out; };
const reach = new Map();
function reaches(f, stack = new Set()) {
  if (reach.has(f)) return reach.get(f); if (changed.has(f)) { reach.set(f, true); return true; } if (stack.has(f)) return false;
  stack.add(f); let r = false; for (const d of depsOf(f)) if (reaches(d, stack)) { r = true; break; } stack.delete(f); if (!stack.size || r) reach.set(f, r); return r;
}
const tests = []; (function w(d) { for (const f of readdirSync(d)) { const p = join(d, f); const st = statSync(p); if (st.isDirectory()) w(p); else if (/\.test\.(m?jsx?)$/.test(f)) tests.push(p); } })(join(TREE, 'tests'));
const slice = tests.filter((t) => reaches(t)).map((t) => relative(TREE, t)).sort();
writeFileSync(OUT, slice.join('\n') + '\n');
console.log(JSON.stringify({ changed: changed.size, tests: tests.length, slice: slice.length }));
