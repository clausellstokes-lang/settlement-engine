// READER 128 DELTA: node oh-summ.mjs <dir with oh-<tree>.jsonl> <tree> [<tree> ...] — the one-holder plant per tree: rerolls; a
// SECOND HOLDER of a kept card's role (by kind of card), the rerolls showing one, the kept card absent from its role; and every
// role one card held before that two hold after (kept or not). Then each tree's rerolls hashed against the first tree named.
import { readFileSync, existsSync } from 'node:fs';
const [DIR, ...TREES] = process.argv.slice(2);
const runs = Object.fromEntries(TREES.map((t) => [t, existsSync(`${DIR}/oh-${t}.jsonl`) ? readFileSync(`${DIR}/oh-${t}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : []]));
const key = (r) => `${r.town} ${r.plant} #${r.k}`;
for (const t of TREES) {
  const L = runs[t]; const byKind = {}; let rerollsWithSecond = 0; let keptAbsent = 0; let anyDoubled = 0; const ex = [];
  for (const r of L) {
    let s = false;
    for (const k of r.kept) { byKind[k.kind] = byKind[k.kind] || { kept: 0, second: 0 }; byKind[k.kind].kept++; if (k.second > 0) { byKind[k.kind].second += k.second; s = true; if (ex.length < 6) ex.push(`${key(r)}: ${k.kind} "${k.role}" held by ${k.holders.join(', ')}`); } if (!k.keptHolds) keptAbsent++; }
    if (s) rerollsWithSecond++; anyDoubled += r.anyDoubled.length;
  }
  console.log(JSON.stringify({ tree: t, rerolls: L.length, rerollsWithAKeptRoleHeldTwice: rerollsWithSecond, secondHoldersByKind: byKind, keptCardNotHoldingItsRole: keptAbsent, anyOnceHeldRoleHeldTwice: anyDoubled }));
  for (const e of ex) console.log(`   ${e}`);
}
const [first, ...rest] = TREES; const h = new Map(runs[first].map((r) => [key(r), r.outHash]));
for (const t of rest) { let same = 0; for (const r of runs[t]) if (h.get(key(r)) === r.outHash) same++; console.log(`${t} vs ${first}: rerolls byte-identical ${same} of ${runs[t].length}`); }
