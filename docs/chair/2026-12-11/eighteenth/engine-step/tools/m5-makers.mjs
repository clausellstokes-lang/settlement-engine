#!/usr/bin/env node
/**
 * m5-makers.mjs (ENGINE STEP MEASURE 1, row M5; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/m5-makers.mjs <dump.jsonl> <out.md>
 *
 * Reads corpus-dump.mjs's file. For every breach of the twelve laws, names the writer of the engine that makes it:
 * a label on a list is traced to the step in which it first stood (the dump's step snapshots) and, within the economy
 * step, to the table of the engine that can write exactly that label (the chain outputs the export pass takes, the
 * land's trade goods, the transit goods, the service exports, the finished-goods demand's labels, the necessity
 * imports, a chain's dependency, the upstream labels, the tier's structural imports, the shortage labels, the
 * stage-five labels). A breach the account finds with no label behind it (a good it brings in or sells that no list
 * names) is classed by the list's cap and by who makes or takes the good.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';
import { RESOURCE_DATA } from '../../../../../../src/data/goods/identity.js';
import { INSTITUTION_FINISHED_GOODS_DEMAND } from '../../../../../../src/data/finishedGoodsCategory.js';
import { UPSTREAM_IMPORT_LABELS } from '../../../../../../src/data/supplyLineTables.js';
import { resourceShortageImport } from '../../../../../../src/domain/resourceSemantics.js';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';
import { GRAIN_TOP_UP } from '../../../../../../src/generators/economy/primaryTradeLists.js';

const [dump, out] = process.argv.slice(2);
const towns = readFileSync(dump, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const FGD = Object.values(INSTITUTION_FINISHED_GOODS_DEMAND);
const FGD_IMPORT = new Set(FGD.flatMap((c) => c.importLabels || []));
const FGD_EXPORT = new Set(FGD.map((c) => c.exportBonus).filter(Boolean));
const UPSTREAM = new Set(Object.values(UPSTREAM_IMPORT_LABELS));
const TIER_STRUCT = new Set(['Bulk grain and foodstuffs', 'Luxury textiles and exotic goods', 'Bulk raw materials and agricultural goods']);
const SHORTAGE = new Set(Object.keys(RESOURCE_DATA).map((k) => resourceShortageImport(k)).filter(Boolean));
const STAGE5 = /^(Military services|Mercenary services|Slave|Captive|Enslaved)/;
const strip = (l) => String(l).replace(/\s*\((naval route only|taxed by occupation)\)\s*$/i, '');

function firstStep(t, side, label) {
  for (const s of t.steps) if ((side === 'import' ? s.imports : s.exports).includes(label)) return s.step;
  return 'none';
}
function sourceOf(t, side, label) {
  const st = firstStep(t, side, label);
  // The economy is derived in generateEconomy and derived AGAIN in economyReconcilePass where the roster changed after
  // it (factionCorrelationPass, coherenceRepairPass): a label first seen there is classed by the economy's tables first.
  if (st !== 'generateEconomy' && st !== 'economyReconcilePass') return st === 'generateNarratives' ? 'birthImports (generateResourceAnalysis)' : `step:${st}`;
  const c = tableOf(t, side, label);
  if (c === 'otherImport' && st === 'economyReconcilePass') return 'demandImports (economyReconcilePass)';
  if (c === 'otherExport' && st === 'economyReconcilePass') return 'otherExport (economyReconcilePass)';
  return c;
}
function tableOf(t, side, label) {
  const l = strip(label);
  if (side === 'export') {
    if (/\(transit\)$/.test(l)) return 'transit';
    if (STAGE5.test(l)) return 'stage5';
    if (t.services.some((s) => s.exportable && s.exportLabel === l)) return 'serviceExport';
    if (t.chains.some((c) => c.exportable && (c.outputs || []).slice(0, 2).includes(l))) return 'chainOutput';
    if (t.nearby.some((rk) => (RESOURCE_DATA[rk]?.tradeGoods || []).includes(l))) return 'landRaw';
    if (FGD_EXPORT.has(l)) return 'finishedGoodsBonus';
    return 'otherExport';
  }
  if (l === GRAIN_TOP_UP || /a little grain$/.test(l)) return 'grainTopUp';
  if (STAGE5.test(l)) return 'stage5';
  if (t.chains.some((c) => c.dependency && String(c.dependency.resource || '').split(/\s*[+/]\s*/)[0].trim() === l)) return 'chainDependency';
  if (UPSTREAM.has(l)) return 'upstreamLabel';
  if (t.necessityImports.includes(l)) return 'necessity';
  if (TIER_STRUCT.has(l)) return 'tierStructural';
  if (SHORTAGE.has(l)) return 'shortageLabel';
  if (FGD_IMPORT.has(l)) return 'finishedGoodsImport';
  return 'otherImport';
}
const labelsFor = (t, side, good) => (side === 'import' ? t.imports : t.exports).filter((n) => (goodsOfListName(n) || []).includes(good));

