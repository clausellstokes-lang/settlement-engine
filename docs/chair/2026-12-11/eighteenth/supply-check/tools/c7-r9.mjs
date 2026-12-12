#!/usr/bin/env node
/**
 * c7-r9.mjs (SUPPLY CHECK 1, R9: THE WANTS against the engine's own table of demands, both its sides). Reads the one
 * run's file; writes one pinned table.
 *   node .../tools/c7-r9.mjs <corpus.jsonl> <out.md>
 * The table is `src/data/finishedGoodsCategory.js :: INSTITUTION_FINISHED_GOODS_DEMAND`, read as the engine reads it
 * (`src/generators/economy/finishedGoodsDemand.js`: a consumer or supplier is a house whose lower-cased name contains the
 * keyword; a keyword with an underscore is a native ground). Names are those the corpus's houses carry, each with its
 * catalogue id. A category's goods are what its import labels resolve to by the goods' table (classes struck).
 * CONSUMERS: each matched id, the towns where it stands, and whether its recipe holds a good of the category in a need, a
 * use, a want or none. SUPPLIERS: each matched id or ground, the towns where it stands, and whether its recipe makes (or
 * the ground gives) a good of the category. Then the two counts the start file names: a town with a house of the smith
 * family and a military consumer that brings in arms (and iron); a town with a bowyer and a military consumer that brings
 * in arms.
 */
import { load, inc, desc, pin } from './c-lib.mjs';
import { INSTITUTION_FINISHED_GOODS_DEMAND as D } from '../../../../../../src/data/finishedGoodsCategory.js';
import { SUPPLY_GOODS, supplyGoodsOfName } from '../../../../../../src/data/supplyGoods.js';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../../../../../src/data/supplyRecipes.js';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';

