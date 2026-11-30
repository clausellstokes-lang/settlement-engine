// READER 124b: first paint (index.html's module script + modulepreloads) raw / gzip -9 / Brotli (node zlib defaults, q11), the
// data chunk's sha1, and the module set of the first-paint chunks from the dump graph. node fp-sizes.mjs <dist> <graph.json>
import { readFileSync } from 'node:fs'; import { join } from 'node:path'; import { gzipSync, brotliCompressSync } from 'node:zlib'; import { createHash } from 'node:crypto';
const [D, G] = process.argv.slice(2);
const html = readFileSync(join(D, 'index.html'), 'utf8');
const fp = [...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g), ...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="([^"]+)"/g)].map((m) => m[1].replace(/^\//, ''));
let raw = 0, gz = 0, br = 0; const per = {};
for (const f of fp) { const b = readFileSync(join(D, f)); raw += b.length; gz += gzipSync(b, { level: 9 }).length; br += brotliCompressSync(b).length; per[f.replace(/-[A-Za-z0-9_-]{8}\.js$/, '')] = [b.length, createHash('sha1').update(b).digest('hex').slice(0, 12)]; }
const g = JSON.parse(readFileSync(G, 'utf8'));
const eager = [...new Set(g.chunks.filter((c) => fp.includes(c.file)).flatMap((c) => c.modules))].filter((m) => m.startsWith('/src/')).sort();
console.log(JSON.stringify({ n: fp.length, raw, gz, br, per, eagerSrcModules: eager.length }));
console.error(eager.join('\n'));
