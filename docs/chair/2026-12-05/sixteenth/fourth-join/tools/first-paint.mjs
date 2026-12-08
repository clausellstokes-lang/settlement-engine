#!/usr/bin/env node
// first-paint.mjs <distDir> — JOINER 9 (the fourth join's doors step). Measures, from a built dist/:
//   (1) FIRST PAINT: the entry chunk's transitive STATIC import closure (the entry read from
//       dist/index.html), summed raw, gzip level 9 and Brotli quality 11, per file — the same
//       edges and the same compressors as tests/build/vendorPdfLazy.test.js.
//   (2) THE ACCOUNT PAGE: the AccountPage-*.js chunk's static closure LESS the first-paint
//       closure (what opening the Account page fetches beyond first paint), the same three sums,
//       with its files named.
// Usage (from the repository root, after `npm run build`): node <this file> dist
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, brotliCompressSync, constants as Z } from 'node:zlib';
const dist = process.argv[2] || 'dist';
const assets = join(dist, 'assets');
function specs(code) {
  const out = new Set();
  for (const m of code.matchAll(/\bfrom\s*["'](\.\/[^"']+\.js)["']/g)) out.add(m[1].slice(2));
  for (const m of code.matchAll(/(?:^|[;}])import\s*["'](\.\/[^"']+\.js)["']/g)) out.add(m[1].slice(2));
  return [...out];
}
function closure(start) {
  const seen = new Set([start]); const q = [start];
  while (q.length) { const f = q.shift(); for (const d of specs(readFileSync(join(assets, f), 'utf8'))) if (!seen.has(d)) { seen.add(d); q.push(d); } }
  return seen;
}
function sums(files) {
  let raw = 0, gz = 0, br = 0;
  for (const f of files) {
    const b = readFileSync(join(assets, f));
    raw += b.length; gz += gzipSync(b, { level: 9 }).length;
    br += brotliCompressSync(b, { params: { [Z.BROTLI_PARAM_QUALITY]: 11 } }).length;
  }
  return { files: files.length, raw, gzip: gz, brotli: br };
}
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const entry = html.match(/<script[^>]*type="module"[^>]*src="\/assets\/([^"]+)"/)[1];
const fp = closure(entry);
const acct = readdirSync(assets).filter((f) => /^AccountPage-[A-Za-z0-9_-]+\.js$/.test(f));
if (acct.length !== 1) throw new Error(`expected one AccountPage chunk, found ${acct.length}`);
const beyond = [...closure(acct[0])].filter((f) => !fp.has(f)).sort();
const strip = (f) => f.replace(/-[A-Za-z0-9_-]{8}\.js$/, '');
console.log(JSON.stringify({
  firstPaint: { entry: strip(entry), ...sums([...fp].sort()), members: [...fp].sort().map(strip) },
  accountBeyondFirstPaint: { ...sums(beyond), members: beyond.map(strip) },
}, null, 1));
