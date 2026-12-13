#!/usr/bin/env node
/**
 * nf-cast.mjs (NAME FORMS MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/name-forms-measure/tools/nf-cast.mjs <out.jsonl> [--banked] [--fresh=<n per culture and tier>]
 *
 * Births through the pipeline alone (generateSettlementPipeline, the census's own config maker) and writes one JSON line
 * per birth: the set ('banked' = censusPlan('r2'), the banked 720, culture rolled by seed as the product rolls it;
 * 'fresh' = for each of the eleven cultures and the blend ('mixed'), each of the six tiers, n seeds `nf-<culture>-<size>-<i>`,
 * the culture set in the config), the seed, size, crisis, tier, resolved culture, the town's name, every card of the cast
 * (its stored `name` string, gender, role, title, category, the house it is seated at, the powers it is a member of),
 * the town's powers (name, category, governing), and every tie of kind 'family' (its archetype, both ends, its prose).
 */
import { writeFileSync, appendFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const imp = (p) => import(resolve(ROOT, p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { censusPlan, configOf } = await imp('tests/components/pageCensusWalk.shared.mjs');
const { resolveSettlementCulture } = await imp('src/domain/resolveCulture.js');

const [out, ...flags] = process.argv.slice(2);
const banked = flags.includes('--banked');
const freshN = Number((flags.find((f) => f.startsWith('--fresh=')) || '--fresh=0').split('=')[1]);
const CULTURES = ['germanic', 'norse', 'celtic', 'slavic', 'latin', 'greek', 'arabic', 'steppe', 'east_asian', 'south_asian', 'mesoamerican', 'mixed'];
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
await loadGenerationLawPayloads();
writeFileSync(out, '');
const plan = [];
if (banked) for (const row of censusPlan('r2')) plan.push({ set: 'banked', ...row, culture: null });
for (const culture of CULTURES) for (const size of SIZES) for (let i = 0; i < freshN; i++) plan.push({ set: 'fresh', seed: `nf-${culture}-${size}-${i}`, size, crisis: null, culture });
let n = 0;
for (const row of plan) {
  const cfg = configOf(row, DEFAULT_CONFIG, birthConfig);
  const s = generateSettlementPipeline(row.culture ? { ...cfg, culture: row.culture } : cfg, null, { seed: row.seed, customContent: {} });
  const people = (s.npcs || []).map((p) => ({
    id: p.id, n: p.name, g: p.gender, role: p.role, title: p.title, cat: p.category,
    ik: p.institution?.kind ?? null, ikey: p.institution?.key ?? null, ifam: p.institution?.family ?? null,
    mem: (p.memberships || []).map((m) => m.power),
  }));
  const factions = (s.powerStructure?.factions || []).map((f) => ({ f: f.faction, cat: f.category ?? null, gov: !!f.isGoverning }));
  const ties = (s.relationships || []).filter((t) => t.type === 'family').map((t) => ({ ak: t.archetypeKey, from: t.from, to: t.to, a: t.npc1Name, b: t.npc2Name, d: t.description }));
  appendFileSync(out, JSON.stringify({ set: row.set, seed: row.seed, size: row.size, crisis: row.crisis, asked: row.culture, tier: s.tier, culture: resolveSettlementCulture(s), town: s.name, people, factions, ties }) + '\n');
  n++;
}
console.log(`nf-cast: ${n} births -> ${out}`);
