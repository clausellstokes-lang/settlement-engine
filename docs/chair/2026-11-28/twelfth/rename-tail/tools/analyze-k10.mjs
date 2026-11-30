import { readFileSync } from 'node:fs';
for (const f of process.argv.slice(2)) {
  const rows = readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse).filter((r) => !r.skip);
  const T = (k) => rows.reduce((a, r) => a + (r[k] || 0), 0); const towns = (k) => rows.filter((r) => r[k]).length;
  const by = {}; const people = { doubled: new Set(), stripped: new Set() };
  for (const r of rows) for (const h of r.hits || []) { const v = h.view; by[`${h.kind} | ${v}`] = (by[`${h.kind} | ${v}`] || 0) + 1; if (people[h.kind]) people[h.kind].add(`${r.seed}/${h.person}`); }
  console.log(`== ${f.split('/').pop()}: towns ${rows.length} (errors ${rows.filter((r) => r.error).length}), people ${T('people')}, lines naming them ${T('namedLines')}`);
  console.log(`   DOUBLED ${T('doubled')} lines, ${towns('doubled')} towns, ${people.doubled.size} people | CELL ${T('cell')} lines, ${towns('cell')} towns | STRIPPED ${T('stripped')} lines, ${towns('stripped')} towns, ${people.stripped.size} people`);
  for (const [k, v] of Object.entries(by).sort((a, b) => b[1] - a[1])) console.log(`   ${v}  ${k}`);
}
