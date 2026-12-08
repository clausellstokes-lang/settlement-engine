// OWNER-LIST A: the copy files' keys, flattened at two commits and compared value by value (strings in arrays included,
// one-word strings included: the extractor's two gaps). Run from the repository root:
//   node docs/chair/2026-12-08/seventeenth/owner-list/tools/keydiff-a.mjs <base> <tip> src/copy/en.js src/copy/landing.js src/copy/pricingPage.js
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [base, tip, ...files] = process.argv.slice(2);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keydiff-'));
async function load(sha, f) {
  const d = path.join(dir, sha, path.dirname(f)); fs.mkdirSync(d, { recursive: true });
  for (const g of fs.readdirSync(path.dirname(f)).filter((x) => /\.js$/.test(x))) {
    try { fs.writeFileSync(path.join(d, g), execFileSync('git', ['show', `${sha}:${path.dirname(f)}/${g}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch {}
  }
  return import(path.join(d, path.basename(f)));
}
const flat = (o, p = '', out = {}) => {
  if (typeof o === 'string') out[p] = o;
  else if (o && typeof o === 'object') for (const k of Object.keys(o)) flat(o[k], p ? `${p}.${k}` : k, out);
  return out;
};
for (const f of files) {
  const A = flat(await load(base, f)), B = flat(await load(tip, f));
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    if (A[k] === B[k]) continue;
    console.log([f.split('/').pop(), k, A[k] === undefined ? '(none)' : A[k], B[k] === undefined ? '(none)' : B[k]].join('\t'));
  }
}
