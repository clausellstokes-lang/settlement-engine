// usage (cwd = a built tree): node closure.mjs -> raw / gzip / brotli of the entry static closure (vendorPdfLazy's rule)
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
const dist = join(process.cwd(), 'dist'), assets = join(dist, 'assets');
const specs = (code) => { const s = new Set(); let m; const a = /\bfrom\s*["'](\.\/[^"']+\.js)["']/g, b = /(?:^|[;}])import\s*["'](\.\/[^"']+\.js)["']/g;
  while ((m = a.exec(code))) s.add(m[1].replace('./', '')); while ((m = b.exec(code))) s.add(m[1].replace('./', '')); return [...s]; };
const entry = readFileSync(join(dist, 'index.html'), 'utf-8').match(/<script[^>]*type="module"[^>]*src="\/assets\/([^"]+)"/)[1];
const seen = new Set([entry]); const q = [entry];
while (q.length) { const f = q.shift(); for (const d of specs(readFileSync(join(assets, f), 'utf-8'))) if (!seen.has(d)) { seen.add(d); q.push(d); } }
let raw = 0, gz = 0, br = 0; const where = [];
for (const f of [...seen].sort()) { const b = readFileSync(join(assets, f)); raw += statSync(join(assets, f)).size; gz += gzipSync(b, { level: 9 }).length;
  br += brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length; if (b.includes('an unseen interest')) where.push(f); }
console.log(JSON.stringify({ files: seen.size, raw, gzip: gz, brotli: br, publicSafeIn: where }));
