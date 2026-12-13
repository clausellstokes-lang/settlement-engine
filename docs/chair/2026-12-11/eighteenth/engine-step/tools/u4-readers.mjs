#!/usr/bin/env node
/**
 * u4-readers.mjs (ENGINE STEP 4, unit 2: THE REMAINING MEASURE; it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/engine-step/tools/u4-readers.mjs <out.md> [limit]
 *
 * Unit 3a's question (`u3a-forms.mjs`) asked of the readers ENGINE STEP 3 left NOT MEASURED and of the nine maybes of
 * unit 3's proposal (f): DOES A READER READ THE WRITTEN FORM AS IT READS TODAY'S LABEL?
 *
 * PART A, STATIC (the goods catalogue's canonicaliser, `region/goodsCatalog.js :: normalizeGood`, which the world
 * pulse's readers (`tradeSalience`, `tradeWar :: importedCommodities`, `routeNetworkFlowsMaterial :: goodIdsOf/link`)
 * and the neighbour's links (`region/tradeLinks.js :: deriveTradeLinks`, by `goodsIntersect`) read an entry through):
 * for every label today's goods' table resolves, the catalogue id of the label beside the ids of its goods' printed
 * names. LOST: the label has an id and no printed name of its goods has that id. GAINED: a printed name has an id the
 * label has not. Also `warCosts.js :: authoredGood`'s exact match of an entry against a catalogue id.
 *
 * PART B, BY EXECUTION over the 720 of the corpus (censusPlan('r2')): each birth R beside its WRITTEN COPY W, where each
 * import entry that names goods (the laws' `goodsOfListName`) is replaced by its goods' printed names, in order, once
 * each (an entry naming no good stays as it stands). Each reader is asked of R and of W; a town where the answers
 * differ (as JSON) is counted, with examples. A reader private to its module is asked through the exported function
 * that calls it, named beside it; `readerBattery.js :: recordHoldsGood` is copied here (its module keeps it private)
 * and asked for every commodity of the resource table. Exit 0 always; the table says.
 */
import { writeFileSync } from 'node:fs';
import { SUPPLY_GOODS, SUPPLY_COMPOUND_NAMES, supplyGoodsOfName } from '../../../../../../src/data/supplyGoods.js';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';
import { normalizeGood, GOOD_CATALOG } from '../../../../../../src/domain/region/goodsCatalog.js';

const [out, limitArg] = process.argv.slice(2);
const limit = limitArg ? Number(limitArg) : Infinity;
const nameOf = (k) => SUPPLY_GOODS[k].name;
const lines = ['# UNIT 2: THE REMAINING MEASURE, DOES A READER READ THE WRITTEN FORM? (`tools/u4-readers.mjs`; nothing changed)', ''];

// ── PART A ────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  const labels = new Map();
  for (const e of Object.values(SUPPLY_GOODS)) for (const n of e.names) if (supplyGoodsOfName(n)) labels.set(n, supplyGoodsOfName(n));
  for (const n of Object.keys(SUPPLY_COMPOUND_NAMES)) if (supplyGoodsOfName(n)) labels.set(n, supplyGoodsOfName(n));
  // a label outside the catalogue is minted a `custom.<slug>` id by normalizeGood: that is no catalogue good, so it counts as none
  const id = (x) => { const i = normalizeGood(x)?.id ?? null; return i && Object.prototype.hasOwnProperty.call(GOOD_CATALOG, i) ? i : null; };
  const lost = []; const gained = []; let same = 0;
  for (const [l, ks] of labels) {
    const li = id(l); const ni = new Set(ks.map((k) => id(nameOf(k))).filter(Boolean));
    if (li && !ni.has(li)) lost.push(`"${l}" (${li}; ${ks.map((k) => `"${nameOf(k)}" ${id(nameOf(k)) ?? 'none'}`).join(', ')})`);
    else if (ks.length === 1 && ni.size && !li) gained.push(`"${l}" (none; "${nameOf(ks[0])}" ${[...ni].join(', ')})`);
    else same += 1;
  }
  lines.push('## PART A: THE CATALOGUE\'S CANONICALISER (`region/goodsCatalog.js :: normalizeGood`)', '',
    `Labels today's goods' table resolves: ${labels.size}. Catalogue ids only (a label outside the catalogue, minted \`custom.<slug>\`, counts as none). The label's catalogue id is among its goods' printed names' ids, or neither has one: ${same}.`, '',
    '| Read | Count | Labels (the label\'s id; each good\'s printed name and its id) |', '|---|---|---|',
    `| LOST: the label has an id that no printed name of its goods has | ${lost.length} | ${lost.join('; ') || 'none'} |`,
    `| GAINED: the label has no id, its one good's printed name has one | ${gained.length} | ${gained.join('; ') || 'none'} |`, '');
  const ids = Object.keys(GOOD_CATALOG);
  const fold = (v) => String(v).trim().toLowerCase();
  const byLabel = ids.filter((i) => [...labels.keys()].some((l) => fold(l) === i));
  const byName = ids.filter((i) => Object.values(SUPPLY_GOODS).some((g) => fold(g.name) === i));
  lines.push('`worldPulse/warCosts.js :: authoredGood` (an entry equal, folded, to a war prize\'s catalogue id):', '',
    `| Catalogue ids met by a label | ${byLabel.length}: ${byLabel.join(', ') || 'none'} |`, '|---|---|',
    `| Catalogue ids met by a printed name | ${byName.length}: ${byName.join(', ') || 'none'} |`, '');
}

