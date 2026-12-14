#!/usr/bin/env node
/**
 * b-towns.mjs (FLOWS MEASURE 1, parts A5 (its measure), B1, B2, B3, B4; a reader's tool, it changes nothing under src or tests).
 *
 * Run from the repository root, on the file birth-corpus.mjs writes:
 *   node docs/chair/2026-12-11/eighteenth/flows-measure/tools/b-towns.mjs <corpus.json> <out.json>
 *
 * Every count is given a tier at a time and in all, over the census's 720; the look's two towns are given alone.
 * NAMES ARE COMPARED EXACTLY (case aside, a trailing bracket struck: "Raw wool (transit)" is "raw wool"): where a law can
 * only be tested by a good's name meeting another list's name, the count says so ("by name"), because the record keeps no
 * other link. A line is SOUND when its state is running, operational or entrepot; otherwise it is troubled.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { SUPPLY_CHAIN_NEEDS, TRADE_DEPENDENCY_NEEDS, INSTITUTION_FINISHED_GOODS_DEMAND } from '../../../../../../src/data/goods/chains.js';
import { resourceShortageImport } from '../../../../../../src/domain/resourceSemantics.js';
import { RESOURCE_DATA } from '../../../../../../src/data/goods/identity.js';

const [inFile, outFile] = process.argv.slice(2);
if (!inFile || !outFile) { console.error('usage: b-towns.mjs <corpus.json> <out.json>'); process.exit(2); }
const towns = JSON.parse(readFileSync(inFile, 'utf8'));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const TABLE = new Map(); for (const n of Object.values(SUPPLY_CHAIN_NEEDS)) for (const c of n.chains) TABLE.set(c.id, c);
const SOUND = new Set(['running', 'operational', 'entrepot']);
const norm = (s) => String(s || '').toLowerCase().replace(/\s*\([^)]*\)\s*$/g, '').replace(/\s*\([^)]*\)\s*$/g, '').trim();
const UPSTREAM_IMPORT_LABELS = { iron: 'Iron ore', fuel: 'Charcoal and fuel', grain: 'Grain and malt', livestock: 'Raw hides and animal products', textiles: 'Raw cloth', clay: 'Clay and raw materials', food_processing: 'Preserved provisions', smelting: 'Refined iron and metalwork', warehouse_logistics: 'Warehousing and logistics services', cartography: 'Route maps and intelligence', hunting: 'Raw furs and pelts', precious_metals_mining: 'Precious metals and bullion', stone: 'Cut stone and masonry' }; // computeActiveChains.js L953-967, word for word
const TIER_RULE_IMPORTS = new Set(['bulk grain and foodstuffs', 'luxury textiles and exotic goods', 'bulk raw materials and agricultural goods']); // L977-987
const CHAIN_DEPS = { brewing: ['grain'], food_processing: ['grain'], animal_husbandry: ['livestock', 'forage'], smelting: ['fuel', 'timber'], weapons_armor: ['iron', 'smelting'], ceramics_brick: ['fuel', 'reed_marsh'], textile_finishing: ['textiles'], leather_goods: ['leather', 'livestock', 'hunting'], bowyer_fletcher: ['timber'], shipbuilding: ['timber'], coastal_shipbuilding: ['timber'], beekeeping_wax: ['forage'], precious_metals_mining: ['fuel'], caravan_trade: ['animal_husbandry', 'grain'] };

/** A counter a tier at a time and in all, with up to three examples. */
function counter() { return { all: 0, byTier: Object.fromEntries(TIERS.map((t) => [t, 0])), ex: [] }; }
function hit(c, town, example) { c.all++; c.byTier[town.size]++; if (c.ex.length < 3 && example) c.ex.push(`${town.seed}: ${example}`); }

