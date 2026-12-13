import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const [a, b] = process.argv.slice(2);
const files = readdirSync(join(a, 'rows')).filter((f) => f.endsWith('.json')).sort();
let lines = 0, moved = 0, towns = 0; const ex = [];
for (const f of files) {
  const A = JSON.parse(readFileSync(join(a, 'rows', f), 'utf8')), B = JSON.parse(readFileSync(join(b, 'rows', f), 'utf8'));
  let t = 0;
  for (const v of new Set([...Object.keys(A.views || {}), ...Object.keys(B.views || {})])) {
    const x = A.views?.[v] || [], y = B.views?.[v] || [];
    const n = Math.max(x.length, y.length); lines += x.length;
    for (let i = 0; i < n; i++) if (x[i] !== y[i]) { moved++; t++; if (ex.length < 8) ex.push(`${f} ${v}: ${JSON.stringify(x[i])} -> ${JSON.stringify(y[i])}`); }
  }
  if (t) towns++;
}
console.log(`${files.length} births, ${lines} printed lines at the base; lines that move: ${moved}; towns: ${towns}`);
ex.forEach((e) => console.log(e));
