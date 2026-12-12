#!/usr/bin/env node
/**
 * a2-houses.mjs (FLOWS MEASURE 1, part A2; a reader's tool, it changes nothing under src or tests).
 *
 * Run from the repository root:
 *   node docs/chair/2026-12-11/eighteenth/flows-measure/tools/a2-houses.mjs <houses.tsv> <recipes-whole.json>
 *
 * For each house a line of SUPPLY_CHAIN_NEEDS names (its houses' lists, the by-ground lists included), it gathers what the
 * engine's tables say of it, keyed by THAT house (by its exact name or its catalogue id), never by matching a good's name
 * to another table's good:
 *   NEEDS    TRADE_DEPENDENCY_NEEDS (name), INDUSTRY_WATER_NEEDS (name), RESOURCE_CHAINS (a chain whose processors name it:
 *            its raw resource), crisisDependence.js HOUSE_TRADE_INPUT and HOUSE_NEED_INPUT (id), houseKinds.js MATERIAL_OF and
 *            RUNS_ON_BOUGHT (id), INSTITUTION_FINISHED_GOODS_DEMAND consumers (a fragment of its lowercased name).
 *   MAKES    the export gates of computeActiveChains.js (GOOD_WORKING_HOUSES, CHAIN_OUTPUT_INST_GATES,
 *            RESOURCE_GOOD_INST_GATES: the goods whose gate keyword the house answers through the engine's own
 *            institutionMatchesGate), a line's outputs where it is the line's only house, a RESOURCE_CHAINS chain's products
 *            where it is the chain's only processor, INSTITUTION_FINISHED_GOODS_DEMAND suppliers (a fragment of its name),
 *            and the service deriveInstitutionalServices gives a roster of that house alone.
 *   SAME     FINISHING_TRADES (houseInputAtHand.js): the trades that do the same finishing work.
 * A RECIPE IS WHOLE where at least one need and at least one thing made are keyed to the house; IN PART where one of the
 * two is; NOT AT ALL where neither is (the house is known only as one of a line's processors). The sources of a need are
 * those its own table gives (its grounds, the food record, the road); no source is inferred.
 * The three gate tables are module-private in computeActiveChains.js: they are read here from the source text at the
 * commit the tool runs on (each literal holds only strings, arrays and the fine-arms makers' list).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { SUPPLY_CHAIN_NEEDS, TRADE_DEPENDENCY_NEEDS, INDUSTRY_WATER_NEEDS, RESOURCE_CHAINS, INSTITUTION_FINISHED_GOODS_DEMAND } from '../../../../../../src/data/goods/chains.js';
import { HOUSE_TRADE_INPUT, HOUSE_NEED_INPUT } from '../../../../../../src/data/crisisDependence.js';
import { MATERIAL_OF, RUNS_ON_BOUGHT } from '../../../../../../src/domain/facts/houseKinds.js';
import { CHAIN_INPUTS, FINISHING_TRADES } from '../../../../../../src/domain/facts/houseInputAtHand.js';
import { catalogIdForName } from '../../../../../../src/data/institutionalCatalog.js';
import { institutionMatchesGate, deriveInstitutionalServices } from '../../../../../../src/generators/computeActiveChains.js';

const [outTsv, outJson] = process.argv.slice(2);
if (!outTsv || !outJson) { console.error('usage: a2-houses.mjs <houses.tsv> <recipes-whole.json>'); process.exit(2); }

const SRC = readFileSync(new URL('../../../../../../src/generators/computeActiveChains.js', import.meta.url), 'utf8');
/** Read one module-private object literal of the source by its declaration. */
function literal(decl, fineArmsMakers) {
  const at = SRC.indexOf(decl); if (at < 0) throw new Error(`not found: ${decl}`);
  const open = SRC.indexOf('{', at); let depth = 0, end = open;
  for (let i = open; i < SRC.length; i++) { if (SRC[i] === '{') depth++; else if (SRC[i] === '}') { depth--; if (depth === 0) { end = i; break; } } }
   
  return Function('FINE_ARMS_MAKERS', `return (${SRC.slice(open, end + 1)});`)(fineArmsMakers);
}
const FINE_ARMS_MAKERS = ['blacksmiths (', 'metalworker'];
const GOOD_WORKING_HOUSES = literal('const GOOD_WORKING_HOUSES = Object.freeze(', FINE_ARMS_MAKERS);
const CHAIN_OUTPUT_INST_GATES = literal('const CHAIN_OUTPUT_INST_GATES = ', FINE_ARMS_MAKERS);
const RESOURCE_GOOD_INST_GATES = literal('const RESOURCE_GOOD_INST_GATES = ', FINE_ARMS_MAKERS);

