#!/usr/bin/env node
/**
 * g0-universe.mjs (SUPPLY 1, G0 (3) the universe of houses; a reader's tool, it changes nothing under src or tests).
 *   node docs/chair/2026-12-11/eighteenth/supply/tools/g0-universe.mjs <universe.tsv>
 * Every house the catalogue can put in a town (src/data/institutionalCatalog.js :: institutionalCatalog, every tier, every
 * shelf; one row a distinct catalogue id, catalogIdForName), with its family (the registry entry of INSTITUTION_FAMILIES it
 * is a tier of), its tiers, its fabric mark, whether a line of SUPPLY_CHAIN_NEEDS names it (exactly, case aside), and what
 * the tables keyed by THAT house say it takes or makes, read as the measure's a2-houses.mjs reads them (by exact name or
 * catalogue id; gate keywords through the engine's own institutionMatchesGate). Then the lines' house names that are not a
 * catalogue name, each with the catalogue names that share its first twelve letters (the old prefix matcher).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { SUPPLY_CHAIN_NEEDS, TRADE_DEPENDENCY_NEEDS, INDUSTRY_WATER_NEEDS, RESOURCE_CHAINS, INSTITUTION_FINISHED_GOODS_DEMAND } from '../../../../../../src/data/goods/chains.js';
import { HOUSE_TRADE_INPUT, HOUSE_NEED_INPUT } from '../../../../../../src/data/crisisDependence.js';
import { MATERIAL_OF, RUNS_ON_BOUGHT } from '../../../../../../src/domain/facts/houseKinds.js';
import { FINISHING_TRADES } from '../../../../../../src/domain/facts/houseInputAtHand.js';
import { institutionalCatalog, INSTITUTION_FAMILIES, INSTITUTION_TIERS, catalogIdForName, isFabricRow } from '../../../../../../src/data/institutionalCatalog.js';
import { institutionMatchesGate, deriveInstitutionalServices, processorPatternIdSet } from '../../../../../../src/generators/computeActiveChains.js';

const out = process.argv[2];
if (!out) { console.error('usage: g0-universe.mjs <universe.tsv>'); process.exit(2); }
const SRC = readFileSync(new URL('../../../../../../src/generators/computeActiveChains.js', import.meta.url), 'utf8');
function literal(decl, fineArmsMakers) {
  const at = SRC.indexOf(decl); if (at < 0) throw new Error(`not found: ${decl}`);
  const open = SRC.indexOf('{', at); let depth = 0, end = open;
  for (let i = open; i < SRC.length; i++) { if (SRC[i] === '{') depth++; else if (SRC[i] === '}') { depth--; if (depth === 0) { end = i; break; } } }
  return Function('FINE_ARMS_MAKERS', `return (${SRC.slice(open, end + 1)});`)(fineArmsMakers);
}
const FAM = ['blacksmiths (', 'metalworker'];
const GATES = [literal('const GOOD_WORKING_HOUSES = Object.freeze(', FAM), literal('const CHAIN_OUTPUT_INST_GATES = ', FAM)];
const RGATES = literal('const RESOURCE_GOOD_INST_GATES = ', FAM);

// the universe: one row a catalogue id
const uni = new Map();
for (const tier of INSTITUTION_TIERS) for (const [shelf, rows] of Object.entries(institutionalCatalog[tier])) for (const name of Object.keys(rows)) {
  const id = catalogIdForName(name);
  if (!uni.has(id)) uni.set(id, { id, name, shelf, tiers: [], fabric: false, family: null });
  const u = uni.get(id); u.tiers.push(tier); if (isFabricRow(tier, name)) u.fabric = true;
}
INSTITUTION_FAMILIES.forEach((f, i) => { for (const tier of Object.keys(f.at)) { const name = f.at[tier].name || f.shared?.name; const u = uni.get(catalogIdForName(name)); if (u) u.family = u.family ?? `${i}:${f.shared?.name || name}`; } });
const lineNames = new Map();
for (const need of Object.values(SUPPLY_CHAIN_NEEDS)) for (const c of need.chains) for (const n of new Set([...(c.processingInstitutions || []), ...Object.values(c.processingInstitutionsByResource || {}).flat()])) { if (!lineNames.has(n)) lineNames.set(n, []); lineNames.get(n).push(c.id); }
const lineIds = new Set([...lineNames.keys()].map(catalogIdForName).filter(Boolean));
// the engine's own reading of a line's house name: a pattern, resolved to every catalogue id whose name holds its first twelve letters
const patternIds = new Map(); for (const n of lineNames.keys()) for (const id of processorPatternIdSet(n)) { if (!patternIds.has(id)) patternIds.set(id, []); patternIds.get(id).push(n); }
const frag = (name, table) => Object.keys(table || {}).filter((f) => name.toLowerCase().includes(f.toLowerCase()));
function says(name, id) {
  const inst = { name, catalogId: id }; const t = [], m = [];
  if (TRADE_DEPENDENCY_NEEDS[name]) t.push('TRADE_DEPENDENCY_NEEDS');
  if (INDUSTRY_WATER_NEEDS[name]) t.push('INDUSTRY_WATER_NEEDS');
  for (const [k, rc] of Object.entries(RESOURCE_CHAINS)) if ((rc.processingInstitutions || []).includes(name)) t.push(`RESOURCE_CHAINS.${k}`);
  for (const [n, tab] of [['HOUSE_TRADE_INPUT', HOUSE_TRADE_INPUT], ['HOUSE_NEED_INPUT', HOUSE_NEED_INPUT], ['MATERIAL_OF', MATERIAL_OF], ['RUNS_ON_BOUGHT', RUNS_ON_BOUGHT]]) if (id && tab[id]) t.push(n);
  for (const [cat, rec] of Object.entries(INSTITUTION_FINISHED_GOODS_DEMAND)) { if (frag(name, rec.consumers).length) t.push(`FINISHED_DEMAND.${cat}`); if (frag(name, rec.suppliers).length) m.push(`FINISHED_SUPPLY.${cat}`); }
  for (const g of GATES) for (const [good, kws] of Object.entries(g)) if ([].concat(kws).some((kw) => institutionMatchesGate(inst, kw))) m.push(`gate:${good}`);
  for (const [res, goods] of Object.entries(RGATES)) for (const [good, kw] of Object.entries(goods)) if (institutionMatchesGate(inst, kw)) m.push(`gate:${res}.${good}`);
  for (const s of deriveInstitutionalServices([inst])) m.push(`service:${s.output}`);
  const same = Object.keys(FINISHING_TRADES).filter((k) => k === name.toLowerCase()).length ? ['FINISHING_TRADES'] : [];
  return { takes: t, makes: m, same };
}
const rows = []; const tally = { universe: uni.size, families: new Set([...uni.values()].map((u) => u.family)).size, named: 0, notNamed: 0, byPatternOnly: 0, byNeither: 0, fabric: 0, notNamedTakesOrMakes: 0, notNamedTakes: 0, notNamedMakes: 0 };
for (const u of [...uni.values()].sort((a, b) => a.name.localeCompare(b.name))) {
  const named = lineIds.has(u.id); const s = says(u.name, u.id);
  const byPat = patternIds.get(u.id) || [];
  if (!named && byPat.length) tally.byPatternOnly++; if (!named && !byPat.length) tally.byNeither++;
  if (named) tally.named++; else { tally.notNamed++; if (s.takes.length || s.makes.length) tally.notNamedTakesOrMakes++; if (s.takes.length) tally.notNamedTakes++; if (s.makes.length) tally.notNamedMakes++; }
  if (u.fabric) tally.fabric++;
  rows.push([u.id, u.name, u.shelf, u.tiers.join(','), u.family || '', u.fabric ? 'fabric' : '', named ? 'named by a line' : byPat.length ? `by pattern: ${byPat.join(' | ')}` : '', s.takes.join('; '), [...new Set(s.makes)].join('; '), s.same.join('')].join('\t'));
}
const unmatched = [...lineNames.keys()].filter((n) => !catalogIdForName(n)).map((n) => `${n} [${lineNames.get(n).join(',')}] ~ ${[...uni.values()].filter((u) => u.name.slice(0, 12).toLowerCase() === n.slice(0, 12).toLowerCase()).map((u) => u.name).join(' | ') || '(none)'}`);
writeFileSync(out, `${['catalogue id', 'name', 'shelf', 'tiers', 'family', 'fabric', 'line', 'takes (tables keyed by the house)', 'makes (tables keyed by the house)', 'same work'].join('\t')}\n${rows.join('\n')}\n`);
console.log(JSON.stringify(tally));
console.log('patterns resolving to no catalogue id:', [...lineNames.keys()].filter((n) => processorPatternIdSet(n).size === 0).join(' | ') || '(none)');
console.log('patterns resolving to two or more ids:', [...lineNames.keys()].filter((n) => processorPatternIdSet(n).size > 1).map((n) => `${n} -> ${processorPatternIdSet(n).size}`).join(' | '));
console.log('line names that are no catalogue name, with the catalogue names sharing their first twelve letters:'); for (const x of unmatched) console.log(' ', x);
