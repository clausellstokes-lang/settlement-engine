// READER 128: PAGE-TRUTH 2's tools/pt-first-paint.js, byte-identical below this line, kept as .cjs (the package is an ES module).
// node fp.js <dist dir>: first paint = the entry module script + every modulepreload + stylesheet named by index.html
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const dist = process.argv[2]; const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const refs = new Set();
for (const m of html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)) refs.add(m[1]);
for (const m of html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="([^"]+)"/g)) refs.add(m[1]);
const js = { raw: 0, gz: 0, br: 0 }; const files = [];
for (const r of refs) { const b = fs.readFileSync(path.join(dist, r.replace(/^\//, '')));
  js.raw += b.length; js.gz += zlib.gzipSync(b, { level: 9 }).length; js.br += zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }).length; files.push(r + ' ' + b.length); }
console.log(JSON.stringify({ files: files.length, ...js })); if (process.argv[3]) console.log(files.join('\n'));
