// sab5-moves.mjs (SOUTH ASIAN BUILD 5; a measure): every printed line that moves between two renders of one plan, by
// culture: births, towns and lines moved; the moved spans old beside new (towns, lines), most towns first; and moved spans
// whose new line still holds a church or druid word.  node sab5-moves.mjs <baseOut> <tipOut> [--spans=N] [--culture=c]
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const [a, b, ...fl] = process.argv.slice(2);
const N = Number((fl.find((f) => f.startsWith('--spans=')) || '--spans=60').split('=')[1]);
const only = (fl.find((f) => f.startsWith('--culture=')) || '').split('=')[1];
const CH = /\b(church(es)?|parish(es|ioners?)?|chapels?|cathedrals?|abbe(y|ys)|abbots?|abbess(es)?|bishops?|tithes?|confess(ion|ed)|godparents?|pulpit|chaplains?|indulgences?|sacrament(s|al)?|druid(s|ic)?|archdruid|grove-warden)\b/i;
const per = new Map(); const spans = new Map(); let still = 0, lengthDiff = 0;
for (const f of readdirSync(join(a, 'rows')).filter((x) => x.endsWith('.json')).sort()) {
  if (!existsSync(join(b, 'rows', f))) { console.log('MISSING at tip', f); continue; }
  const A = JSON.parse(readFileSync(join(a, 'rows', f), 'utf8')), B = JSON.parse(readFileSync(join(b, 'rows', f), 'utf8'));
  const c = A.culture; if (only && c !== only) continue;
  const p = per.get(c) || { births: 0, towns: 0, lines: 0, total: 0 }; per.set(c, p); p.births++;
  let t = 0;
  for (const v of new Set([...Object.keys(A.views || {}), ...Object.keys(B.views || {})])) {
    const x = A.views?.[v] || [], y = B.views?.[v] || []; p.total += x.length;
    if (x.length !== y.length) { lengthDiff++; console.log('LENGTH', f, v, x.length, y.length); }
    for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) {
      t++; p.lines++;
      const X = x[i] || '', Y = y[i] || '';
      let h = 0; while (h < X.length && X[h] === Y[h]) h++; let k = 0; while (k < X.length - h && k < Y.length - h && X[X.length - 1 - k] === Y[Y.length - 1 - k]) k++;
      const o = X.slice(Math.max(0, h - 30), X.length - k + 12).replace(/\d+/g, '#'), n = Y.slice(Math.max(0, h - 30), Y.length - k + 12).replace(/\d+/g, '#');
      if (CH.test(n)) still++;
      const key = `${c} | ${o} | ${n}`; const s = spans.get(key) || { towns: new Set(), lines: 0, views: new Set() }; spans.set(key, s); s.towns.add(f); s.lines++; s.views.add(v.split('/')[0]);
    }
  }
  if (t) p.towns++;
}
for (const [c, p] of per) console.log(`${c}: ${p.births} births, ${p.total} printed lines; moved ${p.lines} lines in ${p.towns} towns`);
console.log(`moved spans whose new line still holds a church or druid word: ${still}; views whose length differs: ${lengthDiff}`);
for (const [k, s] of [...spans].sort((x, y) => y[1].towns.size - x[1].towns.size || y[1].lines - x[1].lines).slice(0, N)) console.log(`${s.towns.size}t ${s.lines}l [${[...s.views].join(',')}] ${k}`);
console.log(`distinct spans: ${spans.size}`);
