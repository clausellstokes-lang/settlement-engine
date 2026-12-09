// Summarise the DM Screen runs: per state, the distinct pages (nothing open; a town open, DM and Player faces), masked
// for the town's own name and figures; then the comparisons the reading asks for.
const fs = require('fs');
const D = '/tmp/claude-0/s/914913779936/scratchpad/dc6/';
const labels = process.argv.slice(2);
const mask = (lines) => { const out = []; let name = null; lines.forEach((l, i) => { if ((lines[i - 1] === 'Dossier' || lines[i - 1] === 'Player-safe') && !name && l !== 'Player-safe') name = l; }); return lines.map((l) => (name ? l.split(name).join('<NAME>') : l).replace(/\d[\d,]*/g, '#')); };
const sig = (r) => r ? JSON.stringify({ t: mask(r.mainText), c: r.controls.map((x) => x.replace(/\d[\d,]*/g, '#')), h: r.heads, m: r.marks, d: r.doors, sM: r.stemsMain }) : 'null';
const S = {};
for (const L of labels) {
  const o = JSON.parse(fs.readFileSync(D + `out-${L}.json`, 'utf8'));
  const per = { empty: new Map(), dm: new Map(), player: new Map(), forged: o.filter((c) => c.forged).length, n: o.length, errors: o.reduce((a, c) => a + c.errors.length, 0), off: o.reduce((a, c) => a + c.off.length, 0), overflow: o.filter((c) => c.empty.overflow || c.dm.overflow).map((c) => c.w + c.id) };
  for (const c of o) for (const k of ['empty', 'dm', 'player']) { const s = sig(c[k]); if (!per[k].has(s)) per[k].set(s, []); per[k].get(s).push(`${c.w}/${c.id}`); }
  S[L] = per;
  console.log(`== ${L}: cells ${per.n}, forged ${per.forged}, page errors ${per.errors}, off-origin ${per.off}, overflow ${JSON.stringify(per.overflow)}`);
  for (const k of ['empty', 'dm', 'player']) console.log(`  ${k}: ${per[k].size} distinct page(s): ${[...per[k].values()].map((v) => v.length).join('+')}`);
}
const one = (L, k) => S[L] && [...S[L][k].keys()];
const cmp = (a, b) => { for (const k of ['empty', 'dm', 'player']) { const A = one(a, k), B = one(b, k); if (!A || !B) continue; const eq = A.length === B.length && A.every((x) => B.includes(x)); console.log(`  ${a} vs ${b} [${k}]: ${eq ? 'EQUAL' : 'DIFFER'}`); if (!eq && process.env.SHOW) { console.log('    A:', A.map((x) => JSON.parse(x).t.join(' | ')).join(' || ').slice(0, 900)); console.log('    B:', B.map((x) => JSON.parse(x).t.join(' | ')).join(' || ').slice(0, 900)); } } };
const pairs = (process.env.PAIRS || '').split(';').filter(Boolean).map((p) => p.split(','));
for (const [a, b] of pairs) cmp(a, b);
