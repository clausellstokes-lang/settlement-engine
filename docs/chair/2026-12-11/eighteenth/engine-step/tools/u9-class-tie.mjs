// ENGINE STEP 12: THE TIE TO THE WRITER FOR EVERY PAIR THE CHAIR'S RULING OF 14:28 UTC ENTERS (N-43 point 3; a measure,
// nothing built). For each pair (entry, house) that enters: is there a roster on which the export writer WRITES the
// entry WITH the house and does NOT write it WITHOUT it, the entry's ground at hand where the land gives it, the entry's
// other gates opened by other houses (THE COMPANIONS, drawn from the houses any gate word lets in for that entry)? The
// writer is executed whole: `computeActiveChains` on the roster and the ground, then `deriveExportsFromChains` and the
// service exports, at the tiers town and city, by road and by sea. ALONE: the companions are none (N-38 point 2 (f)'s
// tie). The search tries no companion, then one, then two. Changes nothing under src or tests.
// Run from the repository root: node <this file> <tree> <pairs.json> <out.md>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { enters } from './u9-class-judgement.mjs';

const [tree, pairsPath, out] = process.argv.slice(2);
const at = (p) => import(resolve(tree, p));
const CAC = await at('src/generators/computeActiveChains.js');
const { RESOURCE_DATA } = await at('src/data/goods/identity.js');
const { ENTRY_MAKING_HOUSES } = await at('src/data/entryMakingHouses.js');
const { pairs } = JSON.parse(readFileSync(pairsPath, 'utf8'));

const nameOf = new Map(pairs.map((p) => [p.id, p.house]));
const houseOf = (id) => ({ name: nameOf.get(id), catalogId: id });
const groundsOf = (entry) => Object.keys(RESOURCE_DATA).filter((rk) => (RESOURCE_DATA[rk]?.tradeGoods || []).includes(entry));
const SETTINGS = [['town', 'road'], ['city', 'road'], ['town', 'sea'], ['city', 'sea']];
function writes(entry, roster, grounds) {
  const insts = roster.map(houseOf);
  for (const [tier, route] of SETTINGS) {
    const chains = CAC.computeActiveChains(insts, grounds, tier, route);
    const ex = CAC.deriveExportsFromChains(chains, grounds, tier, route, [], {}, [], insts);
    const sv = CAC.deriveServiceExports(CAC.deriveInstitutionalServices(insts));
    if ([...ex, ...sv].includes(entry)) return true;
  }
  return false;
}
// The entering pairs, and every house a gate word lets in for each entry (the companions' pool).
const pool = new Map(); const entering = new Map();
for (const p of pairs) for (const e of p.entries) {
  if (!pool.has(e)) pool.set(e, new Set()); pool.get(e).add(p.id);
  if (enters(p.id, e)) entering.set(`${p.id}|${e}`, { id: p.id, entry: e });
}
for (const [e, ids] of Object.entries(ENTRY_MAKING_HOUSES)) for (const id of ids) entering.set(`${id}|${e}`, { id, entry: e, signed: true });
const rows = [];
for (const { id, entry, signed } of entering.values()) {
  const groundSets = [[], ...groundsOf(entry).map((g) => [g])];
  const others = [...(pool.get(entry) || [])].filter((x) => x !== id);
  const tries = [[], ...others.map((x) => [x]), ...others.flatMap((x, i) => others.slice(i + 1).map((y) => [x, y]))];
  let tie = null;
  outer: for (const C of tries) for (const g of groundSets) {
    if (writes(entry, [id, ...C], g) && !writes(entry, C, g)) { tie = { C, g }; break outer; }
  }
  rows.push({ entry, id, house: nameOf.get(id) || id, signed: !!signed, tie });
}
rows.sort((a, b) => a.entry.localeCompare(b.entry) || a.house.localeCompare(b.house));
const alone = rows.filter((r) => r.tie && !r.tie.C.length).length;
const withC = rows.filter((r) => r.tie && r.tie.C.length).length;
const none = rows.filter((r) => !r.tie);
const L = ['# ENGINE STEP 12: THE TIE TO THE WRITER FOR EVERY PAIR THE RULING OF 14:28 UTC ENTERS (tool `tools/u9-class-tie.mjs`; a measure, nothing built)', '',
  `Pairs (entry, house) in the makers' table as ruled, the signed five's included: ${rows.length}. TIED ALONE: ${alone}. TIED WITH COMPANIONS: ${withC}. NOT TIED (not to be entered; named for the chair, N-43 point 3): ${none.length}.`, '',
  '| Entry | House | Tie | Companions | Ground |', '|---|---|---|---|---|'];
for (const r of rows) L.push(`| "${r.entry}" | ${r.house}${r.signed ? ' (signed)' : ''} | ${!r.tie ? 'NOT TIED' : r.tie.C.length ? 'with companions' : 'alone'} | ${r.tie ? r.tie.C.map((x) => nameOf.get(x)).join(', ') || '(none)' : ''} | ${r.tie ? r.tie.g.join(', ') || '(none)' : ''} |`);
writeFileSync(out, L.join('\n') + '\n');
console.log(`pairs ${rows.length}; alone ${alone}; with companions ${withC}; not tied ${none.length}: ${none.map((r) => `${r.entry}: ${r.house}`).join('; ')}`);
