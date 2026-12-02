// Replicates tests/build/vendorPdfLazy.test.js :: entryStaticClosure + entryTransferMeasurement over a dist dir.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, brotliCompressSync, constants as Z } from 'node:zlib';
const dist = process.argv[2];
const assets = join(dist, 'assets');
const html = readFileSync(join(dist, 'index.html'), 'utf-8');
const entry = html.match(/<script[^>]*type="module"[^>]*src="\/assets\/([^"]+)"/)[1];
function specs(code) {
  const s = new Set(); let m;
  const a = /\bfrom\s*["'](\.\/[^"']+\.js)["']/g; const b = /(?:^|[;}])import\s*["'](\.\/[^"']+\.js)["']/g;
  while ((m = a.exec(code))) s.add(m[1].replace('./', ''));
  while ((m = b.exec(code))) s.add(m[1].replace('./', ''));
  return [...s];
}
const seen = new Set([entry]); const q = [entry];
while (q.length) { const f = q.shift(); for (const d of specs(readFileSync(join(assets, f), 'utf-8'))) if (!seen.has(d)) { seen.add(d); q.push(d); } }
let raw = 0, gz = 0, br = 0; const rows = [];
for (const f of [...seen].sort()) {
  const bytes = readFileSync(join(assets, f));
  const g = gzipSync(bytes, { level: 9 }).length;
  const r = brotliCompressSync(bytes, { params: { [Z.BROTLI_PARAM_QUALITY]: 11 } }).length;
  raw += bytes.length; gz += g; br += r;
  rows.push(`${String(bytes.length).padStart(9)} ${String(g).padStart(8)} ${String(r).padStart(8)}  ${f}`);
}
console.log(rows.join('\n'));
console.log(`TOTAL files ${seen.size} raw ${raw} gzip ${gz} brotli ${br}`);
