// PEOPLES COUNT 1, unit 2: builds PEOPLES.tsv and PEOPLES-BY-CULTURE.tsv from the sort files in ../sort/.
// Run from the repository root: node docs/chair/2026-12-13/nineteenth/peoples-count/scripts/build-peoples.mjs [culture ...]
// With no culture named it builds every culture whose sort file exists. It reads the product's tables as they stand
// and changes nothing of the product.
//
// A sort file exports SORT = { <list key>: { D: 'people|GRADE|marks|note', O: { '<entry>': 'people|GRADE|marks|note' } } }.
// GRADE: S = SURE, L = LIKELY, U = UNPLACED. marks, comma-separated: SH = SHARED, C:<id> = ANOTHER CULTURE'S (<id>),
// A = ANOTHER AGE, I = INVENTED, F = FAITH, SLUR. An entry under O whose value is 'SLUR' is written as file, key,
// index and the mark SLUR alone. An O entry matches every index that holds that exact entry; an O key '@<list>.<key>'
// matches by the table's key instead, so that a word judged a slur is never written in a sort file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { NAMING_DATA } from '../../../../../../src/data/namingData.js';
import { CULTURE_OFFICE_TITLES } from '../../../../../../src/data/cultureOfficeTitles.js';
import { FACE_HONORIFICS_BY_CULTURE } from '../../../../../../src/data/faceHonorifics.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const IDS = ['germanic','latin','celtic','arabic','norse','slavic','east_asian','mesoamerican','south_asian','steppe','greek'];
const GRADE = { S: 'SURE', L: 'LIKELY', U: 'UNPLACED' };
const MARK = (m) => m === 'SH' ? 'SHARED' : m === 'A' ? 'ANOTHER AGE' : m === 'I' ? 'INVENTED' : m === 'F' ? 'FAITH'
  : m === 'SLUR' ? 'SLUR' : m.startsWith('C:') ? `ANOTHER CULTURE'S (${m.slice(2)})` : (() => { throw new Error(`bad mark ${m}`); })();

// Every entry of a culture, in one order: the name lists, then the titles, then the offices, then the honorifics.
function entriesOf(c) {
  const out = [];
  const N = NAMING_DATA[c];
  for (const k of ['settlementPrefixes', 'settlementSuffixes', 'maleNames', 'femaleNames', 'surnames'])
    N[k].forEach((e, i) => out.push({ file: 'src/data/namingData.js', key: `${c}.${k}`, list: k, index: String(i), entry: e }));
  for (const [k, v] of Object.entries(N.titles))
    out.push({ file: 'src/data/namingData.js', key: `${c}.titles.${k}`, list: 'titles', index: '0', entry: v });
  const T = CULTURE_OFFICE_TITLES[c] || {};
  for (const [fam, tiers] of Object.entries(T)) for (const [tier, v] of Object.entries(tiers)) {
    if (typeof v === 'string') out.push({ file: 'src/data/cultureOfficeTitles.js', key: `${c}.${fam}.${tier}`, list: 'offices', index: '0', entry: v });
    else for (const [sex, w] of Object.entries(v)) out.push({ file: 'src/data/cultureOfficeTitles.js', key: `${c}.${fam}.${tier}`, list: 'offices', index: sex, entry: w });
  }
  const H = FACE_HONORIFICS_BY_CULTURE[c] || {};
  for (const [face, pool] of Object.entries(H)) pool.forEach((v, i) => {
    if (typeof v === 'string') out.push({ file: 'src/data/faceHonorifics.js', key: `${c}.${face}`, list: 'honorifics', index: String(i), entry: v });
    else for (const [sex, w] of Object.entries(v)) out.push({ file: 'src/data/faceHonorifics.js', key: `${c}.${face}`, list: 'honorifics', index: `${i}.${sex}`, entry: w });
  });
  return out;
}

const wanted = process.argv.slice(2).length ? process.argv.slice(2) : IDS.filter((c) => fs.existsSync(path.join(ROOT, 'sort', `${c}.mjs`)));
const rows = [];
const summary = [];
for (const c of wanted) {
  const { SORT } = await import(pathToFileURL(path.join(ROOT, 'sort', `${c}.mjs`)).href);
  const used = new Set();
  const counts = {};
  for (const e of entriesOf(c)) {
    const spec = SORT[e.list];
    if (!spec) throw new Error(`${c}: no sort for ${e.list}`);
    const byKey = `@${e.key.split('.').slice(1).join('.')}`;
    const o = spec.O?.[byKey] ?? spec.O?.[e.entry];
    if (spec.O?.[byKey] !== undefined) used.add(`${e.list}\u0000${byKey}`);
    else if (o !== undefined) used.add(`${e.list}\u0000${e.entry}`);
    if (o === 'SLUR') { rows.push([c, e.file, e.key, e.index, '', '', '', 'SLUR', '']); continue; }
    const [people, g, marks = '', note = ''] = (o ?? spec.D).split('|');
    if (!GRADE[g]) throw new Error(`${c} ${e.list} ${e.entry}: bad grade ${g}`);
    const markText = marks ? marks.split(',').map(MARK).join(', ') : '';
    rows.push([c, e.file, e.key, e.index, e.entry, people, GRADE[g], markText, note]);
    const k = `${people}\u0000${e.list}`;
    counts[k] ??= { people, list: e.list, all: 0, clean: 0 };
    counts[k].all += 1;
    if (!/A|I|C:/.test(marks.replace('SH', ''))) counts[k].clean += 1;
  }
  for (const [list, spec] of Object.entries(SORT)) for (const name of Object.keys(spec.O || {}))
    if (!used.has(`${list}\u0000${name}`)) throw new Error(`${c} ${list}: override "${name}" matches no entry`);
  for (const v of Object.values(counts)) summary.push([c, v.people, v.list, v.all, v.clean]);
}
const HEAD = ['culture', 'file', 'key', 'index', 'entry', 'people', 'grade', 'mark', 'note'];
const tsv = (rs) => rs.map((r) => r.join('\t')).join('\n') + '\n';
// Merge with the cultures already written, so one culture can be built at a time.
const outFile = path.join(ROOT, 'PEOPLES.tsv');
const kept = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t')).filter((r) => !wanted.includes(r[0])) : [];
const all = [...kept, ...rows].sort((a, b) => IDS.indexOf(a[0]) - IDS.indexOf(b[0]));
fs.writeFileSync(outFile, tsv([HEAD, ...all]));
const sumFile = path.join(ROOT, 'PEOPLES-BY-CULTURE.tsv');
const keptS = fs.existsSync(sumFile) ? fs.readFileSync(sumFile, 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t')).filter((r) => !wanted.includes(r[0])) : [];
const LISTS = ['settlementPrefixes', 'settlementSuffixes', 'maleNames', 'femaleNames', 'surnames', 'titles', 'offices', 'honorifics'];
const allS = [...keptS, ...summary].sort((a, b) => IDS.indexOf(a[0]) - IDS.indexOf(b[0]) || a[1].localeCompare(b[1]) || LISTS.indexOf(a[2]) - LISTS.indexOf(b[2]));
fs.writeFileSync(sumFile, tsv([['culture', 'people', 'list', 'entries', 'entries with no mark of another culture, another age or invention'], ...allS]));
console.log(`wrote ${rows.length} rows for ${wanted.join(', ')}`);
