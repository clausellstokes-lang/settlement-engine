#!/usr/bin/env node
/**
 * u6-food-record.mjs (STAPLE BUILD 6, the measure of N-19 point 4 (d) and (e); it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u6-food-record.mjs dump <tree-root> <out.json>
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u6-food-record.mjs food <old.json> <new.json> [maize|all]
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u6-food-record.mjs bakers <old.json> <new.json>
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u6-food-record.mjs rows <old.json> <new.json>
 *
 * dump: births the 720 (censusPlan('r2')) and the golden corpus (525) from the tree given and writes, for EVERY birth,
 * its tier, terrain, route, culture keys, the stored staple's mix and need, its mill rows and Bakers, the WHOLE food
 * writer's output (`economicState.foodSecurity`, every leaf), and the mill's three terms as the food writer reads them
 * from the stored roster and config (foodLand.js :: foodLandOf): a mill stands (`hasMill`, the stores' 1.25), the land
 * rolled river mills (the production's .08 and the source `mill` beside a mill), the sources and the land's figure.
 * food: every birth (maize: the maize-whole births alone, by the new dump's mix) whose food record moved, each moved leaf
 * old beside new, with the mill's terms old beside new.
 * rows: every birth whose roster moved by a row that is neither a mill row nor the Bakers, the rows left and come.
 * bakers: every birth that lost or gained its Bakers, by key and by bread share, with the share's rank in the mix.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';

const [mode, a, b, scope] = process.argv.slice(2);

/** Every leaf of a value, by path. */
function leaves(v, path = '', out = {}) {
  if (v && typeof v === 'object') {
    const entries = Array.isArray(v) ? v.map((x, i) => [String(i), x]) : Object.entries(v);
    if (!entries.length) out[path] = Array.isArray(v) ? '[]' : '{}';
    for (const [k, x] of entries) leaves(x, path ? `${path}.${k}` : k, out);
  } else if (typeof v !== 'function') out[path] = v;
  return out;
}

