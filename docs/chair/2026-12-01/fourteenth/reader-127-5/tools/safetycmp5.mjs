// READER 127-5 (8): the safety reader surfaces at the line and the tip (my probe's hashes and texts), surface by surface:
// which moved, and the changed words. usage: node safetycmp5.mjs <line.jsonl> <tip.jsonl> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
const [A, B, OUT] = process.argv.slice(2);
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [j.seed, j]));
const L = rd(A), T = rd(B);
const words = (s) => String(s).split(/(\s+)/).filter((w) => w.trim());
const spanDiff = (a, b) => { const x = words(a), y = words(b); let i = 0; while (i < x.length && i < y.length && x[i] === y[i]) i++;
  let j = 0; while (j < x.length - i && j < y.length - i && x[x.length - 1 - j] === y[y.length - 1 - j]) j++;
  return `${x.slice(i, x.length - j).join(' ')} => ${y.slice(i, y.length - j).join(' ')}`; };
const res = { towns: 0, surfaces: 0, moved: [], textSameHashMoved: 0 };
for (const [seed, l] of L) { const t = T.get(seed); res.towns++;
  for (const k of Object.keys(l.h)) { res.surfaces++; if (l.h[k] === t?.h?.[k]) continue;
    const d = l.t?.[k] === t?.t?.[k] ? '(text equal; markup moved)' : spanDiff(l.t?.[k] || '', t?.t?.[k] || ''); if (l.t?.[k] === t?.t?.[k]) res.textSameHashMoved++;
    res.moved.push(`${seed} ${k}: ${d.slice(0, 300)}`); } }
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, surfaces: res.surfaces, moved: res.moved.length, textSameHashMoved: res.textSameHashMoved })); console.log(res.moved.slice(0, 20).join('\n'));
