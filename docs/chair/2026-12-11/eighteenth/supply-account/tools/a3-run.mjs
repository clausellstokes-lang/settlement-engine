#!/usr/bin/env node
/**
 * a3-run.mjs (SUPPLY ACCOUNT 1, A3; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/a3-run.mjs city <out.md>     the sample city's table
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/a3-run.mjs corpus <out.md>   the 722 births' counts
 *
 * Births as the flows measure's birth-corpus.mjs does (the look's city as organicSampleTowns births it), reads each
 * record through the adapter, runs the account and the twelve laws, and writes one Markdown table file.
 */
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { supplyTownInputs } from '../../../../../../src/domain/supply/supplyTownInputs.js';
import { supplyAccount } from '../../../../../../src/domain/supply/supplyAccount.js';
import { supplyLaws, goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';

const [mode, out] = process.argv.slice(2);
await loadGenerationLawPayloads();
const lines = [];
const md = (s = '') => lines.push(s);

if (mode === 'city') {
  const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }), null, { seed: 'look-city', customContent: {} });
  const { input, unresolved } = supplyTownInputs(s);
  const a = supplyAccount(input);
  const laws = supplyLaws(s, a);
  md(`# THE SAMPLE CITY (look-city) BY THE ACCOUNT`); md();
  md(`Input: tier ${input.tier}; road ${input.road}; food ${input.food}; place ${input.place.join(', ')}; grounds ${input.grounds.map((g) => `${g.key} ${g.state}`).join(', ')}; houses ${input.houses.length} (stopped ${input.houses.filter((h) => h.at === 'stopped').length}; unresolved ${unresolved.length}).`); md();
  md('## Houses'); md(); md('| House | State | Cause | Marks | Needs met | Makes |'); md('|---|---|---|---|---|---|');
  for (const [id, h] of Object.entries(a.houses)) md(`| ${id} | ${h.state} | ${h.cause ?? ''} | ${h.marks.join(' ')} | ${h.needs.map((n) => `[${n.goods.join('/')}] ${n.met}`).join('; ')} | ${h.makes.join(', ')} |`);
  md(); md('## Goods'); md(); md('| Good | Kind | Makers | Takers | Ends | Sold because | Held because |'); md('|---|---|---|---|---|---|---|');
  for (const [g, x] of Object.entries(a.goods)) md(`| ${g} | ${x.kind} | ${x.makers.map((m) => m.key).join(', ')} | ${x.takers.join(', ')} | ${x.ends.join(' ')} | ${x.soldBecause ?? ''} | ${x.heldBecause ?? ''} |`);
  const old = (field) => (s.economicState?.[field] || []).map((n) => `${n} = ${(goodsOfListName(n) || ['UNRESOLVED']).join('+')}`);
  md(); md('## Imports, old beside new'); md(); md('| Old (today\'s record) | New (the account): good, takers |'); md('|---|---|');
  const oi = old('primaryImports'), ni = a.imports.map((i) => `${i.good}: ${i.takers.join(', ')}`);
  for (let k = 0; k < Math.max(oi.length, ni.length); k += 1) md(`| ${oi[k] ?? ''} | ${ni[k] ?? ''} |`);
  md(); md('## Exports, old beside new'); md(); md('| Old (today\'s record) | New (the account): good, makers, because |'); md('|---|---|');
  const oe = old('primaryExports'), ne = a.exports.map((e) => `${e.good}: ${e.makers.join(', ')} (${e.because})`);
  for (let k = 0; k < Math.max(oe.length, ne.length); k += 1) md(`| ${oe[k] ?? ''} | ${ne[k] ?? ''} |`);
  md(); md('## Breaches, by law and class'); md(); md('| Law | Thing | Class |'); md('|---|---|---|');
  for (const b of laws) md(`| ${b.law} | ${b.thing} | ${b.cls ?? 'BREACH'} |`);
  md(); md(`No recipe yet: ${a.noRecipe.join(', ') || 'none'}. Refused classes: ${a.refused.map((r) => `${r.house} ${r.field} ${r.good}`).join('; ') || 'none'}.`);
} else {
  const rows = censusPlan('r2');
  const by = new Map(); const unclassed = new Map(); let towns = 0; let noRecipe = 0;
  for (const row of rows) {
    const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
    const { input } = supplyTownInputs(s);
    const a = supplyAccount(input);
    noRecipe += a.noRecipe.length; towns += 1;
    for (const b of supplyLaws(s, a)) {
      const k = `${b.law}|${b.cls ?? 'BREACH'}`; by.set(k, (by.get(k) || 0) + 1);
      if (!b.cls) { const u = `${b.law}|${b.thing}`; unclassed.set(u, (unclassed.get(u) || 0) + 1); }
    }
  }
  md(`# THE CORPUS (${towns} births) BY THE ACCOUNT`); md(); md(`Houses with no recipe yet: ${noRecipe}.`); md();
  md('| Law | Class | Breaches |'); md('|---|---|---|');
  for (const [k, n] of [...by].sort()) { const [l, c] = k.split('|'); md(`| ${l} | ${c} | ${n} |`); }
  md(); md('## The breaches no class holds, most frequent first (top 60)'); md(); md('| Law | Thing | Towns |'); md('|---|---|---|');
  for (const [k, n] of [...unclassed].sort((x, y) => y[1] - x[1]).slice(0, 60)) { const [l, t] = k.split('|'); md(`| ${l} | ${t} | ${n} |`); }
}
writeFileSync(out, lines.join('\n') + '\n');
console.log(`a3-run ${mode}: ${lines.length} lines -> ${out}`);
