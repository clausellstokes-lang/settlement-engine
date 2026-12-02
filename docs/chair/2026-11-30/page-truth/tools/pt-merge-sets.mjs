import { readFileSync, readdirSync } from 'node:fs';
const load = (d) => { const m = new Map(); for (const f of readdirSync(d).filter((x) => /^pt\.\d+\.jsonl$/.test(x))) for (const l of readFileSync(`${d}/${f}`, 'utf8').split('\n').filter(Boolean)) { const j = JSON.parse(l); m.set(`${j.corpus}:${j.seed}`, j); } return m; };
const S = process.argv[2];
const [base, u1, u2, u4, line, mtip] = ['m-base', 'm-u1', 'm-u2', 'm-u4', 'm-line', 'm-mtip'].map((d) => load(`${S}/${d}`));
const moved = (a, b, f) => new Set([...a.keys()].filter((k) => f(a.get(k)) !== f(b.get(k))));
for (const [name, f] of [['player', (j) => j.player?.h], ['gPlayers', (j) => JSON.stringify(j.grades?.players)], ['gOwner', (j) => JSON.stringify(j.grades?.owner)]]) {
  const pre = new Set([...moved(base, u1, f), ...moved(base, u2, f), ...moved(base, u4, f)]);
  const post = moved(line, mtip, f);
  console.log(name, 'pre', pre.size, 'merge', post.size, 'onlyPre', [...pre].filter((k) => !post.has(k)).length, 'onlyPost', [...post].filter((k) => !pre.has(k)).length);
}
let eq = 0; for (const k of base.keys()) if (base.get(k).player?.h === line.get(k).player?.h && base.get(k).owner?.h === line.get(k).owner?.h) eq++; console.log('base vs line pages equal', eq);
let n4 = { C: 0, V: 0 }; for (const j of mtip.values()) if (JSON.stringify(j.grades?.players ?? '').includes('npcs:-4')) n4[j.corpus]++; console.log('npcs:-4 on players grade at merge', n4);
