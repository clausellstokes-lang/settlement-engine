#!/usr/bin/env node
/**
 * af-count.mjs (SUPPLY 5; a measure, it changes nothing under src or tests): THE CHAIR'S HELD ROW OF LIST W, ANIMAL FEED
 * (16:48 UTC), counted in two forms over the 720 of `censusPlan('r2')`, the tables changed IN MEMORY only: (a) animal feed
 * raw, given by grazing land, alpine pasture, grain fields and the fertile floodplain; (b) raw, given by grain fields and
 * the fertile floodplain alone. For today's tables and each form: the towns where animal feed is made, where it is a MUST
 * sale and where it is brought in, by tier; the medians of MUST and of what is sold, by tier. Also the towns where the
 * grove's ritual components or sacred wood are still sold (the chair's ask on W).
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/af-count.mjs <out.md>
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const [out] = process.argv.slice(2);
if (!out) throw new Error('usage: af-count.mjs <out.md>');
const ROOT = new URL('../../../../../../', import.meta.url).pathname;
const imp = (f) => import(pathToFileURL(join(ROOT, f)).href);
const { supplyTownInputs } = await imp('src/domain/supply/supplyTownInputs.js');
const { supplyAccount, SUPPLY_TABLES } = await imp('src/domain/supply/supplyAccount.js');
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { censusPlan, configOf } = await imp('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const form = (grounds) => ({
  ...SUPPLY_TABLES,
  goods: { ...SUPPLY_TABLES.goods, animal_feed: { ...SUPPLY_TABLES.goods.animal_feed, kind: 'raw' } },
  grounds: Object.fromEntries(Object.entries(SUPPLY_TABLES.grounds).map(([k, g]) => [k, grounds.includes(k) ? { ...g, gives: [...g.gives, 'animal_feed'] } : g])),
});
const FORMS = { today: SUPPLY_TABLES, a: form(['grazing_land', 'alpine_pasture', 'grain_fields', 'fertile_floodplain']), b: form(['grain_fields', 'fertile_floodplain']) };
const inc = (m, k) => m.set(k, (m.get(k) || 0) + 1);
const median = (xs) => { const v = [...xs].sort((x, y) => x - y); return v.length ? v[Math.floor((v.length - 1) / 2)] : 0; };
const C = Object.fromEntries(Object.keys(FORMS).map((f) => [f, { n: new Map(), must: new Map(), sold: new Map() }]));
const push = (m, t, n) => { if (!m.has(t)) m.set(t, []); m.get(t).push(n); };
const grove = new Map();
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const t = s.tier;
  const { input } = supplyTownInputs(s);
  for (const [f, tables] of Object.entries(FORMS)) {
    const a = supplyAccount(input, tables);
    const g = a.goods.animal_feed;
    if (g?.makers.length) inc(C[f].n, `made|${t}`);
    if (g?.pool === 'must') inc(C[f].n, `must|${t}`);
    if (a.imports.some((i) => i.good === 'animal_feed')) inc(C[f].n, `in|${t}`);
    push(C[f].must, t, a.must.length); push(C[f].sold, t, a.exports.length);
    if (f === 'today') for (const e of a.exports) if (e.good === 'ritual_components' || e.good === 'sacred_wood') inc(grove, `${e.good}|${t}`);
  }
}
const byTier = (m, k) => TIERS.map((t) => m.get(`${k}|${t}`) || 0).join(', ');
const lines = ['# ANIMAL FEED, THE HELD ROW OF LIST W, IN TWO FORMS (SUPPLY 5), the 720', '', 'Forms: (a) raw, given by grazing land, alpine pasture, grain fields and the fertile floodplain; (b) raw, given by grain fields and the fertile floodplain. Tiers thorp to metropolis.', '', '| | Today | (a) four grounds | (b) arable only |', '|---|---|---|---|'];
for (const [k, label] of [['made', 'towns where animal feed is made'], ['must', 'towns where it is a MUST sale'], ['in', 'towns that bring it in']]) lines.push(`| ${label} | ${byTier(C.today.n, k)} | ${byTier(C.a.n, k)} | ${byTier(C.b.n, k)} |`);
lines.push(`| MUST, median | ${TIERS.map((t) => median(C.today.must.get(t) || [])).join(', ')} | ${TIERS.map((t) => median(C.a.must.get(t) || [])).join(', ')} | ${TIERS.map((t) => median(C.b.must.get(t) || [])).join(', ')} |`);
lines.push(`| sold, median (today's lists 3, 4, 5, 10, 16, 18) | ${TIERS.map((t) => median(C.today.sold.get(t) || [])).join(', ')} | ${TIERS.map((t) => median(C.a.sold.get(t) || [])).join(', ')} | ${TIERS.map((t) => median(C.b.sold.get(t) || [])).join(', ')} |`);
lines.push('', `THE GROVE'S GOODS STILL SOLD (today's tables): ritual components ${byTier(grove, 'ritual_components')}; sacred wood ${byTier(grove, 'sacred_wood')}.`);
writeFileSync(out, lines.join('\n') + '\n');
console.log(`wrote ${out}`);
