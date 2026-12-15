// ENGINE STEP 8, unit 2 (a2) (i): THE KERNEL'S CHAIN READS, MEASURED (the chair's ruling of 07:33 UTC, point 2; changes
// nothing under src or tests). Two trees: OLD (the tip) and NEW (the tip with (i)). The 720 births of the corpus `r2`
// (born once, by the old tree), in pools of six in the plan's order. For each pool, each tree's own kernel:
//   (1) the producers (settlement and good) by each tree's `buildProducers`; a producer of the old tree is matched to the
//       new tree's producer of the same settlement through the export entry that made it; counted where the new
//       producer reads fewer chains (`countProducingChains`) than the old, with its rate old beside new;
//   (2) the consuming links by each tree's `deriveConsumingLinks` (a digest that ranks every other producer reachable),
//       matched by the import entry that made them; counted where the old link found an institution
//       (`resolveConsumingInstitution`) and the new link of the same entry finds none.
// Run from the repository root: node <this file> <old-tree> <new-tree> <out.md> [limit]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const [oldTree, newTree, out, lim] = process.argv.slice(2);
const limit = Number(lim || Infinity);
const at = (t, p) => import(resolve(t, p));
const KO = await at(oldTree, 'src/domain/worldPulse/supplyKernel.js');
const KN = await at(newTree, 'src/domain/worldPulse/supplyKernel.js');
const { normalizeGood } = await at(oldTree, 'src/domain/region/goodsCatalog.js');
const { catalogueGoodsOfEntry } = await at(newTree, 'src/domain/supply/listEntryGoods.js');
const { canonExports, canonImports } = await at(oldTree, 'src/domain/canonicalAccessors.js');
const { productionRateFor } = await at(oldTree, 'src/domain/spatial/commodityFlow.js');
const { generateSettlementPipeline } = await at(oldTree, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at(oldTree, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at(oldTree, 'src/store/configSlice.js');
const { censusPlan, configOf } = await at(oldTree, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const births = []; let n = 0;
for (const row of censusPlan('r2')) {
  if (n >= limit) break;
  const R = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  n += 1;
  births.push({ id: row.seed, name: R.name || row.seed, settlement: { ...R, id: row.seed } });
}
const pools = []; for (let i = 0; i < births.length; i += 6) pools.push(births.slice(i, i + 6));
const SHIP = (g) => g && g.kind === 'good' && !['food', 'service', 'transport'].includes(String(g.category));

let producersOld = 0; let fewer = 0; let more = 0; const fewerRows = []; const fewerByGood = new Map();
let linksOld = 0; let lostInst = 0; let gainedInst = 0; const lostRows = []; const lostByGood = new Map();
for (const pool of pools) {
  const snapshot = { settlements: pool };
  const pO = KO.buildProducers(snapshot, new Map()); const pN = KN.buildProducers(snapshot, new Map());
  const rateN = new Map(pN.map((p) => [`${p.settlementId}|${p.good}`, p]));
  producersOld += pO.length;
  for (const item of pool) {
    const s = item.settlement; const sid = String(item.id);
    for (const e of canonExports(s) || []) {
      const go = normalizeGood(e); if (!SHIP(go)) continue;
      const cO = KO.countProducingChains(s, go.id);
      for (const gn of catalogueGoodsOfEntry(e)) {
        if (!SHIP(gn)) continue;
        const cN = KN.countProducingChains(s, gn.id);
        if (cN < cO) {
          fewer += 1; fewerByGood.set(`${go.id} -> ${gn.id}`, (fewerByGood.get(`${go.id} -> ${gn.id}`) || 0) + 1);
          if (fewerRows.length < 12) fewerRows.push(`| ${sid} | ${e} | ${go.id} ${cO} chains, rate ${productionRateFor({ producingChainCount: cO })} | ${gn.id} ${cN} chains, rate ${rateN.get(`${sid}|${gn.id}`)?.rate ?? productionRateFor({ producingChainCount: cN })} |`);
        } else if (cN > cO) more += 1;
      }
    }
  }
  // A digest that ranks every other producer as reachable: the links themselves, not the roads, are measured.
  const digest = null;
  const idxO = KO.buildProducerIndex(snapshot); const idxN = KN.buildProducerIndex(snapshot);
  for (const item of pool) {
    const s = item.settlement; const sid = String(item.id);
    for (const e of canonImports(s) || []) {
      const go = normalizeGood(e); if (!SHIP(go)) continue;
      if (!(idxO.get(go.id) || []).some((p) => p !== sid)) continue;
      linksOld += 1;
      const iO = KO.resolveConsumingInstitution(s, go.id);
      for (const gn of catalogueGoodsOfEntry(e)) {
        if (!SHIP(gn) || !(idxN.get(gn.id) || []).some((p) => p !== sid)) continue;
        const iN = KN.resolveConsumingInstitution(s, gn.id);
        if (iO && !iN) {
          lostInst += 1; lostByGood.set(`${go.id} -> ${gn.id}`, (lostByGood.get(`${go.id} -> ${gn.id}`) || 0) + 1);
          if (lostRows.length < 12) lostRows.push(`| ${sid} | ${e} | ${go.id}: ${iO} | ${gn.id}: none |`);
        } else if (!iO && iN) gainedInst += 1;
      }
    }
  }
  void digest;
}
const byGood = (m) => [...m].sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`);
const L = ["# ENGINE STEP 8, unit 2 (a2) (i): the kernel's chain reads, measured (tool `tools/u6-a2-i-chains.mjs`)", '',
  `Births: ${n} (the corpus \`r2\`), in ${pools.length} pools of six. Old tree \`${oldTree}\`; new tree \`${newTree}\`.`, '',
  '| Count | Read |', '|---|---|',
  `| Producers of the old tree (settlement and good, by \`buildProducers\`) | ${producersOld} |`,
  `| (1) A producer whose good, read keyed, counts FEWER producing chains than the same entry read at the tip | ${fewer} (more: ${more}) |`,
  `| Consuming links of the old tree (an imported shippable good some other town of the pool exports) | ${linksOld} |`,
  `| (2) A link whose institution the tip found and the keyed read finds none | ${lostInst} (found where the tip found none: ${gainedInst}) |`, '',
  '## (1) by good (tip id -> keyed id)', '', '| Goods | Producers |', '|---|---|', ...byGood(fewerByGood), '',
  '| Town | Entry | Tip | (i) |', '|---|---|---|---|', ...fewerRows, '',
  '## (2) by good (tip id -> keyed id)', '', '| Goods | Links |', '|---|---|', ...byGood(lostByGood), '',
  '| Town | Entry | Tip | (i) |', '|---|---|---|---|', ...lostRows, ''];
writeFileSync(out, L.join('\n'));
console.log(L.slice(4, 10).join('\n'));
