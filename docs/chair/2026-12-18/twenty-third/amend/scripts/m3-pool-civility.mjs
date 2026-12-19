// AMEND 1, (M3)/(M5): the site's own civility guard (src/lib/civility.js :: checkCivility) run over every string of
// the pools a maker could pick from: the people's data, the names, the institution catalogue, the crises.
// Run from the repository root: node docs/chair/2026-12-18/twenty-third/amend/scripts/m3-pool-civility.mjs
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { checkCivility } = await imp('src/lib/civility.js');
const SOURCES = ['src/data/npcData.js', 'src/data/namingData.js', 'src/data/institutionalCatalog.js', 'src/data/stressTypes.js', 'src/data/stressTypesMeta.js', 'src/data/tradeGoodsData.js'];
let strings = 0; const hits = [];
const seen = new WeakSet();
const walk = (v, where) => {
  if (typeof v === 'string') { strings += 1; const r = checkCivility(v); if (r && r.blocked === true) hits.push(where); return; }
  if (v && typeof v === 'object') { if (seen.has(v)) return; seen.add(v); for (const [k, x] of Object.entries(v)) walk(x, `${where}.${k}`); }
};
for (const s of SOURCES) { const m = await imp(s); for (const [k, v] of Object.entries(m)) walk(v, `${s}:${k}`); }
console.log(`strings checked: ${strings}; refused by the guard: ${hits.length}`);
for (const h of hits.slice(0, 20)) console.log('  at', h);
