// node showleaves.mjs <dirA> <dirB> <corpus/seed> [max] : every differing born leaf not explained by the phrase canon
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { canonAll } from './phrases.mjs';
const [A, B, T, MAX = '20'] = process.argv.slice(2);
const ld = (d) => { const t = JSON.parse(gunzipSync(readFileSync(`${d}/${T}.json.gz`)).toString('utf8')); delete t.publicProse; return t; };
function flat(v, p, out) { if (v && typeof v === 'object') { if (Array.isArray(v)) { out.set(`${p}.#len`, v.length); v.forEach((x, i) => flat(x, `${p}[${i}]`, out)); } else { for (const k of Object.keys(v)) flat(v[k], `${p}.${k}`, out); } } else out.set(p, v); return out; }
const fa = flat(ld(A), '', new Map()); const fb = flat(ld(B), '', new Map());
let n = 0;
for (const k of new Set([...fa.keys(), ...fb.keys()])) { const a = fa.get(k); const b = fb.get(k); if (a === b) continue; if (typeof a === 'string' && typeof b === 'string' && canonAll(a) === canonAll(b)) continue; if (n++ < Number(MAX)) console.log(k, '\n   A:', JSON.stringify(a)?.slice(0, 260), '\n   B:', JSON.stringify(b)?.slice(0, 260)); }
console.log('total', n);