const cell = new Map(); const sub = new Map(); const towns_ = new Map();
const inc = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const add = (law, cls, writer, s, seed) => { const k = `${law}|${cls}|${writer}`; inc(cell, k); inc(sub, `${k}|${s}`); if (!towns_.has(k)) towns_.set(k, new Set()); towns_.get(k).add(seed); };
let law10check = { l10: 0, l1i: 0, l2b: 0 };

for (const t of towns) {
  const a = t.account;
  for (const b of t.laws) {
    const cls = b.cls ?? 'BREACH';
    if (b.law === 10) { law10check.l10 += 1; continue; } // = law 1's imports part + law 2's breaches, checked below
    if (b.law === 1 && b.thing.includes(':')) {
      const [id] = b.thing.split(':');
      const h = a.houses[id];
      const n = h?.needs?.find((x) => x.met === 'unmet' && x.goods[0] === b.thing.slice(id.length + 1));
      const kinds = [...new Set((n?.causes || []).map((i) => a.causes[i]?.kind).filter(Boolean))].sort().join('+') || 'none';
      add(1, `unmet:${cls}`, id === 'households' ? 'the townsfolk (account rows)' : 'assembleInstitutions (the house drawn)', kinds, t.seed);
      continue;
    }
    if (b.law === 1) {
      law10check.l1i += 1;
      const imp = a.imports.find((i) => i.good === b.thing);
      const who = (imp?.takers || []).every((x) => x === 'households') ? 'townsfolk' : (imp?.takers || []).includes('households') ? 'house+townsfolk' : 'house';
      add(1, 'importNotListed', 'deriveImportsFromChains et al.', `${t.imports.length >= 10 ? 'listAtTen' : 'room'}|${who}`, t.seed);
      continue;
    }
    if (b.law === 2 && cls === 'BREACH') {
      law10check.l2b += 1;
      const g = a.goods[b.thing];
      const mk = [...new Set((g?.makers || []).map((m) => m.kind))].sort().join('+');
      const beyond = t.chains.some((c) => (c.outputs || []).slice(2).some((o) => (goodsOfListName(o) || []).includes(b.thing)));
      const first2 = t.chains.some((c) => (c.outputs || []).slice(0, 2).some((o) => (goodsOfListName(o) || []).includes(b.thing)));
      const land = t.nearby.some((rk) => (RESOURCE_DATA[rk]?.tradeGoods || []).some((o) => (goodsOfListName(o) || []).includes(b.thing)));
      const why = t.exports.length >= 12 ? 'listAtTwelve' : first2 ? 'chainOutputGated' : beyond ? 'chainOutputPastTwo' : land ? 'landGoodGated' : 'noEngineRow';
      add(2, 'soldNotListed', 'deriveExportsFromChains', `${why}|makers:${mk}|${g?.soldBecause ?? ''}`, t.seed);
      continue;
    }
    if (b.law === 2) { add(2, cls, 'account (lawful)', '', t.seed); continue; }
    if ([3, 4, 7].includes(b.law)) {
      const side = b.law === 4 ? 'export' : 'import';
      const srcs = [...new Set(labelsFor(t, side, b.thing).map((l) => sourceOf(t, side, l)))].sort().join('+') || 'none';
      add(b.law, cls, srcs, b.thing, t.seed);
      continue;
    }
    if (b.law === 8) {
      const m = /^(.*)>(.*) \((.*)\)$/.exec(b.thing);
      const raw = m?.[1], worked = m?.[2];
      const missing = `${t.exports.some((n) => (goodsOfListName(n) || []).includes(raw)) ? '' : 'rawNotSold'}${t.imports.some((n) => (goodsOfListName(n) || []).includes(worked)) ? '' : (t.exports.some((n) => (goodsOfListName(n) || []).includes(raw)) ? '' : '+') + 'workedNotBought'}`;
      add(8, cls, 'deriveExportsFromChains + deriveImportsFromChains', `${missing}|${m?.[3]}`, t.seed);
      continue;
    }
    if (b.law === 9) { add(9, cls, 'economicState.js tradeDependencies (TRADE_DEPENDENCY_NEEDS)', b.thing.split(':')[1], t.seed); continue; }
    if (b.law === 5) { add(5, cls, cls === 'BREACH' ? 'deriveExportsFromChains branch 1 (the land)' : 'account (lawful)', b.thing, t.seed); continue; }
    if (b.law === 11 || b.law === 12) {
      const side = t.imports.includes(b.thing) ? 'import' : 'export';
      add(b.law, cls, sourceOf(t, side, b.thing), `${side}|${b.thing}`, t.seed);
      continue;
    }
    add(b.law, cls, 'unclassed', b.thing, t.seed);
  }
}
// E-112 point 4 (b): the goods of a deposit no house works, on the record's sold list (law 4), by tier and taker.
const DEPOSIT_GROUNDS = new Set(Object.values(SUPPLY_RECIPES).filter((r) => r.deposit).flatMap((r) => r.wins || []));
const dep = new Map(); const depTowns = new Map();
for (const t of towns) for (const b of t.laws) {
  if (b.law !== 4) continue;
  const grounds = t.input.grounds.filter((g) => DEPOSIT_GROUNDS.has(g.key) && (SUPPLY_GROUNDS[g.key]?.gives || []).includes(b.thing));
  if (!grounds.length) continue;
  const taker = (t.account.goods[b.thing]?.takers || []).length > 0 || t.account.imports.some((i) => i.good === b.thing);
  const srcs = [...new Set(labelsFor(t, 'export', b.thing).map((l) => sourceOf(t, 'export', l)))].sort().join('+');
  const k = `${b.thing}|${t.tier}|${taker ? 'taker here' : 'no taker'}|${srcs}`; inc(dep, k);
  if (!depTowns.has(t.tier)) depTowns.set(t.tier, new Set()); depTowns.get(t.tier).add(t.seed);
}
const sha = execSync('git rev-parse HEAD').toString().trim();
const L = [`# M5: THE BREACHES BY THEIR MAKER (${towns.length} births)`, '', `Tree: \`${sha}\`. Tool: \`tools/m5-makers.mjs\` over \`tools/corpus-dump.mjs\`'s file.`, '',
  `Law 10 is the sum of law 1's imports part and law 2's breaches: law 10 ${law10check.l10}; law 1 imports not listed ${law10check.l1i}; law 2 sold not listed ${law10check.l2b}; sum ${law10check.l1i + law10check.l2b} (${law10check.l10 === law10check.l1i + law10check.l2b ? 'EQUAL' : 'NOT EQUAL'}).`, '',
  '| Law | Class | Writer (source of the label, or the pass) | Breaches | Towns | Sub-classes, most first (top 8) |', '|---|---|---|---|---|---|'];
