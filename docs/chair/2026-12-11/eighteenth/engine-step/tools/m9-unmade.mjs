#!/usr/bin/env node
// m9-unmade.mjs (ENGINE STEP MEASURE 1, row M9): every recipe need whose carried goods no recipe makes (or makes to order),
// no ground gives and the place does not give. Usage: m9-unmade.mjs <out.md>
import { writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS, SUPPLY_PLACE_GIVES } from '../../../../../../src/data/supplyRecipes.js';
import { SUPPLY_GOODS, CARRIED_KINDS } from '../../../../../../src/data/supplyGoods.js';
const made = new Set([...Object.values(SUPPLY_RECIPES).flatMap((r) => [...r.makes, ...(r.makesToOrder || [])]), ...Object.values(SUPPLY_GROUNDS).flatMap((g) => g.gives), ...Object.keys(SUPPLY_PLACE_GIVES || {})]);
const L = [`# M9: NEEDS NO HOUSE MAKES`, '', `Tree: \`${execSync('git rev-parse HEAD').toString().trim()}\`. Tool: \`tools/m9-unmade.mjs\`.`, '', '| House (catalogue id) | Need |', '|---|---|'];
for (const [id, r] of Object.entries(SUPPLY_RECIPES)) for (const n of r.needs) { const c = n.filter((g) => CARRIED_KINDS.includes(SUPPLY_GOODS[g]?.kind)); if (c.length && c.every((g) => !made.has(g))) L.push(`| ${id} | ${n.join(', ')} |`); }
writeFileSync(process.argv[2], L.join('\n') + '\n'); console.log('m9-unmade ok');
