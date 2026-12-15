#!/usr/bin/env node
/**
 * sa-bias-reach.mjs (SOUTH ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-bias-reach.mjs
 *
 * Question (1) and (3): each culture's institutionBias keywords (src/data/cultureProfiles.js), and how many catalogue
 * entries (src/data/institutionalCatalog.js, every tier's name) each keyword reaches by the multiplier's own substring
 * test (cultureInstitutionMultiplier: lower-cased name includes the keyword). A keyword that reaches no name is dead.
 */
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const { CULTURE_PROFILES } = await import(resolve(ROOT, 'src/data/cultureProfiles.js'));
const cat = await import(resolve(ROOT, 'src/data/institutionalCatalog.js'));
const names = new Set();
const walk = (o, depth = 0) => { if (!o || typeof o !== 'object' || depth > 8) return; if (typeof o.name === 'string') names.add(o.name); for (const v of Object.values(o)) walk(v, depth + 1); };
for (const v of Object.values(cat)) walk(v);
console.log(`catalogue names read: ${names.size}\n`);
console.log('| culture | keyword | weight | catalogue names reached | examples |'); console.log('|---|---|---|---|---|');
for (const [k, p] of Object.entries(CULTURE_PROFILES)) for (const [kw, w] of Object.entries(p.institutionBias?.keywords || {})) {
  const hit = [...names].filter((n) => n.toLowerCase().includes(kw.toLowerCase()));
  console.log(`| ${k} | ${kw} | ${w} | ${hit.length} | ${hit.slice(0, 4).join('; ')} |`);
}
