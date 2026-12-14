// PEOPLES COUNT 1, unit 4: each people's distinct names by list, clean (no mark of another culture, another age or
// invention) and all, from PEOPLES.tsv. A people met in a culture not its own (marked ANOTHER CULTURE'S) is counted
// as that people's candidate. Run: node docs/chair/2026-12-13/nineteenth/peoples-count/scripts/unit4-against-bar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rows = fs.readFileSync(path.join(ROOT, 'PEOPLES.tsv'), 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t'));
const LISTS = { maleNames: 'men', femaleNames: 'women', surnames: 'family' };
const t = {};
for (const [c, , key, , entry, people, , mark] of rows) {
  const list = LISTS[key.split('.')[1]];
  if (!list || !people || people === 'plain') continue;
  const home = /ANOTHER CULTURE'S/.test(mark) ? 'candidates from other cultures' : c;
  const k = `${people}\t${home}`;
  t[k] ??= { men: [new Set(), new Set()], women: [new Set(), new Set()], family: [new Set(), new Set()] };
  t[k][list][1].add(entry);
  if (!/ANOTHER|INVENTED/.test(mark)) t[k][list][0].add(entry);
}
console.log(['people', 'culture', 'men clean', 'men all', 'women clean', 'women all', 'family clean', 'family all'].join('\t'));
for (const [k, v] of Object.entries(t).sort()) console.log([k, v.men[0].size, v.men[1].size, v.women[0].size, v.women[1].size, v.family[0].size, v.family[1].size].join('\t'));
