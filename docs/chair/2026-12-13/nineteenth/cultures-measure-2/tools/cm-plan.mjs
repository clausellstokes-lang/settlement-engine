#!/usr/bin/env node
/**
 * cm-plan.mjs (CULTURES MEASURE 2; a measure, it changes nothing under src or tests). ASIAN MEASURE 1's am-plan.mjs
 * for the three cultures this seat reads whole.
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-2/tools/cm-plan.mjs <r2-scan.json> <render-plan.json> <staple-plan.json>
 *
 * The scan is the first measure's `sa-corpus-scan.mjs` over the banked 720 (censusPlan('r2')).
 * THE RENDER PLAN: for each of mesoamerican, steppe and arabic, the banked rows as { seed, size, crisis }, then fresh
 * births by seed, the first measure's shape with the culture set:
 *   <p>r-<size>-<terrain>  over { culture, terrainOverride } for six sizes by seven terrains;
 *   <p>s-<crisis>-<size>   over { culture } for famine, under_siege, religious_conversion, plague_onset by six sizes.
 * The prefixes: me1 (mesoamerican, in no measure before); st1 and ar1, so the terrain births are ASIAN MEASURE 1's own
 * (`st1r-`, `ar1r-`, the same seeds and so the same births), with crisis births `st1s-` and `ar1s-` added for the whole pass.
 * THE STAPLE PLAN: the Mesoamerican rows of the render plan (question (3) is the Mesoamerican culture's alone).
 */
import { readFileSync, writeFileSync } from 'node:fs';
const [scanPath, renderOut, stapleOut] = process.argv.slice(2);
const scan = JSON.parse(readFileSync(scanPath, 'utf8'));
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const TERRAINS = ['coastal', 'desert', 'forest', 'hills', 'mountain', 'plains', 'riverside'];
const CRISES = ['famine', 'under_siege', 'religious_conversion', 'plague_onset'];
const banked = (k) => scan.filter((r) => r.culture === k).map((r) => ({ seed: r.seed, size: r.size, crisis: r.crisis }));
const byTerrain = (p, k) => SIZES.flatMap((size) => TERRAINS.map((t) => ({ seed: `${p}r-${size}-${t}`, size, crisis: null, over: { culture: k, terrainOverride: t } })));
const byCrisis = (p, k) => CRISES.flatMap((c) => SIZES.map((size) => ({ seed: `${p}s-${c}-${size}`, size, crisis: c, over: { culture: k } })));
const of = (p, k) => [...banked(k), ...byTerrain(p, k), ...byCrisis(p, k)];
const render = [...of('me1', 'mesoamerican'), ...of('st1', 'steppe'), ...of('ar1', 'arabic')];
const staple = of('me1', 'mesoamerican');
writeFileSync(renderOut, JSON.stringify(render)); writeFileSync(stapleOut, JSON.stringify(staple));
const by = {}; for (const r of render) { const k = r.over?.culture ?? scan.find((s) => s.seed === r.seed)?.culture; by[k] = (by[k] || 0) + 1; }
console.log(`cm-plan: render ${render.length} rows ${JSON.stringify(by)}, staple ${staple.length} rows`);
