#!/usr/bin/env node
/**
 * x-bar.mjs (SUPPLY 5; a measure, it changes nothing under src or tests): THE CHAIR'S TWO ASKS OF 16:36 UTC ON UNIT X,
 * over the 720 of `censusPlan('r2')`: (1) law 8's breaches new beside old (`a32e9da9a2`, the six files written to
 * os.tmpdir as oldnew-run.mjs does), town by town; (2) the bar of food's refusals (law 4 `refused`, cause `barFood`) by
 * good, by the town's food (short, fed) and by the row that makes the good eaten (eat, alsoEat, the held foods).
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/x-bar.mjs <old-commit> <out.md>
 */
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
const [oldSha, out] = process.argv.slice(2);
if (!oldSha || !out) throw new Error('usage: x-bar.mjs <old-commit> <out.md>');
const ROOT = new URL('../../../../../../', import.meta.url).pathname;
const FILES = ['src/data/supplyGoods.js', 'src/data/supplyRecipes.js', 'src/domain/supply/supplyAccount.js', 'src/domain/supply/supplyLaws.js', 'src/domain/supply/supplyTownInputs.js'];
const scratch = mkdtempSync(join(tmpdir(), 'xbar-'));
for (const f of FILES) {
  let text = execFileSync('git', ['show', `${oldSha}:${f}`], { cwd: ROOT, encoding: 'utf8' });
  text = text.replace(/from '(\.[^']+)'/g, (m, rel) => { const t = join(dirname(f), rel); return FILES.includes(t) ? m : `from '${pathToFileURL(join(ROOT, t)).href}'`; });
  mkdirSync(join(scratch, dirname(f)), { recursive: true });
  writeFileSync(join(scratch, f), text);
}
const imp = (base, f) => import(pathToFileURL(join(base, f)).href);
const N = { inputs: await imp(ROOT, FILES[4]), account: await imp(ROOT, FILES[2]), laws: await imp(ROOT, FILES[3]) };
const O = { inputs: await imp(scratch, FILES[4]), account: await imp(scratch, FILES[2]), laws: await imp(scratch, FILES[3]) };
const { generateSettlementPipeline } = await imp(ROOT, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp(ROOT, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp(ROOT, 'src/store/configSlice.js');
const { censusPlan, configOf } = await imp(ROOT, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();
const { FOOD_HELD, HOUSEHOLD_NEEDS } = N.account;
const rowOf = (g) => [HOUSEHOLD_NEEDS.some((h) => h.key === 'eat' && h.goods.includes(g)) ? 'eat' : null, HOUSEHOLD_NEEDS.some((h) => h.key === 'alsoEat' && h.goods.includes(g)) ? 'alsoEat' : null, FOOD_HELD.includes(g) ? 'held' : null].filter(Boolean).join('+');
const law8 = [];
const bar = new Map();
const inc = (k) => bar.set(k, (bar.get(k) || 0) + 1);
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const iN = N.inputs.supplyTownInputs(s).input, iO = O.inputs.supplyTownInputs(s).input;
  const aN = N.account.supplyAccount(iN), aO = O.account.supplyAccount(iO);
  const lN = N.laws.supplyLaws(s, aN), lO = O.laws.supplyLaws(s, aO);
  const o8 = new Set(lO.filter((b) => b.law === 8).map((b) => b.thing)), n8 = new Set(lN.filter((b) => b.law === 8).map((b) => b.thing));
  for (const t of n8) if (!o8.has(t)) law8.push(`+ ${row.seed} (${s.tier}, food ${iN.food}): ${t}; old sold ${aO.exports.filter((e) => t.startsWith(e.good + '>')).map((e) => e.because).join(',') || 'not'}, new ${aN.exports.filter((e) => t.startsWith(e.good + '>')).map((e) => e.because).join(',') || 'not'}`);
  for (const t of o8) if (!n8.has(t)) law8.push(`- ${row.seed} (${s.tier}, food ${iN.food}): ${t}`);
  for (const b of lN) if (b.law === 4 && b.label === 'refused' && aN.goods[b.thing]?.heldBecause === 'barFood') inc(`${b.thing}|${iN.food}`);
}
const goods = [...new Set([...bar.keys()].map((k) => k.split('|')[0]))].sort();
const lines = ['# UNIT X: THE CHAIR\'S TWO ASKS OF 16:36 UTC (SUPPLY 5)', '', `## (1) Law 8, new beside old (\`${oldSha.slice(0, 10)}\`): ${law8.length} rows moved`, '', ...law8.map((x) => `- ${x}`), '', '## (2) The bar of food\'s 369, by good, by the town\'s food and by row', '', '| Good | Row | Short | Fed | All |', '|---|---|---|---|---|'];
let ts = 0, tf = 0;
for (const g of goods) { const sh = bar.get(`${g}|short`) || 0, fe = bar.get(`${g}|fed`) || 0; ts += sh; tf += fe; lines.push(`| ${g} | ${rowOf(g)} | ${sh} | ${fe} | ${sh + fe} |`); }
lines.push(`| ALL | | ${ts} | ${tf} | ${ts + tf} |`);
writeFileSync(out, lines.join('\n') + '\n');
console.log(`wrote ${out}`);