// ── PART B ────────────────────────────────────────────────────────────────────────────────────────────────────────
const { generateSettlementPipeline } = await import('../../../../../../src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await import('../../../../../../src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await import('../../../../../../src/store/configSlice.js');
const { censusPlan, configOf } = await import('../../../../../../tests/components/pageCensusWalk.shared.mjs');
const { deriveViability } = await import('../../../../../../src/domain/display/dossierViewModel.js');
const { tradeProfilePoolKey } = await import('../../../../../../src/domain/display/stateProse/economyStateProse.js');
const HIA = await import('../../../../../../src/domain/facts/houseInputAtHand.js');
const { needListOf } = await import('../../../../../../src/domain/facts/needNotBroughtIn.js');
const { projectionAgreementFindings } = await import('../../../../../../src/generators/generationCoherence.js');
const { importsBroughtAtBirth } = await import('../../../../../../src/generators/resourceGenerator.js');
const { deriveTradeLinks } = await import('../../../../../../src/domain/region/tradeLinks.js');
const { str } = await import('../../../../../../src/domain/coherence/recordBattery.js');
const { RESOURCE_DATA } = await import('../../../../../../src/data/goods/identity.js');
await loadGenerationLawPayloads();

// readerBattery.js :: GAP_FILLER and recordHoldsGood (module-private), copied for the measure only
const GAP_FILLER = new Set(['from', 'with', 'water', 'that', 'this', 'their', 'ore', 'access']);
function recordHoldsGood(s, good) {
  const es = s?.economicState || {};
  const depleted = new Set(Array.isArray(s?.config?.nearbyResourcesDepleted) ? s.config.nearbyResourcesDepleted : []);
  const nearby = (Array.isArray(s?.config?.nearbyResources) ? s.config.nearbyResources : []).filter((k) => !depleted.has(k));
  const food = es.foodSecurity?.foodRecord || {};
  const held = [...(es.localProduction || []), ...(es.primaryImports || []), ...(es.primaryExports || []), ...nearby, ...(food.foodSources || [])]
    .map((x) => str(x).toLowerCase().replace(/\bprecious stones?\b/g, 'gems').replace(/[_/()\-,.]+/g, ' '));
  const words = held.join(' ').split(/\s+/).filter(Boolean).map((w) => w.replace(/s$/, ''));
  const wanted = good.toLowerCase().replace(/[_/()\-,.]+/g, ' ').split(/\s+/).filter((w) => w.length >= 4 && !GAP_FILLER.has(w)).map((w) => w.replace(/s$/, ''));
  if (wanted.some((w) => words.includes(w))) return true;
  return /\b(?:grain|flour)\b/.test(good.toLowerCase()) && Number(food.normalImportPct) > 0;
}
const COMMODITIES = [...new Set(Object.values(RESOURCE_DATA).flatMap((r) => r?.commodities || []).map((c) => String(c).replace(/_/g, ' ')))].sort();

const written = (imports) => {
  const outList = [];
  for (const e of imports) {
    const ks = goodsOfListName(String(e));
    if (!ks || !ks.length) { if (!outList.includes(e)) outList.push(e); continue; }
    for (const k of ks) if (!outList.includes(nameOf(k))) outList.push(nameOf(k));
  }
  return outList;
};
const J = (v) => JSON.stringify(v, (k, x) => (x instanceof Set ? [...x] : x instanceof Map ? [...x] : x));
/** reader -> fn(record, row) returning a JSON-able answer */
const READERS = [
  ['coherence/readerBattery.js :: recordHoldsGood (copied; asked for every commodity of the resource table)', (s) => COMMODITIES.filter((c) => recordHoldsGood(s, c))],
  ['display/dossierViewModel.js :: outlookFactsOf, pick (through `deriveViability`)', (s) => deriveViability(s)],
  ['display/stateProse/economyStateProse.js :: tradeProfilePoolKey', (s) => tradeProfilePoolKey(s.economicState)],
  ['facts/houseInputAtHand.js :: importsBring (through `housesWantingTradeInput`)', (s) => HIA.housesWantingTradeInput(s)],
  ['facts/houseInputAtHand.js :: inputAtHandCore (through `housesShortOf`)', (s) => HIA.housesShortOf(s)],
  ['facts/houseInputAtHand.js :: spentGroundReading (through `housesOnSpentGround`)', (s) => HIA.housesOnSpentGround(s)],
  ['facts/needNotBroughtIn.js :: stockHad, needListOf', (s) => needListOf(s)],
  ['generators/generationCoherence.js :: projectionAgreementFindings', (s) => projectionAgreementFindings(s)],
  ['generators/resourceGenerator.js :: importsBroughtAtBirth', (s, row) => importsBroughtAtBirth(s, row.seed)],
  ['region/tradeLinks.js :: deriveTradeLinks (the town as its own neighbour, so its imports are read on both sides)', (s) => deriveTradeLinks(s.economicState?.primaryExports || [], s.economicState?.primaryImports || [], { name: 'n', relationshipType: 'trade_partner', primaryExports: s.economicState?.primaryExports || [], primaryImports: s.economicState?.primaryImports || [], dynamics: { economyMode: 'dependent' } })],
];
const stats = READERS.map(() => ({ moved: 0, order: 0, errors: 0, ex: [] }));
let n = 0; let rewritten = 0;
for (const row of censusPlan('r2')) {
  if (n >= limit) break;
  const R = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  n += 1;
  const imp = (R.economicState?.primaryImports || []).map(String);
  const wImp = written(imp);
  if (J(imp) === J(wImp)) continue;
  rewritten += 1;
  const W = structuredClone(R); W.economicState.primaryImports = wImp;
  READERS.forEach(([, fn], i) => {
    let a; let b;
    try { a = J(fn(structuredClone(R), row)); b = J(fn(structuredClone(W), row)); } catch (e) { stats[i].errors += 1; if (stats[i].ex.length < 3) stats[i].ex.push(`${row.seed}: THREW ${String(e?.message || e).slice(0, 120)}`); return; }
    const sorted = (x) => { const v = JSON.parse(x); return Array.isArray(v) ? J(v.map((e) => J(e)).sort()) : x; };
    if (a !== b && sorted(a) === sorted(b)) { stats[i].order += 1; return; }
    if (a !== b) { stats[i].moved += 1; if (stats[i].ex.length < 4) stats[i].ex.push(`${row.seed}: today ${a.slice(0, 260)} | written ${b.slice(0, 260)} (imports today ${J(imp).slice(0, 200)}; written ${J(wImp).slice(0, 200)})`); }
  });
}
lines.push('## PART B: BY EXECUTION OVER THE CORPUS, EACH BIRTH BESIDE ITS WRITTEN COPY', '',
  `Births: ${n}. Births whose import list changes when written by printed names: ${rewritten}.`, '',
  '| Reader | Towns whose answer moves | Towns where it moves in order alone | Threw | Examples (today \\| written) |', '|---|---|---|---|---|',
  ...READERS.map(([r], i) => `| ${r} | ${stats[i].moved} | ${stats[i].order} | ${stats[i].errors} | ${stats[i].ex.map((x) => x.replace(/\|/g, '\\|')).join('<br>') || 'none'} |`), '');
writeFileSync(out, lines.join('\n'));
console.log(`u4-readers: ${n} births, ${rewritten} rewritten -> ${out}`);
