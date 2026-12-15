#!/usr/bin/env node
/**
 * gw-count.mjs (SUPPLY 5; a measure, it changes nothing under src or tests): THE CORPUS FACTS LISTS G AND W CITE, over
 * the 720 of `censusPlan('r2')` on the working tree: the towns naming gem deposits or precious-metal ground, by state, and
 * of them the towns with a mine (either kind) at work; the towns whose fletchers bring feathers in, and of them those that
 * name marshlands; for each good the list proposes a maker or a mark for, the towns that bring it in today.
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/gw-count.mjs <out.md>
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const [out] = process.argv.slice(2);
if (!out) throw new Error('usage: gw-count.mjs <out.md>');
const ROOT = new URL('../../../../../../', import.meta.url).pathname;
const imp = (f) => import(pathToFileURL(join(ROOT, f)).href);
const { supplyTownInputs } = await imp('src/domain/supply/supplyTownInputs.js');
const { supplyAccount } = await imp('src/domain/supply/supplyAccount.js');
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { censusPlan, configOf } = await imp('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();
const GOODS = ['animal_feed', 'draft_horses', 'pack_animals', 'canvas', 'dyes', 'fine_cloth', 'glass', 'incense', 'linen', 'paper', 'enslaved_people', 'feathers', 'precious_metals', 'gems', 'reagents', 'dairy', 'beeswax'];
const c = new Map();
const inc = (k) => c.set(k, (c.get(k) || 0) + 1);
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const { input } = supplyTownInputs(s);
  const a = supplyAccount(input);
  const mine = input.houses.some((h) => (h.id === 'mine' || h.id === 'mine_open_cast') && h.at === 'work');
  for (const g of input.grounds) if (g.key === 'gemstone_deposits' || g.key === 'precious_metals') { inc(`${g.key}|${g.state}`); if (mine) inc(`${g.key}|${g.state}|mine`); }
  const feathers = a.imports.find((i) => i.good === 'feathers');
  if (feathers) { inc('feathersIn'); if (input.grounds.some((g) => g.key === 'marshlands')) inc('feathersIn|marshlands'); }
  for (const i of a.imports) if (GOODS.includes(i.good)) inc(`in|${i.good}`);
  for (const g of GOODS) if (a.goods[g]?.makers.length) inc(`made|${g}`);
}
const lines = ['# THE CORPUS FACTS OF LISTS G AND W (SUPPLY 5), the 720 on the working tree', '', '| Fact | Towns |', '|---|---|'];
for (const k of [...c.keys()].sort()) lines.push(`| ${k} | ${c.get(k)} |`);
writeFileSync(out, lines.join('\n') + '\n');
console.log(`wrote ${out}`);
