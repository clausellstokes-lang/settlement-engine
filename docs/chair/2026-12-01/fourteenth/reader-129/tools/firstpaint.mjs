// First paint of a fresh `dist/`: index.html, its entry module, every modulepreload and every stylesheet it names.
// Prints raw, gzip (level 9) and Brotli (quality 11) bytes, and the file list. Usage: node firstpaint.mjs <tree>
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
const tree = process.argv[2]; const dist = join(tree, 'dist');
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const refs = new Set();
for (const m of html.matchAll(/<script[^>]+type="module"[^>]+src="([^"]+)"/g)) refs.add(m[1]);
for (const m of html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+)"/g)) refs.add(m[1]);
for (const m of html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)) refs.add(m[1]);
let raw = Buffer.byteLength(html), gz = gzipSync(html, { level: 9 }).length, br = brotliCompressSync(html, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
const files = [];
for (const r of refs) { const p = join(dist, r.replace(/^\//, '')); if (!existsSync(p)) { files.push([r, 'MISSING']); continue; } const b = readFileSync(p); raw += b.length; gz += gzipSync(b, { level: 9 }).length; br += brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length; files.push([r.replace(/-[A-Za-z0-9_]{8}\./, '-*.'), b.length]); }
console.log(JSON.stringify({ raw, gzip: gz, brotli: br, files: files.length, list: files }));
