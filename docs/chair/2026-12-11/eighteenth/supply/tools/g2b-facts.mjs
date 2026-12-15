#!/usr/bin/env node
/**
 * g2b-facts.mjs (SUPPLY 2, G2b; changes nothing under src or tests).
 * Run from the repository root: node docs/chair/2026-12-11/eighteenth/supply/tools/g2b-facts.mjs <ids.txt> <out.txt>
 * For each catalogue id (one a line of <ids.txt>): its names, descriptions, livesOn and route by tier (the catalogue),
 * and every row of today's tables that names it, each marked EXACT (the row names the house exactly or by its id)
 * or LIKENESS (a keyword, fragment or pattern of its name: the twelfth law's class).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { SUPPLY_CHAIN_NEEDS, TRADE_DEPENDENCY_NEEDS, INDUSTRY_WATER_NEEDS, RESOURCE_CHAINS, INSTITUTION_FINISHED_GOODS_DEMAND } from '../../../../../../src/data/goods/chains.js';
import { HOUSE_TRADE_INPUT, HOUSE_NEED_INPUT } from '../../../../../../src/data/crisisDependence.js';
import { MATERIAL_OF, RUNS_ON_BOUGHT } from '../../../../../../src/domain/facts/houseKinds.js';
import { FINISHING_TRADES } from '../../../../../../src/domain/facts/houseInputAtHand.js';
import { institutionalCatalog, INSTITUTION_FAMILIES, INSTITUTION_TIERS, catalogIdForName } from '../../../../../../src/data/institutionalCatalog.js';
import { institutionMatchesGate, deriveInstitutionalServices, processorPatternIdSet } from '../../../../../../src/generators/computeActiveChains.js';

const [idsFile, out] = process.argv.slice(2);
const SRC = readFileSync(new URL('../../../../../../src/generators/computeActiveChains.js', import.meta.url), 'utf8');
function literal(decl, fam) {
  const at = SRC.indexOf(decl); if (at < 0) throw new Error(`not found: ${decl}`);
  const open = SRC.indexOf('{', at); let depth = 0, end = open;
  for (let i = open; i < SRC.length; i++) { if (SRC[i] === '{') depth++; else if (SRC[i] === '}') { depth--; if (depth === 0) { end = i; break; } } }
  return Function('FINE_ARMS_MAKERS', `return (${SRC.slice(open, end + 1)});`)(fam);
}
const FAM = ['blacksmiths (', 'metalworker'];
const GATES = [literal('const GOOD_WORKING_HOUSES = Object.freeze(', FAM), literal('const CHAIN_OUTPUT_INST_GATES = ', FAM)];
const RGATES = literal('const RESOURCE_GOOD_INST_GATES = ', FAM);

// the catalogue rows of each id, by tier
const rowsOf = new Map();
for (const tier of INSTITUTION_TIERS) for (const [shelf, rows] of Object.entries(institutionalCatalog[tier])) for (const [name, row] of Object.entries(rows)) {
  const id = catalogIdForName(name); if (!rowsOf.has(id)) rowsOf.set(id, []);
  rowsOf.get(id).push({ tier, shelf, name, desc: row.desc, livesOn: row.livesOn, route: row.tradeRouteRequired, tags: row.tags });
}
const famOf = new Map();
INSTITUTION_FAMILIES.forEach((f, i) => { for (const t of Object.keys(f.at)) { const id = catalogIdForName(f.at[t].name || f.shared?.name); if (id && !famOf.has(id)) famOf.set(id, `${i}:${f.shared?.name || f.at[t].name}`); } });
const lines = [];
for (const [fam, need] of Object.entries(SUPPLY_CHAIN_NEEDS)) for (const c of need.chains) lines.push({ fam, c, names: [...new Set([...(c.processingInstitutions || []), ...Object.values(c.processingInstitutionsByResource || {}).flat()])] });

const ids = readFileSync(idsFile, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const outL = [];
for (const id of ids) {
  const rows = rowsOf.get(id) || [];
  const names = [...new Set(rows.map((r) => r.name))];
  const lower = new Set(names.map((n) => n.toLowerCase()));
  outL.push(`## ${id}  [family ${famOf.get(id) || '?'}]`);
  for (const r of rows) outL.push(`  CAT ${r.tier} "${r.name}": ${r.desc || ''}${r.livesOn ? ` [livesOn ${r.livesOn}]` : ''}${r.route ? ` [route ${r.route}]` : ''}`);
  for (const n of names) {
    const t = TRADE_DEPENDENCY_NEEDS[n]; if (t) outL.push(`  EXACT TRADE_DEPENDENCY_NEEDS["${n}"]: label "${t.label}", resources ${(t.resources || []).join(',')}, detail "${t.detail || ''}", svcs ${(t.svcs || []).join(',')}`);
    for (const [k, w] of Object.entries(INDUSTRY_WATER_NEEDS)) if ((w.names || [k]).includes(n)) outL.push(`  EXACT INDUSTRY_WATER_NEEDS["${k}"]: water, alternatives ${(w.alternatives || []).join(',')}`);
    for (const [k, rc] of Object.entries(RESOURCE_CHAINS)) if ((rc.processingInstitutions || []).includes(n)) outL.push(`  EXACT RESOURCE_CHAINS.${k} (one of ${rc.processingInstitutions.length}): raw ${rc.rawResource}; intermediate ${(rc.intermediateGoods || []).join(',')}; final ${(rc.finalProducts || []).join(',')}`);
  }
  for (const [n, tab] of [['HOUSE_TRADE_INPUT', HOUSE_TRADE_INPUT], ['HOUSE_NEED_INPUT', HOUSE_NEED_INPUT], ['MATERIAL_OF', MATERIAL_OF], ['RUNS_ON_BOUGHT', RUNS_ON_BOUGHT]]) if (tab[id]) outL.push(`  EXACT ${n}.${id}: ${JSON.stringify(tab[id])}`);
  for (const [k, v] of Object.entries(FINISHING_TRADES)) { if (lower.has(k)) outL.push(`  EXACT FINISHING_TRADES["${k}"]: ${v.join(',')}`); else if (names.some((n) => v.some((f) => n.toLowerCase().includes(f)))) outL.push(`  LIKENESS FINISHING_TRADES["${k}"] by fragment`); }
  for (const [cat, rec] of Object.entries(INSTITUTION_FINISHED_GOODS_DEMAND)) for (const side of ['consumers', 'suppliers']) for (const f of Object.keys(rec[side] || {})) {
    const ex = lower.has(f.toLowerCase()); const lk = names.some((n) => n.toLowerCase().includes(f.toLowerCase()));
    if (ex || lk) outL.push(`  ${ex ? 'EXACT' : 'LIKENESS'} FINISHED_GOODS_DEMAND.${cat}.${side}["${f}"]: imports ${JSON.stringify(rec.importLabel || rec.imports || rec.label || '')}`);
  }
  for (const L of lines) {
    const ex = L.names.filter((n) => catalogIdForName(n) === id);
    const pat = L.names.filter((n) => catalogIdForName(n) !== id && processorPatternIdSet(n).has(id));
    if (!ex.length && !pat.length) continue;
    const c = L.c;
    outL.push(`  ${ex.length ? 'EXACT' : 'LIKENESS'} line ${L.fam}.${c.id} ("${(ex.length ? ex : pat).join('|')}", one of ${L.names.length}): ground ${c.resource}; raw ${(c.rawInputs || []).join(',')}; mid ${(c.intermediateGoods || []).join(',')}; out ${(c.outputs || []).join(',')}${c.resourceSubstitutes ? `; subs ${c.resourceSubstitutes.join(',')}` : ''}`);
  }
  const inst = { name: names[0] || id, catalogId: id };
  const m = [];
  for (const nm of names) {
    const i2 = { name: nm, catalogId: id };
    for (const g of GATES) for (const [good, kws] of Object.entries(g)) if ([].concat(kws).some((kw) => institutionMatchesGate(i2, kw))) m.push(`gate:${good}`);
    for (const [res, goods] of Object.entries(RGATES)) for (const [good, kw] of Object.entries(goods)) if (institutionMatchesGate(i2, kw)) m.push(`gate:${res}.${good}`);
    for (const s of deriveInstitutionalServices([i2])) m.push(`service:${s.output}`);
  }
  void inst;
  if (m.length) outL.push(`  LIKENESS makes: ${[...new Set(m)].join('; ')}`);
}
writeFileSync(out, outL.join('\n') + '\n');
console.log(`g2b-facts: ${ids.length} ids -> ${out}`);
