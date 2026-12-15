#!/usr/bin/env node
/**
 * n10-food-shares.mjs (STAPLE BUILD 3, the measure of N-10 point 7 (b); it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/n10-food-shares.mjs <tree-root>
 *
 * Births the 720 (censusPlan('r2')) and the golden corpus (525) from the tree given and prints every place where the
 * three uncovered shares do not all agree: the food record's stored gap (`foodRecord.gapPct`), the share the food view
 * prints (`economicViability.metrics.foodBalance.deficitPercent`, the Economics tab's and the viability rows'), and the share the
 * viability summary prints (`economicViability.summary`: the strain form's "N% ... remains uncovered"; the
 * self-sufficient form read as 0; the other forms print no uncovered share and are compared on the first two alone).
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [tree] = process.argv.slice(2);
const at = (p) => import(pathToFileURL(resolve(tree, p)).href);
const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
await loadGenerationLawPayloads();

const births = censusPlan('r2').map((row) => [row.seed, () => generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} })]);
for (const g of goldenCorpus()) {
  const { _seed: grain, ...cfg } = g;
  births.push([`golden:${keyOf(g)}`, () => generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} })]);
}
const formOf = (t) => (/NOT VIABLE/.test(t) ? 'not viable' : /IMPLAUSIBLE/.test(t) ? 'implausible' : /operational dependenc/.test(t) ? 'dependencies'
  : /PROVISIONING STRAIN/.test(t) ? 'strain' : /PROVISIONING SUPPORT/.test(t) ? 'support' : /self-sufficient/.test(t) ? 'self-sufficient' : 'other');
const L = ['| place | tier | record gap % | view prints % | summary prints % | summary form | uncovered lb of need |', '|---|---|---|---|---|---|---|'];
const tally = new Map(); let n = 0; let total = 0;
for (const [seed, birth] of births) {
  const s = birth();
  total += 1;
  const rec = s.economicState?.foodSecurity?.foodRecord || {};
  const view = s.economicViability?.metrics?.foodBalance || {};
  const summary = String(s.economicViability?.summary || '');
  const form = formOf(summary);
  const strain = /(\d+)% of daily food need remains uncovered/.exec(summary);
  const said = strain ? Number(strain[1]) : form === 'self-sufficient' ? 0 : null;
  const shares = [rec.gapPct, view.deficitPercent, ...(said === null ? [] : [said])];
  if (new Set(shares).size <= 1) continue;
  n += 1;
  const k = `${form}: record ${rec.gapPct === 0 ? '0' : '>0'}, view ${view.deficitPercent === 0 ? '0' : '>0'}, summary ${said === null ? 'none' : said === 0 ? '0' : '>0'}`;
  tally.set(k, (tally.get(k) || 0) + 1);
  L.push(`| ${seed} | ${s.tier} | ${rec.gapPct} | ${view.deficitPercent} | ${said === null ? 'none' : said} | ${form} | ${view.deficit} of ${view.dailyNeed} |`);
}
console.log(`places read: ${total}; the three shares disagree in: ${n}\n`);
console.log('| how they disagree | places |\n|---|---|');
for (const [k, v] of [...tally].sort((p, q) => q[1] - p[1])) console.log(`| ${k} | ${v} |`);
console.log(`\n${L.join('\n')}`);
