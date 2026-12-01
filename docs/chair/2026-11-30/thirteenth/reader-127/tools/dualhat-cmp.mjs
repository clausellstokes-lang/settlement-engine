// READER 127 (second seat): the dual-hat census compared, e0b8bb8fa against the tip (and the line), card by card
import { readFileSync } from 'node:fs';
const L = (t) => JSON.parse(readFileSync(`/home/user/scratch/d/dualhat-${t}.json`, 'utf8')).rows;
const line = L('line'); const e0 = L('e0b8'); const tip = L('tip');
const k = (r) => `${r.town}|${r.name}`;
const mE = new Map(e0.map((r) => [k(r), r])); const mL = new Map(line.map((r) => [k(r), r]));
const F = ['hats', 'hatsPub', 'conn', 'connPub', 'seatNpc', 'seatNpcPub', 'govLine', 'govLinePub'];
const moved = {}; const movedRows = [];
for (const r of tip) {
  const e = mE.get(k(r)); if (!e) { moved['missing at e0b8'] = (moved['missing at e0b8'] || 0) + 1; continue; }
  const d = F.filter((f) => e[f] !== r[f]);
  if (d.length) { const sig = d.join(','); moved[sig] = (moved[sig] || 0) + 1; movedRows.push({ r, e, d }); }
}
console.log('tip dual-hat cards', tip.length, '| e0b8', e0.length, '| line', line.length);
console.log('fields moved e0b8 -> tip:', JSON.stringify(moved));
const movedTowns = new Set(movedRows.map((x) => x.r.town));
console.log('cards moved', movedRows.length, 'towns', movedTowns.size);
for (const { r, e, d } of movedRows) {
  console.log(` ${r.town} ${r.name} (${r.gender}) face="${r.face}" title="${r.title}" office="${r.office}" form="${r.officeForm}"`);
  for (const f of d) console.log(`    ${f}: "${e[f]}"  ->  "${r[f]}"`);
}
// population: by face | title | office | gender at the tip
const pop = {};
for (const r of tip) { const s = `${r.face} | ${r.title} | ${r.office} | ${r.gender}`; pop[s] = (pop[s] || 0) + 1; }
console.log('\nTIP population (face | title | office | gender): rows', Object.keys(pop).length);
for (const [s, n] of Object.entries(pop).sort((a, b) => b[1] - a[1])) if (!s.startsWith('null')) {
  const [face, title] = s.split(' | ');
  if (face !== title) console.log(`  ${n}\t${s}`);
}
