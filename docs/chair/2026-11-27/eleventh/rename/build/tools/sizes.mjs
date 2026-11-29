// the owner's size row of a fresh dist: first paint (entry + modulepreloads) and the named chunks, raw / gzip / Brotli
import { readFileSync, readdirSync } from 'node:fs'; import { join } from 'node:path'; import { gzipSync, brotliCompressSync } from 'node:zlib';
const D = process.argv[2]; const A = join(D, 'assets');
const sz = (b) => ({ raw: b.length, gzip: gzipSync(b, { level: 9 }).length, brotli: brotliCompressSync(b).length });
const sum = (xs) => xs.reduce((a, x) => ({ raw: a.raw + x.raw, gzip: a.gzip + x.gzip, brotli: a.brotli + x.brotli }), { raw: 0, gzip: 0, brotli: 0 });
const html = readFileSync(join(D, 'index.html'), 'utf8');
const fp = [...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g), ...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="([^"]+)"/g)].map((m) => m[1].replace(/^\//, ''));
const files = readdirSync(A).filter((f) => f.endsWith('.js'));
const pick = (re) => { const hit = files.filter((f) => re.test(f)); return { files: hit, ...sum(hit.map((f) => sz(readFileSync(join(A, f))))) }; };
console.log(JSON.stringify({
  firstPaint: { preloads: fp.length - 1, ...sum(fp.map((f) => sz(readFileSync(join(D, f))))) },
  generationWorker: pick(/^generation\.worker-/), engine: pick(/^engine-[A-Za-z0-9_-]{8}\.js$/),
  pdfRenderWorker: pick(/^pdfRender\.worker-/), advanceWorker: pick(/^advance[A-Za-z]*\.worker-/),
}, null, 1));
