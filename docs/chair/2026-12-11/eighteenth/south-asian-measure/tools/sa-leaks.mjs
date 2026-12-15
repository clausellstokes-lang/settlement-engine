#!/usr/bin/env node
/**
 * sa-leaks.mjs (SOUTH ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-leaks.mjs <renderDir> [--lines=N] [--family=x]
 *
 * Question (2): reads the rendered dossiers that sa-render.mjs wrote (<renderDir>/rows/*.json; South Asian births
 * only are counted) and finds every printed line that names a thing of another culture's world, by family:
 *   church   the church's words (church, parish, chapel, cathedral, abbey, Sunday, mass, baptism, saints, bishop...)
 *   bread    bread and the mill as the food words (bread, loaf, baker, mill, flour, ale, rye, porridge...)
 *   meat     beef and pork, which a South Asian table reads as a respect question (beef, ox on the spit, pork...)
 *   title    another culture's office or honorific word (from the ten other cultures' own tables, less the
 *            words South Asian shares) and the European estate words (reeve, alderman, manor, knight...)
 *   name     another culture's personal name (the ten other cultures' name lists, less South Asian's own and
 *            common English words), printed as a capitalised word
 * Counts by surface (the dossier's group/tab) and by line (digits masked, so a line's template counts once per
 * town; with --cluster, its capitalised words after the first are masked too, so one writer's line counts once);
 * prints each distinct line with its town count, its surfaces and one seed. Markdown out.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const [dir, ...flags] = process.argv.slice(2);
const flag = (n, d) => { const f = flags.find((x) => x.startsWith(`--${n}=`)); return f ? f.split('=')[1] : d; };
const LINES = Number(flag('lines', '400')); const CLUSTER = flags.includes('--cluster'); const PREFIX = flag('prefix', null); // --prefix=r2: the banked corpus's births alone
/** --cluster: a line's template, its capitalised words after the first masked as N (names, places), digits as #. */
const mask = (line, word) => line.replace(/\d+/g, '#').replace(/(?<=\S\s+)[A-Z][\w'’-]*/g, (w) => (word.split(',').includes(w) || /^(The|A|An|I|It|Its|They|Their)$/.test(w) ? w : 'N')).replace(/N( N)+/g, 'N'); const ONLY = flag('family', null);

const { CULTURE_OFFICE_TITLES } = await import(resolve(ROOT, 'src/data/cultureOfficeTitles.js'));
const { FACE_HONORIFICS_BY_CULTURE } = await import(resolve(ROOT, 'src/data/faceHonorifics.js'));
const { NAMING_DATA } = await import(resolve(ROOT, 'src/data/namingData.js'));
const cellWords = (c) => (typeof c === 'string' ? [c] : c && typeof c === 'object' ? [c.male, c.female].filter(Boolean) : []);
const titlesOf = (k) => {
  const out = new Set();
  for (const l of Object.values(CULTURE_OFFICE_TITLES[k] || {})) for (const c of Object.values(l || {})) cellWords(c).forEach((w) => out.add(w));
  for (const l of Object.values(FACE_HONORIFICS_BY_CULTURE[k] || {})) for (const c of l) cellWords(c).forEach((w) => out.add(w));
  for (const w of Object.values(NAMING_DATA[k]?.titles || {})) out.add(w);
  return out;
};
const OTHERS = Object.keys(NAMING_DATA).filter((k) => k !== 'south_asian');
const saTitles = titlesOf('south_asian');
const COMMON_ENGLISH = new Set(['Will', 'May', 'Rose', 'Mark', 'Grace', 'Hope', 'Faith', 'Joy', 'Iris', 'Ivy', 'Pearl', 'Ruby', 'Jade', 'Hawk', 'Wolf', 'Bear', 'Stone', 'Hill', 'Brook', 'Ford', 'Wood', 'Smith', 'Miller', 'Baker', 'Mason', 'Cooper', 'Fisher', 'Hunter', 'Archer', 'Carter', 'Taylor', 'Turner', 'Young', 'Long', 'Short', 'Black', 'White', 'Green', 'Brown', 'Gray', 'Grey', 'King', 'Lord', 'Lady', 'Prince', 'Duke', 'Earl', 'Knight', 'Bishop', 'Abbot', 'Prior', 'Dean', 'Sage', 'Elder', 'Priest', 'Master', 'Captain', 'Warden', 'Steward', 'Marshal', 'Chancellor', 'Consul', 'Senator', 'Tribune', 'Prefect', 'Magistrate', 'Judge', 'Council', 'Mayor', 'Sheriff', 'Reeve', 'Alderman', 'Guild', 'Abbess', 'Augustus', 'Sun', 'Moon', 'Star', 'Tor', 'Asa', 'Ali', 'Ana', 'Eva', 'Ida', 'Leo', 'Max', 'Rex', 'Una', 'Ora', 'Vera', 'Nina', 'Lena', 'Mira', 'Tara', 'Maya', 'Asha', 'Anya', 'Kai', 'Ren', 'Sol', 'Tal', 'Arne', 'Gunnar']);
/** English words the narration uses in every culture (not another culture's word), and the Indo-Persian titles that
 * South Asian courts themselves used (Delhi Sultanate, Deccan, Mughal): neither is counted as a leak. */
const ENGLISH = new Set(['Alchemist', 'Bard', 'Champion', 'Craftmaster', 'Elder', 'Guildmaster', 'Healer', 'Inquisitor', 'Judge', 'King', 'Knight', 'Lady', 'Mage', 'Master', 'Middleman', 'Moneykeeper', 'Paladin', 'Queen', 'Runner', 'Scribe', 'Sorcerer', 'Steward', 'Taxman', 'Trader', 'Warlord', 'Witchfinder', 'Harbormaster', 'High King', 'High Queen', 'Lawspeaker', 'Shaman', 'Patriarch', 'Hierophant', 'Magister', 'Legate', 'Prefect', 'Tribune', 'Consul', 'Senator', 'Druid']);
const INDO_PERSIAN = new Set(['Sultan', 'Sultana', 'Emir', 'Emira', 'Amir al-Juyush', 'Wali', 'Qadi', 'Hakim', 'Amildar', 'Bakhshi', 'Nazir', 'Shahbandar', 'Sarraf', 'Katib', 'Muhtasib', 'Naqib', 'Imam', 'Tabib', 'Kotwal', 'Tajir', 'Ustadh']);
const otherTitles = new Set(); for (const k of OTHERS) for (const w of titlesOf(k)) if (!saTitles.has(w) && !ENGLISH.has(w) && !INDO_PERSIAN.has(w)) otherTitles.add(w);
const saNames = new Set(['maleNames', 'femaleNames', 'surnames'].flatMap((kind) => NAMING_DATA.south_asian[kind] || []));
const otherNames = new Map();
for (const k of OTHERS) for (const kind of ['maleNames', 'femaleNames', 'surnames']) for (const n of NAMING_DATA[k][kind] || []) if (!saNames.has(n) && !COMMON_ENGLISH.has(n) && n.length >= 4 && /^[A-Z][a-z'-]+$/.test(n)) otherNames.set(n, k);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const titleWords = [...otherTitles].filter((w) => w && w.length >= 3).sort((a, b) => b.length - a.length).map(esc);

const FAMILIES = {
  church: /\b(church(es|yard)?|parish(es|ioners?)?|chapels?|cathedrals?|abbe(y|ys)|priory|priories|abbots?|abbess|friars?|vicars?|vicarage|curates?|deacons?|bishops?|archbishops?|popes?|papal|parsons?|chaplains?|Sundays?|sabbath|baptis(m|ms|e|ed|ing|t|try)|christen(ing|ed)?|saints?|saint's|St\. [A-Z]|crucifix|vespers|matins|tithes?|(?<!\bthe )Mass\b(?! [Mm]igration)|(hear|heard|say|said|sing|sung|attend|attended|after|before|at) mass\b|steeple|belfr(y|ies)|church bells?|parochial|godparents?|holy water|confession(al)?)\b/i,
  bread: /\b(bread(s|ed)?|loaf|loaves|bakers?|baker's|bakeries|bakery|bakehouses?|mills?|millers?|miller's|milling|millstones?|flour|ale(house)?s?|beer|brew(er|ers|ery|house)|rye|barley|oats|oatcakes?|porridge|pottage|wheat ?fields?|threshing)\b/i,
  meat: /\b(beef|oxen roasted|ox (turned|roasted)|whole ox|veal|pork|pigs?|swine|hogs?|ham|hams|bacon|sausages?|lard|piglets?|boar)\b/i,
  title: new RegExp(`\\b(${titleWords.join('|')})\\b`),
  estate: /\b(reeves?|aldermen|alderman|burghers?|sheriffs?|squires?|knights?|knighted|barons?|baronial|earls?|dukes?|ducal|thanes?|yeom[ae]n|serfs?|villeins?|manor(s|ial)?|castellans?|seneschals?|castles?)\b/i,
};
const NAME_RE = /\b[A-Z][a-z'-]{3,}\b/g;
let LOWER = new Set();
const isLeakName = (w) => otherNames.has(w) && !LOWER.has(w.toLowerCase());

const files = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json'));
const towns = files.map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === 'south_asian' && (!PREFIX || t.seed.startsWith(PREFIX)));
for (const t of towns) for (const ls of Object.values(t.views)) for (const l of ls) for (const w of l.match(/\b[a-z][a-z'-]+\b/g) || []) LOWER.add(w);
const bySurface = {}; const byLine = {}; const townHit = {}; const tierHit = {};
const surfaceOf = (view) => view.split('/')[0] + '/' + (view.split('/')[1] || '');
for (const t of towns) {
  const seenFam = new Set();
  for (const [view, lines] of Object.entries(t.views)) {
    for (const line of lines) {
      const fams = [];
      for (const [fam, re] of Object.entries(FAMILIES)) { const m = line.match(re); if (m) fams.push([fam, m[0]]); }
      const names = (line.match(NAME_RE) || []).filter(isLeakName);
      if (names.length) fams.push(['name', names.join(',')]);
      for (const [fam, word] of fams) {
        if (ONLY && fam !== ONLY) continue;
        const key = `${fam}|${CLUSTER ? mask(line, word) : line.replace(/\d+/g, '#')}`;
        const s = surfaceOf(view);
        (bySurface[fam] ||= {})[s] = (bySurface[fam][s] || 0) + 1;
        const e = (byLine[key] ||= { fam, word, line, towns: new Set(), surfaces: new Set(), seed: t.seed, hits: 0 });
        e.towns.add(t.seed); e.surfaces.add(s); e.hits += 1;
        if (!seenFam.has(fam)) { seenFam.add(fam); townHit[fam] = (townHit[fam] || 0) + 1; (tierHit[fam] ||= {})[t.tier] = ((tierHit[fam] ||= {})[t.tier] || 0) + 1; }
      }
    }
  }
}
console.log(`## sa-leaks over ${towns.length} South Asian dossiers (${dir})\n`);
console.log('| family | towns with one or more | by tier | printed lines (with repeats across views) | distinct lines (digits masked) |');
console.log('|---|---|---|---|---|');
for (const fam of [...Object.keys(FAMILIES), 'name']) {
  const ls = Object.values(byLine).filter((e) => e.fam === fam);
  console.log(`| ${fam} | ${townHit[fam] || 0} of ${towns.length} | ${JSON.stringify(tierHit[fam] || {})} | ${ls.reduce((n, e) => n + e.hits, 0)} | ${ls.length} |`);
}
console.log('\n### by surface (group/tab), printed lines\n');
for (const [fam, m] of Object.entries(bySurface)) console.log(`- ${fam}: ${Object.entries(m).sort((a, b) => b[1] - a[1]).map(([s, n]) => `${s} ${n}`).join('; ')}`);
console.log('\n### by word (lower case), towns and printed lines\n');
console.log('| family | word | towns | lines | surfaces |'); console.log('|---|---|---|---|---|');
const byWord = {};
for (const e of Object.values(byLine)) for (const w0 of e.word.split(',')) { const w = w0.toLowerCase(); const b = (byWord[`${e.fam}|${w}`] ||= { fam: e.fam, w, towns: new Set(), hits: 0, surfaces: new Set() }); e.towns.forEach((t) => b.towns.add(t)); b.hits += e.hits; e.surfaces.forEach((x) => b.surfaces.add(x)); }
for (const b of Object.values(byWord).sort((a, b) => a.fam.localeCompare(b.fam) || b.towns.size - a.towns.size)) console.log(`| ${b.fam} | ${b.w} | ${b.towns.size} | ${b.hits} | ${[...b.surfaces].join('; ')} |`);
console.log('\n### distinct lines, most towns first\n');
console.log('| family | word | towns | surfaces | line (one seed) |'); console.log('|---|---|---|---|---|');
for (const e of Object.values(byLine).sort((a, b) => b.towns.size - a.towns.size || a.fam.localeCompare(b.fam)).slice(0, LINES)) {
  console.log(`| ${e.fam} | ${e.word} | ${e.towns.size} | ${[...e.surfaces].join('; ')} | ${e.line.slice(0, 260).replace(/\|/g, '/')} (${e.seed}) |`);
}
