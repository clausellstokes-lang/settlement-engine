// node wr2.mjs : the two moved identities' rows (writers, reach) on each tree, and every file that joined a surface closure
// between the trees (line -> e0b8 -> tip), so the import edge that moved each reach can be named
import { join } from 'node:path';
const ids = ['gender on npcs', 'input on supplyShipments'];
const M = {};
for (const T of ['line', 'e0b8', 'tip']) {
  const R = `/home/user/w-${T}`; process.chdir(R);
  const { measure } = await import(join(R, 'scripts/check-writer-reach.mjs'));
  const live = await measure({ root: R });
  const rel = (f) => (f.startsWith(R) ? f.slice(R.length + 1) : f);
  M[T] = { closures: Object.fromEntries(Object.entries(live.closures).map(([c, s]) => [c, new Set([...s].map(rel))])), rows: {} };
  for (const row of live.verdicts.values()) if (ids.includes(row.identity)) M[T].rows[row.identity] = JSON.stringify(row, (k, v) => (v instanceof Set ? [...v] : v)).slice(0, 1500);
}
for (const id of ids) for (const T of ['line', 'e0b8', 'tip']) console.log(`ROW ${T} ${id}: ${M[T].rows[id]}`);
for (const [a, b] of [['line', 'e0b8'], ['e0b8', 'tip']]) for (const c of Object.keys(M[b].closures)) {
  const A = M[a].closures[c] || new Set(); const B = M[b].closures[c];
  const add = [...B].filter((f) => !A.has(f)); const rm = [...A].filter((f) => !B.has(f));
  if (add.length || rm.length) console.log(`CLOSURE ${a}->${b} ${c}: +${add.length} -${rm.length} | + ${add.slice(0, 25).join(' ')} | - ${rm.slice(0, 10).join(' ')}`);
}
process.exit(0);
