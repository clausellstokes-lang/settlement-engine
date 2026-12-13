#!/usr/bin/env node
// sab3-plan.mjs (SOUTH ASIAN BUILD 3; a measure, it changes nothing under src or tests): writes the plan of 120 births
// (SOUTH ASIAN BUILD 2's RESUME PLAN point 6) to the path given. Run from the repository root.
//   node docs/chair/2026-12-11/eighteenth/south-asian-build/tools/sab3-plan.mjs <plan.json>
import { writeFileSync } from 'node:fs';
import { TERRAINS } from '../../../../../../src/data/worldFactOptions.js';
const SZ = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const p = [];
for (const s of SZ) for (const t of TERRAINS) p.push({ seed: `sa1r-${s}-${t}`, size: s, over: { culture: 'south_asian', terrainOverride: t } });
for (const c of ['famine', 'under_siege', 'religious_conversion', 'plague_onset']) for (const s of SZ) p.push({ seed: `sa1s-${c}-${s}`, size: s, crisis: c, over: { culture: 'south_asian' } });
for (const cu of ['arabic', 'east_asian', 'mesoamerican', 'steppe']) for (const s of SZ) for (const t of ['plains', 'coastal']) p.push({ seed: `sab-${cu}-${s}-${t}`, size: s, over: { culture: cu, terrainOverride: t } });
for (const s of SZ) p.push({ seed: `sab-germanic-${s}`, size: s, over: { culture: 'germanic', terrainOverride: 'plains' } });
writeFileSync(process.argv[2], JSON.stringify(p));
console.log(`${p.length} births`);