const R = { towns: { all: 0, byTier: Object.fromEntries(TIERS.map((t) => [t, 0])) }, B1: {}, B2: {}, A5: {}, B3: {}, B4: {}, look: {} };
const B1 = { lines: counter(), states: {}, troubled: counter(), causes: {}, noCause: counter(), sentenceOnly: counter(), firstCauseHidesSecond: counter() };
const GOOD_NEEDS = new Set(['food_security', 'raw_extraction', 'manufacturing', 'trade_entrepot']);
const FGD_LABELS = new Set(Object.values(INSTITUTION_FINISHED_GOODS_DEMAND).flatMap((r) => r.importLabels || []).map((x) => String(x).toLowerCase()));
const L = { '1feeder': counter(), '1need': counter(), '1needAbstract': counter(), '2goods': counter(), '2goodsItems': counter(), '2servicesItems': counter(), imp: {}, 1: counter(), '1byName': counter(), '1byNameItems': counter(), 2: counter(), '2items': counter(), 3: counter(), '3items': counter(), '3rule': counter(), 4: counter(), '4items': counter(), '4service': counter(), 5: counter(), 6: counter(), '6noOut': counter(), '6noIn': counter() };
const A5 = { unmarkedBelowTroubled: counter(), chainDepsOperationalBelowImpaired: counter(), chainDepsVulnerableOnlyNoted: counter() };
const B3 = { groundIn2: counter(), groundIn3: counter(), groundIn4plus: counter(), houseIn2: counter(), houseIn3: counter(), houseIn4plus: counter(), houseTwoNeeds: counter() };
const B4 = { substitute: counter(), magic: counter(), boughtForMissing: counter(), externalMill: counter(), twoSameWork: counter(), oneHouse: counter() };
const add = (o, k, town) => { o[k] ??= counter(); hit(o[k], town); };

