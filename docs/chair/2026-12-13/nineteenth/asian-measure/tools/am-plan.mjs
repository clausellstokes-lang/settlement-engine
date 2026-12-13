#!/usr/bin/env node
/**
 * am-plan.mjs (ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/asian-measure/tools/am-plan.mjs <r2-scan.json> <render-plan.json> <staple-plan.json>
 *
 * The scan is the first measure's `sa-corpus-scan.mjs` over the banked 720 (censusPlan('r2')).
 * THE RENDER PLAN (questions (1), (2) and (4)): the banked east_asian, steppe and arabic rows as { seed, size, crisis },
 * then fresh births by seed, the first measure's shape with the culture set:
 *   ea1r-<size>-<terrain>  over { culture: 'east_asian', terrainOverride } for six sizes by seven terrains;
 *   ea1s-<crisis>-<size>   over { culture: 'east_asian' } for famine, under_siege, religious_conversion, plague_onset;
 *   st1r-<size>-<terrain> and ar1r-<size>-<terrain> the same as ea1r for steppe and arabic.
 * THE STAPLE PLAN (question (3)): the render plan, plus the banked south_asian rows and the first measure's fresh 66
 * (sa1r-<size>-<terrain>, sa1s-<crisis>-<size>), so all four keys are read over the same kind of births.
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
const render = [
  ...banked('east_asian'), ...byTerrain('ea1', 'east_asian'), ...byCrisis('ea1', 'east_asian'),
  ...banked('steppe'), ...byTerrain('st1', 'steppe'),
  ...banked('arabic'), ...byTerrain('ar1', 'arabic'),
];
const staple = [...render, ...banked('south_asian'), ...byTerrain('sa1', 'south_asian'), ...byCrisis('sa1', 'south_asian')];
writeFileSync(renderOut, JSON.stringify(render)); writeFileSync(stapleOut, JSON.stringify(staple));
console.log(`am-plan: render ${render.length} rows, staple ${staple.length} rows`);
