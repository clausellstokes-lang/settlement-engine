#!/usr/bin/env node
/**
 * u3-measure.mjs (ENGINE STEP 2: THE MEASURES BEHIND UNIT 3'S PROPOSAL, WHAT IS BROUGHT IN; a measure, it changes nothing
 * under src or tests and builds nothing of the unit).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/u3-measure.mjs <out.md>
 *
 * Births the 720 of the corpus (censusPlan('r2'), as field-digest.mjs births them) on the tree it stands in, asks the
 * adapter and the account of each stored record, and counts: (1) THE ORDER OF A STORED IMPORT LIST (E-115 point 3 (f)):
 * for each candidate rule that reads the account alone, in how many towns its first good is a good of today's first
 * import (read through the laws' `goodsOfListName`, letter for letter); (2) the lengths by tier, today beside the
 * account; (3) the export labels that name a good the account brings in (what the canonicalising reconcile of
 * `finalizeTradeLists` drops today); (4) the trailing marks on today's import lists and the labels that name no good;
 * (5) the four towns of the owner's table (u1-four-towns.mjs's rule, stated there), today's import list beside the list
 * the proposal would write, in the order the measure leads with.
 */
import { writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { censusPlan, configOf } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { supplyTownInputs } from '../../../../../../src/domain/supply/supplyTownInputs.js';
import { supplyAccount } from '../../../../../../src/domain/supply/supplyAccount.js';
import { goodsOfListName, TRAILING_MARKS } from '../../../../../../src/domain/supply/supplyLaws.js';
import { SUPPLY_GOODS, SUPPLY_GOOD_KINDS } from '../../../../../../src/data/supplyGoods.js';

const [out] = process.argv.slice(2);
await loadGenerationLawPayloads();
const arr = (v) => (Array.isArray(v) ? v : []);
const nameOf = (g) => SUPPLY_GOODS[g]?.name ?? g;
const TABLE = Object.keys(SUPPLY_GOODS);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const byName = (x, y) => (nameOf(x) < nameOf(y) ? -1 : nameOf(x) > nameOf(y) ? 1 : 0);
/** candidate orders, each over the account's imports `{ good, takers }` alone */
const RULES = {
  'most takers first, then A to Z': (im) => [...im].sort((x, y) => (y.takers.length - x.takers.length) || byName(x.good, y.good)),
  'the townsfolk\'s first, then most takers, then A to Z': (im) => [...im].sort((x, y) => (Number(y.takers.includes('households')) - Number(x.takers.includes('households'))) || (y.takers.length - x.takers.length) || byName(x.good, y.good)),
  'a house\'s first, then most takers, then A to Z': (im) => [...im].sort((x, y) => (Number(x.takers.includes('households')) - Number(y.takers.includes('households'))) || (y.takers.length - x.takers.length) || byName(x.good, y.good)),
  'by kind (raw, worked, finished), then A to Z': (im) => [...im].sort((x, y) => (SUPPLY_GOOD_KINDS.indexOf(SUPPLY_GOODS[x.good]?.kind) - SUPPLY_GOOD_KINDS.indexOf(SUPPLY_GOODS[y.good]?.kind)) || byName(x.good, y.good)),
  'the goods\' table\'s own order': (im) => [...im].sort((x, y) => TABLE.indexOf(x.good) - TABLE.indexOf(y.good)),
  'A to Z by printed name': (im) => [...im].sort((x, y) => byName(x.good, y.good)),
};
const keep = Object.fromEntries(Object.keys(RULES).map((r) => [r, 0]));
let asked = 0; let leaderBroughtIn = 0;
const len = Object.fromEntries(TIERS.map((t) => [t, { today: [], acc: [] }]));
let overlapTowns = 0; let overlapLabels = 0; const overlapGoods = new Map();
const marks = new Map(); const marksTowns = new Map(); const none = new Map(); let noneTowns = 0;
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : 0; };
const t0 = Date.now();
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const a = supplyAccount(supplyTownInputs(s).input);
  const e = s.economicState || {};
  const im = arr(e.primaryImports).map(String); const ex = arr(e.primaryExports).map(String);
  len[s.tier].today.push(im.length); len[s.tier].acc.push(arr(a.imports).length);
  const lead = im.map((l) => goodsOfListName(l)).find((g) => g && g.length);
  if (lead && a.imports.length) {
    asked += 1;
    if (a.imports.some((x) => lead.includes(x.good))) leaderBroughtIn += 1;
    for (const [r, f] of Object.entries(RULES)) if (lead.includes(f(a.imports)[0].good)) keep[r] += 1;
  }
  const brought = new Set(a.imports.map((x) => x.good));
  let o = 0;
  for (const l of ex) { const g = goodsOfListName(l) || []; const hit = g.filter((k) => brought.has(k)); if (hit.length) { o += 1; for (const k of hit) overlapGoods.set(k, (overlapGoods.get(k) || 0) + 1); } }
  if (o) { overlapTowns += 1; overlapLabels += o; }
  const seen = new Set(); let anyNone = false;
  for (const l of im) {
    const m = /\(([^()]*)\)\s*$/.exec(l); const mk = m && TRAILING_MARKS.includes(m[1].trim().toLowerCase()) ? m[1].trim().toLowerCase() : null;
    if (mk) { marks.set(mk, (marks.get(mk) || 0) + 1); if (!seen.has(mk)) { seen.add(mk); marksTowns.set(mk, (marksTowns.get(mk) || 0) + 1); } }
    if (!goodsOfListName(l)) { none.set(l, (none.get(l) || 0) + 1); anyNone = true; }
  }
  if (anyNone) noneTowns += 1;
}
const secs = Math.round((Date.now() - t0) / 1000);
const L = ['# UNIT 3\'S PROPOSAL: THE MEASURES (what is brought in; nothing built)', '',
  `Tree: \`${execSync('git rev-parse HEAD').toString().trim()}\`. Tool: \`tools/u3-measure.mjs\`, 720 births in ${secs} s. A label is read through \`goodsOfListName\`, letter for letter.`, '',
  '## (1) THE ORDER OF A STORED IMPORT LIST (E-115 point 3 (f))', '',
  `Towns where today's first import names a good and the account brings in at least one: ${asked}. Of them, today's leading good is brought in by the account at all: ${leaderBroughtIn}.`, '',
  '| Rule (reads the account alone) | Towns whose written first good is a good of today\'s first import |', '|---|---|',
  ...Object.entries(keep).sort((p, q) => q[1] - p[1]).map(([r, n]) => `| ${r} | ${n} |`), '',
  '## (2) THE LENGTHS BY TIER (median / max)', '', `| Tier | Today | The account (written whole, no cut) |`, '|---|---|---|',
  ...TIERS.map((t) => `| ${t} | ${med(len[t].today)} / ${Math.max(0, ...len[t].today)} | ${med(len[t].acc)} / ${Math.max(0, ...len[t].acc)} |`), '',
  '## (3) TODAY\'S EXPORT LABELS THAT NAME A GOOD THE ACCOUNT BRINGS IN', '',
  `${overlapLabels} labels in ${overlapTowns} towns. By good (labels): ${[...overlapGoods].sort((p, q) => q[1] - p[1]).slice(0, 15).map(([g, n]) => `${nameOf(g)} ${n}`).join(', ') || 'none'}.`, '',
  '## (4) TODAY\'S IMPORT LISTS: TRAILING MARKS AND LABELS THAT NAME NO GOOD', '',
  `Marks (entries, towns): ${[...marks].map(([m, n]) => `"(${m})" ${n}, ${marksTowns.get(m)}`).join('; ') || 'none'}.`, '',
  `Labels that name no good: ${[...none.values()].reduce((x, y) => x + y, 0)} entries, ${none.size} distinct, in ${noneTowns} towns. The most used: ${[...none].sort((p, q) => q[1] - p[1]).slice(0, 12).map(([l, n]) => `"${l}" ${n}`).join(', ')}.`, ''];
