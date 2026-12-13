// sab4-old-words-files.mjs (SOUTH ASIAN BUILD 4; a measure): reads file paths on stdin and names each file that holds an old cell's word,
// the words read at run time from the pre-cells data module given (`git show eff5c5af3:src/data/namingData.js`), never typed.
import { readFileSync } from 'node:fs';
const { NAMING_DATA: O } = await import(process.argv[2]);
const ws = [O.south_asian.titles.smuggler, O.arabic.surnames[28], O.celtic.maleNames[51]].map((w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`));
const files = readFileSync(0, 'utf8').split('\n').filter(Boolean);
for (const f of files) { let t; try { t = readFileSync(f, 'utf8'); } catch { continue; } const hit = ws.map((r, i) => (r.test(t) ? ['smuggler', 'surname28', 'male51'][i] : null)).filter(Boolean); if (hit.length) console.log(f, hit.join(',')); }
