#!/usr/bin/env node
/**
 * n11-share-moves.mjs (STAPLE BUILD 4, the proof of N-11 point 7 (c); it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/n11-share-moves.mjs dump <tree-root> <out.json>
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/n11-share-moves.mjs compare <old.json> <new.json>
 *
 * dump: births the 720 (censusPlan('r2')) and the golden corpus (525) from the tree given and writes, per place, every
 * figure and line the cure of the one food share can move: the writer's pounds and stored shares, the stored gap and
 * band, the view's pounds and share, its food issues, warnings and hooks, the summary and its form, and the prosperity.
 * compare: prints every place where any of them moved, old beside new, by name, with a tally by field, and a check
 * that the writer's pounds add up in the new tree.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';

const [mode, a, b] = process.argv.slice(2);
const formOf = (t) => (/NOT VIABLE/.test(t) ? 'not viable' : /IMPLAUSIBLE/.test(t) ? 'implausible' : /operational dependenc/.test(t) ? 'dependencies'
  : /PROVISIONING STRAIN/.test(t) ? 'strain' : /PROVISIONING SUPPORT/.test(t) ? 'support' : /self-sufficient/.test(t) ? 'self-sufficient' : 'other');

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
  const food = (list) => (list || []).filter((i) => /food|grain|provision/i.test(`${i.category || ''} ${i.title || ''}`)).map((i) => `${i.severity}|${i.title}|${i.description}`);
  for (const [seed, birth] of births) {
    const s = birth();
    const fs = s.economicState?.foodSecurity || {};
    const rec = fs.foodRecord || {};
    const v = s.economicViability?.metrics?.foodBalance || {};
    const summary = String(s.economicViability?.summary || '');
    out[seed] = {
      tier: s.tier,
      'writer.need': fs.dailyNeed, 'writer.production': fs.dailyProduction, 'writer.import': fs.importCoverage,
      'writer.magic': fs.magicOffset, 'writer.uncovered': fs.deficit, 'writer.rawDeficit': fs.rawDeficit,
      'writer.deficitPct': fs.deficitPct, 'writer.importPct': fs.importPct, 'writer.label': fs.label,
      'record.gapPct': rec.gapPct, 'record.grownPct': rec.grownPct, 'record.normalImportPct': rec.normalImportPct,
      'record.magicPct': rec.magicPct, 'record.band': rec.band, 'record.growsMoreThanEats': rec.growsMoreThanEats,
      'view.need': v.dailyNeed, 'view.production': v.dailyProduction, 'view.import': v.importCoverage ?? 0,
      'view.magic': v.magicFoodOffset ?? 0, 'view.uncovered': v.deficit, 'view.share': v.deficitPercent, 'view.rawDeficit': v.rawDeficit ?? null,
      'view.issues': food(s.economicViability?.issues), 'view.warnings': food(s.economicViability?.warnings),
      'view.hooks': (s.economicViability?.plotHooks || []).map((h) => h.hook),
      summary, 'summary.form': formOf(summary),
      prosperity: s.economicState?.prosperity,
    };
  }
  writeFileSync(b, JSON.stringify(out));
  console.log(`dumped ${Object.keys(out).length} places to ${b}`);
} else if (mode === 'compare') {
  const O = JSON.parse(readFileSync(a, 'utf8'));
  const N = JSON.parse(readFileSync(b, 'utf8'));
  const tally = new Map();
  const lines = [];
  let moved = 0;
  let addsUp = 0; let short = 0; const notAdding = [];
  for (const seed of Object.keys(N)) {
    const o = O[seed]; const n = N[seed];
    if (n['writer.production'] < n['writer.need']) {
      short += 1;
      if (n['writer.production'] + n['writer.import'] + n['writer.magic'] + n['writer.uncovered'] === n['writer.need']) addsUp += 1; else notAdding.push(seed);
    }
    const keys = Object.keys(n).filter((k) => k !== 'tier' && JSON.stringify(o[k]) !== JSON.stringify(n[k]));
    if (!keys.length) continue;
    moved += 1;
    for (const k of keys) tally.set(k, (tally.get(k) || 0) + 1);
    lines.push(`- ${seed} (${n.tier}): ${keys.map((k) => `${k} ${JSON.stringify(o[k])} -> ${JSON.stringify(n[k])}`).join('; ')}`);
  }
  console.log(`places: ${Object.keys(N).length}; moved: ${moved}; growing less than the need: ${short}, whose pounds add up: ${addsUp}${notAdding.length ? ` (not: ${notAdding.join(', ')})` : ''}\n`);
  console.log('| field | places moved |\n|---|---|');
  for (const [k, v] of [...tally].sort((p, q) => q[1] - p[1])) console.log(`| ${k} | ${v} |`);
  console.log(`\n${lines.join('\n')}`);
} else {
  console.error('usage: dump <tree> <out.json> | compare <old.json> <new.json>');
  process.exit(2);
}
