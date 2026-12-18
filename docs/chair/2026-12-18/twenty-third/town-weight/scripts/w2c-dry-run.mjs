// TOWN WEIGHT 1, (W2c): a DRY RUN of what the rule of weight would move if it went into the simulator's own run.
// Run from the repository root: node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w2c-dry-run.mjs <out.json>
// It changes no file and re-records nothing. It forges the golden master's own corpus (tests/helpers/goldenMasterCorpus.js,
// the 525 rows the stored manifest tests/fixtures/generator-golden-master.json holds a fingerprint of) and, for each,
// asks whether the rule (src/domain/townEdit/townWeight.js, the defaults as ruled) would change the town's powers, its
// incomes or its prosperity. A town whose record would change is a stored fingerprint that would move.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { goldenCorpus, keyOf } = await imp('tests/helpers/goldenMasterCorpus.js');
const { weighTown } = await imp('src/domain/townEdit/townWeight.js');
const rows = goldenCorpus();
const out = { rows: rows.length, moved: 0, powers: 0, incomes: 0, prosperity: 0, why: {}, byTier: {}, examples: [] };
for (const c of rows) {
  const { _seed, ...cfg } = c;
  const s = generateSettlementPipeline(cfg, null, { seed: _seed, customContent: {} });
  const r = weighTown(s);
  const pa = JSON.stringify((s.powerStructure?.factions || []).map((f) => [f.faction, f.power]));
  const pb = JSON.stringify(r.powers.map((p) => [p.faction, p.power]));
  const ia = JSON.stringify((s.economicState?.incomeSources || []).map((l) => [l.source, l.percentage]));
  const ib = JSON.stringify(r.incomes.map((l) => [l.source, l.percentage]));
  const p = pa !== pb; const i = ia !== ib; const pr = r.prosperity.after !== r.prosperity.before;
  const tier = s.tier; out.byTier[tier] = out.byTier[tier] || { rows: 0, moved: 0 }; out.byTier[tier].rows += 1;
  if (p || i || pr) {
    out.moved += 1; out.byTier[tier].moved += 1;
    if (p) out.powers += 1; if (i) out.incomes += 1; if (pr) out.prosperity += 1;
    const reasons = new Set(r.institutions.filter((x) => x.working < 1).map((x) => x.workingReason.replace(/^[a-z]+-/, '')));
    if (r.institutions.some((x) => x.sizeWeight > 0)) reasons.add('too-big');
    for (const w of reasons) out.why[w] = (out.why[w] || 0) + 1;
    if (out.examples.length < 8) out.examples.push({ key: keyOf(c), reasons: [...reasons], powersBefore: pa, powersAfter: pb, incomesBefore: ia, incomesAfter: ib });
  }
}
writeFileSync(process.argv[2] || 'dry-run.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify({ rows: out.rows, moved: out.moved, powers: out.powers, incomes: out.incomes, prosperity: out.prosperity, why: out.why, byTier: out.byTier }));
