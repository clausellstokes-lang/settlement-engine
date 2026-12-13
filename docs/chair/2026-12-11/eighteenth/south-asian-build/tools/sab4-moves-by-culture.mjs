// sab4-moves-by-culture.mjs (SOUTH ASIAN BUILD 4; a measure, it changes nothing under src or tests): every printed line that
// moves between two renders of the plan (`sab-render.mjs`), by culture and view family, old beside new; and how many moved
// lines are not the one line the unit names (here the butcher's). Usage: node sab4-moves-by-culture.mjs <baseOut> <tipOut>
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const [a, b] = process.argv.slice(2);
const files = readdirSync(join(a, 'rows')).filter((f) => f.endsWith('.json')).sort();
const tab = new Map(); const towns = new Map(); const perCulture = new Map(); let other = 0;
for (const f of files) {
  const A = JSON.parse(readFileSync(join(a, 'rows', f), 'utf8')), B = JSON.parse(readFileSync(join(b, 'rows', f), 'utf8'));
  const c = A.culture; perCulture.set(c, (perCulture.get(c) || 0) + 1);
  for (const v of new Set([...Object.keys(A.views || {}), ...Object.keys(B.views || {})])) {
    const x = A.views?.[v] || [], y = B.views?.[v] || [];
    if (x.length !== y.length) { other++; console.log('LENGTH', f, v); }
    for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) {
      const ok = /Beef, pork, mutton\. Slaughtered and dressed on premises or nearby\./.test(x[i] || '');
      if (!ok) { other++; console.log('OTHER', f, v, x[i], '->', y[i]); }
      const k = `${c} | ${v.split('/')[0]} | ${x[i]} | ${y[i]}`; tab.set(k, (tab.get(k) || 0) + 1);
      if (!towns.has(c)) towns.set(c, new Set()); towns.get(c).add(f);
    }
  }
}
console.log('births by culture', JSON.stringify(Object.fromEntries(perCulture)));
for (const [k, n] of [...tab].sort()) console.log(n, '|', k);
for (const [c, s] of towns) console.log('towns', c, s.size);
console.log('lines moved that are not the butcher line:', other);
