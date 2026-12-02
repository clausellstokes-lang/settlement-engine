// 127-37: attribute a chunk's growth between two fresh builds: raw bytes, then its SKELETON (every identifier of up to three
// characters, `$`-prefixed included, normalised to one; import/export binding lists, mapDeps and chunk file names removed), so
// raw - skeleton is the minifier's binding-name churn and the skeleton's delta is code. Prints the statements the skeleton gained.
// node skeleton37.mjs <distA> <distB> <chunk name: index | engine-core | data | ...>   (index = the entry chunk of index.html)
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const [A, B, NAME] = process.argv.slice(2);
const entryOf = (d) => readFileSync(join(d, 'index.html'), 'utf-8').match(/<script[^>]*type="module"[^>]*src="\/assets\/([^"]+)"/)[1];
const chunk = (d) => readFileSync(join(d, 'assets', NAME === 'index' ? entryOf(d) : readdirSync(join(d, 'assets')).find((x) => new RegExp(`^${NAME}-[A-Za-z0-9_-]{8}\\.js$`).test(x))), 'utf-8');
const skel = (s) => s.replace(/import\s*\{[^}]*\}\s*from\s*"[^"]*"/g, 'IMPORT').replace(/import\s*"[^"]*"/g, 'IMPORT').replace(/export\s*\{[^}]*\}/g, 'EXPORT')
  .replace(/const __vite__mapDeps=[^;]*;/, 'MAPDEPS;').replace(/assets\/[A-Za-z0-9_.-]+\.js/g, 'ASSET').replace(/\.\/[A-Za-z0-9_-]+-[A-Za-z0-9_-]{8}\.js/g, 'CHUNK')
  .replace(/[$_a-zA-Z][$\w]{0,2}(?![$\w])/g, '_');
const a = chunk(A), b = chunk(B), sa = skel(a), sb = skel(b);
console.log(JSON.stringify({ chunk: NAME, raw: b.length - a.length, code: sb.length - sa.length, churn: (b.length - a.length) - (sb.length - sa.length) }));
const m = new Map(); for (const x of sa.split(/[;{}]/)) m.set(x, (m.get(x) || 0) + 1);
for (const x of sb.split(/[;{}]/)) { if (m.get(x)) m.set(x, m.get(x) - 1); else console.log('  +', x.slice(0, 200)); }
for (const [x, v] of m) for (let i = 0; i < v; i++) console.log('  -', x.slice(0, 200));
