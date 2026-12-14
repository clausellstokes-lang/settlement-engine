// PEOPLES COUNT 1, unit 2: the peoples found, culture by culture, each with its count by list, as a markdown table.
// Reads PEOPLES-BY-CULTURE.tsv. Each cell is "entries (of them with no mark of another culture, another age or invention)".
// Run from the repository root: node docs/chair/2026-12-13/nineteenth/peoples-count/scripts/pivot-peoples.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rows = fs.readFileSync(path.join(ROOT, 'PEOPLES-BY-CULTURE.tsv'), 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t'));
const LISTS = ['settlementPrefixes', 'settlementSuffixes', 'maleNames', 'femaleNames', 'surnames', 'titles', 'offices', 'honorifics'];
const HEAD = ['place halves, first', 'place halves, second', "men's names", "women's names", 'family names', 'titles', 'offices', 'honorifics'];
const by = new Map();
for (const [c, p, list, all, clean] of rows) {
  const k = `${c}\u0000${p}`;
  if (!by.has(k)) by.set(k, { c, p, cells: {}, total: 0 });
  by.get(k).cells[list] = `${all} (${clean})`;
  by.get(k).total += Number(all);
}
let last = '';
const out = [];
for (const v of [...by.values()]) {
  if (v.c !== last) { out.push('', `### ${v.c}`, '', `| people | ${HEAD.join(' | ')} |`, `|---|${HEAD.map(() => '---').join('|')}|`); last = v.c; }
  out.push(`| ${v.p} | ${LISTS.map((l) => v.cells[l] || '').join(' | ')} |`);
}
console.log(out.join('\n'));
