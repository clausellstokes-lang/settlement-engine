#!/usr/bin/env node
/**
 * u1-roster31.mjs (ENGINE STEP 1, unit 1 (b); a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/u1-roster31.mjs <out.md>
 *
 * Births the 720 of the corpus as the account lane's a3-run.mjs does (censusPlan('r2'), the same configs and seeds),
 * with the pipeline's onStep hook. For every deposit house of the stored record whose record names none of its grounds
 * and no stand-in (M7's kind a, read through the adapter's own grounds), it names the step after which a roster row of
 * that house FIRST stood, by the row's catalogue id, or where the row carries none by its exact name; and the row's own
 * marks (catalogue id at the end, `source`, `isCustom`, the keys the row carries). By house, tier, step and marks.
 */
import { writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { supplyTownInputs } from '../../../../../../src/domain/supply/supplyTownInputs.js';
import { catalogIdForName } from '../../../../../../src/data/institutionalCatalog.js';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';

const [out] = process.argv.slice(2);
await loadGenerationLawPayloads();
const arr = (v) => (Array.isArray(v) ? v : []);
const idOf = (h) => (typeof h?.catalogId === 'string' && h.catalogId) || catalogIdForName(String(h?.name ?? '')) || null;
const by = new Map(); const inc = (k) => by.set(k, (by.get(k) || 0) + 1);
const towns = new Set(); let total = 0; let n = 0;
const samples = [];
for (const row of censusPlan('r2')) {
  n += 1;
  const firstById = new Map(); const firstNoId = new Map();
  const onStep = (name, ctx) => {
    for (const h of arr(ctx.institutions)) {
      if (!h || typeof h !== 'object') continue;
      const id = idOf(h); if (!id) continue;
      if (typeof h.catalogId === 'string' && h.catalogId) { if (!firstById.has(id)) firstById.set(id, name); }
      else if (!firstNoId.has(id)) firstNoId.set(id, name);
    }
  };
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {}, onStep });
  const { input } = supplyTownInputs(s);
  const g = new Set(input.grounds.map((x) => x.key));
  for (const h of arr(s.institutions)) {
    const id = idOf(h); const r = id && SUPPLY_RECIPES[id];
    if (!r?.deposit) continue;
    const w = r.wins || [];
    if (w.some((k) => g.has(k)) || [...g].some((k) => (SUPPLY_GROUNDS[k]?.standsInFor || []).some((x) => w.includes(x)))) continue;
    const hasId = typeof h.catalogId === 'string' && !!h.catalogId;
    const step = hasId ? (firstById.get(id) ?? 'never seen') : (firstNoId.get(id) ?? 'never seen');
    const marks = `${hasId ? 'catalogId' : 'no catalogId'}; source ${h.source ?? 'none'}; isCustom ${h.isCustom === true}`;
    inc(`${step}|${marks}|${id}|${s.tier}`); total += 1; towns.add(row.seed);
    if (!hasId && samples.length < 6) samples.push(`${row.seed} (${s.tier}): "${h.name}" keys ${Object.keys(h).sort().join(', ')}`);
  }
}
const L = [`# UNIT 1 (b): THE STEP THAT PUTS A DEPOSIT HOUSE WITH NO GROUND ON THE ROSTER (${total} houses in ${towns.size} towns of ${n})`, '',
  `Tree: \`${execSync('git rev-parse HEAD').toString().trim()}\`. Tool: \`tools/u1-roster31.mjs\`. A row's step is the first step after which a row of`,
  'that house stood: by its catalogue id where the row carries one, else by its exact name (the adapter resolves it so).', '',
  '| Step | Row marks (as stored) | House | Tier | Houses |', '|---|---|---|---|---|'];
for (const [k, c] of [...by].sort()) L.push(`| ${k.split('|').join(' | ')} | ${c} |`);
L.push('', 'Rows with no catalogue id, first six as stored:', '', ...samples.map((x) => `- ${x}`));
writeFileSync(out, L.join('\n') + '\n'); console.log(`u1-roster31: ${total} houses in ${towns.size} towns -> ${out}`);