function analyse(town, sink) {
  const ac = town.econ.activeChains; const ids = new Set(ac.map((c) => c.chainId));
  const imports = town.econ.primaryImports.map(norm); const exports = town.econ.primaryExports.map(norm);
  const impSet = new Set(imports); const expSet = new Set(exports);
  const grounds = new Set(town.nearby); const local = new Set(town.econ.localProduction.map(norm));
  const groundGoods = new Set(town.nearby.flatMap((g) => [...(RESOURCE_DATA[g]?.tradeGoods || []), ...(RESOURCE_DATA[g]?.commodities || [])]).map(norm));
  const lineOuts = new Set(ac.flatMap((c) => c.outputs || []).map(norm));
  const lineTakes = new Set(ac.flatMap((c) => TABLE.get(c.chainId)?.rawInputs || []).map(norm));
  // B1
  hit(sink.B1.lines, town); sink.B1.lines.all += ac.length - 1; sink.B1.lines.byTier[town.size] += ac.length - 1;
  for (const c of ac) {
    sink.B1.states[c.status] = (sink.B1.states[c.status] || 0) + 1;
    if (SOUND.has(c.status)) continue;
    hit(sink.B1.troubled, town);
    const causes = [];
    if (c.resourceInputCondition === 'depleted') causes.push('spent ground');
    if (c.substituteActive) causes.push('substitute ground');
    if (c.dependency) causes.push(`trade need (${c.dependency.severity})`);
    if ((c.upstreamMissing || []).length) causes.push('feeder missing');
    if ((c.upstreamWeak || []).length) causes.push('feeder troubled');
    if (c.magicNote) causes.push('magic');
    for (const k of causes) add(sink.B1.causes, k, town);
    if (!causes.length) { if (c.upstreamNote) hit(sink.B1.sentenceOnly, town, `${c.chainId} ${c.status}: "${c.upstreamNote}"`); else hit(sink.B1.noCause, town, `${c.chainId} ${c.status}`); }
    // a first cause that hid a missing feeder (the row keeps one cause; the feeders' list says more)
    const missingNow = (c.upstreamChains || []).filter((u) => !ids.has(u));
    if (missingNow.length && !(c.upstreamMissing || []).length) hit(sink.B1.firstCauseHidesSecond, town, `${c.chainId} ${c.status} (${causes.join(', ') || 'no field'}), feeder ${missingNow.join(', ')} absent and unrecorded`);
  }
  // A5: a fed line left sound below a troubled feeder (the table's lists), and the code table's own reach
  for (const c of ac) {
    const ups = (c.upstreamChains || []).map((u) => ac.find((x) => x.chainId === u)).filter(Boolean);
    if (SOUND.has(c.status) && ups.some((u) => u.status === 'impaired' || u.status === 'vulnerable')) hit(sink.A5.unmarkedBelowTroubled, town, `${c.chainId} ${c.status} below ${ups.filter((u) => !SOUND.has(u.status)).map((u) => `${u.chainId} ${u.status}`).join(', ')}`);
    const cd = (CHAIN_DEPS[c.chainId] || []).map((u) => ac.find((x) => x.chainId === u)).filter(Boolean);
    if (c.status === 'operational' && cd.some((u) => u.status === 'impaired')) hit(sink.A5.chainDepsOperationalBelowImpaired, town, `${c.chainId} operational below ${cd.filter((u) => u.status === 'impaired').map((u) => u.chainId).join(', ')}`);
    if (SOUND.has(c.status) && cd.some((u) => u.status === 'vulnerable')) hit(sink.A5.chainDepsVulnerableOnlyNoted, town, `${c.chainId} ${c.status} below vulnerable ${cd.filter((u) => u.status === 'vulnerable').map((u) => u.chainId).join(', ')}`);
  }
  // B2 law 1: what a line takes has a source. (a) by the engine's own links: each feeder stands or its import label is
  // on the list; each line's trade need is on the import list or a ground answers it. (b) by name: each raw input
  // of the table meets a ground's good, another standing line's output, the local production or the import list.
  let breach1 = null, breach1n = null, n1 = 0;
  for (const c of ac) {
    for (const u of c.upstreamChains || []) if (!ids.has(u) && !impSet.has(norm(UPSTREAM_IMPORT_LABELS[u]))) { const e = `${c.chainId}: feeder ${u} absent, "${UPSTREAM_IMPORT_LABELS[u]}" not imported`; breach1 ??= e; hit(sink.L['1feeder'], town, e); }
    if (c.dependency) { const good = norm(String(c.dependency.resource || '').split(/\s*[+/]\s*/)[0]); if (good && !impSet.has(good) && !imports.some((i) => i.startsWith(good))) { const e = `${c.chainId}: its house ${c.dependency.institution} needs ${c.dependency.resource}, not imported`; breach1 ??= e; const abstract = /ley line|trade access|arcane energy|planar energy|divine favor|spiritual energy/i.test(c.dependency.resource); hit(sink.L[abstract ? '1needAbstract' : '1need'], town, e); } }
    for (const r of TABLE.get(c.chainId)?.rawInputs || []) {
      const g = norm(r); const own = (c.outputs || []).map(norm);
      if (!groundGoods.has(g) && !(lineOuts.has(g) && !own.includes(g)) && !local.has(g) && !impSet.has(g)) { n1++; breach1n ??= `${c.chainId}: "${r}" meets no ground, line, local good or import`; }
    }
  }
  if (breach1) hit(sink.L[1], town, breach1);
  if (n1) { hit(sink.L['1byName'], town, breach1n); sink.L['1byNameItems'].all += n1; sink.L['1byNameItems'].byTier[town.size] += n1; }
  // law 2: every printed output has an end: the export list, a standing line that takes it (by name), or the local production
  let n2 = 0, ex2 = null;
  let n2g = 0, ex2g = null;
  for (const c of ac) for (const o of c.outputs || []) { const g = norm(o); if (!expSet.has(g) && !exports.some((e) => e.startsWith(g)) && !lineTakes.has(g) && !local.has(g)) { n2++; ex2 ??= `${c.chainId}: "${o}" has no end`; if (GOOD_NEEDS.has(c.needKey)) { n2g++; ex2g ??= `${c.chainId}: "${o}" has no end`; } } }
  if (n2) { hit(sink.L[2], town, ex2); sink.L['2items'].all += n2; sink.L['2items'].byTier[town.size] += n2; }
  if (n2g) { hit(sink.L['2goods'], town, ex2g); sink.L['2goodsItems'].all += n2g; sink.L['2goodsItems'].byTier[town.size] += n2g; }
  sink.L['2servicesItems'].all += n2 - n2g; sink.L['2servicesItems'].byTier[town.size] += n2 - n2g;
  // law 3: every import is claimed by a line or a house's need (tier and necessity rules apart)
  const claimed = new Set();
  for (const c of ac) { for (const u of c.upstreamMissing || []) claimed.add(norm(UPSTREAM_IMPORT_LABELS[u])); if (c.dependency) claimed.add(norm(String(c.dependency.resource).split(/\s*[+/]\s*/)[0])); }
  for (const d of town.econ.tradeDependencies) claimed.add(norm(String(d.resource).split(/\s*[+/]\s*/)[0]));
  const rule = new Set([...TIER_RULE_IMPORTS, ...town.econ.necessityImports.map(norm)]);
  let n3 = 0, n3r = 0, ex3 = null;
  const lineClaim = new Set(); for (const c of ac) { for (const u of c.upstreamMissing || []) lineClaim.add(norm(UPSTREAM_IMPORT_LABELS[u])); if (c.dependency) lineClaim.add(norm(String(c.dependency.resource).split(/\s*[+/]\s*/)[0])); }
  const spent = new Set(town.depleted.map((d) => String(resourceShortageImport(d) || '').toLowerCase()).filter(Boolean));
  for (const i of town.econ.primaryImports) {
    const g = norm(i); const low = String(i).toLowerCase();
    const kind = lineClaim.has(g) ? 'a line (feeder or its house)' : claimed.has(g) ? 'a house need off any line' : FGD_LABELS.has(low) ? 'a house kind uses it up' : TIER_RULE_IMPORTS.has(g) ? 'tier rule' : town.econ.necessityImports.map(norm).includes(g) ? 'necessity' : spent.has(low) ? 'spent ground' : 'unclaimed';
    sink.L.imp[kind] ??= counter(); hit(sink.L.imp[kind], town, i);
    if (claimed.has(g) || FGD_LABELS.has(low) || spent.has(low)) continue; if (rule.has(g)) { n3r++; continue; } n3++; ex3 ??= `"${i}" claimed by no line or house`;
  }
  if (n3) { hit(sink.L[3], town, ex3); sink.L['3items'].all += n3; sink.L['3items'].byTier[town.size] += n3; }
  sink.L['3rule'].all += n3r; sink.L['3rule'].byTier[town.size] += n3r;
  // law 4: every export is traced to a line's output or a ground's good (service exports counted apart)
  const services = new Set(town.econ.institutionalServices.map((s) => norm(s.exportLabel)));
  let n4 = 0, n4s = 0, ex4 = null;
  for (const e of town.econ.primaryExports) { const g = norm(e); if (services.has(g) || services.has(norm(e))) { n4s++; continue; } if (lineOuts.has(g) || groundGoods.has(g)) continue; n4++; ex4 ??= `"${e}" traced to no line or ground`; }
  if (n4) { hit(sink.L[4], town, ex4); sink.L['4items'].all += n4; sink.L['4items'].byTier[town.size] += n4; }
  sink.L['4service'].all += n4s; sink.L['4service'].byTier[town.size] += n4s;
  // law 5: every ground is worked by a line, sold raw, or said on Resources to be unworked
  const ex = town.resourceAnalysis.exploitation || {};
  const unworked = new Set([...(ex.unexploited || []), ...(ex.partiallyExploited || [])].map((e) => norm(e.rawResource)));
  let ex5 = null;
  for (const g of grounds) {
    const worked = ac.some((c) => c.resourceInputKey === g || c.resourceKey === g && c.resourceDepleted);
    const soldRaw = (RESOURCE_DATA[g]?.tradeGoods || []).some((t) => expSet.has(norm(t)) || exports.some((e) => e.startsWith(norm(t))));
    const said = (RESOURCE_DATA[g]?.commodities || []).some((t) => unworked.has(norm(t)));
    if (!worked && !soldRaw && !said) ex5 ??= `${g}: not worked, not sold, not said unworked`;
  }
  if (ex5) hit(sink.L[5], town, ex5);
  // law 6: every card has something going in and something going out
  let ex6 = null; let noOut = 0, noIn = 0;
  for (const c of ac) {
    const out = (c.outputs || []).length > 0; const inn = !!c.resourceInputKey || (c.upstreamChains || []).length > 0 || !!c.dependency;
    if (!out) noOut++; if (!inn) noIn++;
    if (!out || !inn) ex6 ??= `${c.chainId}: ${!out ? 'no output' : ''}${!out && !inn ? ', ' : ''}${!inn ? 'nothing going in' : ''}`;
  }
  if (ex6) hit(sink.L[6], town, ex6);
  sink.L['6noOut'].all += noOut; sink.L['6noOut'].byTier[town.size] += noOut; sink.L['6noIn'].all += noIn; sink.L['6noIn'].byTier[town.size] += noIn;
  // B3: shared sources and many needs
  const groundUse = {}; for (const c of ac) if (c.resourceInputKey) groundUse[c.resourceInputKey] = (groundUse[c.resourceInputKey] || 0) + 1;
  const houseUse = {}; for (const c of ac) for (const h of c.processingInstitutions || []) houseUse[h] = (houseUse[h] || 0) + 1;
  const ng = Object.values(groundUse); const nh = Object.values(houseUse);
  for (const [arr, k] of [[ng, 'ground'], [nh, 'house']]) {
    const two = arr.filter((x) => x === 2).length, three = arr.filter((x) => x === 3).length, four = arr.filter((x) => x >= 4).length;
    sink.B3[`${k}In2`].all += two; sink.B3[`${k}In2`].byTier[town.size] += two;
    sink.B3[`${k}In3`].all += three; sink.B3[`${k}In3`].byTier[town.size] += three;
    sink.B3[`${k}In4plus`].all += four; sink.B3[`${k}In4plus`].byTier[town.size] += four;
  }
  const twoNeeds = town.institutions.filter((i) => { const tdn = TRADE_DEPENDENCY_NEEDS[i.name]; return tdn && String(tdn.label).split(/\s*\+\s*/).length >= 2; }).length;
  sink.B3.houseTwoNeeds.all += twoNeeds; sink.B3.houseTwoNeeds.byTier[town.size] += twoNeeds;
  // B4: stand-ins in use
  for (const c of ac) {
    if (c.substituteActive) hit(sink.B4.substitute, town, `${c.chainId} on ${c.resourceInputKey} for ${c.resourceKey}`);
    if (c.magicNote) hit(sink.B4.magic, town, `${c.chainId}: ${c.magicNote}`);
    if ((c.upstreamMissing || []).length) hit(sink.B4.boughtForMissing, town, `${c.chainId} buys for ${c.upstreamMissing.join(', ')}`);
    if (c.externalMillNote) hit(sink.B4.externalMill, town, `${c.chainId}`);
    const m = (c.processingInstitutions || []).length;
    if (m >= 2) hit(sink.B4.twoSameWork, town); else if (m === 1) hit(sink.B4.oneHouse, town, `${c.chainId} on ${c.processingInstitutions[0]}`);
  }
}

