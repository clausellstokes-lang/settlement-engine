// INCOME SHARES 1, M-INC (g): THREE NAMED TOWNS FOR THE OWNER, each its lines old beside new with why each moved.
// A small town with a whole chain; a middling town with a broken chain; a large town under a siege (the same seed
// forced). Picked as the first corpus town that meets each test. Run from the repository root:
//   node docs/chair/2026-12-19/twenty-fourth/income-shares/scripts/three-towns.mjs <corpus.jsonl> <out.md>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const R = await import(resolve(process.cwd(), 'docs/chair/2026-12-19/twenty-fourth/income-shares/scripts/reckoner.mjs'));
const towns = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const moved = (t) => { const a = R.rowsAfter(t).rows; return t.economicState.incomeSources.some((r) => (a.find((x) => x.source === r.source)?.percentage ?? 0) !== r.percentage); };
const grades = (t) => t.economicState.incomeSources.map((r) => R.chainGrade(r.source, t).grade).filter(Boolean);
const picks = [
  ['A small town with a whole chain', towns.find((t) => !t.forced && ['hamlet', 'village'].includes(t.tier) && grades(t).some((g) => g === 'whole' || g === 'sold') && moved(t))],
  ['A middling town with a broken chain', towns.find((t) => !t.forced && t.tier === 'town' && grades(t).includes('raw') && moved(t))],
  ['A large town under a siege (the same seed, the siege forced)', towns.find((t) => t.forced === 'siege' && t.tier === 'city' && moved(t))],
];
const why = (o, t) => {
  if (!o) return 'the line goes: no house of it works';
  const f = o.f; const bits = [];
  if (f.own) return "an institution's own line, as the rule of weight makes it today";
  if (f.grade && f.grade !== 'no-chain') bits.push({ raw: 'raised here, no house works it', worked: 'worked here from bought inputs', whole: 'the whole chain stands here', sold: 'the whole chain stands here and the good is sold away' }[f.grade]);
  if (f.grade === 'no-chain') bits.push('no chain on the record: kept at its figure');
  if (f.houses) bits.push(f.houses > 1 ? `${f.houses} houses make it` : 'one house makes it');
  if (R.TRADE_LINES.includes(o.source)) bits.push(f.trade < 0.5 ? 'the road is cut: little passes' : f.trade > 1.05 ? 'more trade passes than in the middle town' : f.trade < 0.95 ? 'less trade passes than in the middle town' : 'trade as in the middle town');
  if (f.standing === 'seat') bits.push(`its houses back ${f.leanPower}, which rules`);
  if (f.standing === 'first') bits.push(`its houses back ${f.leanPower}, the first power below the seat`);
  if (!bits.length) bits.push('no house makes it: its figure is kept; it moves only as the others move');
  return bits.join('; ');
};
const L = ['# M-INC (g): three towns for the owner, old beside new (INCOME SHARES 1)', '', 'Each town is made by the making from its seed; "Old" is the share it is made with today, "New" the prototype\'s at the proposed settings. The rows still make 100, and the criminal row is held at its figure.', ''];
for (const [title, t] of picks) {
  if (!t) { L.push(`## ${title}`, '', 'none found on the corpus', ''); continue; }
  const { rows, r } = R.rowsAfter(t);
  L.push(`## ${title}: ${t.name} (${t.tier}, seed ${t.seed}${t.forced ? `, ${t.forced} forced` : ''})`, '', '| Line | Old | New | Why |', '|---|---|---|---|');
  for (const o of t.economicState.incomeSources) {
    const n = rows.find((x) => x.source === o.source);
    const line = r.lines.find((x) => x.source === o.source);
    L.push(`| ${o.source} | ${o.percentage} | ${n ? n.percentage : 'gone'} | ${o.isCriminal ? 'held at its figure (the criminal row is never moved)' : why(line, t)} |`);
  }
  L.push('');
}
writeFileSync(process.argv[3], L.join('\n') + '\n');
console.log(picks.map(([a, t]) => `${a}: ${t?.seed}/${t?.forced}`).join('\n'));
