#!/usr/bin/env node
/**
 * m7-steps.mjs (ENGINE STEP MEASURE 1, row M7): for every deposit house whose record names no ground of its own and no
 * stand-in (kind a of m7-deposits.mjs), the step of the birth that first put it on the roster, by house and tier.
 * Reads the seeds from corpus-dump.mjs's file and births only those towns again, with onStep.
 * Usage: m7-steps.mjs <dump.jsonl> <out.md>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';
const [dump, out] = process.argv.slice(2);
await loadGenerationLawPayloads();
const want = new Map();
for (const l of readFileSync(dump, 'utf8').trim().split('\n')) {
  const t = JSON.parse(l); const g = new Set(t.input.grounds.map((x) => x.key));
  const ids = Object.keys(t.account.houses).filter((id) => { const r = SUPPLY_RECIPES[id]; if (!r?.deposit) return false; const w = r.wins || []; return !w.some((k) => g.has(k)) && ![...g].some((k) => (SUPPLY_GROUNDS[k]?.standsInFor || []).some((x) => w.includes(x))); });
  if (ids.length) want.set(t.seed, { tier: t.tier, ids });
}
const by = new Map(); const inc = (k) => by.set(k, (by.get(k) || 0) + 1);
for (const row of censusPlan('r2')) {
  const w = want.get(row.seed); if (!w) continue;
  const first = new Map();
  const onStep = (name, ctx) => { for (const h of ctx.institutions || []) { const id = h?.catalogId; if (id && w.ids.includes(id) && !first.has(id)) first.set(id, name); } };
  generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {}, onStep });
  for (const id of w.ids) inc(`${first.get(id) ?? 'never stamped'}|${id}|${w.tier}`);
}
const L = [`# M7: THE STEP THAT DRAWS A DEPOSIT HOUSE WITH NO GROUND (${want.size} towns)`, '', `Tree: \`${execSync('git rev-parse HEAD').toString().trim()}\`. Tool: \`tools/m7-steps.mjs\`.`, '', '| Step | House | Tier | Houses |', '|---|---|---|---|'];
for (const [k, n] of [...by].sort()) L.push(`| ${k.split('|').join(' | ')} | ${n} |`);
writeFileSync(out, L.join('\n') + '\n'); console.log(`m7-steps: ${want.size} towns -> ${out}`);