function sinkOf() { return { B1: JSON.parse(JSON.stringify(B1)), L: JSON.parse(JSON.stringify(L)), A5: JSON.parse(JSON.stringify(A5)), B3: JSON.parse(JSON.stringify(B3)), B4: JSON.parse(JSON.stringify(B4)) }; }
const census = sinkOf(); const look = {};
for (const town of towns) {
  if (town.look) { look[town.seed] = sinkOf(); analyse(town, look[town.seed]); continue; }
  R.towns.all++; R.towns.byTier[town.size]++;
  analyse(town, census);
}
writeFileSync(outFile, JSON.stringify({ towns: R.towns, census, look }, null, 1));
const brief = (c) => `${c.all} [${TIERS.map((t) => c.byTier[t]).join('/')}]`;
console.log('towns', brief(R.towns));
console.log('B1 lines', brief(census.B1.lines), 'troubled', brief(census.B1.troubled), 'states', JSON.stringify(census.B1.states));
console.log('B1 causes', Object.entries(census.B1.causes).map(([k, v]) => `${k} ${brief(v)}`).join('; '));
console.log('B1 sentence only', brief(census.B1.sentenceOnly), '| no cause', brief(census.B1.noCause), '| first cause hides a missing feeder', brief(census.B1.firstCauseHidesSecond));
for (const [k, v] of Object.entries(census.L)) if (k !== 'imp') console.log(`law ${k}`, brief(v), v.ex.slice(0, 3).join(' || '));
for (const [k, v] of Object.entries(census.L.imp)) console.log(`import origin: ${k}`, brief(v), v.ex.slice(0, 3).join(' || '));
for (const [k, v] of Object.entries(census.A5)) console.log(`A5 ${k}`, brief(v), v.ex.slice(0, 2).join(' || '));
for (const [k, v] of Object.entries(census.B3)) console.log(`B3 ${k}`, brief(v));
for (const [k, v] of Object.entries(census.B4)) console.log(`B4 ${k}`, brief(v), v.ex.slice(0, 1).join(''));
for (const [seed, s] of Object.entries(look)) console.log(`LOOK ${seed}`, JSON.stringify({ lines: s.B1.lines.all, states: s.B1.states, causes: Object.fromEntries(Object.entries(s.B1.causes).map(([k, v]) => [k, v.all])), sentenceOnly: s.B1.sentenceOnly.ex, laws: Object.fromEntries(Object.entries(s.L).map(([k, v]) => [k, v.all])), law1: s.L[1].ex, law2: s.L[2].ex, law3: s.L[3].ex, law4: s.L[4].ex, law5: s.L[5].ex, law6: s.L[6].ex }));
