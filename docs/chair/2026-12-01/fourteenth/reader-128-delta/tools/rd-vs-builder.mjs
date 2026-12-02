// READER 128: node rd-vs-builder.mjs <rd run dir> <builder measure dir (pt.*.jsonl.gz)>
// Town by town: does the reader's run reproduce the builder's stored hashes (born, town, owner/session/player pages, grades)?
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [rdDir, ptDir] = process.argv.slice(2);
const rd = new Map();
for (const f of readdirSync(rdDir).filter((x) => /^rd\.\d+\.jsonl$/.test(x))) for (const l of readFileSync(`${rdDir}/${f}`, 'utf8').split('\n').filter(Boolean)) { const j = JSON.parse(l); rd.set(`${j.corpus}:${j.seed}`, j); }
const pt = new Map();
for (const f of readdirSync(ptDir).filter((x) => /^pt\.\d+\.jsonl(\.gz)?$/.test(x))) {
  const buf = readFileSync(`${ptDir}/${f}`); const txt = f.endsWith('.gz') ? gunzipSync(buf).toString('utf8') : buf.toString('utf8');
  for (const l of txt.split('\n').filter(Boolean)) { const j = JSON.parse(l); pt.set(`${j.corpus}:${j.seed}`, j); }
}
const st = { n: 0, missingInBuilder: 0, born: 0, town: 0, owner: 0, session: 0, player: 0, gOwner: 0, gPlayers: 0 };
const diffs = [];
const g2 = (g) => Object.fromEntries(Object.entries(g || {}).map(([k, v]) => [k, k === 'social_trust' ? v : { s: v.s, b: v.b }]));
for (const [k, a] of rd) {
  st.n++; const b = pt.get(k); if (!b) { st.missingInBuilder++; continue; }
  const d = [];
  if (a.born !== b.born) { st.born++; d.push('born'); }
  if (a.town !== b.town) { st.town++; d.push('town'); }
  if (b.owner && a.bOwner !== b.owner.h) { st.owner++; d.push('owner'); }
  if (b.session && a.bSession !== b.session.h) { st.session++; d.push('session'); }
  if (b.player && a.bPlayer !== b.player.h) { st.player++; d.push('player'); }
  if (b.grades && JSON.stringify(g2(a.grades.owner)) !== JSON.stringify(b.grades.owner)) { st.gOwner++; d.push('gOwner'); }
  if (b.grades && JSON.stringify(g2(a.grades.players)) !== JSON.stringify(b.grades.players)) { st.gPlayers++; d.push('gPlayers'); }
  if (d.length) diffs.push(`${k}\t${d.join(',')}`);
}
console.log(JSON.stringify(st));
for (const x of diffs.slice(0, 40)) console.log(x);
