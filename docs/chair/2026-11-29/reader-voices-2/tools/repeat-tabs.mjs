// node repeat-tabs.mjs <corpus> : tabs that repeat a temper at the tip and did not before V-8 (7) (e4f0024b9), in the rendered sample
import { readFileSync, readdirSync } from 'node:fs';
const [CORPUS] = process.argv.slice(2);
const dir = '/home/user/rv2/out';
const rows = readdirSync(dir).filter((f) => new RegExp(`^plans-${CORPUS}\\.\\d+\\.jsonl$`).test(f)).flatMap((f) => readFileSync(`${dir}/${f}`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
const sample = new Set(JSON.parse(readFileSync(`/home/user/rv2/sample-${CORPUS}.json`, 'utf8')).map((r) => r.seed));
const names = Object.keys(rows[0].per);
let newly = 0; let cured = 0; let both = 0; const inSample = [];
const sizes = {};
for (const r of rows) {
  let prev = null; for (const n of names) { if (r.per[n].same) r.per[n].plan = prev; prev = r.per[n].plan; }
  const tabsOf = (plan) => { const m = new Map(); for (const q of plan.quotes) { if (!m.has(q.tab)) m.set(q.tab, []); m.get(q.tab).push(q); } return m; };
  const B = tabsOf(r.per.e4f0024b9.plan); const T = tabsOf(r.per['23c6d4d15'].plan);
  for (const [tab, qs] of T) {
    const rep = (list) => new Set(list.map((q) => q.temper)).size < list.length;
    const b = B.get(tab) || [];
    if (rep(qs) && !rep(b)) { newly += 1; sizes[r.size] = (sizes[r.size] || 0) + 1; if (sample.has(r.seed)) inSample.push({ seed: r.seed, tab, before: b.map((q) => `${q.temper}: "${q.text}" — ${q.name}, ${q.role}`), after: qs.map((q) => `${q.temper}: "${q.text}" — ${q.name}, ${q.role}`) }); }
    else if (rep(qs) && rep(b)) both += 1;
  }
  for (const [tab, qs] of B) { const t = T.get(tab) || []; const rep = (list) => new Set(list.map((q) => q.temper)).size < list.length; if (rep(qs) && !rep(t)) cured += 1; }
}
console.log(`${CORPUS}: tabs newly repeating a temper under V-8 (7): ${newly} (by size ${JSON.stringify(sizes)}); no longer repeating: ${cured}; repeating before and after: ${both}; newly repeating in my rendered sample: ${inSample.length}`);
for (const x of inSample) { console.log(`  ${x.seed} · ${x.tab}`); console.log('    BEFORE (e4f0024b9):'); for (const l of x.before) console.log('      ' + l); console.log('    AFTER (tip):'); for (const l of x.after) console.log('      ' + l); }
