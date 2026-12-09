// Digest of pd-census output: per tree and size, what the tab's box meets.
const fs = require('fs');
const rows = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const by = {};
for (const r of rows) {
  const k = `${r.tree} ${r.size} ${r.sess}`;
  const g = (by[k] ||= { paths: 0, errors: [], tabDrawn: 0, restOver: [], restTouch: [], oneOver: [], endOver: [], swept: [], sweptKinds: {}, steps: 0 });
  g.paths += 1;
  if (r.error) { g.errors.push(`${r.path}: ${r.error.slice(0, 80)}`); continue; }
  if (!r.rest.tab) continue;
  g.tabDrawn += 1;
  const p = r.path === r.landed ? r.path : `${r.path}>${r.landed}`;
  for (const o of r.rest.over) g.restOver.push(`${p}: ${o}`);
  for (const o of r.rest.touch) g.restTouch.push(`${p}: ${o}`);
  if (r.one) for (const o of r.one.over) g.oneOver.push(`${p}: ${o}`);
  if (r.end) for (const o of r.end.over) g.endOver.push(`${p}: ${o}`);
  if (r.sweep) {
    g.steps += r.sweep.steps;
    for (const m of r.sweep.met) { g.swept.push(`${p}: ${m}`); const kind = m.split(' ')[0]; g.sweptKinds[kind] = (g.sweptKinds[kind] || 0) + 1; }
  }
}
for (const [k, g] of Object.entries(by)) {
  console.log(`== ${k}: paths ${g.paths}, tab drawn on ${g.tabDrawn}, errors ${g.errors.length}`);
  if (g.errors.length) console.log('  ERR ' + g.errors.join(' | '));
  console.log(`  at rest, overlaps ${g.restOver.length}: ${g.restOver.join(' | ')}`);
  console.log(`  at rest, touching or within 8 px ${g.restTouch.length}: ${g.restTouch.join(' | ')}`);
  console.log(`  a screen down, overlaps ${g.oneOver.length}; at the end, overlaps ${g.endOver.length}`);
  console.log(`  swept (${g.steps} scroll positions): controls passing under the tab ${g.swept.length}, by kind ${JSON.stringify(g.sweptKinds)}`);
  if (process.env.PD_LIST) console.log('  SWEPT ' + g.swept.join(' | '));
}