for (const [k, n] of [...cell].sort((x, y) => Number(x[0].split('|')[0]) - Number(y[0].split('|')[0]) || y[1] - x[1])) {
  const [law, cls, writer] = k.split('|');
  const subs = [...sub].filter(([s]) => s.startsWith(`${k}|`)).map(([s, c]) => [s.slice(k.length + 1), c]).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([s, c]) => `${s || '-'} ${c}`).join('; ');
  L.push(`| ${law} | ${cls} | ${writer} | ${n} | ${towns_.get(k).size} | ${subs} |`);
}
L.push('', `## The goods of a deposit no house works, on the sold list (E-112 point 4 (b)): ${[...dep.values()].reduce((x, y) => x + y, 0)} breaches of law 4; towns by tier: ${['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].map((x) => `${x} ${depTowns.get(x)?.size || 0}`).join(', ')}`, '', '| Good | Tier | Taker in the town | Writer of the label | Breaches |', '|---|---|---|---|---|');
for (const [k, n] of [...dep].sort((x, y) => y[1] - x[1])) L.push(`| ${k.split('|').join(' | ')} | ${n} |`);
// No long dash in a pushed file (COMMON point 6): an engine label's long dash is written as two hyphens.
writeFileSync(out, L.join('\n').replace(/\u2014/g, '--') + '\n');
console.log(`m5-makers: ${towns.length} towns -> ${out}`);