if (mode === 'dump') {
  const at = (p) => import(pathToFileURL(resolve(a, p)).href);
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
  const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
  const { goldenCorpus, keyOf } = await at('tests/helpers/goldenMasterCorpus.js');
  const { foodLandOf } = await at('src/generators/foodLand.js');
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
    const fs = s.economicState?.foodSecurity || {};
    const rec = fs.foodRecord || {};
    const route = s.config?.tradeRouteAccess || 'road';
    const land = foodLandOf(s.tier, s.institutions || [], s.config || {}, route);
    out[seed] = {
      tier: s.tier, terrain: s.config?.terrainType, route, keys: keys.join('+'),
      mix: rec.staple?.mix ?? null, need: rec.staple?.need ?? null,
      mills: names.filter((n, i) => low[i].includes('mill') && !low[i].includes('sawmill')),
      bakers: names.filter((n) => n === 'Bakers (5-15)'),
      rows: (s.institutions || []).map((i) => `${i?.name}|${i?.source || ''}`),
      terms: { hasMill: land.hasMill, riverMills: land.hasRes('river_mills'), sources: land.foodSources, effectiveAgri: land.effectiveAgri, grownShareOfNeed: Math.round(land.grownShareOfNeed * 1e6) / 1e6 },
      food: leaves(fs),
    };
  }
  writeFileSync(b, JSON.stringify(out));
  console.log(`dumped ${Object.keys(out).length} births to ${b}`);
} else if (mode === 'food' || mode === 'bakers' || mode === 'rows') {
  const O = JSON.parse(readFileSync(a, 'utf8'));
  const N = JSON.parse(readFileSync(b, 'utf8'));
  const maizeWhole = (r) => Boolean(r?.mix && r.mix.bread_grain === 0 && r.mix.maize === 1);
  if (mode === 'rows') {
    const other = (r) => !/mill|Bakers \(5-15\)/i.test(r) || /sawmill/i.test(r);
    let n = 0;
    for (const s of Object.keys(N)) {
      const ro = new Set(O[s].rows); const rn = new Set(N[s].rows);
      const left = O[s].rows.filter((r) => !rn.has(r) && other(r)); const came = N[s].rows.filter((r) => !ro.has(r) && other(r));
      if (!left.length && !came.length) continue;
      n += 1;
      console.log(`| ${s} | ${N[s].keys} | left ${left.join(', ') || 'none'} | came ${came.join(', ') || 'none'} |`);
    }
    console.log(`births whose roster moved by another row: ${n}`);
  } else if (mode === 'food') {
    const seeds = Object.keys(N).filter((s) => scope === 'all' || maizeWhole(N[s]));
    const byLeaf = {};
    const L = [];
    let moved = 0;
    for (const s of seeds) {
      const o = O[s]; const n = N[s];
      const ks = [...new Set([...Object.keys(o.food), ...Object.keys(n.food)])].filter((k) => JSON.stringify(o.food[k]) !== JSON.stringify(n.food[k]));
      const tm = ['hasMill', 'riverMills', 'sources', 'effectiveAgri', 'grownShareOfNeed'].filter((k) => JSON.stringify(o.terms[k]) !== JSON.stringify(n.terms[k]));
      if (!ks.length && !tm.length) continue;
      moved += 1;
      for (const k of ks) byLeaf[k] = (byLeaf[k] || 0) + 1;
      L.push(`\n### ${s} (${n.tier}, ${n.terrain}, ${n.route}, ${n.keys}); mills ${JSON.stringify(o.mills)} -> ${JSON.stringify(n.mills)}`);
      const ro = new Set(o.rows); const rn = new Set(n.rows);
      const left = o.rows.filter((r) => !rn.has(r)); const came = n.rows.filter((r) => !ro.has(r));
      L.push(`- rows: left ${left.join(', ') || 'none'}; came ${came.join(', ') || 'none'}`);
      L.push(`- the mill's terms: ${tm.length ? tm.map((k) => `${k} ${JSON.stringify(o.terms[k])} -> ${JSON.stringify(n.terms[k])}`).join('; ') : 'none moved'}`);
      for (const k of ks) L.push(`- \`${k}\`: ${JSON.stringify(o.food[k])} -> ${JSON.stringify(n.food[k])}`);
    }
    console.log(`births read: ${seeds.length}; food record or mill terms moved in ${moved}\n\n| leaf | births |\n|---|---|`);
    for (const [k, c] of Object.entries(byLeaf).sort((x, y) => y[1] - x[1])) console.log(`| \`${k}\` | ${c} |`);
    console.log(L.join('\n'));
  } else {
    const rows = [];
    const tally = {};
    for (const s of Object.keys(N)) {
      const o = O[s]; const n = N[s];
      if (JSON.stringify(o.bakers) === JSON.stringify(n.bakers)) continue;
      const m = n.mix || {};
      const first = ['bread_grain', 'rice', 'maize'].sort((x, y) => (m[y] || 0) - (m[x] || 0))[0];
      const k = `${n.keys} | bread ${m.bread_grain} | first grain ${first} | ${o.bakers.length ? 'lost' : 'gained'}`;
      tally[k] = (tally[k] || 0) + 1;
      rows.push(`| ${s} | ${n.tier} | ${n.terrain} | ${n.keys} | bread ${m.bread_grain}, rice ${m.rice}, maize ${m.maize} | ${first} | ${o.bakers.length ? 'lost' : 'gained'} |`);
    }
    console.log(`births whose Bakers moved: ${rows.length}\n\n| keys | bread share | first grain | moved | births |\n|---|---|---|---|---|`);
    for (const [k, c] of Object.entries(tally).sort()) console.log(`| ${k} | ${c} |`);
    console.log('\n| birth | tier | terrain | keys | mix | first grain | Bakers |\n|---|---|---|---|---|---|---|');
    console.log(rows.join('\n'));
  }
} else {
  console.error('usage: dump <tree> <out.json> | food <old.json> <new.json> [maize|all] | bakers <old.json> <new.json>');
  process.exit(2);
}
