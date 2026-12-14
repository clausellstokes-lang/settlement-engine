#!/usr/bin/env node
/**
 * u5-staple-births.mjs (STAPLE BUILD 5, the proof of U5's second to fourth cuts; it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u5-staple-births.mjs dump <tree-root> <out.json>
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u5-staple-births.mjs rice <old.json> <new.json>
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u5-staple-births.mjs blends <old.json> <new.json>
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u5-staple-births.mjs moved <old.json> <new.json> [field...]
 *
 * dump: births the 720 (censusPlan('r2')) and the golden corpus (525) from the tree given and writes, for EVERY birth,
 * its tier, terrain, culture keys (a blend's two), the stored staple's mix and need, the roster's mill rows (not a
 * sawmill), its Bakers, its huller rows, and the food band.
 * rice: for each rice-leaning key apart (`east_asian`, `south_asian`; a blend holding it counts under it), the births
 * that read rice above nothing, by terrain and by tier, old beside new.
 * blends: every blend, its keys, its mix old beside new.
 * moved: every birth where any of the named fields (default: every field) differs, old beside new, with a count by field.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';

const [mode, a, b, ...fields] = process.argv.slice(2);
const mixWord = (m) => (m ? `bread ${m.bread_grain}, rice ${m.rice}, maize ${m.maize}` : 'none');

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
    const names = (s.institutions || []).map((i) => String(i?.name || ''));
    const low = names.map((n) => n.toLowerCase());
    const rec = s.economicState?.foodSecurity?.foodRecord || {};
    out[seed] = {
      tier: s.tier, terrain: s.config?.terrainType, keys: keys.join('+'), blend: (ci.key === 'mixed'),
      mix: rec.staple?.mix ?? null, need: rec.staple?.need ?? null,
      mills: names.filter((n, i) => low[i].includes('mill') && !low[i].includes('sawmill')),
      bakers: names.filter((n, i) => low[i].includes('baker')),
      hullers: names.filter((n, i) => low[i].includes('huller')),
      band: rec.band,
    };
  }
  writeFileSync(b, JSON.stringify(out));
  console.log(`dumped ${Object.keys(out).length} births to ${b}`);
} else if (mode === 'rice' || mode === 'blends' || mode === 'moved') {
  const O = JSON.parse(readFileSync(a, 'utf8'));
  const N = JSON.parse(readFileSync(b, 'utf8'));
  const seeds = Object.keys(N);
  if (mode === 'rice') {
    for (const key of ['east_asian', 'south_asian']) {
      const holders = seeds.filter((s) => N[s].keys.split('+').includes(key));
      const rice = (D, s) => Boolean(D[s]?.mix && D[s].mix.rice > 0);
      console.log(`\n### ${key}: ${holders.length} births hold the key (${holders.filter((s) => N[s].blend).length} of them blends); rice above nothing, old ${holders.filter((s) => rice(O, s)).length}, new ${holders.filter((s) => rice(N, s)).length}\n`);
      for (const by of ['terrain', 'tier']) {
        const groups = [...new Set(holders.map((s) => N[s][by]))].sort();
        console.log(`| ${by} | births | rice old | rice new |\n|---|---|---|---|`);
        for (const g of groups) {
          const hs = holders.filter((s) => N[s][by] === g);
          console.log(`| ${g} | ${hs.length} | ${hs.filter((s) => rice(O, s)).length} | ${hs.filter((s) => rice(N, s)).length} |`);
        }
        console.log('');
      }
    }
  } else if (mode === 'blends') {
    const bl = seeds.filter((s) => N[s].blend);
    const movedMix = bl.filter((s) => JSON.stringify(O[s]?.mix) !== JSON.stringify(N[s].mix));
    console.log(`blends: ${bl.length}; mix moved in ${movedMix.length}\n`);
    console.log('| birth | tier | terrain | keys | mix old | mix new |\n|---|---|---|---|---|---|');
    for (const s of bl) console.log(`| ${s} | ${N[s].tier} | ${N[s].terrain} | ${N[s].keys} | ${mixWord(O[s]?.mix)} | ${mixWord(N[s].mix)} |`);
  } else {
    const F = fields.length ? fields : ['mix', 'need', 'mills', 'bakers', 'hullers', 'band', 'tier', 'terrain', 'keys'];
    const count = Object.fromEntries(F.map((f) => [f, 0]));
    const rows = [];
    for (const s of seeds) {
      const o = O[s] || {}; const n = N[s];
      const diff = F.filter((f) => JSON.stringify(o[f]) !== JSON.stringify(n[f]));
      for (const f of diff) count[f] += 1;
      if (diff.length) rows.push(`| ${s} | ${n.tier} | ${n.terrain} | ${n.keys} | ${diff.map((f) => `${f}: ${f === 'mix' ? mixWord(o[f]) : JSON.stringify(o[f])} -> ${f === 'mix' ? mixWord(n[f]) : JSON.stringify(n[f])}`).join('; ')} |`);
    }
    console.log(`births ${seeds.length} (old ${Object.keys(O).length}); moved ${rows.length}; by field: ${F.map((f) => `${f} ${count[f]}`).join(', ')}\n`);
    console.log('| birth | tier | terrain | keys | moved, old -> new |\n|---|---|---|---|---|');
    console.log(rows.join('\n'));
  }
} else {
  console.error('usage: dump <tree> <out.json> | rice|blends|moved <old.json> <new.json> [field...]');
  process.exit(2);
}
