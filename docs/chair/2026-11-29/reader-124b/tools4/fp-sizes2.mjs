// READER 124b 2: first paint (index.html's module script + its modulepreloads) raw / gzip -9 / Brotli (node zlib default, q11), per
// chunk; and the largest engine and worker chunks. node fp-sizes2.mjs <dist>
import { readFileSync, readdirSync } from 'node:fs'; import { join } from 'node:path'; import { gzipSync, brotliCompressSync } from 'node:zlib'; import { createHash } from 'node:crypto';
const [D] = process.argv.slice(2);
const html = readFileSync(join(D, 'index.html'), 'utf8');
const fp = [...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g), ...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="([^"]+)"/g)].map((m) => m[1].replace(/^\//, ''));
let raw = 0, gz = 0, br = 0; const per = {};
for (const f of fp) { const b = readFileSync(join(D, f)); const g = gzipSync(b, { level: 9 }).length; const r = brotliCompressSync(b).length; raw += b.length; gz += g; br += r; per[f.replace(/-[A-Za-z0-9_-]{8}\.js$/, '')] = [b.length, g, r, createHash('sha1').update(b).digest('hex').slice(0, 12)]; }
const big = {}; for (const f of readdirSync(join(D, 'assets'))) { const m = /^(engine|generation\.worker|generationWorker|worker)[-.]/.exec(f); if (m && f.endsWith('.js')) big[f.replace(/-[A-Za-z0-9_-]{8}\.js$/, '')] = readFileSync(join(D, 'assets', f)).length; }
console.log(JSON.stringify({ n: fp.length, raw, gz, br, per, big }));
