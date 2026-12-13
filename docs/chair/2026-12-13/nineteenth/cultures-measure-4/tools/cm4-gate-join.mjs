#!/usr/bin/env node
/**
 * cm4-gate-join.mjs (CULTURES MEASURE 4; a measure, it changes nothing). Joins the `--json` outputs of cm4-gate.mjs for
 * the three cultures into one table: per family, writer and reader, the towns and printed lines in each culture, with the
 * stored line and what the copy prints. Rows under the floor of towns (default 2, in every culture) are summed per
 * family and reader as "other writers".
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-4/tools/cm4-gate-join.mjs <gate-latin.json> <gate-greek.json> <gate-slavic.json> [--floor=2] [--reader=<substring>]
 */
import { readFileSync } from 'node:fs';
const args = process.argv.slice(2); const files = args.filter((a) => !a.startsWith('--'));
const flag = (k, d) => (args.find((f) => f.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=').slice(1).join('=');
const FLOOR = Number(flag('floor', '2')); const READER = flag('reader', '');
const NAMES = ['Latin', 'Greek', 'Slavic'];
const rows = new Map();
files.forEach((f, i) => { for (const r of JSON.parse(readFileSync(f, 'utf8'))) {
  const e = rows.get(r.key) || { counts: [[0, 0], [0, 0], [0, 0]], sample: r.sample }; e.counts[i] = [r.towns.length, r.lines]; rows.set(r.key, e);
} });
const esc = (s) => String(s).replace(/\|/g, '/').replace(/\s+/g, ' ');
const out = ['| family | writer | reader | ' + NAMES.map((n) => `${n} towns, lines`).join(' | ') + ' | stored (a sample) | the copy prints |', '|---|---|---|---|---|---|---|---|'];
const other = new Map();
for (const [k, e] of [...rows].sort((a, b) => a[0].localeCompare(b[0]) || Math.max(...b[1].counts.map((c) => c[0])) - Math.max(...a[1].counts.map((c) => c[0])))) {
  const [fam, w, rd] = k.split('\t'); if (READER && !rd.includes(READER)) continue;
  if (Math.max(...e.counts.map((c) => c[0])) < FLOOR) { const ok = `${fam}\t${rd}`; const o = other.get(ok) || { counts: [[0, 0], [0, 0], [0, 0]], n: 0 }; e.counts.forEach((c, i) => { o.counts[i][0] += c[0]; o.counts[i][1] += c[1]; }); o.n += 1; other.set(ok, o); continue; }
  out.push(`| ${fam} | ${w} | ${rd} | ${e.counts.map((c) => `${c[0]}, ${c[1]}`).join(' | ')} | ${esc(e.sample.old).slice(0, 150)} | ${e.sample.old === e.sample.shown ? '(as stored)' : esc(e.sample.shown).slice(0, 150)} |`);
}
for (const [k, o] of other) { const [fam, rd] = k.split('\t'); out.push(`| ${fam} | ${o.n} other writers, under ${FLOOR} towns each | ${rd} | ${o.counts.map((c) => `(${c[0]}), ${c[1]}`).join(' | ')} | | |`); }
console.log(out.join('\n'));

// THE TOTALS, per culture, the plain words set apart. "monastery", "monastic", "monk", "nun", "novice", "convent",
// "cloister", "heresy" and "heretic" are the plain words the five already print (the seam's "Monastic house", the leaf's
// "the head monk"): a line that carries no church word but these STANDS. Towns are counted once per class.
const PLAIN_ONLY = (l) => {
  const stripped = l.replace(/\b(monaster(y|ies)|monastic|monks?|nuns?|novices?|convents?|cloisters?|heres(y|ies)|heretics?|Monastic house)\b/gi, '');
  return !/\b(church(es|yard)?|parish\w*|chapels?|cathedrals?|abbe(y|ys)|priory|priories|abbots?|abbess(es)?|friars?|friar(y|ies)|vicars?|curates?|deacons?|bishops?|archbishops?|popes?|papal|parsons?|chaplains?|Sundays?|sabbath|baptis\w*|christen\w*|saints?|St\. [A-Z]|crucifix|vespers|matins|tithes?|Mass\b|steeple|belfr(y|ies)|parochial|godparents?|holy water|confession(al)?|clergy(man|men)?|ecclesiastical|sacrament\w*|pulpit|indulgences?|dispensations?|canon law|prelates?|diocese|synod|psalms?|gospels?|inquisit\w*|druids?|druidic|archdruid|Druid Circle|Easter|Christmas|Pentecost)\b/i.test(stripped);
};
console.log('\n| culture | class | towns | printed lines |'); console.log('|---|---|---|---|');
files.forEach((f, i) => {
  const cls = new Map();
  for (const r of JSON.parse(readFileSync(f, 'utf8'))) {
    const [, , rd] = r.key.split('\t');
    const c = PLAIN_ONLY(r.sample.old) ? 'PLAIN WORDS ONLY: stands' : rd === 'NO READER' ? 'NO READER: a church or druid word no reader of the gate reaches' : 'A READER OF THE GATE HOLDS A TWIN';
    const e = cls.get(c) || { towns: new Set(), lines: 0 }; r.towns.forEach((t) => e.towns.add(t)); e.lines += r.lines; cls.set(c, e);
  }
  for (const [c, e] of cls) console.log(`| ${NAMES[i]} | ${c} | ${e.towns.size} | ${e.lines} |`);
});