const best = Object.entries(keep).sort((p, q) => q[1] - p[1])[0][0];
const towns = [['look-city', birthConfig({ ...DEFAULT_CONFIG, settType: 'city' })]];
for (const size of ['thorp', 'village', 'town']) {
  for (const row of censusPlan('r2')) {
    if (row.size !== size || row.crisis !== null) continue;
    const cfg = configOf(row, DEFAULT_CONFIG, birthConfig);
    const s = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
    if (supplyTownInputs(s).input.road === 'open') { towns.push([row.seed, cfg]); break; }
  }
}
L.push(`## (5) THE FOUR TOWNS (the rule of \`u1-four-towns.mjs\`), TODAY'S IMPORT LIST BESIDE THE ONE WRITTEN, in the leading order ("${best}")`, '');
for (const [seed, cfg] of towns) {
  const s = generateSettlementPipeline(cfg, null, { seed, customContent: {} });
  const a = supplyAccount(supplyTownInputs(s).input);
  const today = arr(s.economicState?.primaryImports).map(String);
  const written = RULES[best](a.imports);
  L.push(`### ${seed} (${s.tier}; route ${s.config?.tradeRouteAccess})`, '', `TODAY (${today.length}): ${today.map((l) => `"${l}"`).join(', ') || 'none'}.`, '',
    `WRITTEN (${written.length}): ${written.map((x) => `${nameOf(x.good)} [${x.takers.join(', ')}]`).join('; ') || 'none'}.`, '');
}
writeFileSync(out, L.join('\n') + '\n');
console.log(`u3-measure -> ${out} (${secs} s)`);