// every house a line names, with the lines it stands in
const lineOf = new Map();
for (const need of Object.values(SUPPLY_CHAIN_NEEDS)) for (const c of need.chains) {
  const names = new Set([...(c.processingInstitutions || []), ...Object.values(c.processingInstitutionsByResource || {}).flat()]);
  for (const n of names) { if (!lineOf.has(n)) lineOf.set(n, []); lineOf.get(n).push(c); }
}
const gateGoods = (inst) => {
  const made = [];
  for (const [good, kws] of Object.entries(GOOD_WORKING_HOUSES)) if ([].concat(kws).some((kw) => institutionMatchesGate(inst, kw))) made.push({ good, from: 'GOOD_WORKING_HOUSES' });
  for (const [good, kws] of Object.entries(CHAIN_OUTPUT_INST_GATES)) if ([].concat(kws).some((kw) => institutionMatchesGate(inst, kw))) made.push({ good, from: 'CHAIN_OUTPUT_INST_GATES' });
  for (const [res, goods] of Object.entries(RESOURCE_GOOD_INST_GATES)) for (const [good, kw] of Object.entries(goods)) if (institutionMatchesGate(inst, kw)) made.push({ good, from: `RESOURCE_GOOD_INST_GATES.${res}` });
  return made;
};
const frag = (name, table) => Object.keys(table || {}).filter((f) => name.toLowerCase().includes(f.toLowerCase()));

