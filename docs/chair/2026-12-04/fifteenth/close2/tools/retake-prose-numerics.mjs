// docs/chair/2026-12-04/fifteenth/close2/tools/retake-prose-numerics.mjs [--write]
// The prose-numerics baseline re-taken by ITS OWN SCANNER (tests/helpers/proseNumericsWalk.js :: scanProseNumericsSource),
// over the same walk tests/lint/proseNumerics.test.js makes (src/**/*.js|jsx, the generated landing fixture skipped), the
// procedure of JOIN-1's cb32477790. It PROVES the move is line numbers only: the (path, category, snippet) multiset is
// unchanged. Without --write it only reports; with --write it writes tests/lint/.prose-numerics-baseline.json, and refuses
// (exit 1) if any row was added or removed.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = resolve('.');
const { scanProseNumericsSource } = await import(pathToFileURL(join(ROOT, 'tests/helpers/proseNumericsWalk.js')).href);
const GENERATED_SOURCES = new Set(['src/components/home/landingFixture.js']);
const walk = (dir, out = []) => { for (const e of readdirSync(dir)) { const abs = join(dir, e);
  if (statSync(abs).isDirectory()) walk(abs, out); else if (/\.(?:js|jsx)$/.test(e)) { const rel = relative(ROOT, abs).replace(/\\/g, '/'); if (!GENERATED_SOURCES.has(rel)) out.push(abs); } } return out; };
const hits = [];
for (const abs of walk(join(ROOT, 'src')).sort()) { const path = relative(ROOT, abs).replace(/\\/g, '/'); hits.push(...scanProseNumericsSource({ source: readFileSync(abs, 'utf8'), path }).hits); }
const BASE = join(ROOT, 'tests/lint/.prose-numerics-baseline.json');
const text = readFileSync(BASE, 'utf8'); const old = JSON.parse(text);
const shape = (r) => ({ path: r.path, line: r.line, category: r.category, snippet: r.snippet });
const fresh = hits.map(shape);
const key = (r) => `${r.path}\u0000${r.category}\u0000${r.snippet}`;
const count = (rows) => rows.reduce((m, r) => m.set(key(r), (m.get(key(r)) || 0) + 1), new Map());
const A = count(old), B = count(fresh); const added = [], removed = [];
for (const [k, n] of B) if ((A.get(k) || 0) < n) added.push(k.replace(/\u0000/g, ' | '));
for (const [k, n] of A) if ((B.get(k) || 0) < n) removed.push(k.replace(/\u0000/g, ' | '));
const moved = fresh.filter((r, i) => JSON.stringify(r) !== JSON.stringify(old[i])).length;
const out = `${JSON.stringify(fresh, null, 2)}\n`;
console.log(`rows ${old.length} -> ${fresh.length}; added ${added.length}; removed ${removed.length}; rows whose line moved ${moved}; byte-identical ${out === text}`);
for (const k of added) console.log(`  ADDED   ${k}`); for (const k of removed) console.log(`  REMOVED ${k}`);
if (process.argv.includes('--write')) {
  if (added.length || removed.length) { console.error('REFUSED: a row was added or removed (not a line-only move)'); process.exit(1); }
  writeFileSync(BASE, out); console.log('written');
}
