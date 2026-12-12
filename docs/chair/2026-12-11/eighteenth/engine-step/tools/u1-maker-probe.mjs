#!/usr/bin/env node
/**
 * u1-maker-probe.mjs (ENGINE STEP 1, unit 1 (a); a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/u1-maker-probe.mjs <out.md>
 *
 * Two hand-built towns, each born by the pipeline with a maker's own content (the shape of
 * tests/generators/customContentDeterminism.test.js): ONE with a custom house (essential), ONE with a custom ground
 * (essential). For each: where the maker's thing stands on the stored record, what the adapter makes of it
 * (`supplyTownInputs`: houses, grounds, unresolved) and what the account makes of it (its house rows, its no-recipe list,
 * its goods), and whether either trade list names it.
 */
import { writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { supplyTownInputs } from '../../../../../../src/domain/supply/supplyTownInputs.js';
import { supplyAccount } from '../../../../../../src/domain/supply/supplyAccount.js';

const [out] = process.argv.slice(2);
const arr = (v) => (Array.isArray(v) ? v : []);
const base = { settType: 'town', culture: 'germanic', terrain: 'river', tradeRouteAccess: 'road', monsterThreat: 'civilized' };
const cases = [
  { name: 'a custom house', seed: 'engine-step-1-maker-house', customContent: { institutions: [{ localUid: 'ci1', name: 'Hollow Kiln Works', category: 'economic', essential: true }] }, thing: 'Hollow Kiln Works' },
  { name: 'a custom ground', seed: 'engine-step-1-maker-ground', customContent: { resources: [{ localUid: 'cr1', name: 'Ember salt flats', category: 'mineral', essential: true }] }, thing: 'Ember salt flats' },
];
const L = [`# UNIT 1 (a): WHAT THE ADAPTER AND THE ACCOUNT MAKE OF A MAKER'S HOUSE AND GROUND, BY EXECUTION`, '',
  `Tree: \`${execSync('git rev-parse HEAD').toString().trim()}\`. Tool: \`tools/u1-maker-probe.mjs\`. Each town: ${JSON.stringify(base)}.`, ''];
for (const c of cases) {
  const s = generateSettlementPipeline({ ...base }, null, { seed: c.seed, customContent: c.customContent });
  const { input, unresolved } = supplyTownInputs(s);
  const a = supplyAccount(input);
  const low = c.thing.toLowerCase();
  const rows = arr(s.institutions).filter((h) => String(h?.name ?? '').toLowerCase() === low);
  const cfg = s.config || {};
  const inCfg = Object.entries(cfg).filter(([, v]) => Array.isArray(v) && v.some((x) => String(typeof x === 'object' ? x?.name : x).toLowerCase() === low)).map(([k]) => k);
  const accHouses = Object.keys(a.houses || {}).filter((id) => id.toLowerCase().includes(low));
  const onLists = [...arr(s.economicState?.primaryExports), ...arr(s.economicState?.primaryImports)].filter((l) => String(l).toLowerCase().includes(low));
  L.push(`## ${c.name}: "${c.thing}" (seed \`${c.seed}\`, tier ${s.tier})`, '', '| Where | What stands |', '|---|---|',
    `| the record's roster | ${rows.length ? rows.map((h) => `catalogId ${h.catalogId ?? 'none'}, source ${h.source ?? 'none'}, isCustom ${h.isCustom === true}`).join('; ') : 'none'} |`,
    `| the record's config fields naming it | ${inCfg.join(', ') || 'none'} |`,
    `| the adapter's houses | ${input.houses.filter((h) => h.id.toLowerCase().includes(low)).map((h) => `${h.id} (${h.at})`).join(', ') || 'none'} |`,
    `| the adapter's unresolved | ${unresolved.filter((x) => x.toLowerCase() === low).join(', ') || 'none'} (of ${unresolved.length}) |`,
    `| the adapter's grounds | ${input.grounds.filter((g) => g.key.toLowerCase().includes(low.split(' ')[0])).map((g) => `${g.key} (${g.state})`).join(', ') || 'none'}; all: ${input.grounds.map((g) => g.key).join(', ')} |`,
    `| the account's houses | ${accHouses.map((id) => `${id}: ${JSON.stringify(a.houses[id]).slice(0, 160)}`).join('; ') || 'none'} |`,
    `| the account's no-recipe list | ${arr(a.noRecipe).filter((x) => x.toLowerCase().includes(low)).join(', ') || 'none'} (of ${arr(a.noRecipe).length}) |`,
    `| either trade list | ${onLists.join(', ') || 'none'} |`, '');
}
writeFileSync(out, L.join('\n') + '\n'); console.log(`u1-maker-probe -> ${out}`);
