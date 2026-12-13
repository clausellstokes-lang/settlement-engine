#!/usr/bin/env node
/**
 * u4-kinds-720.mjs (STAPLE BUILD 2, unit U4; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u4-kinds-720.mjs dump <tree-root> <out.json>
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u4-kinds-720.mjs compare <old.json> <new.json>
 *
 * dump: births the 720 of the corpus from the tree given (censusPlan('r2'), as field-digest.mjs births them) and writes,
 * per birth, the stored staple's kinds and shortfall, the route as the config holds it, the food band and label, the gap
 * and the foodways line the page prints (`domain/foodways.js :: foodwaysLineOf`).
 * compare: the tallies by tier under each dump (short 0 / 1 / 2 / 3, lean), the band's moves by tier, every town, city
 * and metropolis still short in the new dump with its reason, and the foodways lines that changed, old beside new.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [mode, a, b] = process.argv.slice(2);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];

if (mode === 'dump') {
  const at = (p) => import(pathToFileURL(resolve(a, p)).href);
  const { generateSettlementPipeline } = await at('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await at('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await at('src/store/configSlice.js');
  const { censusPlan, configOf } = await at('tests/components/pageCensusWalk.shared.mjs');
  const { foodwaysLineOf } = await at('src/domain/foodways.js');
  await loadGenerationLawPayloads();
  const out = [];
  for (const row of censusPlan('r2')) {
    const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
    const fs = s.economicState?.foodSecurity || {};
    const rec = fs.foodRecord || {};
    const st = rec.staple || {};
    out.push({
      seed: row.seed, tier: s.tier, route: s.config?.tradeRouteAccess ?? null, terrain: s.config?.terrainType ?? null,
      sources: rec.foodSources || [], normalImportPct: rec.normalImportPct, gapPct: rec.gapPct, band: rec.band, label: fs.label,
      short: st.short, lean: st.lean, expected: st.expected, kinds: st.kinds || null, need: st.need,
      foodways: foodwaysLineOf(s),
    });
  }
  writeFileSync(b, JSON.stringify(out));
  console.log(`u4-kinds-720: ${out.length} births from ${a} -> ${b}`);
} else if (mode === 'compare') {
  const oldRows = new Map(JSON.parse(readFileSync(a, 'utf8')).map((x) => [x.seed, x]));
  const newRows = JSON.parse(readFileSync(b, 'utf8'));
  const lines = [];
  const tallyOf = (rows) => Object.fromEntries(TIERS.map((t) => {
    const r = rows.filter((x) => x.tier === t);
    return [t, { n: r.length, short: [0, 1, 2, 3].map((k) => r.filter((x) => x.short === k).length), lean: r.filter((x) => x.lean).length }];
  }));
  const to = tallyOf([...oldRows.values()]); const tn = tallyOf(newRows);
  lines.push('| tier | births | short 0 / 1 / 2 / 3, old | short 0 / 1 / 2 / 3, new | lean, old | lean, new |', '|---|---|---|---|---|---|');
  for (const t of TIERS) lines.push(`| ${t} | ${tn[t].n} | ${to[t].short.join(' / ')} | ${tn[t].short.join(' / ')} | ${to[t].lean} | ${tn[t].lean} |`);
  lines.push('', '| tier | band moved | old band -> new band (count) |', '|---|---|---|');
  for (const t of TIERS) {
    const moves = new Map(); let n = 0;
    for (const y of newRows.filter((x) => x.tier === t)) {
      const x = oldRows.get(y.seed);
      if (!x || x.band === y.band) continue;
      n += 1; const k = `${x.band} -> ${y.band}`; moves.set(k, (moves.get(k) || 0) + 1);
    }
    lines.push(`| ${t} | ${n} | ${[...moves].sort((p, q) => q[1] - p[1]).map(([k, v]) => `${k} (${v})`).join('; ') || 'none'} |`);
  }
  const gapMoved = newRows.filter((y) => oldRows.get(y.seed)?.gapPct !== y.gapPct).length;
  lines.push('', `The gap's share of the pounds (gapPct) moved in ${gapMoved} births.`);
  lines.push('', '| town and above, still short | tier | short | lacks | route | sources | hinterland share | band |', '|---|---|---|---|---|---|---|---|');
  for (const y of newRows.filter((x) => TIERS.indexOf(x.tier) >= 3 && x.short > 0)) {
    const k = y.kinds || {}; const bought = new Set(k.bought || []);
    const lacks = ['starch', 'animal', 'plants'].filter((kind) => !k[kind] && !bought.has(kind));
    lines.push(`| ${y.seed} | ${y.tier} | ${y.short} | ${lacks.join(', ')} | ${y.route} | ${y.sources.join(', ') || 'none'} | ${y.normalImportPct}% | ${y.band} |`);
  }
  const changed = newRows.filter((y) => oldRows.get(y.seed)?.foodways !== y.foodways);
  const byTail = new Map();
  for (const y of changed) {
    const x = oldRows.get(y.seed);
    const tail = String(y.foodways).startsWith(String(x.foodways)) ? String(y.foodways).slice(String(x.foodways).length).trim() : '(rewritten)';
    byTail.set(tail, [...(byTail.get(tail) || []), y.seed]);
  }
  lines.push('', `The foodways line the page prints changed in ${changed.length} births:`, '', '| added after the old line | births | first |', '|---|---|---|');
  for (const [tail, seeds] of byTail) lines.push(`| ${tail} | ${seeds.length} | ${seeds[0]} |`);
  console.log(lines.join('\n'));
} else {
  console.error('usage: u4-kinds-720.mjs dump <tree> <out.json> | compare <old.json> <new.json>');
  process.exit(2);
}
