// node analyze-k327p.mjs <base.jsonl> <cure.jsonl>: per town, the owner page's and the shared page's lines that differ base vs cure
import { readFileSync } from 'node:fs';
const load = (p) => new Map(readFileSync(p, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((d) => [d.seed, d]));
const [A, B] = [load(process.argv[2]), load(process.argv[3])];
const diff = (a = {}, b = {}) => { const out = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] || []; const y = b[k] || []; const cx = new Map(); for (const l of x) cx.set(l, (cx.get(l) || 0) + 1); for (const l of y) cx.set(l, (cx.get(l) || 0) - 1); for (const [l, n] of cx) if (n) out.push(`${k} ${n > 0 ? 'GONE' : 'CAME'} x${Math.abs(n)} ${l.slice(0, 140)}`); } return out; };
let towns = 0, errs = 0; const owner = [], share = [];
for (const [seed, a] of A) {
  const b = B.get(seed); if (!b) continue; towns += 1;
  if (a.err || b.err) { errs += 1; console.log('ERR', seed, a.err, b.err); continue; }
  for (const l of diff(a.owner, b.owner)) owner.push(`${seed} ${l}`);
  for (const l of diff(a.share, b.share)) share.push(`${seed} ${l}`);
}
console.log(JSON.stringify({ towns, errs, ownerLines: owner.length, ownerTowns: new Set(owner.map((l) => l.split(' ')[0])).size, shareLines: share.length, shareTowns: new Set(share.map((l) => l.split(' ')[0])).size }));
for (const l of owner) console.log('OWNER', l);
for (const l of share) console.log('SHARE', l);
