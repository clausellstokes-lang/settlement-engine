#!/usr/bin/env node
/**
 * u5-blend-sample.mjs (STAPLE BUILD 5, U5's second cut; it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u5-blend-sample.mjs dump <tree-root> <out.json>
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u5-blend-sample.mjs compare <old.json> <new.json>
 *
 * The 720 and the golden corpus hold no blend, so this births a sample of its own: the culture `mixed` at each of the six
 * tiers on each of seven routes, two seeds each (84 births, seeds `u5-blend|<tier>|<route>|<n>`), and writes each birth's
 * two keys, terrain and stored staple's mix. compare: every birth, old beside new, and those whose keys now reach the mix.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';

const [mode, a, b] = process.argv.slice(2);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const ROUTES = ['road', 'crossroads', 'river', 'port', 'mountain_pass', 'desert_road', 'isolated'];
const mixWord = (m) => (m ? `bread ${m.bread_grain}, rice ${m.rice}, maize ${m.maize}` : 'none');
if (mode === 'dump') {
  const at = (p) => import(pathToFileURL(resolve(a, p)).href);
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
  await loadGenerationLawPayloads();
  const out = {};
  for (const tier of TIERS) for (const route of ROUTES) for (const n of [0, 1]) {
    const seed = `u5-blend|${tier}|${route}|${n}`;
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, culture: 'mixed', settType: tier, tradeRouteAccess: route }), null, { seed, customContent: {} });
    const rec = s.economicState?.foodSecurity?.foodRecord || {};
    out[seed] = { tier: s.tier, terrain: s.config?.terrainType, keys: (s.culturalIdentity?.sourceKeys || []).join('+'), mix: rec.staple?.mix ?? null, band: rec.band };
  }
  writeFileSync(b, JSON.stringify(out));
  console.log(`dumped ${Object.keys(out).length} blended births to ${b}`);
} else if (mode === 'compare') {
  const O = JSON.parse(readFileSync(a, 'utf8'));
  const N = JSON.parse(readFileSync(b, 'utf8'));
  const seeds = Object.keys(N);
  const moved = seeds.filter((s) => JSON.stringify(O[s]?.mix) !== JSON.stringify(N[s].mix));
  const keysOther = seeds.filter((s) => JSON.stringify(O[s]?.keys) !== JSON.stringify(N[s].keys) || O[s]?.tier !== N[s].tier || O[s]?.terrain !== N[s].terrain);
  const band = seeds.filter((s) => O[s]?.band !== N[s].band);
  console.log(`blended births ${seeds.length}; mix moved ${moved.length}; band moved ${band.length}; keys, tier or terrain differ ${keysOther.length}\n`);
  console.log('| birth | tier | terrain | keys | mix old | mix new |\n|---|---|---|---|---|---|');
  for (const s of moved) console.log(`| ${s} | ${N[s].tier} | ${N[s].terrain} | ${N[s].keys} | ${mixWord(O[s]?.mix)} | ${mixWord(N[s].mix)} |`);
} else {
  console.error('usage: dump <tree> <out.json> | compare <old.json> <new.json>');
  process.exit(2);
}
