// sab5-plan.mjs (SOUTH ASIAN BUILD 5; a measure): the six cultures' births and the Steppe-inspired births.
//   node sab5-plan.mjs <plan.json>   (run from the repository root)
import { writeFileSync } from 'node:fs';
import { TERRAINS } from '../../../../../../src/data/worldFactOptions.js';
const SZ = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const p = [];
for (const cu of ['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek', 'steppe']) {
  for (const s of SZ) for (const t of TERRAINS) p.push({ seed: `sab5-${cu}-${s}-${t}`, size: s, over: { culture: cu, terrainOverride: t } });
  if (cu !== 'steppe') for (const c of ['famine', 'under_siege', 'religious_conversion', 'plague_onset']) for (const s of SZ) p.push({ seed: `sab5s-${cu}-${c}-${s}`, size: s, crisis: c, over: { culture: cu } });
}
writeFileSync(process.argv[2], JSON.stringify(p));
console.log(`${p.length} births`);
