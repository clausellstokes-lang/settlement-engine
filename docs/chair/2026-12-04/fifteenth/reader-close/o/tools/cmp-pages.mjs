// READER CLOSE 18: compare the pages of two trees, page by page. Usage: node cmp-pages.mjs <outDir> <treeA> <treeB> [grep]
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [OUT, A, B, GREP] = process.argv.slice(2);
const load = (tree) => {
  const m = new Map();
  for (const f of readdirSync(OUT).filter((x) => x.startsWith(`pages-${tree}-`) && x.endsWith('.ndjson.gz'))) {
    for (const line of gunzipSync(readFileSync(`${OUT}/${f}`)).toString().split('\n')) { if (!line) continue; const o = JSON.parse(line); m.set(`${o.id}|${o.road}|${o.tab}`, o); }
  }
  return m;
};
const a = load(A);
const b = load(B);
const idx = JSON.parse(readFileSync(`${OUT}/recs-index.json`, 'utf8'));
const kindOf = Object.fromEntries(idx.map((r) => [r.id, r.kind]));
const count = {};
const add = (k) => { count[k] = (count[k] || 0) + 1; };
const moved = [];
for (const [k, pa] of a) {
  const pb = b.get(k);
  const [id, road, tab] = k.split('|');
  if (!pb) { add(`missing in ${B}`); continue; }
  add(`pages compared (${road})`);
  if (pa.entries.some((e) => e.startsWith('!THREW')) || pb.entries.some((e) => e.startsWith('!THREW'))) add(`threw (${road}) ${A}:${pa.entries.some((e) => e.startsWith('!THREW'))} ${B}:${pb.entries.some((e) => e.startsWith('!THREW'))}`);
  if (pa.h !== pb.h) {
    add(`MOVED (${road}, ${tab}, ${kindOf[id]})`);
    const sa = new Set(pa.entries); const sb = new Set(pb.entries);
    moved.push({ k, gone: pa.entries.filter((e) => !sb.has(e)), came: pb.entries.filter((e) => !sa.has(e)) });
  }
  if (GREP) { const re = new RegExp(GREP, 'i'); if (pb.entries.some((e) => re.test(e))) add(`${B} pages printing /${GREP}/ (${road})`); if (pa.entries.some((e) => re.test(e))) add(`${A} pages printing /${GREP}/ (${road})`); }
}
for (const k of b.keys()) if (!a.has(k)) add(`missing in ${A}`);
console.log(JSON.stringify(count, null, 1));
const byTab = {};
for (const m of moved) { const [, road, tab] = m.k.split('|'); const key = `${road} ${tab}`; (byTab[key] ||= { n: 0, gone: {}, came: {} }); byTab[key].n += 1; for (const g of m.gone) byTab[key].gone[g.slice(0, 90)] = (byTab[key].gone[g.slice(0, 90)] || 0) + 1; for (const c of m.came) byTab[key].came[c.slice(0, 90)] = (byTab[key].came[c.slice(0, 90)] || 0) + 1; }
for (const [k, v] of Object.entries(byTab)) {
  console.log(`\n== ${k}: ${v.n} pages moved`);
  const top = (o) => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([s, n]) => `   ${n}x ${s}`).join('\n');
  console.log(' gone:\n' + top(v.gone)); console.log(' came:\n' + top(v.came));
}
