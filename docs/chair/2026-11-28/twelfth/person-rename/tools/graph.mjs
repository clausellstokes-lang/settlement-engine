// the emitted graph of a dist: chunk -> static imports; the lazy `engine` chunk's static importers; where the two rename modules land
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2]; const A = join(dir, 'assets');
const files = readdirSync(A).filter((f) => f.endsWith('.js'));
const specs = (code) => { const s = new Set(); let m; const a = /\bfrom\s*["'](\.\/[^"']+\.js)["']/g; const b = /(?:^|[;}])import\s*["'](\.\/[^"']+\.js)["']/g; while ((m = a.exec(code))) s.add(m[1].slice(2)); while ((m = b.exec(code))) s.add(m[1].slice(2)); return [...s]; };
const stem = (f) => f.replace(/-[A-Za-z0-9_-]{8}\.js$/, '');
const graph = {}; const code = {};
for (const f of files) { code[f] = readFileSync(join(A, f), 'utf8'); graph[f] = specs(code[f]); }
const engine = files.filter((f) => /^engine-[A-Za-z0-9_-]{8}\.js$/.test(f));
const out = {
  chunks: files.length,
  hashes: Object.fromEntries(files.map((f) => [stem(f) + (files.filter((g) => stem(g) === stem(f)).length > 1 ? `#${f}` : ''), f])),
  lazyEngine: engine,
  staticImportersOfLazyEngine: files.filter((f) => graph[f].some((d) => engine.includes(d))),
  personRenameIn: files.filter((f) => /names:[^{}]{0,80}?,forms:[^{}]{0,80}?,held:/.test(code[f])),
  factionRenameIn: files.filter((f) => code[f].includes('relationships[].npc1Name')),
};
console.log(JSON.stringify(out));
