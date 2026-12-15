#!/usr/bin/env node
// m1-fgd.mjs (ENGINE STEP MEASURE 1, rows M1 and M9): what the engine's finished-goods step leaves on the two lists today,
// by label, over corpus-dump.mjs's file: each label of INSTITUTION_FINISHED_GOODS_DEMAND's importLabels and exportBonus,
// the towns whose final list holds it, and the goods the table resolves it to. Usage: m1-fgd.mjs <dump.jsonl> <out.md>
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { INSTITUTION_FINISHED_GOODS_DEMAND } from '../../../../../../src/data/finishedGoodsCategory.js';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';
const [dump, out] = process.argv.slice(2);
const towns = readFileSync(dump, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const L = [`# M1/M9: THE FINISHED-GOODS STEP ON THE LISTS (${towns.length} births)`, '', `Tree: \`${execSync('git rev-parse HEAD').toString().trim()}\`. Tool: \`tools/m1-fgd.mjs\`.`, '', '| Category | Kind | Label | Towns (final list) | Goods by the table |', '|---|---|---|---|---|'];
for (const [cat, c] of Object.entries(INSTITUTION_FINISHED_GOODS_DEMAND)) {
  for (const [kind, labels, side] of [['import', c.importLabels || [], 'imports'], ['export bonus', c.exportBonus ? [c.exportBonus] : [], 'exports']]) for (const lab of labels) {
    const n = towns.filter((t) => t[side].includes(lab)).length;
    L.push(`| ${cat} | ${kind} | ${lab} | ${n} | ${(goodsOfListName(lab) || ['UNRESOLVED']).join(', ')} |`);
  }
  L.push(`| ${cat} | route | ${c.routeRequired ? c.routeRequired.join(', ') : 'any'} | | min tier ${c.minTier || 'thorp'} |`);
}
writeFileSync(out, L.join('\n') + '\n'); console.log(`m1-fgd -> ${out}`);
