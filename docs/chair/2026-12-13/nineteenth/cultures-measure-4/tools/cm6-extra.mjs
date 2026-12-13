#!/usr/bin/env node
/**
 * cm6-extra.mjs (CULTURES MEASURE 6; a measure, it changes nothing and writes nothing but stdout). What
 * cm4-culture.mjs does not count, for the Greek- and the Slavic-inspired, over the rendered rows alone (no birth):
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-4/tools/cm6-extra.mjs <renderDir> --culture=<greek|slavic>
 *
 *   HOUSES: for a renamed house whose own stored lines deny its ruled name (its description, its face's role word),
 *     the towns that hold it and, in them, the printed lines that carry each stored phrase.
 *   NAMES: the naming-list entries this seat's reading flags beyond cm4-culture.mjs's table, by kind, on the people's
 *     surfaces (World/NPCs, World/Relationships, Print/NPC Quick Reference, Print/Notable NPCs): towns and printed
 *     lines ANYWHERE, and, for an entry flagged by its place, the lines where it stands in a given name's place (followed
 *     by a word of the culture's surname list) or in a surname's place (after a word of its given-name lists).
 *   TOWN NAMES: the town's name (the print's title page heading) read back into the list's prefix and suffix
 *     (generateSettlementName joins one of each with no space): towns by each flagged part.
 *   DEMAND: each of the culture's demand goods (src/generators/demandProfile.js, by the row's own text): towns and lines.
 *   PHRASES: each phrase this seat's reading names (the PHRASES table), towns and printed lines.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const [dir, ...flags] = process.argv.slice(2);
const CULTURE = (flags.find((f) => f.startsWith('--culture=')) || '--culture=greek').split('=')[1];
const { NAMING_DATA } = await import(resolve(ROOT, 'src/data/namingData.js'));
const ND = NAMING_DATA[CULTURE];

const HOUSES = {
  greek: [
    ['Gladiatorial school', 'Wrestling school', [['the face "the lanista"', /\blanista\b/i], ['gladiator words', /\bgladiat\w*/i], ['its description "Trains fighters for public spectacle. Recruits from prisoners, debtors ..."', /Trains fighters for public spectacle/]]],
    ['Colosseum/arena', 'Great arena', [['its description "Gladiatorial games or monster fights."', /Gladiatorial games or monster fights/], ['gladiator words', /\bgladiat\w*/i], ['"colosseum"', /\bcolosseum\b/i]]],
  ],
  slavic: [
    ['Gladiatorial school', 'School of arms', [['the face "the lanista"', /\blanista\b/i], ['gladiator words', /\bgladiat\w*/i], ['its description "Trains fighters for public spectacle. Recruits from prisoners, debtors ..."', /Trains fighters for public spectacle/]]],
    ['Colosseum/arena', 'Great arena', [['its description "Gladiatorial games or monster fights."', /Gladiatorial games or monster fights/], ['gladiator words', /\bgladiat\w*/i], ['"colosseum"', /\bcolosseum\b/i]]],
  ],
};
// [kind, place ('given' | 'surname' | 'any'), entries]
const NAMES = {
  greek: [
    ['the same entry twice in one list (the draw weighs it double)', 'any', ['Alexandros', 'Demetrios', 'Despoina', 'Hypatia']],
    ["a family's or a dynasty's name on the men's given-name list", 'given', ['Argyros', 'Laskaris', 'Melissenos', 'Phokas', 'Tornikes', 'Vranas', 'Sarantenos', 'Apokaukos', 'Zournaras']],
    ["a man's name or a saint's epithet made a woman's by -issa", 'any', ['Chrysostomissa', 'Panteleimonissa', 'Symeonissa', 'Podromissa']],
    ["a nation's name as an English reader reads it; a word that is no woman's name", 'any', ['Eire', 'Eirenaion']],
    ['a modern name, a pet form or a modern family name in a list of one age', 'any', ['Maroula', 'Christodoulaki', 'Dimitra', 'Drosida']],
    ['two spellings of one name, or a misspelling (beyond cm4-culture.mjs)', 'any', ['Vasileios', 'Filippos', 'Simeon', 'Eleni', 'Irene', 'Zonoras']],
    ["a given name on the surname list, or a woman's form there", 'surname', ['Zoe', 'Skleraina', 'Niketas', 'Alexios']],
  ],
  slavic: [
    ['two spellings of one name (beyond cm4-culture.mjs)', 'any', ['Vasyl', 'Mykola', 'Josip', 'Lyudmyla', 'Kateryna', 'Vira']],
    ["a god's name (the dawn's goddesses)", 'any', ['Zorya']],
    ['a pet form (beyond cm4-culture.mjs)', 'any', ['Lesya']],
    ["a people's name as a surname", 'surname', ['Horvat']],
  ],
};
// the town name's parts this seat's reading flags: [kind, 'prefix' | 'suffix', parts]
const TOWN = {
  greek: [
    ['a suffix of another world (Germanic)', 'suffix', ['burg']],
    ["a saint's or the gospel's word (the church's, in a culture ruled to leave the church's words)", 'prefix', ['Agios', 'Agii', 'Hagio', 'Evange']],
    ['modern Greek place words (lower, upper, old, new; spring, harbour, village, stream, landing, castle)', 'prefix', ['Kato', 'Ano', 'Palaio', 'Nea']],
    ['modern Greek place words (lower, upper, old, new; spring, harbour, village, stream, landing, castle)', 'suffix', ['vrysi', 'limani', 'chori', 'chorio', 'rema', 'skala', 'kastro']],
    ['the classical city words', 'suffix', ['polis', 'opolis']],
    ["a goddess's name", 'prefix', ['Athena']],
  ],
  slavic: [
    ['a suffix of another world (Germanic), twice in the list', 'suffix', ['burg']],
    ['an English spelling of a Slavic ending, twice in the list', 'suffix', ['nick']],
    ["a person's ending (a father's name), not a place's", 'suffix', ['vich']],
    ["the empire's Greek ending of the eighteenth century's new towns", 'suffix', ['pol']],
    ['an English word', 'prefix', ['Raven']],
    ['the old Slavic town words', 'suffix', ['grad', 'gorod']],
  ],
};
const PHRASES = { greek: [], slavic: [] };
// THE AGE OF THE GIVEN NAMES, by this seat's reading (recalled, not sourced): [set, entries]. A person is read from the
// print's NPC Quick Reference, one line a person, "<given> <surname>" with both words in the culture's lists.
const AGE = {
  greek: [
    ["the scriptures', Christ's and the apostles' names (no classical polis bore them)", ['Ioannes', 'Ioannikios', 'Ioasaph', 'Michael', 'Michail', 'Simeon', 'Symeon', 'Thomas', 'Elias', 'Manasses', 'Manouel', 'Emmanuel', 'Isaakios', 'Sabbas', 'Christodoulos', 'Christophoros', 'Christos', 'Xristos', 'Petros', 'Pavlos', 'Loukas', 'Markos', 'Maria', 'Anna', 'Ioanna', 'Christodoulaki', 'Christofora', 'Symeonissa', 'Platytera', 'Barbara']],
    ["the classical stories', authors' and gods' names", ['Achilles', 'Agamemnon', 'Aischylos', 'Aristoteles', 'Diogenes', 'Heracles', 'Sofokles', 'Xenophon', 'Alexandros', 'Filippos', 'Philippos', 'Dionysios', 'Kallinikos', 'Nikon', 'Tryphon', 'Demetrios', 'Ariadne', 'Elektra', 'Kassandra', 'Penelope', 'Hypatia', 'Kalliope', 'Tyche', 'Thaleia', 'Roxane', 'Charis', 'Kallistrate']],
  ],
  slavic: [
    ["the old Slavic names of two parts and the early princes' (the profile's age)", ['Borislav', 'Bogdan', 'Bohdan', 'Dragomir', 'Radoslav', 'Rostislav', 'Sviatoslav', 'Vladislav', 'Vsevolod', 'Yaroslav', 'Stanislav', 'Miroslav', 'Boleslav', 'Dobroslav', 'Bozhidar', 'Radomir', 'Kazimir', 'Lubomír', 'Vladimir', 'Dalibor', 'Ctirad', 'Gleb', 'Oleg', 'Boris', 'Wojciech', 'Vaclav', 'Wenceslas', 'Olga', 'Ludmila', 'Lyudmyla', 'Bozhena', 'Yaroslava', 'Milena', 'Radmila', 'Ljubica']],
    ["the modern names and the pet forms (the nineteenth and the twentieth centuries' fashions)", ['Svetlana', 'Natasha', 'Zhanna', 'Snežana', 'Vesna', 'Larisa', 'Inna', 'Angela', 'Viktoriya', 'Liliya', 'Denis', 'Artem', 'Vadim', 'Ruslan', 'Tanya', 'Sonya', 'Olia', 'Zina', 'Luba', 'Lesya']],
  ],
};

