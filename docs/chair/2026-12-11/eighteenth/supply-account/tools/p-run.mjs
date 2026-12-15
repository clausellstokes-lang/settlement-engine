#!/usr/bin/env node
/**
 * p-run.mjs (SUPPLY 6; a measure, it changes nothing under src or tests): THE RUN OF LIST P'S BUILD (the chair, 18:01 and
 * 18:28 UTC), over the 720 of `censusPlan('r2')`. Each birth is read twice by the working tree's account: with the record's
 * own field (`economicState.factionWants`) and with none, so every move is list P's alone. By tier (thorp to metropolis):
 * the towns whose record holds the field and its labels (wanting, going, of the criminal category); the wants met at home,
 * brought in, done without; law 12 before (a pack's label unresolved) and after (plain, and refused as `wantRefused`); the
 * goods brought in that moved; the goods moved from MUST to MAY; the grove's 47 (the towns whose import list names a damaged
 * grove's wood: does the account bring sacred wood in); and every move of a list outside the wants' own goods (a STOP).
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/p-run.mjs <out.md>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const [out] = process.argv.slice(2);
if (!out) throw new Error('usage: p-run.mjs <out.md>');
const ROOT = new URL('../../../../../../', import.meta.url).pathname;
const imp = (f) => import(pathToFileURL(join(ROOT, f)).href);
const { supplyTownInputs } = await imp('src/domain/supply/supplyTownInputs.js');
const { supplyAccount } = await imp('src/domain/supply/supplyAccount.js');
const { law12, goodsOfListName } = await imp('src/domain/supply/supplyLaws.js');
const { SUPPLY_FACTION_WANTS } = await imp('src/data/supplyGoods.js');
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
const { censusPlan, configOf } = await imp('tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

// The criminal slots, read as the list tool reads the engine's table.
const src = readFileSync(join(ROOT, 'src/generators/demandProfile.js'), 'utf8');
const body = src.slice(src.indexOf('const FACTION_DEMAND'), src.indexOf('// ── Supply chain suppression'));
const criminal = new Set();
let cat = null;
for (const line of body.split('\n')) {
  const c = /^ {2}(\w+): \{/.exec(line); if (c) { cat = c[1]; continue; }
  const m = /^ {4}(\w+):\s*\[\[(.*)\]\],/.exec(line);
  if (m && cat === 'criminal') for (const x of m[2].matchAll(/'([^']*)'/g)) criminal.add(x[1]);
}

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const C = new Map();
const inc = (k, t, n = 1) => C.set(`${k}|${t}`, (C.get(`${k}|${t}`) || 0) + n);
const byGood = new Map(); // key -> Map(tier -> n)
const incG = (k, t) => { if (!byGood.has(k)) byGood.set(k, new Map()); byGood.get(k).set(t, (byGood.get(k).get(t) || 0) + 1); };
const stops = [];
const GROVE_LABEL = 'Ritual wood and herbs (ancient grove damaged)';
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const t = s.tier;
  const { input } = supplyTownInputs(s);
  const a1 = supplyAccount(input);
  const a0 = supplyAccount({ ...input, factionWants: [] });
  const field = Array.isArray(s.economicState.factionWants) ? s.economicState.factionWants : null;
  inc('towns', t);
  if (field) {
    inc('field', t);
    for (const l of field) {
      inc('labels', t);
      const g = SUPPLY_FACTION_WANTS[l];
      if (!g) inc('unknown', t); else if (criminal.has(l)) inc('criminal', t); else if (g.length === 0) inc('goes', t); else inc('wanting', t);
    }
  }
  for (const n of a1.houses.households.needs.filter((x) => x.key === 'faction')) inc(`met:${n.met}`, t);
  // Law 12 before (a pack's label unresolved by the goods' table alone) and after.
  const names = [...(s.economicState.primaryImports || []), ...(s.economicState.primaryExports || [])].filter((n) => typeof n === 'string');
  const packOnList = names.filter((n) => Object.prototype.hasOwnProperty.call(SUPPLY_FACTION_WANTS, n));
  inc('law12old', t, names.filter((n) => !goodsOfListName(n)).length);
  const after = law12(s);
  inc('law12new', t, after.filter((b) => !b.label).length);
  inc('law12refused', t, after.filter((b) => b.label === 'wantRefused').length);
  inc('packOnList', t, packOnList.length);
  // The goods brought in and sold that moved, and MUST to MAY.
  const imp0 = new Set(a0.imports.map((i) => i.good)), imp1 = new Set(a1.imports.map((i) => i.good));
  const exp0 = new Set(a0.exports.map((e) => e.good)), exp1 = new Set(a1.exports.map((e) => e.good));
  const wantGoods = new Set(a1.houses.households.needs.filter((x) => x.key === 'faction').flatMap((x) => x.goods));
  let moved = false;
  for (const g of imp1) if (!imp0.has(g)) { incG(`in+|${g}`, t); moved = true; if (!wantGoods.has(g)) stops.push(`${row.seed}: brought in ${g}`); }
  for (const g of imp0) if (!imp1.has(g)) { incG(`in-|${g}`, t); moved = true; stops.push(`${row.seed}: no longer brought in ${g}`); }
  for (const g of exp0) if (!exp1.has(g)) { incG(`sold-|${g}`, t); moved = true; if (!wantGoods.has(g)) stops.push(`${row.seed}: no longer sold ${g}`); }
  for (const g of exp1) if (!exp0.has(g)) { incG(`sold+|${g}`, t); moved = true; if (!wantGoods.has(g)) stops.push(`${row.seed}: newly sold ${g}`); }
  for (const g of a1.must.length || a0.must.length ? new Set([...a0.must, ...a1.must, ...a0.may, ...a1.may]) : []) {
    const p0 = a0.goods[g]?.pool ?? null, p1 = a1.goods[g]?.pool ?? null;
    if (p0 === 'must' && p1 === 'may') { incG(`mustToMay|${g}`, t); moved = true; }
    else if (p0 !== p1) { incG(`pool:${p0}>${p1}|${g}`, t); moved = true; if (!wantGoods.has(g)) stops.push(`${row.seed}: ${g} pool ${p0} to ${p1}`); }
  }
  if (moved) inc('moved', t);
  if ((s.economicState.primaryImports || []).includes(GROVE_LABEL)) {
    inc('grove', t);
    if (imp1.has('sacred_wood')) inc('groveIn', t);
    if (imp1.has('herbs')) inc('groveHerbsIn', t);
  }
}
const tier = (k) => TIERS.map((t) => C.get(`${k}|${t}`) || 0);
const sum = (xs) => xs.reduce((x, y) => x + y, 0);
const row = (k, label) => `| ${label} | ${tier(k).join(', ')} | ${sum(tier(k))} |`;
const lines = ['# THE RUN OF LIST P\'S BUILD (SUPPLY 6), the 720, each town read with the record\'s field and without it', '', '| | Thorp to metropolis | All |', '|---|---|---|',
  row('towns', 'towns'), row('field', 'towns whose record holds `factionWants`'), row('labels', 'labels the field holds'), row('wanting', 'of them, a want of goods'), row('goes', 'of them, naming no carried good (goes)'), row('criminal', 'of them, of the criminal category (refused)'), row('unknown', 'of them, not of the table'),
  row('met:home', 'WANTS MET AT HOME'), row('met:broughtIn', 'wants brought in'), row('met:wantUnmet', 'wants done without (road closed)'),
  row('law12old', 'LAW 12 BEFORE (names on the two lists the goods\' table does not resolve)'), row('law12new', 'LAW 12 AFTER, plain'), row('law12refused', 'LAW 12 AFTER, refused (`wantRefused`)'), row('packOnList', 'labels of the packs on the record\'s lists'),
  row('moved', 'towns whose account moved'), row('grove', 'THE GROVE\'S 47: towns whose import list names a damaged grove\'s wood'), row('groveIn', 'of them, the account brings sacred wood in'), row('groveHerbsIn', 'of them, the account brings herbs in'),
  '', '## Goods that moved, by tier (towns)', '', '| Move | Good | Thorp to metropolis | All |', '|---|---|---|---|'];
for (const [k, m] of [...byGood.entries()].sort((x, y) => (x[0] < y[0] ? -1 : 1))) { const [mv, g] = k.split('|'); const v = TIERS.map((t) => m.get(t) || 0); lines.push(`| ${mv} | ${g} | ${v.join(', ')} | ${sum(v)} |`); }
lines.push('', `## A MOVE OUTSIDE THE WANTS' OWN GOODS (a STOP): ${stops.length}`, '', ...stops.slice(0, 40).map((x) => `- ${x}`));
writeFileSync(out, lines.join('\n') + '\n');
console.log(`wrote ${out}; stops ${stops.length}`);
