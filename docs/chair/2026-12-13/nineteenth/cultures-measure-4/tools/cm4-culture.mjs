#!/usr/bin/env node
/**
 * cm4-culture.mjs (CULTURES MEASURE 4; a measure, it changes nothing and writes nothing but stdout). The tables the
 * earlier readers' tools (cm-promises.mjs, cm-food-words.mjs, cm-naming.mjs) hold for their cultures, for this seat's
 * three, read over the rendered rows alone (no birth):
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-4/tools/cm4-culture.mjs <renderDir> --culture=<latin|greek|slavic>
 *
 *   RENAMED: for each renamed family of N-12 point 4's table in this culture, the towns that hold the house, and in them
 *     the printed lines that carry the old word or say what the new name denies, by word.
 *   PROMISES: each profile term, the towns where it prints OUTSIDE the profile's own sentences (a line holding forty
 *     characters of a profile sentence, its twins included, is the profile quoting itself) and the towns only inside.
 *   OFFICES: each word of the culture's office table, its honorifics and its naming titles: towns and printed lines.
 *   NAMES: each naming-list entry this seat's reading flags, by kind of defect: towns and printed lines that carry it as
 *     a word on the people's surfaces (World/NPCs, World/Relationships, Print/NPC Quick Reference, Print/Notable NPCs).
 *     A count of printed lines, not of people (no birth is made here).
 *   FOOD: the food and drink words, towns and printed lines, and whether the profile's foodways sentences print.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const [dir, ...flags] = process.argv.slice(2);
const CULTURE = (flags.find((f) => f.startsWith('--culture=')) || '--culture=latin').split('=')[1];
const { CULTURE_PROFILES, CULTURE_LINE_SIBLINGS } = await import(resolve(ROOT, 'src/data/cultureProfiles.js'));
const { CULTURE_OFFICE_TITLES } = await import(resolve(ROOT, 'src/data/cultureOfficeTitles.js'));
const { FACE_HONORIFICS_BY_CULTURE } = await import(resolve(ROOT, 'src/data/faceHonorifics.js'));
const { NAMING_DATA } = await import(resolve(ROOT, 'src/data/namingData.js'));

const RENAMED = {
  latin: [['Burial grounds and charnel house', 'Great burial grounds', /\bcharnel\b|\bossuar/i], ['Alehouse|Ale house', 'Wine house', /\b(ale|ales|beer|brew\w*|alewife|hops)\b/i], ['Market square|Multiple market squares', 'Forum', /\bmarket squares?\b/i], ['Bardic college', 'College of music', /\b(bards?|bardic)\b/i], ['Druid Circle', 'Grove Circle', /\b(druids?|druidic|archdruid)\b/i]],
  greek: [['Burial grounds and charnel house', 'Great burial grounds', /\bcharnel\b|\bossuar/i], ['Alehouse|Ale house', 'Wine house', /\b(ale|ales|beer|brew\w*|alewife|hops)\b/i], ['Market square|Multiple market squares', 'Agora', /\bmarket squares?\b/i], ['Bardic college', 'College of music', /\b(bards?|bardic)\b/i], ['Gladiatorial school', 'Wrestling school', /\b(gladiators?|gladiatorial|lanista|arena fighters?)\b/i], ['Colosseum/arena', 'Great arena', /\bcolosseum\b/i], ['Druid Circle', 'Grove Circle', /\b(druids?|druidic|archdruid)\b/i]],
  slavic: [['Gladiatorial school', 'School of arms', /\b(gladiators?|gladiatorial|lanista)\b/i], ['Colosseum/arena', 'Great arena', /\bcolosseum\b/i], ['Druid Circle', 'Grove Circle', /\b(druids?|druidic|archdruid)\b/i]],
};
const PROMISES = {
  latin: ['squares?|piazzas?', 'arcades?|arcaded', 'fountains?', 'processions?', 'confraternit(y|ies)', 'shrines?', 'priesthoods?', 'notar(y|ies|ial)', 'contracts?', 'warehous\\w+', 'tolls?', 'patrons?|patronage', 'clients?|clientage', 'magistrates?', 'charters?', 'courts?', 'baths?|bathhouses?', 'olives?|olive oil', 'preserved fish|salted fish|salt fish', 'pulses|lentils|beans|chickpeas', 'courtyards?', 'colonnades?|columns?', 'aqueducts?', 'tiled? roofs?|roof tiles', 'levy|levies'],
  greek: ['agora', 'stoas?', 'shrines?', 'sanctuar(y|ies)', 'theat(er|re)s?', 'harbou?rs?', 'assembl(y|ies)', 'magistrates?', 'patrons?|patronage', 'associations?', 'myster(y|ies)', 'oracles?', 'festivals?', 'olives?|olive oil', 'cheeses?', 'citizens?|citizenship', 'musters?|levy|levies', 'towers?', 'academ(y|ies)|philosoph\\w+', 'gymnasi(um|a)|wrestl\\w+', 'tax-farm\\w*|tax farm\\w*', 'brokers?', 'coin exchange|money-?chang\\w+', 'colonnad\\w+', 'whitewash\\w*'],
  slavic: ['timber', 'compounds?', 'kitchen gardens?', 'greens?', 'riverbanks?|river stairs', 'assembl(y|ies)', 'elders?', 'princes?|princely', 'tribute', 'fairs?', 'wax', 'furs?', 'rye', 'millet', 'cabbages?', 'mushrooms?', 'pickl\\w+|ferment\\w+', 'palisades?', 'ditch(es)?', 'bathhouses?|baths?', 'wells?', 'ancestors?|ancestral', 'springs?', 'retinues?', 'painted'],
};
const NAMES = {
  latin: {
    'one famous person (a ruler, an author, a figure of the stories)': ['Nero', 'Caesar', 'Hadrian', 'Cicero', 'Scipio', 'Brutus', 'Cato', 'Tacitus', 'Seianus', 'Messalina', 'Zenobia', 'Tertullian', 'Vergilius', 'Plinius', 'Lucretia'],
    "a horse's name": ['Incitatus'],
    "a god's name": ['Quirinus', 'Egeria', 'Perenna'],
    "a people's name; an office or class word": ['Afer', 'Eques'],
    "another world's name": ['Walpurga', 'Yelena', 'Xenia', 'Isidora', 'Orestes', 'Perdix'],
    'two spellings of one name': ['Iulius', 'Iulia'],
  },
  greek: {
    'a name of God, a god or a holy figure': ['Christos', 'Xristos', 'Emmanuel', 'Heracles', 'Tyche', 'Platytera'],
    'one famous person (a figure of the stories, an author, a philosopher)': ['Achilles', 'Agamemnon', 'Aischylos', 'Aristoteles', 'Sofokles', 'Xenophon', 'Diogenes', 'Hypatia', 'Penelope', 'Kassandra', 'Elektra'],
    "an office or title, or a dynasty's or a city's name, as a given name": ['Kyr', 'Basilissa', 'Sevaste', 'Despoina', 'Komnenissa', 'Palaiologissa', 'Laskarina', 'Komnenou', 'Nikomedissa', 'Makedonissa', 'Protostrator'],
    'a ruler\'s number on a given name': ['Alexios II', 'Andronikos I', 'Georgios II'],
    "another world's name": ['Kalojan', 'Raoul', 'Loudovika', 'Manuela'],
    'two spellings of one name, or a misspelling': ['Michail', 'Constantinos', 'Thodoros', 'Theofanis', 'Comnenus', 'Vryennios', 'Palaiolagos', 'Tornikios', 'Irini', 'Ekaterini', 'Evdokia', 'Poulcheria'],
  },
  slavic: {
    'a modern name in a list of one age, or a pet form': ['Svetlana', 'Natasha', 'Zhanna', 'Snežana', 'Vesna', 'Larisa', 'Inna', 'Angela', 'Viktoriya', 'Liliya', 'Denis', 'Artem', 'Vadim', 'Ruslan', 'Tanya', 'Sonya', 'Olia', 'Zina', 'Luba'],
    "a famous person's or a dynasty's name": ['Medvedev', 'Romanov', 'Zhukov'],
    "another world's name": ['Timur', 'Guido', 'Ezechiel', 'Wenceslas', 'Xeno', 'Lukas'],
    "a name on the wrong sex's list": ['Jordanka', 'Zhukova'],
    'two spellings of one name': ['Bohdan', 'Dmytro', 'Jevgeni', 'Darya', 'Nataša', 'Jelena', 'Olena', 'Kovalyov', 'Christo', 'Wenceslas', 'Gordanka'],
  },
};
const FOOD = ['ale|ales|alehouse|beer|brewer\\w*|brewery|brewhouse', 'wines?|vintners?|vineyards?|grapes', 'olives?|olive oil', 'garum|fish sauce', 'bread|loaves|loaf', 'porridge|pottage|gruel', 'rye', 'millet', 'barley', 'oats', 'cabbages?', 'mushrooms?', 'kvass', 'mead', 'cheeses?', 'milk|butter|dairy', 'beef', 'pork|bacon|ham', 'mutton|lamb', 'goats?', 'fish', 'Beef, pork, mutton'];

const towns = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === CULTURE);
const P = CULTURE_PROFILES[CULTURE];
const texts = []; const walk = (v) => { if (typeof v === 'string') texts.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (typeof v.text === 'string') texts.push(v.text); else Object.values(v).forEach(walk); } };
for (const k of ['builtForm', 'civicPattern', 'exchangePattern', 'foodways', 'sacredLife', 'defensePattern', 'socialTexture', 'architecturalDetails']) walk(P[k]);
for (const [, sibs] of Object.entries(CULTURE_LINE_SIBLINGS || {})) walk(sibs);
const chunks = texts.filter((t) => t.length >= 40).map((t) => t.slice(0, 40));
const inside = (l) => chunks.some((c) => l.includes(c));
const count = (re, filter = () => true) => { const ts = new Set(); let n = 0; for (const t of towns) for (const [v, ls] of Object.entries(t.views)) { if (!filter(v)) continue; for (const l of ls) if (typeof l === 'string' && re.test(l)) { ts.add(t.seed); n += 1; } } return [ts.size, n]; };
const out = [`## cm4-culture over ${towns.length} ${CULTURE} dossiers`];
out.push('\n### RENAMED FAMILIES\n\n| house (stored) | ruled name | towns holding it | of them printing the old word or a denial | printed lines there |\n|---|---|---|---|---|');
for (const [house, name, re] of RENAMED[CULTURE]) {
  const hs = new RegExp(`^(${house})$`); const holders = towns.filter((t) => (t.institutions || []).some((h) => hs.test(h)));
  const ts = new Set(); let n = 0; const words = {};
  for (const t of holders) for (const ls of Object.values(t.views)) for (const l of ls) { if (typeof l !== 'string') continue; const m = l.match(re); if (m) { ts.add(t.seed); n += 1; const w = m[0].toLowerCase(); words[w] = (words[w] || 0) + 1; } }
  out.push(`| ${house} | ${name} | ${holders.length} | ${ts.size} | ${n} ${JSON.stringify(words)} |`);
}
out.push('\n### PROMISES (outside the profile\'s own sentences)\n\n| term | towns outside | towns only inside |\n|---|---|---|');
for (const term of PROMISES[CULTURE]) {
  const re = new RegExp(`\\b(${term})\\b`, 'i'); let o = 0, i = 0;
  for (const t of towns) { let out1 = false, in1 = false; for (const ls of Object.values(t.views)) for (const l of ls) if (typeof l === 'string' && re.test(l)) { if (inside(l)) in1 = true; else out1 = true; } if (out1) o += 1; else if (in1) i += 1; }
  out.push(`| ${term} | ${o} | ${i} |`);
}
const flat = (v, acc = new Set()) => { if (typeof v === 'string') acc.add(v); else if (Array.isArray(v)) v.forEach((x) => flat(x, acc)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => flat(x, acc)); return acc; };
const words = new Set([...flat(CULTURE_OFFICE_TITLES[CULTURE]), ...flat(FACE_HONORIFICS_BY_CULTURE[CULTURE]), ...flat(NAMING_DATA[CULTURE].titles)].filter((w) => typeof w === 'string' && /^[A-Z]/.test(w)));
out.push('\n### OFFICES, HONORIFICS AND TITLES THAT PRINT\n\n| word | towns | printed lines |\n|---|---|---|');
for (const w of [...words].sort()) { const [ts, n] = count(new RegExp(`(^|[^A-Za-z])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-z]|$)`)); if (ts) out.push(`| ${w} | ${ts} | ${n} |`); }
out.push(`(${[...words].filter((w) => !out.some((r) => r.startsWith(`| ${w} |`))).join(', ')} print nowhere)`);
const PEOPLE = (v) => /World\/NPCs|World\/Relationships|NPC Quick Reference|Notable NPCs/.test(v);
out.push('\n### NAMES FLAGGED, BY KIND (people\'s surfaces; printed lines)\n\n| kind | name | towns | printed lines |\n|---|---|---|---|');
for (const [kind, list] of Object.entries(NAMES[CULTURE])) for (const n of list) { const [ts, c] = count(new RegExp(`(^|[^\\p{L}])${n}([^\\p{L}]|$)`, 'u'), PEOPLE); out.push(`| ${kind} | ${n} | ${ts} | ${c} |`); }
out.push('\n### FOOD AND DRINK\n\n| words | towns | printed lines |\n|---|---|---|');
for (const f of FOOD) { const [ts, n] = count(new RegExp(`\\b(${f})\\b`, f.includes(',') ? '' : 'i')); out.push(`| ${f} | ${ts} | ${n} |`); }
for (const fw of P.foodways || []) { const s = typeof fw === 'string' ? fw : fw.text; const [ts] = count(new RegExp(s.slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); out.push(`| the profile's foodways sentence "${s.slice(0, 50)}..." | ${ts} | |`); }
console.log(out.join('\n'));
