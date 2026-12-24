// GOODS 2: HOW MANY ENTRIES SERVICES HAS, BY SIZE. Run it on the commit before the rolls (bb8bf78ebc) and on this lane, and lay the two beside each other.
//   node docs/chair/2026-12-23/twenty-sixth/goods-2/entriesBySize.mjs [seeds per size] [part] [parts]
// Half the settlements are forged with no crisis, half with the crises their own draw brings. On the old commit copy this one file in.
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
await (await imp('scripts/audit/soak-review/corpus.mjs')).ensureLaws();
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig } = await imp('src/domain/density/densityCreateBoundary.js');
const [seeds = 60, part = 0, parts = 1] = process.argv.slice(2).map(Number);
const table = {};
for (const settType of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
  const counts = [];
  /** @type {Record<string, number>} */ const by = {};
  let bare = 0;
  for (let n = part; n < seeds; n += parts) {
    const calm = n % 2 === 0 ? { selectedStressesRandom: false, selectedStresses: [] } : {};
    const s = generateSettlementPipeline(birthConfig({ settType, ...calm }), null, { seed: `goods-2-size-${n}`, customContent: {} });
    let all = 0;
    const kept = new Set();
    for (const [category, rows] of Object.entries(s.availableServices)) { all += rows.length; by[category] = (by[category] || 0) + rows.length; for (const r of rows) kept.add(r.institution); }
    counts.push(all);
    bare += s.institutions.filter((i) => !kept.has(i.name)).length;
  }
  const mean = (x) => Math.round((x / counts.length) * 100) / 100;
  table[settType] = { settlements: counts.length, mean: mean(counts.reduce((a, b) => a + b, 0)), least: Math.min(...counts), most: Math.max(...counts), housesWithNone: mean(bare), ...Object.fromEntries(Object.entries(by).sort().map(([k, v]) => [k, mean(v)])) };
}
console.table(table);
