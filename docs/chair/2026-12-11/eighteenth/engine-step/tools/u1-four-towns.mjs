#!/usr/bin/env node
/**
 * u1-four-towns.mjs (ENGINE STEP 1, unit 1 (f); THE OWNER'S TABLE of E-115 point 3 (m); a measure, it changes nothing
 * under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/u1-four-towns.mjs <out.md>
 *
 * THE RULE, STATED FIRST: the owner's city is the look's own city (seed `look-city`, `birthConfig({ ...DEFAULT_CONFIG,
 * settType: 'city' })`, as the account lane's a3-run.mjs births it); the thorp, the village and the town are, each, THE
 * FIRST CALM BIRTH OF THAT SIZE IN THE BANKED PLAN'S ORDER (censusPlan('r2'), crisis none) WHOSE ROAD THE ACCOUNT READS
 * OPEN. For each: today's two lists and lines beside the account's, good by good. A list label is read through the
 * laws' own reader (`supplyLaws.js :: goodsOfListName`, letter for letter); a label that resolves to nothing is shown
 * apart. The same rule gives the same four towns on every tree.
 */
import { writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { supplyTownInputs } from '../../../../../../src/domain/supply/supplyTownInputs.js';
import { supplyAccount } from '../../../../../../src/domain/supply/supplyAccount.js';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';
import { SUPPLY_GOODS } from '../../../../../../src/data/supplyGoods.js';

const [out] = process.argv.slice(2);
await loadGenerationLawPayloads();
const arr = (v) => (Array.isArray(v) ? v : []);
const nameOf = (g) => SUPPLY_GOODS[g]?.name ?? g;
const birth = (seed, cfg) => { const s = generateSettlementPipeline(cfg, null, { seed, customContent: {} }); const { input } = supplyTownInputs(s); return { seed, s, input, a: supplyAccount(input) }; };
const towns = [birth('look-city', birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }))];
for (const size of ['thorp', 'village', 'town']) {
  for (const row of censusPlan('r2')) {
    if (row.size !== size || row.crisis !== null) continue;
    const t = birth(row.seed, configOf(row, DEFAULT_CONFIG, birthConfig));
    if (t.input.road === 'open') { towns.push(t); break; }
  }
}
const L = ['# UNIT 1 (f): THE FOUR TOWNS OF THE OWNER\'S TABLE, TODAY BESIDE THE ACCOUNT, GOOD BY GOOD', '',
  `Tree: \`${execSync('git rev-parse HEAD').toString().trim()}\`. Tool: \`tools/u1-four-towns.mjs\`. THE RULE (stated first): the owner's city is the look's`,
  'own city (`look-city`); the thorp, the village and the town are each the first calm birth of that size in the banked plan\'s order',
  '(`censusPlan(\'r2\')`) whose road the account reads open. A label is read through `goodsOfListName`, letter for letter.', ''];
for (const { seed, s, input, a } of towns) {
  const e = s.economicState || {};
  const side = (labels) => { const m = new Map(); const none = []; for (const l of arr(labels)) { const g = goodsOfListName(l); if (!g) { none.push(l); continue; } for (const k of g) m.set(k, [...(m.get(k) || []), l]); } return { m, none }; };
  const ex = side(e.primaryExports); const im = side(e.primaryImports);
  const accEx = new Map(arr(a.exports).map((x) => [x.good, x.because]));
  const accIm = new Map(arr(a.imports).map((x) => [x.good, x.takers]));
  const goods = [...new Set([...ex.m.keys(), ...im.m.keys(), ...accEx.keys(), ...accIm.keys()])].sort((x, y) => (nameOf(x) < nameOf(y) ? -1 : 1));
  L.push(`## ${seed} (${s.tier}; route ${s.config?.tradeRouteAccess}; road ${input.road}; food ${input.food})`, '',
    `Today: ${arr(e.primaryExports).length} exports, ${arr(e.primaryImports).length} imports. The account: ${accEx.size} sold, ${accIm.size} brought in.`, '',
    '| Good | Today sold, as labelled | The account sells (why) | Today brought in, as labelled | The account brings in (for whom) |', '|---|---|---|---|---|');
  for (const g of goods) {
    L.push(`| ${nameOf(g)} | ${(ex.m.get(g) || []).join('; ') || ''} | ${accEx.has(g) ? accEx.get(g) : ''} | ${(im.m.get(g) || []).join('; ') || ''} | ${accIm.has(g) ? accIm.get(g).join(', ') : ''} |`);
  }
  L.push('', `Today's labels that name no good of the table: sold ${ex.none.map((x) => `"${x}"`).join(', ') || 'none'}; brought in ${im.none.map((x) => `"${x}"`).join(', ') || 'none'}.`, '',
    '| Line (today) | Today\'s state | Its houses, as the account reads them |', '|---|---|---|');
  for (const c of arr(e.activeChains)) {
    const hs = arr(c.processingInstitutions).map((n) => { const row = arr(s.institutions).find((h) => String(h?.name).toLowerCase() === String(n).toLowerCase()); const id = row?.catalogId; return id && a.houses[id] ? `${id} ${a.houses[id].state}` : `${n} (not on the roster by that name)`; });
    L.push(`| ${c.chainId} | ${c.status} | ${hs.join('; ') || 'none named'} |`);
  }
  L.push('');
}
writeFileSync(out, L.join('\n') + '\n'); console.log(`u1-four-towns: ${towns.map((t) => t.seed).join(', ')} -> ${out}`);
