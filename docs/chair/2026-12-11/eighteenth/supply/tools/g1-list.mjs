#!/usr/bin/env node
/**
 * g1-list.mjs (SUPPLY 1, G1: the list for the chair's ruling; a reader's tool).
 *   node docs/chair/2026-12-11/eighteenth/supply/tools/g1-list.mjs <list.md>
 * Writes the goods table as one markdown table by kind: key, printed name (new), kind, how many of today's table names
 * mean it (and the compound names it stands in), and today's names beside it (old). Then the compound names.
 */
import { writeFileSync } from 'node:fs';
import { SUPPLY_GOODS, SUPPLY_COMPOUND_NAMES, SUPPLY_GOOD_KINDS } from '../../../../../../src/data/supplyGoods.js';

const out = process.argv[2];
if (!out) { console.error('usage: g1-list.mjs <list.md>'); process.exit(2); }
const inCompounds = new Map();
for (const [n, keys] of Object.entries(SUPPLY_COMPOUND_NAMES)) for (const k of keys) inCompounds.set(k, (inCompounds.get(k) || 0) + 1);
const esc = (s) => String(s).replace(/\|/g, '\\|');
let md = '| Key | Printed name (new) | Kind | Names | In compounds | Today\'s names (old) |\n|---|---|---|---|---|---|\n';
const counts = {};
for (const kind of SUPPLY_GOOD_KINDS) for (const [k, g] of Object.entries(SUPPLY_GOODS).filter(([, g]) => g.kind === kind).sort((a, b) => a[0].localeCompare(b[0]))) {
  counts[kind] = (counts[kind] || 0) + 1;
  md += `| \`${k}\` | ${esc(g.name)} | ${kind} | ${g.names.length} | ${inCompounds.get(k) || 0} | ${g.names.map(esc).join('; ') || '(only within a compound name)'} |\n`;
}
md += '\n| Compound name of today\'s tables | Goods, in order |\n|---|---|\n';
for (const [n, keys] of Object.entries(SUPPLY_COMPOUND_NAMES)) md += `| ${esc(n)} | ${keys.map((k) => `\`${k}\``).join(', ')} |\n`;
writeFileSync(out, md);
console.log(JSON.stringify({ goods: Object.keys(SUPPLY_GOODS).length, byKind: counts, compounds: Object.keys(SUPPLY_COMPOUND_NAMES).length, names: Object.values(SUPPLY_GOODS).reduce((a, g) => a + g.names.length, 0) }));