const [file, out] = process.argv.slice(2);
const { head, towns } = load(file);
const nameToId = new Map();
for (const t of towns) for (const i of t.record.institutions) if (i.name && i.catalogId) nameToId.set(i.name, i.catalogId);
const catGoods = {};
for (const [cat, cfg] of Object.entries(D)) catGoods[cat] = [...new Set(cfg.importLabels.flatMap((l) => goodsOfListName(l) || supplyGoodsOfName(l) || []))].filter((g) => !SUPPLY_GOODS[g]?.class);
const idsFor = (kw) => [...new Set([...nameToId].filter(([n]) => n.toLowerCase().includes(kw.toLowerCase())).map(([, id]) => id))].sort();
const standCount = new Map(); for (const t of towns) for (const h of t.input.houses) inc(standCount, h.id);
const where = (r, goods) => {
  const f = (lists) => (lists || []).some((n) => n.some((g) => goods.includes(g)));
  return f(r.needs) ? 'NEED' : f(r.uses) ? 'use' : f(r.wants) ? 'want' : 'none';
};
const body = ['## The categories and their goods (by the goods\' table)', '', ...Object.entries(catGoods).map(([c, g]) => `- ${c} (from ${D[c].minTier || 'thorp'}${D[c].routeRequired ? `, routes ${D[c].routeRequired.join('/')}` : ''}): ${g.join(', ')}`), ''];
body.push('## Consumers: what each matched house\'s recipe holds of its category', '', '| Category | Keyword | Catalogue ids matched | Towns standing | Recipe holds (need / use / want / none) |', '|---|---|---|---|---|');
const consumerIds = {};
for (const [cat, cfg] of Object.entries(D)) {
  consumerIds[cat] = new Set();
  for (const kw of Object.keys(cfg.consumers)) {
    const ids = idsFor(kw); ids.forEach((id) => consumerIds[cat].add(id));
    body.push(`| ${cat} | ${kw} | ${ids.join(', ') || 'NONE IN THE CORPUS'} | ${ids.map((id) => standCount.get(id) || 0).join(', ')} | ${ids.map((id) => (SUPPLY_RECIPES[id] ? where(SUPPLY_RECIPES[id], catGoods[cat]) : 'no recipe')).join(', ')} |`);
  }
}
body.push('', '## Suppliers: does the matched house make (or the ground give) a good of its category', '', '| Category | Keyword | Matched | Towns standing | Makes a good of the category |', '|---|---|---|---|---|');
const emptySuppliers = {};
for (const [cat, cfg] of Object.entries(D)) {
  emptySuppliers[cat] = [];
  for (const kw of Object.keys(cfg.suppliers)) {
    if (kw.includes('_')) {
      const gives = (SUPPLY_GROUNDS[kw]?.gives || []).filter((g) => catGoods[cat].includes(g));
      const n = towns.filter((t) => t.input.grounds.some((g) => g.key === kw)).length;
      body.push(`| ${cat} | ${kw} (ground) | ${kw} | ${n} | ${gives.join(', ') || 'NO'} |`);
      if (!gives.length) emptySuppliers[cat].push(kw);
      continue;
    }
    const ids = idsFor(kw);
    const makes = ids.map((id) => { const r = SUPPLY_RECIPES[id]; const g = r ? [...r.makes, ...(r.wins || []).flatMap((k) => SUPPLY_GROUNDS[k]?.gives || [])].filter((x) => catGoods[cat].includes(x)) : []; if (!g.length) emptySuppliers[cat].push(id); return `${id}: ${g.join('/') || 'NO'}`; });
    body.push(`| ${cat} | ${kw} | ${ids.join(', ') || 'NONE IN THE CORPUS'} | ${ids.map((id) => standCount.get(id) || 0).join(', ')} | ${makes.join('; ')} |`);
  }
}
// Towns where an empty supplier and a consumer of the category stand, and the account brings in a good of the category.
body.push('', '## Towns where the engine counts a supplier whose recipe makes no good of the category, beside a consumer, and the account brings one in', '', '| Category | Towns | Goods brought in (towns) | Example towns |', '|---|---|---|---|');
for (const cat of Object.keys(D)) {
  const empties = new Set(emptySuppliers[cat]);
  let n = 0; const g = new Map(); const ex = [];
  for (const t of towns) {
    const ids = new Set(t.input.houses.map((h) => h.id));
    const hasEmpty = [...ids].some((id) => empties.has(id)) || t.input.grounds.some((x) => empties.has(x.key));
    if (!hasEmpty || ![...ids].some((id) => consumerIds[cat].has(id))) continue;
    const imp = t.account.imports.filter((i) => catGoods[cat].includes(i.good));
    if (!imp.length) continue;
    n += 1; imp.forEach((i) => inc(g, i.good)); if (ex.length < 3) ex.push(t.seed);
  }
  body.push(`| ${cat} | ${n} | ${desc(g).map(([k, v]) => `${k} ${v}`).join('; ')} | ${ex.join(', ')} |`);
}
let unionTowns = 0;
for (const t of towns) {
  const ids = new Set(t.input.houses.map((h) => h.id));
  const hit = Object.keys(D).some((cat) => { const em = new Set(emptySuppliers[cat]); return ([...ids].some((id) => em.has(id)) || t.input.grounds.some((x) => em.has(x.key))) && [...ids].some((id) => consumerIds[cat].has(id)) && t.account.imports.some((i) => catGoods[cat].includes(i.good)); });
  if (hit) unionTowns += 1;
}
body.push('', `The towns of the five rows together (one counted once): ${unionTowns}.`);
// The two named counts.
const SMITHS = new Set(['resident_smith_part_time', 'blacksmith', 'blacksmiths_3_10']);
const BOWYERS = new Set(['bowyers_fletchers_guild', 'bowyer_fletcher']);
let smithArms = 0, smithArmsIron = 0, bowArms = 0, shortArms = 0; const shortWhy = new Map(); const sEx = [], bEx = [], shEx = [];
for (const t of towns) {
  const ids = new Set(t.input.houses.map((h) => h.id));
  const mil = [...ids].some((id) => consumerIds.military.has(id));
  if (!mil) continue;
  const armsIn = t.account.imports.some((i) => i.good === 'arms');
  const ironIn = t.account.imports.some((i) => i.good === 'bar_iron');
  if ([...ids].some((id) => SMITHS.has(id) && t.account.houses[id]?.state === 'sound') && armsIn) { smithArms += 1; if (ironIn) smithArmsIron += 1; if (sEx.length < 3) sEx.push(t.seed); }
  if ([...ids].some((id) => BOWYERS.has(id) && t.account.houses[id]?.state === 'sound') && armsIn) { bowArms += 1; if (bEx.length < 3) bEx.push(t.seed); }
  for (const id of consumerIds.military) { const h = t.account.houses[id]; if (h && h.state === 'short' && t.account.causes.some((c) => c.house === id && c.kind === 'noRoad' && c.good === 'arms')) { shortArms += 1; inc(shortWhy, [...t.record.config.stressTypes, ...t.record.config.intendedStressTypes].includes('under_siege') ? 'under siege' : `isolated ${t.tier}`); if (shEx.length < 3) shEx.push(`${t.seed}:${id}`); } }
}
body.push('', `A town with a sound house of the smith family and a military consumer that brings in arms: ${smithArms} (bar iron as well: ${smithArmsIron}); e.g. ${sEx.join(', ')}.`, '', `A town with a sound bowyer and a military consumer that brings in arms: ${bowArms}; e.g. ${bEx.join(', ')}.`, '', `Military consumers SHORT for arms because the road is closed (houses): ${shortArms} (${desc(shortWhy).map(([k, v]) => `${k} ${v}`).join('; ')}); e.g. ${shEx.join(', ')}.`);
const n = pin(out, 'R9: THE WANTS AGAINST THE ENGINE\'S TABLE OF DEMANDS, BOTH ITS SIDES', head, 'c7-r9.mjs', body);
console.log(`c7-r9: ${n} lines -> ${out}`);
