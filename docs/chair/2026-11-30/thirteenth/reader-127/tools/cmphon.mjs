// node cmphon.mjs <renders.jsonl> <prefixA> <prefixB> : pairs compared after canonAll AND the six faces' old/new honorifics folded; residual lines listed
import { readFileSync } from 'node:fs';
import { canonAll } from './phrases.mjs';
const [F, PA, PB] = process.argv.slice(2);
const H = [
  ['h_dean', ['Senior Priestess', 'Senior Priest', 'Dean']], ['h_bishop', ['Chief Priestess', 'Chief Priest', 'Lord Bishop', 'Bishop']],
  ['h_hosp', ['Brother Hospitaller', 'Sister Hospitaller', 'Keeper of the Sick', 'Hospitaller', 'Infirmarian']], ['h_gran', ['Granary Reeve', 'Granary Keeper', 'Granger']],
  ['h_peat', ['Peat-Reeve', 'Peat-Master']], ['h_reeve', ['Reeve', 'Overseer']],
];
const fold = (s) => { let x = canonAll(s); for (const [tok, ws] of H) for (const w of ws) x = x.replace(new RegExp(`\\b${w}\\b`, 'g'), `⟦${tok}⟧`); return x; };
const rows = new Map(readFileSync(F, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [r.id, r]));
let pairs = 0, differing = 0; const byLine = {}; const ex = [];
for (const [id, a] of rows) {
  if (!id.startsWith(PA + '/')) continue; const t = id.slice(PA.length + 1); const b = rows.get(`${PB}/${t}`); if (!b) continue; pairs += 1; let d = false;
  for (const side of ['views', 'shareViews']) for (const tab of new Set([...Object.keys(a[side] || {}), ...Object.keys(b[side] || {})])) {
    const la = new Set((a[side]?.[tab] || []).map(fold)); const lb = new Set((b[side]?.[tab] || []).map(fold));
    const oa = [...la].filter((x) => !lb.has(x)); const ob = [...lb].filter((x) => !la.has(x));
    if (oa.length || ob.length) { d = true; if (ex.length < 12) ex.push(`${t} ${side} ${tab}\n   ${PA}-only ${JSON.stringify(oa).slice(0, 260)}\n   ${PB}-only ${JSON.stringify(ob).slice(0, 260)}`); for (const l of [...oa, ...ob]) byLine[`${side} ${tab}`] = (byLine[`${side} ${tab}`] || 0) + 1; }
  }
  if (d) differing += 1;
}
console.log(JSON.stringify({ pairs, differing, byLine })); for (const e of ex) console.log(e);
