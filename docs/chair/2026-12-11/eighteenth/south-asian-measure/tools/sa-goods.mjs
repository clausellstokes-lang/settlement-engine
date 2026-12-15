#!/usr/bin/env node
/**
 * sa-goods.mjs (SOUTH ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-goods.mjs <renderDir>
 *
 * Question (3), the goods read by the engine step's buckets (src/data/goodBuckets.js, ENGINE STEP 5 unit 3): which of
 * a South Asian table's own goods the goods' table keys at all, with its bucket; then the banked 74's printed trade
 * lists (sa-render.mjs stores each town's primary imports and exports), the most common entries, and the entries that
 * read as another world's (wool, grapes and must, vestments, milled flour, ale, beer, wine).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const { GOOD_BUCKETS } = await import(resolve(ROOT, 'src/data/goodBuckets.js'));
const dir = process.argv[2];
const keys = Object.keys(GOOD_BUCKETS);
const WANT = ['rice', 'cotton', 'pulse', 'lentil', 'millet', 'wheat', 'ghee', 'sesame', 'spice', 'indigo', 'sugar', 'pepper', 'sandal', 'teak', 'muslin', 'silk', 'dye', 'gem', 'elephant', 'betel', 'coconut', 'jute', 'grain', 'flour', 'bread', 'ale', 'beer', 'wine'];
console.log(`## sa-goods\n\nThe goods' table keys ${keys.length} goods.\n`);
console.log('| a South Asian table\'s word | goods keyed (bucket) |'); console.log('|---|---|');
for (const w of WANT) { const hit = keys.filter((k) => k.toLowerCase().includes(w)); console.log(`| ${w} | ${hit.length ? hit.map((k) => `${k} (${GOOD_BUCKETS[k].bucket})`).join('; ') : 'none'} |`); }
const towns = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === 'south_asian' && t.seed.startsWith('r2'));
const count = (side) => { const o = {}; for (const t of towns) for (const x of new Set(t[side].map(String))) o[x] = (o[x] || 0) + 1; return Object.entries(o).sort((a, b) => b[1] - a[1]); };
const OFF = /wool|grape|must\b|vestment|milled flour|\bale\b|beer|wine/i;
for (const side of ['imports', 'exports']) {
  const c = count(side);
  console.log(`\n### the banked ${towns.length}: primary ${side}, the 20 most common\n\n${c.slice(0, 20).map(([k, v]) => `${k} ${v}`).join('; ')}`);
  console.log(`\nentries of another world's reading: ${c.filter(([k]) => OFF.test(k)).map(([k, v]) => `${k} ${v}`).join('; ') || 'none'}`);
}
