// first paint per chunk (raw / gzip -9 / Brotli q11) of a fresh dist: node per.mjs <dist>
import { readFileSync } from 'node:fs'; import { join } from 'node:path'; import { gzipSync, brotliCompressSync } from 'node:zlib';
const D = process.argv[2]; const html = readFileSync(join(D, 'index.html'), 'utf8');
const fp = [...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g), ...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="([^"]+)"/g)].map((m) => m[1].replace(/^\//, ''));
const out = { n: fp.length, raw: 0, gz: 0, br: 0, per: {} };
for (const f of fp) { const b = readFileSync(join(D, f)); const r = { raw: b.length, gz: gzipSync(b, { level: 9 }).length, br: brotliCompressSync(b).length }; out.raw += r.raw; out.gz += r.gz; out.br += r.br; out.per[f.replace(/-[A-Za-z0-9_-]{8}\.js$/, '')] = r; }
console.log(JSON.stringify(out));
