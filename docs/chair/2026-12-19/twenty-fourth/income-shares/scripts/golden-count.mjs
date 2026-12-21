// INCOME SHARES 1, M-INC (i): of the golden master's corpus (tests/helpers/goldenMasterCorpus.js), how many rows the
// prototype would move (their income shares). Re-records nothing. Run from the repository root:
//   node docs/chair/2026-12-19/twenty-fourth/income-shares/scripts/golden-count.mjs
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { goldenCorpus } = await imp('tests/helpers/goldenMasterCorpus.js');
const R = await imp('docs/chair/2026-12-19/twenty-fourth/income-shares/scripts/reckoner.mjs');
const rows = goldenCorpus(); let moved = 0, chief = 0; const byTier = {};
for (const c of rows) {
  const { _seed, ...cfg } = c;
  const s = generateSettlementPipeline(cfg, null, { seed: _seed, customContent: {} });
  const a = R.rowsAfter(s).rows; const b = s.economicState.incomeSources;
  const m = JSON.stringify(b.map((r) => [r.source, r.percentage])) !== JSON.stringify(a.map((r) => [r.source, r.percentage]));
  if (m) { moved += 1; byTier[s.tier] = (byTier[s.tier] || 0) + 1; }
  if (a[0]?.source !== b[0]?.source) chief += 1;
}
console.log(JSON.stringify({ rows: rows.length, moved, chiefChanges: chief, byTier }));
