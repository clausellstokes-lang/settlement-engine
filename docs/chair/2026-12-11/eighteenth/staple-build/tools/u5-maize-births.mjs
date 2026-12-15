#!/usr/bin/env node
/**
 * u5-maize-births.mjs (STAPLE BUILD 4, U5's proof of N-12 point 5 (c); it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u5-maize-births.mjs dump <tree-root> <out.json>
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u5-maize-births.mjs compare <old.json> <new.json>
 *
 * dump: births the 720 (censusPlan('r2')) and the golden corpus (525) from the tree given and writes, for every birth
 * whose culture or blend holds the Mesoamerican-inspired key, its tier, terrain, keys, the stored staple's mix, whether
 * the roster holds a mill (not a sawmill) and the Bakers, and the food band. compare: every such birth, old beside new.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';

const [mode, a, b] = process.argv.slice(2);
const KEY = 'mesoamerican';
if (mode === 'dump') {
  const at = (p) => import(pathToFileURL(resolve(a, p)).href);
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
  const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
  const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
  await loadGenerationLawPayloads();
  const births = censusPlan('r2').map((row) => [row.seed, () => generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} })]);
  for (const g of goldenCorpus()) {
    const { _seed: grain, ...cfg } = g;
    births.push([`golden:${keyOf(g)}`, () => generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} })]);
  }
  const out = {};
  for (const [seed, birth] of births) {
    const s = birth();
    const ci = s.culturalIdentity || {};
    const keys = Array.isArray(ci.sourceKeys) && ci.sourceKeys.length ? ci.sourceKeys : [s.config?.cultureProfileKey ?? ci.key].filter(Boolean);
    if (!keys.includes(KEY)) continue;
    const names = (s.institutions || []).map((i) => String(i?.name || '').toLowerCase());
    const rec = s.economicState?.foodSecurity?.foodRecord || {};
    out[seed] = {
      tier: s.tier, terrain: s.config?.terrainType, keys: keys.join('+'),
      mix: rec.staple?.mix ?? null, need: rec.staple?.need ?? null,
      mill: names.some((n) => n.includes('mill') && !n.includes('sawmill')), bakers: names.some((n) => n.includes('baker')),
      band: rec.band,
    };
  }
  writeFileSync(b, JSON.stringify(out));
  console.log(`dumped ${Object.keys(out).length} births holding the ${KEY} key to ${b}`);
} else if (mode === 'compare') {
  const O = JSON.parse(readFileSync(a, 'utf8'));
  const N = JSON.parse(readFileSync(b, 'utf8'));
  const mixWord = (m) => (m ? `bread ${m.bread_grain}, rice ${m.rice}, maize ${m.maize}` : 'none');
  const yn = (v) => (v ? 'yes' : 'no');
  const moved = { mix: 0, mill: 0, bakers: 0, band: 0, need: 0 };
  const rows = ['| birth | tier | terrain | keys | mix old | mix new | mill | Bakers | band | need |', '|---|---|---|---|---|---|---|---|---|---|'];
  for (const seed of Object.keys(N)) {
    const o = O[seed] || {}; const n = N[seed];
    for (const k of Object.keys(moved)) if (JSON.stringify(o[k]) !== JSON.stringify(n[k])) moved[k] += 1;
    const pair = (k, f = (v) => v) => (JSON.stringify(o[k]) === JSON.stringify(n[k]) ? f(n[k]) : `${f(o[k])} -> ${f(n[k])}`);
    rows.push(`| ${seed} | ${n.tier} | ${n.terrain} | ${n.keys} | ${mixWord(o.mix)} | ${mixWord(n.mix)} | ${pair('mill', yn)} | ${pair('bakers', yn)} | ${pair('band')} | ${pair('need')} |`);
  }
  console.log(`births holding the key: ${Object.keys(N).length} (old ${Object.keys(O).length}); moved: ${Object.entries(moved).map(([k, v]) => `${k} ${v}`).join(', ')}\n`);
  console.log(rows.join('\n'));
} else {
  console.error('usage: dump <tree> <out.json> | compare <old.json> <new.json>');
  process.exit(2);
}
