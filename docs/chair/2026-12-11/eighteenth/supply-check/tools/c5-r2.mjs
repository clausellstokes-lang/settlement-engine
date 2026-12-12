#!/usr/bin/env node
/**
 * c5-r2.mjs (SUPPLY CHECK 1, R2: EVERY GOOD, BY ITS ENDS). Reads the one run's file; writes one pinned table.
 *   node .../tools/c5-r2.mjs <corpus.jsonl> <out.md>
 * For each good of the goods' table: the towns where the account has it made here, taken here, brought in, sold, kept,
 * unmet; the recipes that take it (a need, a use) and make it; and the read the start file asks first: a good SOLD in many
 * towns (twenty or more, fixed before looking) and BROUGHT IN in none, or brought in in many and sold in none, with what
 * the recipes say of its takers and makers. Then the towns where one good is both brought in and sold (by the account; and
 * by today's record, beside it).
 */
import { load, inc, desc, pin } from './c-lib.mjs';
import { SUPPLY_GOODS } from '../../../../../../src/data/supplyGoods.js';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';
import { HOUSEHOLD_NEEDS } from '../../../../../../src/domain/supply/supplyAccount.js';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';

const MANY = 20;
const [file, out] = process.argv.slice(2);
const { head, towns } = load(file);
const ids = Object.keys(SUPPLY_RECIPES);
const takersInTable = (g) => ids.filter((id) => [...SUPPLY_RECIPES[id].needs, ...(SUPPLY_RECIPES[id].uses || []), ...(SUPPLY_RECIPES[id].wants || [])].some((n) => n.includes(g)));
const makersInTable = (g) => ids.filter((id) => SUPPLY_RECIPES[id].makes.includes(g));
const groundsGiving = (g) => Object.keys(SUPPLY_GROUNDS).filter((k) => SUPPLY_GROUNDS[k].gives.includes(g));
const hh = (g) => HOUSEHOLD_NEEDS.filter((h) => h.goods.includes(g)).map((h) => h.key);
const C = new Map();
const both = new Map(); const recBoth = new Map(); const bothTowns = []; const recBothTowns = [];
for (const t of towns) {
  const a = t.account;
  for (const [g, x] of Object.entries(a.goods)) {
    const c = C.get(g) || { made: 0, taken: 0, broughtIn: 0, sold: 0, kept: 0, unmet: 0, given: 0, overRoad: 0 };
    C.set(g, c);
    if (x.makers.length) c.made += 1;
    if (x.takers.length) c.taken += 1;
    for (const e of x.ends) if (c[e] !== undefined) c[e] += 1;
    if (x.ends.includes('used') && false) c.used += 1;
  }
  const imp = new Set(a.imports.map((i) => i.good)); const exp = new Set(a.exports.map((e) => e.good));
  for (const g of imp) if (exp.has(g)) { inc(both, g); if (bothTowns.length < 3) bothTowns.push(t.seed); }
  const rImp = new Set(t.record.primaryImports.flatMap((n) => goodsOfListName(n) || []));
  const rExp = new Set(t.record.primaryExports.flatMap((n) => goodsOfListName(n) || []));
  for (const g of rImp) if (rExp.has(g) && SUPPLY_GOODS[g] && ['raw', 'worked', 'finished'].includes(SUPPLY_GOODS[g].kind)) { inc(recBoth, g); if (recBothTowns.length < 3) recBothTowns.push(`${t.seed}:${g}`); }
}
const body = ['## Every good, by its ends (towns)', '', '| Good | Kind | Made here | Taken here | Brought in | Sold | Kept | Unmet | Given | Over the road | Recipes taking it | Recipes making it | Grounds giving it | Households |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
const keys = Object.keys(SUPPLY_GOODS).sort();
for (const g of keys) {
  const c = C.get(g) || { made: 0, taken: 0, broughtIn: 0, sold: 0, kept: 0, unmet: 0, given: 0, overRoad: 0 };
  body.push(`| ${g} | ${SUPPLY_GOODS[g].kind}${SUPPLY_GOODS[g].class ? ' (class)' : ''} | ${c.made} | ${c.taken} | ${c.broughtIn} | ${c.sold} | ${c.kept} | ${c.unmet} | ${c.given} | ${c.overRoad} | ${new Set(takersInTable(g).map((id) => id)).size} | ${makersInTable(g).length} | ${groundsGiving(g).join(', ')} | ${hh(g).join(', ')} |`);
}
const soldNotIn = keys.filter((g) => (C.get(g)?.sold || 0) >= MANY && (C.get(g)?.broughtIn || 0) === 0);
const inNotSold = keys.filter((g) => (C.get(g)?.broughtIn || 0) >= MANY && (C.get(g)?.sold || 0) === 0);
body.push('', `## Sold in ${MANY} or more towns and brought in in none (${soldNotIn.length})`, '', '| Good | Sold | Made | Taken here (towns) | Recipes taking it | Households |', '|---|---|---|---|---|---|');
for (const g of soldNotIn.sort((x, y) => C.get(y).sold - C.get(x).sold)) body.push(`| ${g} | ${C.get(g).sold} | ${C.get(g).made} | ${C.get(g).taken} | ${takersInTable(g).join(', ') || 'NONE'} | ${hh(g).join(', ') || 'none'} |`);
body.push('', `## Brought in in ${MANY} or more towns and sold in none (${inNotSold.length})`, '', '| Good | Brought in | Made anywhere (towns) | Recipes making it | Grounds giving it |', '|---|---|---|---|---|');
for (const g of inNotSold.sort((x, y) => C.get(y).broughtIn - C.get(x).broughtIn)) body.push(`| ${g} | ${C.get(g).broughtIn} | ${C.get(g).made} | ${makersInTable(g).join(', ') || 'NONE'} | ${groundsGiving(g).join(', ') || 'none'} |`);
body.push('', `## One good both brought in and sold in one town`, '', `By the account: ${[...both.values()].reduce((p, q) => p + q, 0)} (goods in towns)${both.size ? `: ${desc(both).map(([g, n]) => `${g} ${n}`).join('; ')}; ${bothTowns.join(', ')}` : ''}.`, '', `By today's record (carried goods on both its lists): ${[...recBoth.values()].reduce((p, q) => p + q, 0)} (goods in towns): ${desc(recBoth).map(([g, n]) => `${g} ${n}`).join('; ')}; e.g. ${recBothTowns.join(', ')}.`);
const n = pin(out, 'R2: EVERY GOOD, BY ITS ENDS', head, 'c5-r2.mjs', body);
console.log(`c5-r2: ${n} lines -> ${out}`);
