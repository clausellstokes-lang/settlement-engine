// READER 124b 2: node analyze-order.mjs <ORDER-*.jsonl...>: the order probe's counts, and each birth where a reader moved.
import { readFileSync } from 'node:fs';
const T = { births: 0, errors: 0, notInPlace: 0, coupNotInPlace: 0, withTies: 0, coupTowns: 0, coupDemotedOrMoved: 0, coupOnRenamedOtherRows: 0 };
const by = { born: {}, coup: {} }; const roads = {}; const ex = [];
for (const f of process.argv.slice(2)) {
  const tag = /-([CV])\.jsonl/.exec(f)?.[1] || f;
  for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l);
    if (j.error) { T.errors += 1; ex.push(`${tag} ${j.seed} ERROR ${j.error.slice(0, 200)}`); continue; }
    T.births += 1; if (!j.inPlace) T.notInPlace += 1; if ((j.ties || []).length) T.withTies += 1;
    for (const k of j.born || []) { (by.born[k] ||= []).push(`${tag} ${j.seed}`); ex.push(`${tag} ${j.seed} BORN ${k}: ${JSON.stringify(j.bornDetail[k]).slice(0, 700)} ties=${JSON.stringify(j.ties)} contW=${JSON.stringify(j.contW)}`); }
    for (const [k, v] of Object.entries(j.roads || {})) if (k !== 'galleryRows') { roads[k] ||= { ok: 0, bad: [] }; if (v === true) roads[k].ok += 1; else roads[k].bad.push(`${tag} ${j.seed} ${v}`); }
    if (j.coup) { T.coupTowns += 1; if (!j.coupInPlace) T.coupNotInPlace += 1;
      if (j.coupN !== j.n || j.coupOrder.some((x, i) => x !== i && x !== -1)) T.coupDemotedOrMoved += 1;
      if (j.coupOnRenamedSameRows === false) { T.coupOnRenamedOtherRows += 1; ex.push(`${tag} ${j.seed} COUP-ON-RENAMED takes other rows`); }
      for (const k of j.coup) { (by.coup[k] ||= []).push(`${tag} ${j.seed}`); ex.push(`${tag} ${j.seed} COUP ${k}: ${JSON.stringify(j.coupDetail[k]).slice(0, 700)} ties=${JSON.stringify(j.coupTies)} contW=${JSON.stringify(j.coupContW)}`); }
      for (const [k, v] of Object.entries(j.coupRoads || {})) if (k !== 'galleryRows') { const kk = `coup.${k}`; roads[kk] ||= { ok: 0, bad: [] }; if (v === true) roads[kk].ok += 1; else roads[kk].bad.push(`${tag} ${j.seed} ${v}`); } }
  }
}
console.log(JSON.stringify(T));
for (const arm of ['born', 'coup']) for (const [k, v] of Object.entries(by[arm])) console.log(`${arm} ${k}: ${v.length} births: ${v.slice(0, 40).join(', ')}`);
console.log('roads:', Object.entries(roads).map(([k, v]) => `${k} ${v.ok}${v.bad.length ? ` BAD ${v.bad.length}: ${v.bad.slice(0, 3).join('; ')}` : ''}`).join(' | '));
console.log(ex.slice(0, Number(process.env.EX || 12)).join('\n'));
