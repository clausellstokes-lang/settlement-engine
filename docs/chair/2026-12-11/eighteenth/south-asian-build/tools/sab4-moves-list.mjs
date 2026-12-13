// sab4-moves-list.mjs (SOUTH ASIAN BUILD 4; a measure, it changes nothing under src or tests): every printed line that moves between two
// renders of the plan, as its moved span old beside new, by culture and view family; counts moves outside the five and moved spans
// that still hold a church word. Usage: node sab4-moves-list.mjs <baseOut> <tipOut>
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const [a, b] = process.argv.slice(2);
const CH = /\b(church(es)?|parish(es|ioners?)?|cathedrals?|abbots?|abbess(es)?|bishops?|tithes?|clergy|confess(ion|ed)|godparents?|pulpit|chaplains?|indulgences?|sacrament(s|al)?|druid(s|ic)?|archdruid)\b/i;
const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
const tab = new Map(); let outside = 0, stillChurch = 0;
for (const f of readdirSync(join(a, 'rows')).filter((x) => x.endsWith('.json'))) {
  const A = JSON.parse(readFileSync(join(a, 'rows', f), 'utf8')), B = JSON.parse(readFileSync(join(b, 'rows', f), 'utf8'));
  for (const v of Object.keys(A.views || {})) { const x = A.views[v], y = B.views[v] || []; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) {
    if (!FIVE.includes(A.culture)) outside++;
    // the moved span alone: strip the common head and tail
    let h = 0; while (h < x[i].length && x[i][h] === y[i][h]) h++; let t = 0; while (t < x[i].length - h && x[i][x[i].length - 1 - t] === y[i][y[i].length - 1 - t]) t++;
    const o = x[i].slice(Math.max(0, h - 25), x[i].length - t + 10), n = y[i].slice(Math.max(0, h - 25), y[i].length - t + 10);
    if (CH.test(y[i]) && CH.test(n)) stillChurch++;
    const k = `${A.culture} | ${v.split('/')[0]} | ${o} | ${n}`; tab.set(k, (tab.get(k) || 0) + 1);
  } }
}
for (const [k, n] of [...tab].sort()) console.log(n, '|', k);
console.log('moved outside the five:', outside, '; moved spans still holding a church word:', stillChurch);
