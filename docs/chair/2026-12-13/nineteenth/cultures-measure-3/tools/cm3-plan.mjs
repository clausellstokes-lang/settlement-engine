#!/usr/bin/env node
/**
 * cm3-plan.mjs (CULTURES MEASURE 3; a measure, it changes nothing under src or tests). CULTURES MEASURE 2's cm-plan.mjs
 * with this seat's three cultures in its table.
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-3/tools/cm3-plan.mjs <r2-scan.json> <render-plan.json>
 *
 * The scan is the first measure's `sa-corpus-scan.mjs` over the banked 720 (censusPlan('r2')).
 * THE RENDER PLAN: for each of norse, celtic and germanic, the banked rows as { seed, size, crisis }, then fresh
 * births by seed, in the earlier plans' shape with the culture set:
 *   <p>r-<size>-<terrain>  over { culture, terrainOverride } for six sizes by seven terrains;
 *   <p>s-<crisis>-<size>   over { culture } for famine, under_siege, religious_conversion, plague_onset by six sizes.
 * The prefixes: no1 (norse), ce1 (celtic), ge1 (germanic), each in no measure before.
 */
import { readFileSync, writeFileSync } from 'node:fs';
const [scanPath, renderOut] = process.argv.slice(2);
const scan = JSON.parse(readFileSync(scanPath, 'utf8'));
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const TERRAINS = ['coastal', 'desert', 'forest', 'hills', 'mountain', 'plains', 'riverside'];
const CRISES = ['famine', 'under_siege', 'religious_conversion', 'plague_onset'];
const banked = (k) => scan.filter((r) => r.culture === k).map((r) => ({ seed: r.seed, size: r.size, crisis: r.crisis }));
const byTerrain = (p, k) => SIZES.flatMap((size) => TERRAINS.map((t) => ({ seed: `${p}r-${size}-${t}`, size, crisis: null, over: { culture: k, terrainOverride: t } })));
const byCrisis = (p, k) => CRISES.flatMap((c) => SIZES.map((size) => ({ seed: `${p}s-${c}-${size}`, size, crisis: c, over: { culture: k } })));
const of = (p, k) => [...banked(k), ...byTerrain(p, k), ...byCrisis(p, k)];
const render = [...of('no1', 'norse'), ...of('ce1', 'celtic'), ...of('ge1', 'germanic')];
writeFileSync(renderOut, JSON.stringify(render));
const by = {}; for (const r of render) { const k = r.over?.culture ?? scan.find((s) => s.seed === r.seed)?.culture; by[k] = (by[k] || 0) + 1; }
console.log(`cm3-plan: render ${render.length} rows ${JSON.stringify(by)}`);
