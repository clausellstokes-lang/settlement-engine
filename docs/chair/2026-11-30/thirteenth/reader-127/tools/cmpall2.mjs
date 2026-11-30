// node cmpall.mjs <renders.jsonl> <prefixA> <prefixB> <out.json> : every pair (A/<town>, B/<town>), lines canonicalised, aggregated
import { readFileSync, writeFileSync } from 'node:fs';
import { canonAll } from './phrases.mjs';
const FAITH = [['parish churches', 'houses of worship'], ['parish church', 'house of worship'], ['cathedrals', 'great temples'], ['great cathedral', 'grand temple'], ['church tithes', 'temple tithes'], ['no church', 'no house of worship']];
const canonFaith = (s) => { let x = s; for (const [o, n] of FAITH) { x = x.replace(new RegExp(o, 'gi'), '<'+o+'>').replace(new RegExp(n, 'gi'), '<'+o+'>'); } return x; };
const [F, PA, PB, OUT] = process.argv.slice(2);
const rows = new Map(readFileSync(F, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [r.id, r]));
const towns = [...rows.keys()].filter((k) => k.startsWith(`${PA}/`)).map((k) => k.slice(PA.length + 1));
// normalise extra: honorific display words (old pool -> new pool) so the title class can be read on its own
const HON = [[/\b(?:Pastor|Vicar|Reverend|Father|Mother)\b(?= [A-Z])/g, 'Priest'], [/\bLord Bishop\b|\bBishop\b/g, 'Chief Priest'], [/\bDean\b/g, 'Senior Priest'], [/\bBrother Hospitaller\b|\bSister Hospitaller\b|\bHospitaller\b/g, 'Infirmarian']];
const canon = (s) => canonAll(canonFaith(s));
const res = { pairs: 0, errors: [], differing: 0, byTab: {}, patterns: {}, examples: [] };
for (const t of towns) {
  const a = rows.get(`${PA}/${t}`); const b = rows.get(`${PB}/${t}`);
  if (!a || !b || a.error || b.error) { res.errors.push({ t, a: a?.error?.slice(0, 200), b: b?.error?.slice(0, 200) }); continue; }
  res.pairs++; let diff = false;
  for (const side of ['views', 'shareViews']) {
    const va = a[side] || {}; const vb = b[side] || {};
    for (const tab of new Set([...Object.keys(va), ...Object.keys(vb)])) {
      const la = (va[tab] || []).map(canon); const lb = (vb[tab] || []).map(canon);
      const sa = new Set(la); const sb = new Set(lb);
      const onlyA = la.filter((l) => !sb.has(l)); const onlyB = lb.filter((l) => !sa.has(l));
      if (!onlyA.length && !onlyB.length) continue;
      diff = true; const k = `${side} ${tab}`; res.byTab[k] = (res.byTab[k] || 0) + 1;
      for (const l of onlyA) { const p = `${k} | A- ${l.replace(/[A-Z][a-z]+(?: [A-Z][a-z'-]+)*/g, 'N').slice(0, 140)}`; res.patterns[p] = (res.patterns[p] || 0) + 1; }
      for (const l of onlyB) { const p = `${k} | B+ ${l.replace(/[A-Z][a-z]+(?: [A-Z][a-z'-]+)*/g, 'N').slice(0, 140)}`; res.patterns[p] = (res.patterns[p] || 0) + 1; }
      if (res.examples.length < 400) res.examples.push({ t, k, onlyA: onlyA.slice(0, 4), onlyB: onlyB.slice(0, 4) });
    }
  }
  if (diff) res.differing++;
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ pairs: res.pairs, errors: res.errors.length, differing: res.differing, byTab: res.byTab }));
for (const [p, n] of Object.entries(res.patterns).sort((x, y) => y[1] - x[1]).slice(0, 40)) console.log(n, p);
