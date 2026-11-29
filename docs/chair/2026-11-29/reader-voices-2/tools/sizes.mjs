// node sizes.mjs <dist dir> ...   : the first paint (the entry of index.html and its STATIC import closure), by raw, gzip, Brotli;
// the named chunks; and who statically imports the voices-lines chunk.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import { join } from 'node:path';
const staticImports = (src) => {
  const out = new Set();
  // static forms only: `import ... from "./x.js"`, `import "./x.js"`, `export ... from "./x.js"`; never `import("./x.js")`
  for (const m of src.matchAll(/(?:^|[;}\s])(?:import|export)\s*(?:[^"'()]*?\sfrom\s*)?["']\.\/([^"']+\.js)["']/g)) out.add(m[1]);
  for (const m of src.matchAll(/(?:import|from)"\.\/([^"]+\.js)"/g)) out.add(m[1]);
  return [...out];
};
const res = {};
for (const dist of process.argv.slice(2)) {
  const A = join(dist, 'assets');
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const entry = [...html.matchAll(/<script[^>]+type="module"[^>]+src="\/assets\/([^"]+\.js)"/g)].map((m) => m[1]);
  const seen = new Set(); const stack = [...entry];
  while (stack.length) { const f = stack.pop(); if (seen.has(f)) continue; seen.add(f); const src = readFileSync(join(A, f), 'utf8'); for (const d of staticImports(src)) { // drop dynamic import( targets: a name preceded by `import(`
      if (new RegExp(`import\\(\\s*["']\\./${d.replace(/[.*+?^$()|[\]\\]/g, '\\$&')}["']`).test(src) && !new RegExp(`(?:from|import)\\s*["']\\./${d.replace(/[.*+?^$()|[\]\\]/g, '\\$&')}["']`).test(src.replace(/import\(\s*["'][^"']+["']\s*\)/g, ''))) continue;
      stack.push(d); } }
  const files = [...seen].sort();
  const raw = files.reduce((a, f) => a + statSync(join(A, f)).size, 0);
  const gz = files.reduce((a, f) => a + gzipSync(readFileSync(join(A, f)), { level: 9 }).length, 0);
  const br = files.reduce((a, f) => a + brotliCompressSync(readFileSync(join(A, f)), { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length, 0);
  const all = readdirSync(A);
  const named = {};
  for (const pre of ['voices-lines', 'voicePlan', 'data-lazy', 'CardVoice', 'engine-core', 'worldState', 'relationshipState', 'SettlementPDF', 'generateSettlementPDF']) {
    const hit = all.filter((f) => new RegExp(`^${pre}-[\\w-]+\\.js$`).test(f));
    named[pre] = hit.map((f) => `${f.replace(/-[\w-]{8,}\.js$/, '')}:${statSync(join(A, f)).size}`).join(', ') || '-';
  }
  const workers = all.filter((f) => /worker/i.test(f) && f.endsWith('.js')).map((f) => `${f.replace(/-[\w-]{8,}\.js$/, '')}:${statSync(join(A, f)).size}`).sort();
  const lines = all.find((f) => /^voices-lines-[\w-]+\.js$/.test(f));
  const importers = lines ? all.filter((f) => f.endsWith('.js') && f !== lines && new RegExp(`(?:from|import)\\s*["']\\./${lines.replace(/[.*+?^$()|[\]\\]/g, '\\$&')}["']`).test(readFileSync(join(A, f), 'utf8'))).map((f) => f.replace(/-[\w-]{8,}\.js$/, '')) : [];
  const lazyImporters = all.filter((f) => f.endsWith('.js') && /(?:from|import)\s*["']\.\/data-lazy-[\w-]+\.js["']/.test(readFileSync(join(A, f), 'utf8'))).length;
  const inFirst = files.filter((f) => /voice|data-lazy|worldState/i.test(f));
  res[dist] = { entry, files: files.length, raw, gz, br, named, workers, linesImporters: importers, dataLazyStaticImporters: lazyImporters, firstPaintHolds: inFirst, jsFiles: all.filter((f) => f.endsWith('.js')).length };
  console.log(dist, JSON.stringify(res[dist], null, 1));
}
const ks = Object.keys(res);
if (ks.length >= 2) { const a = res[ks[0]]; for (const k of ks.slice(1)) { const b = res[k]; console.log(`${k} minus ${ks[0]}: first paint raw ${b.raw - a.raw}, gzip ${b.gz - a.gz}, Brotli ${b.br - a.br}`); } }
