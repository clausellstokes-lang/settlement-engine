#!/usr/bin/env node
/**
 * accountLoad.mjs — what opening the Account page fetches beyond first paint, and first paint
 * itself, read from a fresh `npm run build` (dist/).
 *
 *   node docs/chair/2026-12-05/sixteenth/doors/tools/accountLoad.mjs [distDir]
 *
 * THE ARITHMETIC IS THE SIZE GATE'S (tests/build/vendorPdfLazy.test.js): a chunk's static
 * edges are `from"./x.js"` and bare `import"./x.js"` (dynamic `import()` is not an edge);
 * first paint is the static closure of the entry named by dist/index.html; each file is
 * counted raw, gzip level 9 and Brotli quality 11, summed per file. "Beyond first paint" is
 * the Account page chunk's static closure less the first-paint closure (DOORS 11's reading).
 * It also names which of the gallery's six reading chunks ride the Account page's load, and,
 * when the build was run as `npm run build -- --manifest`, reads the build's own manifest for
 * the chunk that holds src/lib/gallery.js and whether the Account page's static imports reach it.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { brotliCompressSync, constants as Z, gzipSync } from 'node:zlib';

const dist = resolve(process.argv[2] || 'dist');
const assets = join(dist, 'assets');
const SIX = ['gallery', 'galleryVeil', 'coherence-lazy', 'fortune-law', 'fortune-merits', 'ageBands'];

function edges(code) {
  const out = new Set();
  for (const m of code.matchAll(/\bfrom\s*["'](\.\/[^"']+\.js)["']/g)) out.add(m[1].slice(2));
  for (const m of code.matchAll(/(?:^|[;}])import\s*["'](\.\/[^"']+\.js)["']/g)) out.add(m[1].slice(2));
  return [...out];
}

function closure(start) {
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const at = queue.shift();
    for (const dep of edges(readFileSync(join(assets, at), 'utf8'))) {
      if (!seen.has(dep)) { seen.add(dep); queue.push(dep); }
    }
  }
  return seen;
}

function measure(files) {
  let raw = 0; let gzip = 0; let brotli = 0;
  for (const f of files) {
    const bytes = readFileSync(join(assets, f));
    raw += bytes.length;
    gzip += gzipSync(bytes, { level: 9 }).length;
    brotli += brotliCompressSync(bytes, { params: { [Z.BROTLI_PARAM_QUALITY]: 11 } }).length;
  }
  return { files: files.length, raw, gzip, brotli };
}

const html = readFileSync(join(dist, 'index.html'), 'utf8');
const entry = (html.match(/<script[^>]*type="module"[^>]*src="\/assets\/([^"]+)"/) || [])[1];
if (!entry) throw new Error('no entry script in dist/index.html');
const firstPaint = closure(entry);
const accountChunks = readdirSync(assets).filter((f) => /^AccountPage-[A-Za-z0-9_-]+\.js$/.test(f));
if (accountChunks.length !== 1) throw new Error(`expected one AccountPage chunk, found ${accountChunks.length}`);
const account = closure(accountChunks[0]);
const beyond = [...account].filter((f) => !firstPaint.has(f)).sort();
const six = beyond.filter((f) => SIX.some((n) => f.startsWith(`${n}-`)));

const fp = measure([...firstPaint]);
const chunk = measure([accountChunks[0]]);
const be = measure(beyond);
console.log(`first paint: ${fp.files} files, raw ${fp.raw}, gzip ${fp.gzip}, brotli ${fp.brotli}`);
console.log(`Account page chunk ${accountChunks[0]}: raw ${chunk.raw}, gzip ${chunk.gzip}, brotli ${chunk.brotli}`);
console.log(`beyond first paint: ${be.files} files, raw ${be.raw}, gzip ${be.gzip}, brotli ${be.brotli}`);
console.log(`the gallery's six on the Account page's load: ${six.length ? six.join(', ') : 'none'}`);

// THE BUILD'S OWN MODULE LIST (when the one build was run as `npm run build -- --manifest`):
// which chunk holds src/lib/gallery.js, and whether the Account page's static imports reach it.
let manifest = null;
try { manifest = JSON.parse(readFileSync(join(dist, '.vite', 'manifest.json'), 'utf8')); } catch { /* none */ }
if (manifest) {
  // A shared chunk is keyed by its own name (`_<name>-<hash>.js`), an entry by its source path.
  const keyOf = (file) => Object.keys(manifest).find((k) => manifest[k].file === file);
  const pageKey = keyOf(`assets/${accountChunks[0]}`);
  // The chunk holding gallery.js: the Account page's lazy import whose namespace carries
  // `unshareMap` (a local build has no backend address, so the calls' bodies are folded away).
  const accountCode = readFileSync(join(assets, accountChunks[0]), 'utf8');
  const lazy = [...new Set([...accountCode.matchAll(/import\(\s*["']\.\/([^"']+\.js)["']\s*\)/g)].map((m) => m[1]))];
  const holders = lazy.filter((f) => /\bunshareMap:/.test(readFileSync(join(assets, f), 'utf8')));
  if (!pageKey || holders.length !== 1) throw new Error(`manifest: page ${pageKey}, holders ${holders.join(',')}`);
  const galleryKey = keyOf(`assets/${holders[0]}`);
  const seen = new Set([pageKey]);
  const queue = [pageKey];
  while (queue.length) {
    for (const dep of manifest[queue.shift()].imports || []) {
      if (!seen.has(dep)) { seen.add(dep); queue.push(dep); }
    }
  }
  const lazyFrom = Object.entries(manifest)
    .filter(([, v]) => (v.dynamicImports || []).includes(galleryKey)).map(([k]) => k).sort();
  console.log(`manifest: gallery.js's code is held by ${holders[0]} (manifest key ${galleryKey})`);
  console.log(`manifest: the Account page (${pageKey}) reaches ${seen.size} entries by static imports; the gallery's chunk among them: ${seen.has(galleryKey) ? 'YES' : 'no'}`);
  console.log(`manifest: the Account page imports it lazily: ${(manifest[pageKey].dynamicImports || []).includes(galleryKey) ? 'yes' : 'no'}; all who import it lazily: ${lazyFrom.join(', ')}`);
}
