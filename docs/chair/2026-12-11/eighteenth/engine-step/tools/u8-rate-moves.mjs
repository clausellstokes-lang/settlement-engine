// ENGINE STEP 11, the build of (A) (the chair's signing of 11:40 UTC on 2026-12-13, point 1 (b)): EVERY PRODUCER WHOSE
// RATE MOVES, over the 720 births of the corpus `r2` (born once, by the old tree), in pools of six in the plan's order (as
// `u6-a2-i-residue.mjs`). Each tree's own `buildProducers` over the same snapshot; every (town, good) whose rate differs,
// with the export entry that made it a producer (the first entry naming the good, as `buildProducers` reads), the houses
// the new tree counts (`exportWritingHouses`), old rate beside new. By entry: the five signed, and every other.
// Changes nothing under src or tests. Run from the repository root: node <this file> <old-tree> <new-tree> <out.md> [limit]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [oldTree, newTree, out, lim] = process.argv.slice(2);
const limit = Number(lim || Infinity);
const at = (t, p) => import(resolve(t, p));
const KO = await at(oldTree, 'src/domain/worldPulse/supplyKernel.js');
const KN = await at(newTree, 'src/domain/worldPulse/supplyKernel.js');
const { exportWritingHouses } = await at(newTree, 'src/generators/computeActiveChains.js');
const { catalogueGoodsOfEntry } = await at(newTree, 'src/domain/supply/listEntryGoods.js');
const { canonExports } = await at(oldTree, 'src/domain/canonicalAccessors.js');
const { generateSettlementPipeline } = await at(oldTree, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at(oldTree, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at(oldTree, 'src/store/configSlice.js');
const { censusPlan, configOf } = await at(oldTree, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const FIVE = ['Alchemical reagents', 'Planar trade access', 'Rare texts', 'Precious metals', 'Raw gemstones'];
const peel = (e) => String(e).replace(/( \((transit|taxed by occupation|naval route only)\))+$/, '');
const births = []; let n = 0;
for (const row of censusPlan('r2')) {
  if (n >= limit) break;
  const R = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  n += 1;
  births.push({ id: row.seed, name: R.name || row.seed, settlement: { ...R, id: row.seed } });
}
let producers = 0; const moves = [];
for (let i = 0; i < births.length; i += 6) {
  const snapshot = { settlements: births.slice(i, i + 6) };
  const po = new Map(KO.buildProducers(snapshot, new Map()).map((p) => [`${p.settlementId}:${p.good}`, p]));
  const pn = KN.buildProducers(snapshot, new Map());
  producers += pn.length;
  if (po.size !== pn.length) throw new Error(`the producer sets differ in pool ${i / 6}`);
  for (const p of pn) {
    const o = po.get(`${p.settlementId}:${p.good}`);
    if (!o) throw new Error(`a new producer ${p.settlementId}:${p.good}`);
    if (o.rate === p.rate) continue;
    const s = births.find((b) => String(b.id) === p.settlementId).settlement;
    const entry = (canonExports(s) || []).find((e) => catalogueGoodsOfEntry(e).some((g) => g.id === p.good));
    const cfg = s.config || {};
    const nearby = Array.isArray(cfg.nearbyResourcesNative) ? cfg.nearbyResourcesNative : (cfg.nearbyResources || []);
    const houses = exportWritingHouses(entry, s.institutions || [], nearby).map((h) => h.name);
    moves.push({ sid: p.settlementId, tier: s.tier, entry, base: peel(entry), good: p.good, old: o.rate, now: p.rate, houses });
  }
}
const L = ['# ENGINE STEP 11, the build of (A): every producer whose rate moves (tool `tools/u8-rate-moves.mjs`)', '',
  `Births: ${n} (the corpus \`r2\`), in pools of six. Old tree \`${oldTree}\`; new tree \`${newTree}\`. Producers: ${producers} in each tree. Rates that move: ${moves.length} (the five ${moves.filter((m) => FIVE.includes(m.base)).length}; OUTSIDE THE FIVE ${moves.filter((m) => !FIVE.includes(m.base)).length}).`, ''];
const byEntry = new Map();
for (const m of moves) { if (!byEntry.has(m.base)) byEntry.set(m.base, []); byEntry.get(m.base).push(m); }
const section = (title, keep) => {
  L.push(`## ${title}`, '', '| Entry | Good | Producers moved | Old to new (producers) | The houses counted |', '|---|---|---|---|---|');
  for (const [base, M] of [...byEntry].filter(([b]) => keep(b)).sort((a, b) => b[1].length - a[1].length)) {
    const goods = [...new Set(M.map((m) => m.good))].join(', ');
    const tr = new Map(); for (const m of M) { const k = `${m.old} to ${m.now}`; tr.set(k, (tr.get(k) || 0) + 1); }
    const hs = new Map(); for (const m of M) { const k = m.houses.join(' + ') || '(none)'; hs.set(k, (hs.get(k) || 0) + 1); }
    L.push(`| "${base}" | ${goods} | ${M.length} | ${[...tr].map(([k, c]) => `${k} (${c})`).join('; ')} | ${[...hs].map(([k, c]) => `${k} (${c})`).join('; ')} |`);
  }
  L.push('');
};
section('THE FIVE, SIGNED (point 1 of the signing)', (b) => FIVE.includes(b));
section('OUTSIDE THE FIVE: FOR THE CHAIR BEFORE THE PUSH (point 1 (b))', (b) => !FIVE.includes(b));
L.push('## EVERY MOVE', '', '| Town | Tier | Entry | Good | Old | New | Houses |', '|---|---|---|---|---|---|---|',
  ...moves.map((m) => `| ${m.sid} | ${m.tier} | ${m.entry} | ${m.good} | ${m.old} | ${m.now} | ${m.houses.join(', ')} |`), '');
writeFileSync(out, L.join('\n'));
console.log(`births ${n}; producers ${producers}; moves ${moves.length}; outside the five ${moves.filter((m) => !FIVE.includes(m.base)).length}`);