const towns = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === CULTURE);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const count = (re, filter = () => true, among = towns) => { const ts = new Set(); let n = 0; for (const t of among) for (const [v, ls] of Object.entries(t.views)) { if (!filter(v)) continue; for (const l of ls) if (typeof l === 'string' && re.test(l)) { ts.add(t.seed); n += 1; } } return [ts.size, n]; };
const out = [`## cm6-extra over ${towns.length} ${CULTURE} dossiers`];

out.push('\n### HOUSES: THE STORED LINES THAT DENY THE RULED NAME\n\n| house (stored) | ruled name | towns holding it | line | towns printing it | printed lines |\n|---|---|---|---|---|---|');
for (const [house, name, rows] of HOUSES[CULTURE] || []) {
  const holders = towns.filter((t) => (t.institutions || []).includes(house));
  for (const [label, re] of rows) { const [ts, n] = count(re, () => true, holders); out.push(`| ${house} | ${name} | ${holders.length} | ${label} | ${ts} | ${n} |`); }
}

const PEOPLE = (v) => /World\/NPCs|World\/Relationships|NPC Quick Reference|Notable NPCs/.test(v);
const surnameAlt = (ND.surnames || []).map(esc).join('|');
const givenAlt = [...(ND.maleNames || []), ...(ND.femaleNames || [])].map(esc).join('|');
const where = (list, name) => (list || []).map((x, i) => (x === name ? i : -1)).filter((i) => i >= 0);
out.push('\n### NAMES FLAGGED, BY KIND (people\'s surfaces; printed lines)\n\n| kind | name (list: index) | towns anywhere | lines anywhere | towns in its flagged place | lines in its flagged place |\n|---|---|---|---|---|---|');
for (const [kind, place, list] of NAMES[CULTURE] || []) for (const n of list) {
  const at = [['male', ND.maleNames], ['female', ND.femaleNames], ['surname', ND.surnames]].map(([k, l]) => { const ix = where(l, n); return ix.length ? `${k} ${ix.join(' and ')}` : ''; }).filter(Boolean).join('; ') || 'not in the lists';
  const [ta, la] = count(new RegExp(`(^|[^\\p{L}])${esc(n)}([^\\p{L}]|$)`, 'u'), PEOPLE);
  let tp = '', lp = '';
  if (place === 'given') [tp, lp] = count(new RegExp(`(^|[^\\p{L}])${esc(n)} (${surnameAlt})([^\\p{L}]|$)`, 'u'), PEOPLE);
  if (place === 'surname') [tp, lp] = count(new RegExp(`(^|[^\\p{L}])(${givenAlt}) ${esc(n)}([^\\p{L}]|$)`, 'u'), PEOPLE);
  out.push(`| ${kind} | ${n} (${at}) | ${ta} | ${la} | ${tp} | ${lp} |`);
}

