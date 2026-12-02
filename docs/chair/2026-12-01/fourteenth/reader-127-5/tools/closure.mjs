// READER 127 Q7: the entry's static closure over dist (vendorPdfLazy.test.js's own walk), raw / gzip 9 / brotli 11; and the workers
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
const D = process.argv[2]; const A = join(D, 'assets');
const html = readFileSync(join(D, 'index.html'), 'utf-8');
const entry = html.match(/<script[^>]*type="module"[^>]*src="\/assets\/([^"]+)"/)[1];
const specs = (code) => { const s = new Set(); let m; const f = /\bfrom\s*["'](\.\/[^"']+\.js)["']/g; const b = /(?:^|[;}])import\s*["'](\.\/[^"']+\.js)["']/g; while ((m = f.exec(code))) s.add(m[1].slice(2)); while ((m = b.exec(code))) s.add(m[1].slice(2)); return [...s]; };
const seen = new Set([entry]); const q = [entry];
while (q.length) { const f = q.shift(); for (const d of specs(readFileSync(join(A, f), 'utf-8'))) if (!seen.has(d)) { seen.add(d); q.push(d); } }
let raw = 0, gz = 0, br = 0; const per = [];
for (const f of [...seen].sort()) { const b = readFileSync(join(A, f)); const g = gzipSync(b, { level: 9 }).length; const r = brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length; raw += b.length; gz += g; br += r; per.push([f.replace(/-[A-Za-z0-9_-]{8}\.js$/, ''), b.length, g, r]); }
const workers = readdirSync(A).filter((f) => /worker/i.test(f)).map((f) => [f.replace(/-[A-Za-z0-9_-]{8}\.js$/, ''), statSync(join(A, f)).size]);
console.log(JSON.stringify({ entry, files: seen.size, raw, gzip: gz, brotli: br, per, workers }));
