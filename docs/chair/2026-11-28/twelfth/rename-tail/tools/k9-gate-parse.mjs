import { readFileSync } from 'node:fs';
const parse = (f) => {
  const lines = readFileSync(f, 'utf8').split('\n'); let file = null; const nw = [], gone = [], lower = [], rose = [], other = [];
  for (const l of lines) {
    let m;
    if ((m = l.match(/^(src\/\S+): read\(s\)/))) { file = m[1]; continue; }
    if ((m = l.match(/^\s+NEW\s+(.+?) — (\d+) read/))) { nw.push({ file, id: m[1], n: +m[2] }); continue; }
    if ((m = l.match(/^\s+(ROSE|ABOVE|RAISED)\s+(.+?) — (.*)/))) { rose.push({ file, id: m[2], t: m[3] }); continue; }
    if ((m = l.match(/^STALE ROW — (\S+): "(.+?)" is GONE against a frozen count of (\d+)/))) { gone.push({ file: m[1], id: m[2], n: +m[3] }); continue; }
    if ((m = l.match(/^STALE ROW — (\S+): "(.+?)" is (\d+) against a frozen count of (\d+)/))) { lower.push({ file: m[1], id: m[2], from: +m[4], to: +m[3] }); continue; }
    if (/^\s{4}[A-Z]{3,}\s/.test(l)) other.push(l.trim());
  }
  return { nw, gone, lower, rose, other };
};
const base = parse(process.argv[2]);
const key = (r) => `${r.file} :: ${r.id}`;
const bset = (k) => new Set(base[k].map(key));
for (const f of process.argv.slice(3)) {
  const r = parse(f);
  const nw = r.nw.filter((x) => !bset('nw').has(key(x))), gone = r.gone.filter((x) => !bset('gone').has(key(x))), lower = r.lower.filter((x) => !bset('lower').has(key(x)));
  const goneOfBase = base.nw.filter((x) => !r.nw.some((y) => key(y) === key(x)));
  const byId = (rows, w = (x) => x.n) => { const m = {}; for (const x of rows) { const s = x.id.split(' on ')[1]; m[s] = (m[s] || 0) + w(x); } return m; };
  console.log(`== ${f.split('/').pop()}`);
  console.log(`NEW (beyond HEAD): ${nw.length} rows, ${nw.reduce((a, x) => a + x.n, 0)} reads, ${new Set(nw.map((x) => x.file)).size} files; by shape ${JSON.stringify(byId(nw))}`);
  console.log(`  HEAD's NEW rows no longer NEW: ${goneOfBase.map(key).join('; ') || 'none'}`);
  console.log(`GONE (frozen rows the run finds false): ${gone.length} rows, ${gone.reduce((a, x) => a + x.n, 0)} reads, ${new Set(gone.map((x) => x.file)).size} files; by shape ${JSON.stringify(byId(gone))}`);
  console.log(`LOWERED: ${lower.length} rows, ${lower.reduce((a, x) => a + x.from - x.to, 0)} reads; by shape ${JSON.stringify(byId(lower, (x) => x.from - x.to))}`);
  console.log(`ROSE: ${r.rose.length}; OTHER: ${r.other.slice(0, 5).join(' | ')}`);
  console.log(`  NEW ids: ${[...new Set(nw.map((x) => x.id))].join(', ')}`);
}
