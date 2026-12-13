#!/usr/bin/env node
/**
 * cm3-monastery.mjs (CULTURES MEASURE 5, on CULTURES MEASURE 3's lane; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-3/tools/cm3-monastery.mjs <r2-scan.json> [culture,culture,...]
 *
 * THE MONASTERY IN THE WORLDS THAT KEPT NO MONKS (the start file's paragraph LAST). Births the banked 720's rows of the
 * named cultures (default: mesoamerican, arabic, steppe) from `sa-corpus-scan.mjs`'s out file, through the pipeline alone,
 * as the earlier tools birth a banked row; checks each born culture against the scan's. Prints (1) the towns that hold each
 * of the monastery's three rungs, by tier, from the roster (`town.institutions`); (2) every STORED string of the record that
 * speaks of monks (its words below), cut to a template of 110 characters around the word (digits as #), with its towns and
 * its occurrences, the commonest first. Read only; writes nothing.
 */
import { readFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { DIALS } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';

const [scanPath, list = 'mesoamerican,arabic,steppe'] = process.argv.slice(2);
const CULTURES = list.split(',');
const RUNGS = [['Monastery or friary', /^Monastery or friary$/], ['Multiple monasteries', /^Multiple monasteries/], ['Major monasteries', /^Major monasteries/]];
const MONK = /\b(monks?|nuns?|abbots?|abbess(es)?|novices?|monastic|monaster(y|ies)|friars?|friary|priory|cloister(ed|s)?)\b/i;
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
await loadGenerationLawPayloads();
const scan = JSON.parse(readFileSync(scanPath, 'utf8'));
for (const culture of CULTURES) {
  const rows = scan.filter((r) => r.culture === culture);
  const rung = Object.fromEntries(RUNGS.map(([k]) => [k, Object.fromEntries(TIERS.map((t) => [t, 0]))]));
  const byTier = Object.fromEntries(TIERS.map((t) => [t, 0]));
  const tpl = new Map(); let unequal = 0; let anyRung = 0;
  for (const row of rows) {
    const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}) });
    const town = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
    const born = town?.culturalIdentity?.key || town?.config?.culture;
    if (born !== culture) unequal += 1;
    const tier = String(town.tier || row.tier).toLowerCase(); byTier[tier] = (byTier[tier] || 0) + 1;
    const names = (town.institutions || []).map((i) => String(i?.name || ''));
    let held = false;
    for (const [k, re] of RUNGS) if (names.some((n) => re.test(n))) { rung[k][tier] += 1; held = true; }
    if (held) anyRung += 1;
    const seen = new Set(); const hits = new Map();
    const walk = (v) => {
      if (typeof v === 'string') {
        if (v.length < 12) return; const m = v.match(MONK); if (!m) return;
        const i = Math.max(0, m.index - 45); const k = v.slice(i, i + 110).replace(/\d+/g, '#');
        hits.set(k, (hits.get(k) || 0) + 1); return;
      }
      if (!v || typeof v !== 'object' || seen.has(v)) return; seen.add(v);
      for (const x of Array.isArray(v) ? v : Object.values(v)) walk(x);
    };
    walk(town);
    for (const [k, n] of hits) { const e = tpl.get(k) || { towns: 0, n: 0 }; e.towns += 1; e.n += n; tpl.set(k, e); }
  }
  console.log(`\n## ${culture}: ${rows.length} banked births (${unequal} born to another culture); by tier ${JSON.stringify(byTier)}; ${anyRung} hold a rung\n`);
  console.log('| rung | ' + TIERS.join(' | ') + ' |'); console.log('|---|' + TIERS.map(() => '---').join('|') + '|');
  for (const [k] of RUNGS) console.log(`| ${k} | ${TIERS.map((t) => rung[k][t]).join(' | ')} |`);
  const all = [...tpl].sort((a, b) => b[1].towns - a[1].towns || b[1].n - a[1].n);
  console.log(`\nstored strings that speak of monks: ${all.length} templates; ${all.reduce((s, [, e]) => s + e.n, 0)} occurrences. The commonest:\n`);
  for (const [k, e] of all.slice(0, 12)) console.log(`- ${e.towns} towns, ${e.n}: "${k.replace(/\s+/g, ' ').trim()}"`);
}
