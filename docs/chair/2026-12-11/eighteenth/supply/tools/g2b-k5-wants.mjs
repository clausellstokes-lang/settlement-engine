#!/usr/bin/env node
/**
 * g2b-k5-wants.mjs (SUPPLY 2, K5, the chair's message of 09:03 UTC on 2026-12-12): THE LIST FOR THE RULING OF WANTS,
 * machine-made. Run from the root: node docs/chair/2026-12-11/eighteenth/supply/tools/g2b-k5-wants.mjs <out.tsv>
 * For each consumer row of INSTITUTION_FINISHED_GOODS_DEMAND's five categories: the catalogue ids it matches by the
 * engine's own matcher (generators/economy/finishedGoodsDemand.js :: hasInst: a house's lower-cased name includes the
 * keyword, over every tier's name of the id); the category's goods (its import labels, resolved); what the recipe holds
 * of those goods today (needs or uses); whether TRADE_DEPENDENCY_NEEDS names that need for the house (then a need, and it
 * stays). Then the houses of prayer (recipes making worship) that the religious demand leaves out.
 */
import { writeFileSync } from 'node:fs';
import { INSTITUTION_FINISHED_GOODS_DEMAND } from '../../../../../../src/data/finishedGoodsCategory.js';
import { TRADE_DEPENDENCY_NEEDS } from '../../../../../../src/data/goods/chains.js';
import { institutionalCatalog, INSTITUTION_TIERS, catalogIdForName } from '../../../../../../src/data/institutionalCatalog.js';
import { supplyGoodsOfName } from '../../../../../../src/data/supplyGoods.js';
import { SUPPLY_RECIPES } from '../../../../../../src/data/supplyRecipes.js';

const out = process.argv[2];
const namesOf = new Map();
for (const t of INSTITUTION_TIERS) for (const rows of Object.values(institutionalCatalog[t])) for (const n of Object.keys(rows)) {
  const id = catalogIdForName(n); if (!namesOf.has(id)) namesOf.set(id, new Set()); namesOf.get(id).add(n);
}
const tdnGoods = (id) => [...(namesOf.get(id) || [])].flatMap((n) => (TRADE_DEPENDENCY_NEEDS[n] ? supplyGoodsOfName(TRADE_DEPENDENCY_NEEDS[n].label) || [] : []));
const rows = [['category', 'consumer keyword', 'demand', 'catalogue id', 'the category\'s goods', 'held today', 'TDN names it', 'proposed'].join('\t')];
const religiousIds = new Set();
for (const [cat, cfg] of Object.entries(INSTITUTION_FINISHED_GOODS_DEMAND)) {
  const goods = [...new Set((cfg.importLabels || []).flatMap((l) => supplyGoodsOfName(l) || []))];
  for (const [kw, { demand }] of Object.entries(cfg.consumers)) {
    const ids = [...namesOf.entries()].filter(([, ns]) => [...ns].some((n) => n.toLowerCase().includes(kw.toLowerCase()))).map(([id]) => id);
    if (!ids.length) rows.push([cat, kw, demand, '(no house)', goods.join(', '), '', '', ''].join('\t'));
    for (const id of ids) {
      if (cat === 'religious') religiousIds.add(id);
      const r = SUPPLY_RECIPES[id];
      const inNeeds = goods.filter((g) => r.needs.flat().includes(g)); const inUses = goods.filter((g) => (r.uses || []).flat().includes(g));
      const tdn = goods.filter((g) => tdnGoods(id).includes(g));
      const held = [inNeeds.length ? `needs ${inNeeds.join(', ')}` : '', inUses.length ? `uses ${inUses.join(', ')}` : ''].filter(Boolean).join('; ') || 'none';
      const proposed = tdn.length ? 'a need (TDN), stays' : 'a want';
      rows.push([cat, kw, demand, id, goods.join(', '), held, tdn.join(', ') || 'no', proposed].join('\t'));
    }
  }
}
const prayer = Object.entries(SUPPLY_RECIPES).filter(([, r]) => r.makes.includes('worship')).map(([id]) => id);
const left = prayer.filter((id) => !religiousIds.has(id));
rows.push('', `# houses of prayer (recipes making worship): ${prayer.length}; left out by the religious demand: ${left.length}`, ...left.map((id) => `left out\t${id}`));
writeFileSync(out, rows.join('\n') + '\n');
console.log(`k5: ${rows.length} lines; prayer ${prayer.length}, left out ${left.length}`);
