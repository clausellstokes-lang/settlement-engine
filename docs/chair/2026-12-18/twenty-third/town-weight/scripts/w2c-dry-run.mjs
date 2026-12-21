// TOWN WEIGHT 1, (W2c): a DRY RUN of what the rule of weight would move if it went into the simulator's own run.
// Run from the repository root: node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w2c-dry-run.mjs <out.json> [<all.md>]
// TOWN WEIGHT 2 (b1): with a second path, every moved row is kept and written there as a table (key, size, powers
// before and after, incomes where they move, and whether the row's road is cut off from trade).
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
const { conditionsOf } = await imp('src/domain/townEdit/weightWorking.js');
const ALL = process.argv[3] || null;
const all = [];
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
    if (ALL) all.push({ key: keyOf(c), tier, cutOff: conditionsOf(s).roadPoor, i, pa, pb, ia, ib });
    if (out.examples.length < 8) out.examples.push({ key: keyOf(c), reasons: [...reasons], powersBefore: pa, powersAfter: pb, incomesBefore: ia, incomesAfter: ib });
  }
}
writeFileSync(process.argv[2] || 'dry-run.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify({ rows: out.rows, moved: out.moved, powers: out.powers, incomes: out.incomes, prosperity: out.prosperity, why: out.why, byTier: out.byTier }));
if (ALL) {
  const fmt = (j) => JSON.parse(j).map(([n, v]) => `${n} ${v}`).join('; ');
  const L = [`# Every golden row the rule of weight moves (TOWN WEIGHT 2, b1)`, '',
    `${out.moved} of ${out.rows} rows move (powers ${out.powers}, incomes ${out.incomes}, prosperity ${out.prosperity}); `
    + `on a road cut off from trade: ${all.filter((r) => r.cutOff).length}. Made by \`node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w2c-dry-run.mjs <out.json> <this.md>\`.`, '',
    '| Key | Size | Cut off | Powers before | Powers after | Incomes before | Incomes after |', '|---|---|---|---|---|---|---|'];
  for (const r of all) L.push(`| ${r.key.replaceAll("|", "\\|")} | ${r.tier} | ${r.cutOff ? 'yes' : 'NO'} | ${fmt(r.pa)} | ${fmt(r.pb)} | ${r.i ? fmt(r.ia) : ''} | ${r.i ? fmt(r.ib) : ''} |`);
  writeFileSync(ALL, L.join('\n') + '\n');
}
