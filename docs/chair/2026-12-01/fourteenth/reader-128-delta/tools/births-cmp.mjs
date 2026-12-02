// READER 128 DELTA: node births-cmp.mjs <run A> <run B> — births of two commits, town by town, on rd.measure's own hashes:
// `born` (the record the pipeline returns) and `town` (stamped with the public prose). Reads rd.*.jsonl or rdb.*.jsonl in each.
import { readFileSync, readdirSync } from 'node:fs';
const load = (dir) => { const m = new Map(); for (const f of readdirSync(dir).filter((x) => /^rdb?\.\d+\.jsonl$/.test(x))) for (const l of readFileSync(`${dir}/${f}`, 'utf8').split('\n').filter(Boolean)) { const j = JSON.parse(l); m.set(`${j.corpus}:${j.seed}`, j); } return m; };
const [A, B] = process.argv.slice(2).map(load);
let both = 0; const bornMoved = []; const townMoved = []; const onlyA = [...A.keys()].filter((k) => !B.has(k)); const onlyB = [...B.keys()].filter((k) => !A.has(k));
for (const [k, a] of A) { const b = B.get(k); if (!b) continue; both++; if (a.born !== b.born) bornMoved.push(k); if (a.town !== b.town) townMoved.push(k); }
console.log(JSON.stringify({ a: A.size, b: B.size, both, bornMoved: bornMoved.length, townMoved: townMoved.length, onlyA: onlyA.length, onlyB: onlyB.length, byCorpus: { C: [...A.keys()].filter((k) => k.startsWith('C:') && B.has(k)).length, V: [...A.keys()].filter((k) => k.startsWith('V:') && B.has(k)).length } }));
for (const k of [...new Set([...bornMoved, ...townMoved])].slice(0, 40)) console.log('MOVED', k);
