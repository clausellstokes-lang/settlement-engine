// TOWN FIT 3, THE MEASURE OF THE KINDS TO COME, GOODS (c): on the fourteen towns, one fitting export added, one fitting
// import added, the first export removed and the first import removed, each through the record's own channel for a
// maker's good (`config.customTradeGoods`, which the forge re-applies in `generateEconomy.js` and
// `economyReconcilePass.js :: finalizeTradeLists`), the roster, people, crises and land held as in k-crisis.mjs. For each:
// the parts and fields that come back different, and whether the added good stands (the removed stays gone) at the end.
// Run: node docs/chair/2026-12-18/twenty-third/town-fit/scripts/k-goods.mjs
import { AMEND_TOWNS, forge, work, diffPaths, tally, partsDiffering } from './kinds-lib.mjs';
import { goodChoices, goodsUniverse } from '../../../../../../src/domain/townEdit/goodFit.js';
import { importFit } from '../../../../../../src/domain/townEdit/importFit.js';

const IGNORE = /^(simulationTrace|generationCoherenceReceipt|_config)$/;
const res = { addExport: { parts: {}, paths: {}, stands: 0, n: 0 }, addImport: { parts: {}, paths: {}, stands: 0, n: 0 },
  removeExport: { parts: {}, paths: {}, stands: 0, n: 0 }, removeImport: { parts: {}, paths: {}, stands: 0, n: 0 } };
const lower = (l) => (l || []).map((x) => String(x).toLowerCase());
const lines = [];
for (const [i, t] of AMEND_TOWNS.entries()) {
  const r = forge(t);
  const w0 = work(r);
  const exp = goodChoices(r).groups.flatMap((g) => g.rows).filter((x) => x.fit.fits);
  const imp = goodsUniverse().map((g) => g.label).filter((l) => importFit(r, l).fits && !lower(r.economicState.primaryImports).includes(l.toLowerCase()));
  const cases = [
    ['addExport', exp[i % Math.max(exp.length, 1)]?.label, (g) => ({ exports: [g] }), 'primaryExports', true],
    ['addImport', imp[i % Math.max(imp.length, 1)], (g) => ({ imports: [g] }), 'primaryImports', true],
    ['removeExport', w0.economicState.primaryExports?.[0], (g) => ({ removed: [g] }), 'primaryExports', false],
    ['removeImport', w0.economicState.primaryImports?.[0], (g) => ({ removed: [g] }), 'primaryImports', false],
  ];
  const row = [`${i} ${r.tier}`];
  for (const [kind, good, ctg, list, add] of cases) {
    if (!good) { row.push(`${kind}:none`); continue; }
    const w1 = work({ ...r, config: { ...r.config, customTradeGoods: ctg(good) } });
    const parts = partsDiffering(w0, w1).filter((k) => !IGNORE.test(k));
    const paths = diffPaths(w0, w1, 2).filter((p) => !IGNORE.test(p.split('.')[0]));
    const has = lower(w1.economicState[list]).includes(String(good).toLowerCase());
    const ok = add ? has : !has;
    const R = res[kind];
    R.n++; if (ok) R.stands++;
    for (const p of parts) R.parts[p] = (R.parts[p] || 0) + 1;
    for (const p of new Set(paths)) R.paths[p] = (R.paths[p] || 0) + 1;
    row.push(`${kind}:${ok ? 'holds' : 'LOST'}:${paths.length}`);
  }
  lines.push(row.join('  '));
}
console.log(lines.join('\n'));
for (const [k, R] of Object.entries(res)) console.log(`\n${k}: ${R.stands} of ${R.n} hold at the end; parts ${JSON.stringify(R.parts)}\n  paths ${JSON.stringify(R.paths)}`);
