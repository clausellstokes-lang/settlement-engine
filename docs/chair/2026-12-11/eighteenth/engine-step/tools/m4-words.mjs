#!/usr/bin/env node
/**
 * m4-words.mjs (ENGINE STEP MEASURE 1, row M4): today's distinct labels on the two lists over corpus-dump.mjs's file, by
 * kind as the goods' table resolves them (letter for letter, a code's trailing mark struck: supplyLaws.goodsOfListName):
 * one good; several goods; a service; a condition; a class name; nothing the table resolves. Then the owner's city
 * (seed look-city, from a dump of that one birth) in the two proposed forms. Usage: m4-words.mjs <dump.jsonl> <city.jsonl> <out.md>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { goodsOfListName } from '../../../../../../src/domain/supply/supplyLaws.js';
import { SUPPLY_GOODS } from '../../../../../../src/data/supplyGoods.js';
const [dump, cityDump, out] = process.argv.slice(2);
const towns = readFileSync(dump, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const kindOf = (label) => {
  const g = goodsOfListName(label);
  if (!g) return 'nothing the table resolves';
  if (g.length > 1) return 'several goods';
  const x = SUPPLY_GOODS[g[0]];
  if (x.class) return 'a class name';
  if (x.kind === 'service') return 'a service';
  if (x.kind === 'condition') return 'a condition';
  return 'one good';
};
const by = new Map(); const uses = new Map();
for (const t of towns) for (const [side, list] of [['import', t.imports], ['export', t.exports]]) for (const l of list) {
  const k = `${side}|${kindOf(l)}`; if (!by.has(k)) by.set(k, new Set()); by.get(k).add(l); uses.set(k, (uses.get(k) || 0) + 1);
}
const L = [`# M4: THE WORDS ON THE LISTS (${towns.length} births)`, '', `Tree: \`${execSync('git rev-parse HEAD').toString().trim()}\`. Tool: \`tools/m4-words.mjs\`.`, '', '| List | Kind | Distinct labels | Uses (labels in towns) |', '|---|---|---|---|'];
for (const [k, s] of [...by].sort()) { const [side, kind] = k.split('|'); L.push(`| ${side} | ${kind} | ${s.size} | ${uses.get(k)} |`); }
const all = new Set(towns.flatMap((t) => [...t.imports, ...t.exports]));
L.push('', `Distinct labels on either list: ${all.size}.`);
const c = JSON.parse(readFileSync(cityDump, 'utf8').trim().split('\n')[0]);
const nameOf = (g) => SUPPLY_GOODS[g]?.name ?? g;
const labelFor = (g, list) => list.find((l) => (goodsOfListName(l) || []).includes(g));
for (const [title, list, acc] of [['brought in', c.imports, c.account.imports.map((i) => i.good)], ['sold', c.exports, c.account.exports.map((e) => e.good)]]) {
  L.push('', `## The owner's city (look-city): ${title}`, '', '| Today (the record\'s label) | (a) the goods, each by its one name (the account as built) | (b) a label kept, where today\'s list has one for the good |', '|---|---|---|');
  const n = Math.max(list.length, acc.length);
  for (let i = 0; i < n; i += 1) L.push(`| ${list[i] ?? ''} | ${acc[i] ? nameOf(acc[i]) : ''} | ${acc[i] ? (labelFor(acc[i], list) ?? `(none today: ${nameOf(acc[i])})`) : ''} |`);
}
writeFileSync(out, L.join('\n').replace(/—/g, '--') + '\n'); console.log(`m4-words -> ${out}`);
