#!/usr/bin/env node
/**
 * cm3-gate-verdicts.mjs (CULTURES MEASURE 3; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-3/tools/cm3-gate-verdicts.mjs <gate.json> <read-norse.json> <read-celtic.json> [--md]
 *
 * THE GATE'S MEASURE, JUDGED (N-12 point 4 (c); the start file's first duty, (a) and (b)). Reads `cm3-gate.mjs`'s lines
 * and `cm3-gate-read.mjs`'s writers, and gives every line of the Norse- and Celtic-inspired towns one verdict per culture.
 *
 * A LINE ONE OF THE GATE'S THREE READERS CHANGES is judged by the words the reader prints (its twin):
 *   - a twin that prints the temple's word: THE TWIN SERVES in the Norse-inspired, whose house prints "Temple"; A TWIN OF
 *     ITS OWN in the Celtic-inspired, whose house prints "Sacred enclosure" and whose cathedral rungs print "Great
 *     sanctuary" and "Grand sanctuary" (N-12 point 4);
 *   - a twin that prints the head monk or the head nun: A TWIN OF ITS OWN in both (the monastery's question, below);
 *   - a twin of the druid's words: THE TWIN SERVES in the Norse-inspired (its house prints "Grove Circle"); KEPT AS STORED
 *     in the Celtic-inspired, whose own the druid is (point (d));
 *   - any other twin (offerings, rites, the faith, priests, a worshipper): THE TWIN SERVES in both.
 * A LINE NO READER CHANGES is judged by its writer, by the table WRITERS below (the reader's own reading, each row a
 * verdict under the chair's ruling): NAME (a house's printed name: the door's and the names seat's rows, not the gate's);
 * HONORIFIC (a face's word from the honorifics' or the titles' table); PLAIN (a word every world with priests can say:
 * no twin is needed); U1C (a church's word no reader of the gate reaches: U1c's kind, with its twin proposed); MONASTERY
 * (the monastery's question for the two). A line no row names is "UNSORTED" and counted.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FAMILIES } from './cm3-gate-families.mjs';

const [gp, rn, rc, ...flags] = process.argv.slice(2);
const g = JSON.parse(readFileSync(resolve(gp), 'utf8'));
const reads = { norse: JSON.parse(readFileSync(resolve(rn), 'utf8')), celtic: JSON.parse(readFileSync(resolve(rc), 'utf8')) };

/** [the line's text, kind, the twin proposed (one wording for both, or { norse, celtic })] in the order a line is read. */
export const WRITERS = [
  // the houses' printed names, on every surface that lists a house (the door's; the names seat's rows, CN-4 to CN-9)
  [/^(Monastic house|Major monasteries|Multiple monasteries|Monastery|Druid Circle)(Religious)?$|Houses of worship [·+]|Via:|^(Monastic house|Major monasteries|Multiple monasteries)( ·|, held by|\. Wounds)|· (Major|Multiple) monasteries|\+ (Major|Multiple) monasteries|Monastic house ·|Druid Circle ·|· Monastic house|\+ Monastic house/, 'NAME', 'the door: the monastery rungs keep the neutral name or take the monastery ruling\'s; a raw key printed is the CN-4 batches\''],
  [/archdruid/i, 'HONORIFIC', { norse: 'the grove keeper (the leaf\'s title twin)', celtic: 'STAYS: the druid\'s own (point (d))' }],
  // a face's word
  [/^(Abbot|Abbess)$|Connection: (Abbot|Abbess|Druid) |^Druid$|· Senior cleric$/, 'HONORIFIC', { norse: 'the honorifics\' overlay (`faceHonorifics.js`): Abbot and Abbess as the five\'s "Head Monk" and "Head Nun" read wrong here; "Head of the House" (the monastery\'s question). "Senior cleric" is PLAIN', celtic: 'as the Norse; the priest\'s "Druid" is the Celtic-inspired\'s own title and STAYS (point (d))' }],
  // plain words that travel
  [/\bcongregations?\b|\bpreach(er|ers|ing|es|ed)?\b|\bsermons?\b|\bclerics?\b|Reform Congregation|confessions?\b(?! each week)/i, 'PLAIN', 'no twin: a word any faith with priests can say (the leaf already prints "a worshipper confided" where the parishioner\'s confession is meant; the confessions here are admissions to a crime)'],
  // the monastery's family
  [/\b(monaster(y|ies)|monastic|monks?|nuns?|abbots?|abbess|novices?|friars?)\b/i, 'MONASTERY', 'the house\'s plain words: "the house" for the monastery, "its keepers" for the monks and nuns, "the head of the house" for the abbot and the abbess; or WITHHELD where the line is about a monk\'s rule (the monastery\'s question, below)'],
  // the church's words no reader reaches (U1c's kind)
  [/Clergy (care|provide basic wound care)/, 'U1C', 'Priests\' care (`defenseDisplay.js:394`); Priests provide basic wound care: better than nothing, worse than a hospital.'],
  [/Tithing is not optional/, 'U1C', 'Offerings are not optional.'],
  [/Tithe and dues|dues owed and the tithe|Mandatory tithes plus rent income from church-owned land/, 'U1C', 'Offerings and dues; Collects the dues owed and the offerings; Fixed offerings plus rent income from land the faith owns'],
  [/cathedral|bishop/i, 'U1C', { norse: 'the great temple\'s words: "The great temple stands taller than anything else", "the great temple\'s roof is the tallest thing for miles", "Walls, civic buildings, or a great temple raised from local quarry stone"; a bishop\'s church: "the great temple, whose priests the whole district answers to"; bells: WITHHELD (a horn or a drum is not a bell)', celtic: 'the great sanctuary\'s words, as the Norse with "sanctuary" for "temple"; a spire and bells WITHHELD' }],
  [/church hill|below the church/, 'U1C', { norse: 'temple hill; below the temple', celtic: 'the sanctuary hill; below the sanctuary' }],
  [/\b[Cc]hurch(es)?\b|\bchurch's\b/, 'U1C', { norse: 'the temple (the house of worship\'s ruled word), or "the faith" where an institution is meant', celtic: 'the sacred enclosure, or "the faith" where an institution is meant' }],
  [/\b[Cc]lergy\b/, 'U1C', 'priests (the leaf\'s own word for the clergy)'],
  [/\b[Ss]exton\b/, 'U1C', 'the keeper of the grounds (the description twins\' own word)'],
  [/\btithes?\b/i, 'U1C', 'offerings'],
  [/\bsacraments?\b/i, 'U1C', 'rites'],
  [/ecclesiastical/i, 'U1C', 'religious'],
];
const writerOf = (c, fam, line) => {
  const re = FAMILIES.find(([k]) => k === fam)[1];
  const i = Math.max(0, line.search(re) - 60);
  const k = line.slice(i, i + 120).replace(/\d+/g, '#');
  return reads[c].families[fam].templates.find((t) => t.template === k)?.writer ?? '?';
};
const twinVerdict = (c, shown) => {
  if (/\bhead (monk|nun)\b/i.test(shown)) return 'OWN (monastery)';
  if (/grove keeper|Counsel on the land|grove provision|\bgrove\b/i.test(shown)) return c === 'norse' ? 'SERVES' : 'KEPT (the druid\'s own)';
  if (/\btemples?\b|temple's|great temple/i.test(shown)) return c === 'norse' ? 'SERVES' : 'OWN (sanctuary)';
  return 'SERVES';
};
const rows = new Map(); const sum = {}; const tot = {};
for (const c of ['norse', 'celtic']) {
  for (const l of g.lines.filter((x) => x.culture === c)) {
    const fam = l.fams[0];
    const writer = writerOf(c, fam, l.line);
    let kind; let verdict;
    // a reader's phrase that is matched whole at its own call site (the governing chip; the chain need's service word),
    // here met inside a composed line: reached there, and judged by that phrase's own word
    const atSite = !l.shown && (l.loose.length ? 'leaf-phrase, whole at its call site' : /\b[Cc]athedral repairs\b/.test(l.line) ? 'service-word, at its call site' : null);
    const siteWord = atSite && (l.loose.length ? 'temple sway' : 'temple repairs');
    if (l.shown) { kind = `READER (${l.by.join('+')})`; verdict = twinVerdict(c, l.shown); }
    else if (atSite) { kind = `READER (${atSite})`; verdict = twinVerdict(c, siteWord); }
    else { const w = WRITERS.find(([re]) => re.test(l.line)); kind = w ? w[1] : 'UNSORTED'; verdict = w ? (typeof w[2] === 'string' ? w[2] : w[2][c]) : '(unsorted)'; }
    const key = `${fam}|${writer}|${kind}|${verdict}`;
    const r = rows.get(key) || { fam, writer, kind, n: { norse: { t: new Set(), l: 0, v: '' }, celtic: { t: new Set(), l: 0, v: '' } }, example: l.line.slice(0, 140), shown: l.shown ? l.shown.slice(0, 140) : null };
    r.n[c].t.add(l.seed); r.n[c].l += 1; r.n[c].v = verdict; rows.set(key, r);
    const tt = ((tot[c] ||= {})); const tk = kind.startsWith('READER') ? `reached, ${verdict}` : kind; (tt[tk] ||= { t: new Set(), l: 0 }); tt[tk].t.add(l.seed); tt[tk].l += 1;
    if (kind.startsWith('READER')) { (tt['reached, any'] ||= { t: new Set(), l: 0 }); tt['reached, any'].t.add(l.seed); tt['reached, any'].l += 1; }
    (tt['every family line'] ||= { t: new Set(), l: 0 }); tt['every family line'].t.add(l.seed); tt['every family line'].l += 1;
    const s = ((sum[c] ||= {})[fam] ||= {}); const kk = kind.startsWith('READER') ? verdict : kind; (s[kk] ||= { t: new Set(), l: 0 }); s[kk].t.add(l.seed); s[kk].l += 1;
  }
}
console.log('## THE GATE\'S MEASURE BY FAMILY AND VERDICT (towns/printed lines)\n');
console.log('| culture | family | verdicts (towns/lines) |'); console.log('|---|---|---|');
for (const [c, fams] of Object.entries(sum)) for (const [f, ks] of Object.entries(fams)) console.log(`| ${c} | ${f} | ${Object.entries(ks).sort((a, b) => b[1].l - a[1].l).map(([k, e]) => `${k} ${e.t.size}/${e.l}`).join('; ')} |`);
console.log('\n## TOTALS, every family (towns/printed lines)\n');
console.log('| culture | class | towns/lines |'); console.log('|---|---|---|');
for (const [c, ks] of Object.entries(tot)) for (const [k, e] of Object.entries(ks).sort((a, b) => b[1].l - a[1].l)) console.log(`| ${c} | ${k} | ${e.t.size}/${e.l} |`);
// (d) THE DRUID'S FAMILY IN ALL THREE: its lines, the leaf's druid phrases that reach them, and the towns that hold the
// house the N-12 table renames (the Druid Circle).
console.log('\n## (d) THE DRUID\'S WORDS (towns/printed lines)\n');
console.log('| culture | druid lines | reached by the leaf\'s druid phrases | in towns holding a Druid Circle | not reached |'); console.log('|---|---|---|---|---|');
for (const c of ['norse', 'celtic', 'germanic']) {
  const D = g.lines.filter((x) => x.culture === c && x.fams.includes('druid'));
  const f = (L) => `${new Set(L.map((x) => x.seed)).size}/${L.length}`;
  console.log(`| ${c} | ${f(D)} | ${f(D.filter((x) => x.hitFams.includes('druid')))} | ${f(D.filter((x) => x.hasDruidCircle))} | ${f(D.filter((x) => !x.shown))} |`);
}
if (flags.includes('--md')) {
  console.log('\n## BY WRITER (Norse towns/lines, Celtic towns/lines)\n');
  console.log('| family | writer | kind | norse | celtic | verdict, norse | verdict, celtic | the line (as stored) |'); console.log('|---|---|---|---|---|---|---|---|');
  for (const r of [...rows.values()].sort((a, b) => (b.n.norse.l + b.n.celtic.l) - (a.n.norse.l + a.n.celtic.l))) {
    console.log(`| ${r.fam} | ${r.writer} | ${r.kind} | ${r.n.norse.t.size}/${r.n.norse.l} | ${r.n.celtic.t.size}/${r.n.celtic.l} | ${r.n.norse.v} | ${r.n.celtic.v} | ${r.example.replace(/\|/g, '/')} |`);
  }
}
