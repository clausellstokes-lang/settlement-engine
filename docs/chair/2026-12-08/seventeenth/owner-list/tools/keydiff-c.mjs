// OWNER-LIST C (copied from part A's keydiff-a.mjs, unchanged but for its name): the copy files' keys, flattened at two commits and compared value by value (strings in arrays included,
// one-word strings included: the extractor's two gaps). Run from the repository root:
//   node docs/chair/2026-12-08/seventeenth/owner-list/tools/keydiff-c.mjs <base> <tip> src/copy/en.js src/copy/footer.js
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
// C: a key is the lane's only if one of the lane's own commits (first parent, no merge) changed it; a key only a
// merge changed is left out and counted on stderr.
const own = execFileSync('git', ['log', '--first-parent', '--no-merges', '--format=%H', `${base}..${tip}`], { encoding: 'utf8' }).split('\n').filter(Boolean);
for (const f of files) {
  const A = flat(await load(base, f)), B = flat(await load(tip, f));
  const mine = new Set();
  for (const c of own) {
    if (!execFileSync('git', ['diff-tree', '--no-commit-id', '--name-only', '-r', c, '--', f], { encoding: 'utf8' }).trim()) continue;
    const P = flat(await load(`${c}^1`, f)), Q = flat(await load(c, f));
    for (const k of new Set([...Object.keys(P), ...Object.keys(Q)])) if (P[k] !== Q[k]) mine.add(k);
  }
  let left = 0;
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    if (A[k] === B[k]) continue;
    if (!mine.has(k)) { left++; continue; }
    console.log([f.split('/').pop(), k, A[k] === undefined ? '(none)' : A[k], B[k] === undefined ? '(none)' : B[k]].join('\t'));
  }
  console.error(`${f}: ${left} changed keys left out as a merge's`);
}