const rows = []; const whole = []; const tally = { whole: 0, part: 0, none: 0, partNeedsOnly: 0, partMakesOnly: 0 };
for (const [name, lines] of [...lineOf.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const id = catalogIdForName(name) || null;
  const inst = { name, catalogId: id };
  const needs = [];
  const tdn = TRADE_DEPENDENCY_NEEDS[name];
  if (tdn) needs.push({ good: tdn.label, from: 'TRADE_DEPENDENCY_NEEDS', sources: { grounds: tdn.resources || [], road: true } });
  const water = INDUSTRY_WATER_NEEDS[name];
  if (water) needs.push({ good: 'water', from: 'INDUSTRY_WATER_NEEDS', sources: { alternatives: water.alternatives || [] } });
  for (const [key, rc] of Object.entries(RESOURCE_CHAINS)) if ((rc.processingInstitutions || []).includes(name)) needs.push({ good: rc.rawResource, from: `RESOURCE_CHAINS.${key}`, sources: { chainInput: CHAIN_INPUTS[key] || null } });
  for (const [t, table] of [['HOUSE_TRADE_INPUT', HOUSE_TRADE_INPUT], ['HOUSE_NEED_INPUT', HOUSE_NEED_INPUT], ['MATERIAL_OF', MATERIAL_OF]]) {
    const fam = id && table[id];
    if (fam && !needs.some((n) => n.family === fam)) needs.push({ good: CHAIN_INPUTS[fam]?.noun || fam, family: fam, from: t, sources: { chainInput: CHAIN_INPUTS[fam] || null } });
  }
  if (id && RUNS_ON_BOUGHT[id]) needs.push({ good: RUNS_ON_BOUGHT[id], from: 'RUNS_ON_BOUGHT', sources: { road: true } });
  for (const [cat, rec] of Object.entries(INSTITUTION_FINISHED_GOODS_DEMAND)) if (frag(name, rec.consumers).length) needs.push({ good: `${cat} finished goods`, from: `INSTITUTION_FINISHED_GOODS_DEMAND.${cat}`, sources: { suppliers: Object.keys(rec.suppliers), road: rec.importLabels } });
  const makes = gateGoods(inst);
  for (const c of lines) {
    const own = c.processingInstitutionsByResource ? Object.entries(c.processingInstitutionsByResource).filter(([, hs]) => hs.length === 1 && hs[0] === name).map(([g]) => g) : [];
    if ((c.processingInstitutions || []).length === 1 && c.processingInstitutions[0] === name) for (const o of c.outputs || []) makes.push({ good: o, from: `line ${c.id} (its only house)` });
    for (const g of own) for (const o of (c.outputsByResource || {})[g] || []) makes.push({ good: o, from: `line ${c.id} on ${g} (its only house)` });
  }
  for (const [key, rc] of Object.entries(RESOURCE_CHAINS)) if ((rc.processingInstitutions || []).length === 1 && rc.processingInstitutions[0] === name) for (const p of rc.finalProducts || []) makes.push({ good: p, from: `RESOURCE_CHAINS.${key} (its only processor)` });
  for (const [cat, rec] of Object.entries(INSTITUTION_FINISHED_GOODS_DEMAND)) if (frag(name, rec.suppliers).length) makes.push({ good: `${cat} finished goods`, from: `INSTITUTION_FINISHED_GOODS_DEMAND.${cat}` });
  const service = deriveInstitutionalServices([inst]).map((s) => s.output);
  for (const s of service) makes.push({ good: s, from: 'INSTITUTIONAL_SERVICE_MAP' });
  const same = Object.entries(FINISHING_TRADES).filter(([key, words]) => key === name.toLowerCase() || words.some((w) => name.toLowerCase().includes(w))).map(([key, words]) => `${key}: ${words.join('/')}`);
  const kind = needs.length && makes.length ? 'whole' : needs.length || makes.length ? 'in part' : 'not at all';
  if (kind === 'whole') { tally.whole++; whole.push({ house: name, catalogId: id, lines: lines.map((c) => c.id), needs, makes, sameWork: same }); }
  else if (kind === 'in part') { tally.part++; if (needs.length) tally.partNeedsOnly++; else tally.partMakesOnly++; }
  else tally.none++;
  rows.push([name, id || '', lines.map((c) => c.id).join('; '), kind, needs.map((n) => `${n.good} [${n.from}]`).join('; '), [...new Set(makes.map((m) => m.good))].join('; '), same.join(' | ')].join('\t'));
}
writeFileSync(outTsv, `${['house', 'catalogue id', 'lines it stands in', 'recipe from the tables', 'needs (table)', 'makes or serves', 'same work (FINISHING_TRADES)'].join('\t')}\n${rows.join('\n')}\n`);
writeFileSync(outJson, `${JSON.stringify({ _doc: 'FLOWS MEASURE 1, A2: the houses whose recipe is whole from the engine tables alone (needs and things made keyed to the house; sources as each need\'s own table gives them). Written by tools/a2-houses.mjs; never by hand.', houses: whole }, null, 1)}\n`);
const withId = rows.filter((r) => r.split('\t')[1]).length;
console.log(JSON.stringify({ houses: rows.length, withCatalogueId: withId, ...tally, tables: { GOOD_WORKING_HOUSES: Object.keys(GOOD_WORKING_HOUSES).length, CHAIN_OUTPUT_INST_GATES: Object.keys(CHAIN_OUTPUT_INST_GATES).length, RESOURCE_GOOD_INST_GATES: Object.keys(RESOURCE_GOOD_INST_GATES).length } }));
