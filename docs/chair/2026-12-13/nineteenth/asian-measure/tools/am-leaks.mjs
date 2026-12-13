#!/usr/bin/env node
/**
 * am-leaks.mjs (ASIAN MEASURE 1; a measure, it changes nothing under src or tests). The first measure's sa-leaks.mjs
 * made general by culture, with three changes, each named here:
 *   - `--culture=<key>` picks the dossiers (and the "own" titles and names that are not counted);
 *   - the bread family no longer counts a mill that is not grain's (lumber, saw, paper, fulling, ore, stamp, powder);
 *   - two families are added: `dairy` (cheese, butter, cream, curds, dairy, milk) and `wine` (wine, vintner,
 *     vineyard, grapes and must); `meat` drops "pig iron" (smelting) from its count.
 *
 *   node docs/chair/2026-12-13/nineteenth/asian-measure/tools/am-leaks.mjs <renderDir> --culture=<key> [--cluster]
 *        [--prefix=r2] [--lines=N] [--families=bread,meat,...]
 *
 * Reads <renderDir>/rows/*.json (the render of sab-render.mjs) and finds every printed line that names a thing of
 * another culture's world, by family; counts by surface (the dossier's group/tab, and Print/<chapter>) and by line
 * (digits masked; with --cluster, its capitalised words after the first masked too, so one writer's line counts once).
 * Whether a family IS a leak in a culture is the report's reading, not this tool's: it counts.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const [dir, ...flags] = process.argv.slice(2);
const flag = (n, d) => { const f = flags.find((x) => x.startsWith(`--${n}=`)); return f ? f.split('=')[1] : d; };
const CULTURE = flag('culture', 'east_asian'); const LINES = Number(flag('lines', '400')); const CLUSTER = flags.includes('--cluster'); const PREFIX = flag('prefix', null);
const ONLY = flag('families', null)?.split(',') ?? null;
const mask = (line, word) => line.replace(/\d+/g, '#').replace(/(?<=\S\s+)[A-Z][\w'’-]*/g, (w) => (word.split(',').includes(w) || /^(The|A|An|I|It|Its|They|Their)$/.test(w) ? w : 'N')).replace(/N( N)+/g, 'N');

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
const OTHERS = Object.keys(NAMING_DATA).filter((k) => k !== CULTURE);
const ownTitles = titlesOf(CULTURE);
const COMMON_ENGLISH = new Set(['Will', 'May', 'Rose', 'Mark', 'Grace', 'Hope', 'Faith', 'Joy', 'Iris', 'Ivy', 'Pearl', 'Ruby', 'Jade', 'Hawk', 'Wolf', 'Bear', 'Stone', 'Hill', 'Brook', 'Ford', 'Wood', 'Smith', 'Miller', 'Baker', 'Mason', 'Cooper', 'Fisher', 'Hunter', 'Archer', 'Carter', 'Taylor', 'Turner', 'Young', 'Long', 'Short', 'Black', 'White', 'Green', 'Brown', 'Gray', 'Grey', 'King', 'Lord', 'Lady', 'Prince', 'Duke', 'Earl', 'Knight', 'Bishop', 'Abbot', 'Prior', 'Dean', 'Sage', 'Elder', 'Priest', 'Master', 'Captain', 'Warden', 'Steward', 'Marshal', 'Chancellor', 'Consul', 'Senator', 'Tribune', 'Prefect', 'Magistrate', 'Judge', 'Council', 'Mayor', 'Sheriff', 'Reeve', 'Alderman', 'Guild', 'Abbess', 'Augustus', 'Sun', 'Moon', 'Star', 'Tor', 'Asa', 'Ali', 'Ana', 'Eva', 'Ida', 'Leo', 'Max', 'Rex', 'Una', 'Ora', 'Vera', 'Nina', 'Lena', 'Mira', 'Tara', 'Maya', 'Asha', 'Anya', 'Kai', 'Ren', 'Sol', 'Tal', 'Arne', 'Gunnar']);
/** English words the narration uses in every culture: not another culture's word. */
const ENGLISH = new Set(['Alchemist', 'Bard', 'Champion', 'Craftmaster', 'Elder', 'Guildmaster', 'Healer', 'Inquisitor', 'Judge', 'King', 'Knight', 'Lady', 'Mage', 'Master', 'Middleman', 'Moneykeeper', 'Paladin', 'Queen', 'Runner', 'Scribe', 'Sorcerer', 'Steward', 'Taxman', 'Trader', 'Warlord', 'Witchfinder', 'Harbormaster', 'High King', 'High Queen', 'Lawspeaker', 'Shaman', 'Patriarch', 'Hierophant', 'Magister', 'Legate', 'Prefect', 'Tribune', 'Consul', 'Senator', 'Druid', 'Head Monk', 'Head Nun', 'Grove Keeper']);
const otherTitles = new Set(); for (const k of OTHERS) for (const w of titlesOf(k)) if (!ownTitles.has(w) && !ENGLISH.has(w)) otherTitles.add(w);
const ownNames = new Set(['maleNames', 'femaleNames', 'surnames'].flatMap((kind) => NAMING_DATA[CULTURE]?.[kind] || []));
const otherNames = new Map();
for (const k of OTHERS) for (const kind of ['maleNames', 'femaleNames', 'surnames']) for (const n of NAMING_DATA[k][kind] || []) if (!ownNames.has(n) && !COMMON_ENGLISH.has(n) && n.length >= 4 && /^[A-Z][a-z'-]+$/.test(n)) otherNames.set(n, k);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const titleWords = [...otherTitles].filter((w) => w && w.length >= 3).sort((a, b) => b.length - a.length).map(esc);
const NOT_GRAIN_MILL = '(?<!\\b(?:[Ll]umber|[Ss]aw|[Pp]aper|[Ff]ulling|[Oo]re|[Ss]tamp|[Pp]owder) )';
const FAMILIES = {
  church: /\b(church(es|yard)?|parish(es|ioners?)?|chapels?|cathedrals?|abbe(y|ys)|priory|priories|abbots?|abbess|friars?|vicars?|vicarage|curates?|deacons?|bishops?|archbishops?|popes?|papal|parsons?|chaplains?|Sundays?|sabbath|baptis(m|ms|e|ed|ing|t|try)|christen(ing|ed)?|saints?|saint's|St\. [A-Z]|crucifix|vespers|matins|tithes?|(?<!\bthe )Mass\b(?! [Mm]igration)|(hear|heard|say|said|sing|sung|attend|attended|after|before|at) mass\b|steeple|belfr(y|ies)|church bells?|parochial|godparents?|holy water|confession(al)?)\b/i,
  bread: new RegExp(`\\b(bread(s|ed)?|loaf|loaves|bakers?|baker's|bakeries|bakery|bakehouses?|${NOT_GRAIN_MILL}mills?|millers?|miller's|${NOT_GRAIN_MILL}milling|millstones?|flour|ale(house)?s?|beer|brew(er|ers|ery|house)|rye|barley|oats|oatcakes?|porridge|pottage|wheat ?fields?|threshing)\\b`, 'i'),
  dairy: /\b(cheeses?|cheesemak\w*|butter|buttermilk|cream|creamer(y|ies)|curds?|dair(y|ies)|milk)\b/i,
  meat: /\b(beef|oxen roasted|ox (turned|roasted)|whole ox|veal|pork|pigs?(?! iron)|swine|hogs?|ham|hams|bacon|sausages?|lard|piglets?|boar)\b/i,
  wine: /\b(wines?|vintners?|vineyards?|vintages?|winemak\w*|grapes and must)\b/i,
  title: new RegExp(`\\b(${titleWords.join('|')})\\b`),
  estate: /\b(reeves?|aldermen|alderman|burghers?|sheriffs?|squires?|knights?|knighted|barons?|baronial|earls?|dukes?|ducal|thanes?|yeom[ae]n|serfs?|villeins?|manor(s|ial)?|castellans?|seneschals?|castles?)\b/i,
};
const NAME_RE = /\b[A-Z][a-z'-]{3,}\b/g;
const LOWER = new Set();
const isLeakName = (w) => otherNames.has(w) && !LOWER.has(w.toLowerCase());
const files = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json'));
const towns = files.map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === CULTURE && (!PREFIX || t.seed.startsWith(PREFIX)));
for (const t of towns) for (const ls of Object.values(t.views)) for (const l of ls) for (const w of l.match(/\b[a-z][a-z'-]+\b/g) || []) LOWER.add(w);
const bySurface = {}; const byLine = {}; const townHit = {}; const tierHit = {};
const surfaceOf = (view) => view.split('/')[0] + '/' + (view.split('/')[1] || '');
const fams = ONLY ? Object.fromEntries(Object.entries(FAMILIES).filter(([k]) => ONLY.includes(k))) : FAMILIES;
const withNames = !ONLY || ONLY.includes('name');
for (const t of towns) {
  const seenFam = new Set();
  for (const [view, lines] of Object.entries(t.views)) {
    for (const line of lines) {
      const hits = [];
      for (const [fam, re] of Object.entries(fams)) { const m = line.match(re); if (m) hits.push([fam, m[0]]); }
      if (withNames) { const names = (line.match(NAME_RE) || []).filter(isLeakName); if (names.length) hits.push(['name', names.join(',')]); }
      for (const [fam, word] of hits) {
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
console.log(`## am-leaks over ${towns.length} ${CULTURE} dossiers${PREFIX ? ` (seeds ${PREFIX}*)` : ''}\n`);
console.log('| family | towns with one or more | by tier | printed lines (with repeats across views) | distinct lines (digits masked) |');
console.log('|---|---|---|---|---|');
for (const fam of [...Object.keys(fams), ...(withNames ? ['name'] : [])]) {
  const ls = Object.values(byLine).filter((e) => e.fam === fam);
  console.log(`| ${fam} | ${townHit[fam] || 0} of ${towns.length} | ${JSON.stringify(tierHit[fam] || {})} | ${ls.reduce((n, e) => n + e.hits, 0)} | ${ls.length} |`);
}
console.log('\n### by surface (group/tab), printed lines, the twelve largest\n');
for (const [fam, m] of Object.entries(bySurface)) console.log(`- ${fam}: ${Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([s, n]) => `${s} ${n}`).join('; ')}`);
console.log('\n### by word (lower case), towns and printed lines\n');
console.log('| family | word | towns | lines |'); console.log('|---|---|---|---|');
const byWord = {};
for (const e of Object.values(byLine)) for (const w0 of e.word.split(',')) { const w = w0.toLowerCase(); const b = (byWord[`${e.fam}|${w}`] ||= { fam: e.fam, w, towns: new Set(), hits: 0 }); e.towns.forEach((x) => b.towns.add(x)); b.hits += e.hits; }
for (const b of Object.values(byWord).sort((a, b) => a.fam.localeCompare(b.fam) || b.towns.size - a.towns.size)) console.log(`| ${b.fam} | ${b.w} | ${b.towns.size} | ${b.hits} |`);
console.log('\n### distinct lines, most towns first\n');
console.log('| family | word | towns | surfaces | line (one seed) |'); console.log('|---|---|---|---|---|');
for (const e of Object.values(byLine).sort((a, b) => b.towns.size - a.towns.size || a.fam.localeCompare(b.fam)).slice(0, LINES)) {
  console.log(`| ${e.fam} | ${e.word} | ${e.towns.size} | ${[...e.surfaces].slice(0, 4).join('; ')} | ${e.line.slice(0, 200).replace(/\|/g, '/')} (${e.seed}) |`);
}