const titleOf = (t) => { const k = Object.keys(t.views).find((v) => /^Print\/[A-Z][A-Z'’ -]+$/.test(v)); return k ? k.slice(6) : ''; };
const parts = (name) => {
  const low = name.toLowerCase();
  const pre = [...(ND.settlementPrefixes || [])].sort((a, b) => b.length - a.length).find((p) => low.startsWith(p.toLowerCase()));
  const rest = pre ? low.slice(pre.length) : '';
  const suf = pre ? (ND.settlementSuffixes || []).find((s) => rest === s.toLowerCase()) : undefined;
  return { pre, suf };
};
const named = towns.map((t) => ({ t, name: titleOf(t), ...parts(titleOf(t)) }));
const read = named.filter((x) => x.pre && x.suf);
out.push(`\n### TOWN NAMES: ${named.filter((x) => x.name).length} of ${towns.length} towns have a title heading; ${read.length} read back into one prefix and one suffix of the list\n`);
out.push('| kind | part | towns |\n|---|---|---|');
for (const [kind, side, list] of TOWN[CULTURE] || []) for (const p of list) { const ts = read.filter((x) => (side === 'prefix' ? x.pre : x.suf).toLowerCase() === p.toLowerCase()); out.push(`| ${kind} | ${side} "${p}" | ${ts.length} (${ts.slice(0, 4).map((x) => x.name).join(', ')}) |`); }
out.push(`(not read back: ${named.filter((x) => !(x.pre && x.suf)).map((x) => x.name || `[${x.t.seed}]`).slice(0, 12).join(', ') || 'none'})`);

const src = readFileSync(resolve(ROOT, 'src/generators/demandProfile.js'), 'utf8');
out.push('\n### DEMAND: THE CULTURE\'S DEMAND GOODS\n\n| faction table | good | towns | printed lines |\n|---|---|---|---|');
let table = '';
for (const line of src.split('\n')) {
  const h = line.match(/^ {2}([a-z_]+): \{/); if (h) table = h[1];
  const m = line.match(new RegExp(`^\\s+${CULTURE}:\\s+\\[\\[(.*)\\]\\],?`));
  if (m) for (const g of [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1])) { const [ts, n] = count(new RegExp(esc(g), 'i')); out.push(`| ${table} | ${g} | ${ts} | ${n} |`); }
}
if ((AGE[CULTURE] || []).length) {
  const given = new Set([...(ND.maleNames || []), ...(ND.femaleNames || [])]); const sur = new Set(ND.surnames || []);
  const people = []; for (const t of towns) for (const l of t.views['Print/NPC Quick Reference'] || []) { const m = typeof l === 'string' && l.match(/^(\S+) (\S+)$/); if (m && given.has(m[1]) && sur.has(m[2])) people.push([t.seed, m[1]]); }
  const towns1 = new Set(people.map((p) => p[0]));
  out.push(`\n### THE AGE OF THE GIVEN NAMES: ${people.length} people read from the NPC Quick Reference of ${towns1.size} towns\n\n| set (this seat's reading) | entries in the lists | people | share | towns |\n|---|---|---|---|---|`);
  const setOf = new Set(AGE[CULTURE].flatMap(([, l]) => l));
  for (const [label, list] of AGE[CULTURE]) { const s = new Set(list); const ps = people.filter((p) => s.has(p[1])); const inLists = list.filter((n) => given.has(n)).length; out.push(`| ${label} | ${inLists} | ${ps.length} | ${(ps.length / Math.max(1, people.length)).toFixed(2)} | ${new Set(ps.map((p) => p[0])).size} |`); }
  const restPs = people.filter((p) => !setOf.has(p[1]));
  out.push(`| the rest (the list's other given names) | ${[...given].filter((n) => !setOf.has(n)).length} | ${restPs.length} | ${(restPs.length / Math.max(1, people.length)).toFixed(2)} | ${new Set(restPs.map((p) => p[0])).size} |`);
}
if ((PHRASES[CULTURE] || []).length) {
  out.push('\n### PHRASES\n\n| phrase | towns | printed lines |\n|---|---|---|');
  for (const [label, re] of PHRASES[CULTURE]) { const [ts, n] = count(re); out.push(`| ${label} | ${ts} | ${n} |`); }
}
console.log(out.join('\n'));
