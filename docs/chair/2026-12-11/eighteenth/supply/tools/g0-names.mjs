#!/usr/bin/env node
/**
 * g0-names.mjs (SUPPLY 1, G0 (2) and the six things' point 3: the goods' names of today's supply tables; a reader's tool).
 *   node docs/chair/2026-12-11/eighteenth/supply/tools/g0-names.mjs <names.tsv>
 * Walks every table that names a good a line, a house, a ground or a trade list carries, and counts the names case aside:
 * first the tables the measure's a3-goods.mjs walked (its 522), then the tables it did not walk. Module-private literals are
 * read from the source text by their declaration (as the measure's a2 reads the export gates); the literals the trade
 * lists' steps add inside a function (the necessities, the tier's rule) are read as the string arguments of their
 * `push(` / `add(` calls in the named function. One row a name: the name, the tables that hold it, and whether the measure's
 * walk held it.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { SUPPLY_CHAIN_NEEDS, TRADE_DEPENDENCY_NEEDS, RESOURCE_CHAINS, INSTITUTION_FINISHED_GOODS_DEMAND, INDUSTRY_WATER_NEEDS } from '../../../../../../src/data/goods/chains.js';
import { RESOURCE_DATA } from '../../../../../../src/data/goods/identity.js';
import { IMPORT_GOODS_BY_TIER, GOODS_MODIFIERS_BY_TIER, COMMODITY_CATEGORY_MAP, INSTITUTION_SERVICES } from '../../../../../../src/data/tradeGoodsData.js';
import { CHAIN_INPUTS } from '../../../../../../src/domain/facts/houseInputAtHand.js';
import { RUNS_ON_BOUGHT } from '../../../../../../src/domain/facts/houseKinds.js';
import { RESOURCE_SEMANTICS } from '../../../../../../src/domain/resourceSemantics.js';
import { GRAIN_TOP_UP } from '../../../../../../src/generators/economy/primaryTradeLists.js';

const out = process.argv[2];
if (!out) { console.error('usage: g0-names.mjs <names.tsv>'); process.exit(2); }
const text = (rel) => readFileSync(new URL(`../../../../../../${rel}`, import.meta.url), 'utf8');
const CAC = text('src/generators/computeActiveChains.js');
function block(src, decl, open = '{', close = '}') {
  const at = src.indexOf(decl); if (at < 0) throw new Error(`not found: ${decl}`);
  const o = src.indexOf(open, at); let d = 0;
  for (let i = o; i < src.length; i++) { if (src[i] === open) d++; else if (src[i] === close && --d === 0) return src.slice(o, i + 1); }
  throw new Error(`unclosed: ${decl}`);
}
const lit = (src, decl, args = {}) => Function(...Object.keys(args), `return (${block(src, decl)});`)(...Object.values(args));
const FAM = ['blacksmiths (', 'metalworker'];
const strings = (s) => [...s.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map((m) => (m[1] ?? m[2]).replace(/\\'/g, "'"));
// a function's text: from its declaration to the next top-level declaration (a parameter's brace is not its body)
const fnText = (src, fnDecl) => { const at = src.indexOf(fnDecl); if (at < 0) throw new Error(`not found: ${fnDecl}`); const next = src.slice(at + fnDecl.length).search(/\n(?:export |const |function |let )/); return src.slice(at, next < 0 ? undefined : at + fnDecl.length + next); };
const callArgs = (src, fnDecl, callee) => { const body = fnText(src, fnDecl); return [...body.matchAll(new RegExp(`${callee}\\(\\s*('(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*")\\s*\\)`, 'g'))].map((m) => m[1].slice(1, -1).replace(/\\'/g, "'")); };

/** @type {Array<[string, string[]]>} table -> names */
const T = [];
const lines = Object.values(SUPPLY_CHAIN_NEEDS).flatMap((n) => n.chains);
// THE MEASURE'S WALK (a3-goods.mjs)
T.push(['lines: raw inputs', lines.flatMap((c) => c.rawInputs || [])]);
T.push(['lines: intermediate goods', lines.flatMap((c) => c.intermediateGoods || [])]);
T.push(['lines: outputs', lines.flatMap((c) => [...(c.outputs || []), ...Object.values(c.outputsByResource || {}).flat()])]);
T.push(['RESOURCE_DATA: commodities and trade goods', Object.values(RESOURCE_DATA).flatMap((r) => [...(r.commodities || []), ...(r.tradeGoods || [])])]);
T.push(['RESOURCE_CHAINS: raw, intermediate, final', Object.values(RESOURCE_CHAINS).flatMap((r) => [r.rawResource, ...(r.intermediateGoods || []), ...(r.finalProducts || [])])]);
T.push(['TRADE_DEPENDENCY_NEEDS: labels', Object.values(TRADE_DEPENDENCY_NEEDS).map((t) => t.label)]);
T.push(['UPSTREAM_IMPORT_LABELS (the step that buys in for a missing line)', Object.values(lit(CAC, 'const UPSTREAM_IMPORT_LABELS = '))]);
T.push(['INSTITUTION_FINISHED_GOODS_DEMAND: import labels', Object.values(INSTITUTION_FINISHED_GOODS_DEMAND).flatMap((r) => r.importLabels || [])]);
const MEASURED = T.length;
// NOT WALKED BY THE MEASURE
T.push(['the tier\'s rule (deriveImportsFromChains, imports.add)', callArgs(CAC, 'export function deriveImportsFromChains', 'imports\\.add')]);
T.push(['ABSTRACT_IMPORTS (what the import step refuses)', strings(block(CAC, 'const ABSTRACT_IMPORTS = new Set(', '[', ']'))]);
const TG = text('src/generators/economy/tradeGoods.js'); const PTL = text('src/generators/economy/primaryTradeLists.js');
T.push(['the necessities (deriveNecessityImports; primaryTradeLists stress pushes)', [...callArgs(TG, 'const deriveNecessityImports = ', 'needed\\.push'), ...callArgs(PTL, 'export function buildPrimaryTradeLists', 'necessityImports\\.push')]]);
T.push(['GRAIN_TOP_UP', [GRAIN_TOP_UP]]);
T.push(['IMPORT_GOODS_BY_TIER: names', Object.values(IMPORT_GOODS_BY_TIER).flatMap((t) => Object.values(t).flat().map((g) => g.name))]);
T.push(['GOODS_MODIFIERS_BY_TIER: names', Object.values(GOODS_MODIFIERS_BY_TIER).flatMap((t) => Object.keys(t))]);
T.push(['COMMODITY_CATEGORY_MAP: keys', Object.keys(COMMODITY_CATEGORY_MAP)]);
T.push(['RESOURCE_SEMANTICS: shortage imports', Object.values(RESOURCE_SEMANTICS).map((r) => r.shortageImport).filter(Boolean)]);
T.push(['GOOD_WORKING_HOUSES: goods', Object.keys(lit(CAC, 'const GOOD_WORKING_HOUSES = Object.freeze(', { FINE_ARMS_MAKERS: FAM }))]);
T.push(['CHAIN_OUTPUT_INST_GATES: goods', Object.keys(lit(CAC, 'const CHAIN_OUTPUT_INST_GATES = ', { FINE_ARMS_MAKERS: FAM }))]);
T.push(['RESOURCE_GOOD_INST_GATES: goods', Object.values(lit(CAC, 'const RESOURCE_GOOD_INST_GATES = ', { FINE_ARMS_MAKERS: FAM })).flatMap((g) => Object.keys(g))]);
const SVC = block(CAC, 'const INSTITUTIONAL_SERVICE_MAP = [', '[', ']');
T.push(['INSTITUTIONAL_SERVICE_MAP: outputs and export labels', [...SVC.matchAll(/(?:output|exportLabel)\s*:\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g)].map((m) => m[1].slice(1, -1).replace(/\\'/g, "'"))]);
T.push(['CHAIN_INPUTS: nouns', Object.values(CHAIN_INPUTS).map((c) => c.noun)]);
T.push(['RUNS_ON_BOUGHT: goods', Object.values(RUNS_ON_BOUGHT)]);
T.push(['INDUSTRY_WATER_NEEDS (water)', Object.keys(INDUSTRY_WATER_NEEDS).length ? ['water'] : []]);
const SERVICES = Object.values(INSTITUTION_SERVICES).flatMap((s) => Object.keys(s));

const norm = (s) => String(s).trim().toLowerCase();
const rows = new Map(); const per = [];
T.forEach(([t, ns], i) => { const set = new Set(ns.filter(Boolean).map(norm)); per.push([t, set.size, i < MEASURED]); for (const n of ns.filter(Boolean)) { const k = norm(n); if (!rows.has(k)) rows.set(k, { name: n.trim(), tables: new Set(), measured: false }); rows.get(k).tables.add(t); if (i < MEASURED) rows.get(k).measured = true; } });
const measured = [...rows.values()].filter((r) => r.measured).length;
writeFileSync(out, `name\tin the measure's walk\ttables\n${[...rows.values()].sort((a, b) => a.name.localeCompare(b.name)).map((r) => `${r.name}\t${r.measured ? 'yes' : 'NEW'}\t${[...r.tables].join('; ')}`).join('\n')}\n`);
for (const [t, n, m] of per) console.log(`${m ? 'measured' : 'NEW     '}\t${n}\t${t}`);
console.log(`names case aside: ${rows.size}; in the measure's walk ${measured}; new ${rows.size - measured}`);
console.log(`INSTITUTION_SERVICES (not walked: the Services tab's table, by house): ${new Set(SERVICES.map(norm)).size} names under ${Object.keys(INSTITUTION_SERVICES).length} houses; of them ${[...new Set(SERVICES.map(norm))].filter((s) => rows.has(s)).length} are names of the walk`);
