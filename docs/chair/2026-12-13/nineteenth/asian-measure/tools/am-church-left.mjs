#!/usr/bin/env node
/**
 * am-church-left.mjs (ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/asian-measure/tools/am-church-left.mjs <renderDir> [--culture=east_asian]
 *
 * Question (1), "what U1 already cures at your base and what is left": every printed line of the culture's dossiers
 * that the church family of am-leaks.mjs finds (the same regex), sorted into: U1b, the residue E-157 point 4 (b) names
 * for SOUTH ASIAN BUILD 2 (the role word, the druid's magic lines, the village layout lines, the governing chip, the
 * indulgences service, the merchants' grievance, the Druid Circle); STAYS, the arson hook E-157 point 4 (c) rules
 * not a church word; and NOT NAMED, a writer no ruling names yet. Towns and printed lines per class and per writer.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, ...flags] = process.argv.slice(2);
const CULTURE = (flags.find((f) => f.startsWith('--culture=')) || '--culture=east_asian').split('=')[1];
const CHURCH = /\b(church(es|yard)?|parish(es|ioners?)?|chapels?|cathedrals?|abbe(y|ys)|priory|priories|abbots?|abbess|friars?|vicars?|vicarage|curates?|deacons?|bishops?|archbishops?|popes?|papal|parsons?|chaplains?|Sundays?|sabbath|baptis(m|ms|e|ed|ing|t|try)|christen(ing|ed)?|saints?|saint's|St\. [A-Z]|crucifix|vespers|matins|tithes?|(?<!\bthe )Mass\b(?! [Mm]igration)|(hear|heard|say|said|sing|sung|attend|attended|after|before|at) mass\b|steeple|belfr(y|ies)|church bells?|parochial|godparents?|holy water|confession(al)?)\b/i;
const WRITERS = [
  ['U1b', 'the role word (the abbot, the senior abbess) on ties, Traditions, the patron line, the cast', /\b(senior )?(abbot|abbess)\b/i],
  ['U1b', 'the governing chip (governingModifierWords.js)', /church (sway|guidance)/i],
  ['U1b', 'the village layout lines (church and green)', /church,? (and )?green|Church and green/i],
  ['U1b', "the merchants' grievance (factionDynamics.js:764)", /tithes on one side|Church land exemptions/i],
  ['U1b', 'Indulgences and dispensations', /Indulgences and dispensations/i],
  ['STAYS', 'the arson hook (E-157 point 4 (c))', /confession was extracted/i],
  ['NOT NAMED', 'a constraint line (npcStructureVariants.js:145)', /no say over the church/i],
  ['NOT NAMED', 'the conversion summary (crisisSummaryVantage.js:366)', /tithe in .* is split two ways/i],
  ['NOT NAMED', 'a conflict issue (conflictIssues.js:179)', /Tithes owed on trade/i],
  ['NOT NAMED', 'a history event (historyData.js:1917, historyGenerator.js:812)', /cathedral raised/i],
  ['NOT NAMED', 'two power descriptions (rulingStructure.js:589, 599)', /Church authority is the formal source|Church institutions are well-embedded/i],
  ['NOT NAMED', 'the city and mountain layout lines (church hill, below the church)', /church hill|below the church/i],
  ['NOT NAMED', 'the state prose on the cathedral (dossierStateProse/general.generated.js:11660, 11671, 11682, 11693)', /cathedral stands taller|cathedral bells|given it from the cathedral|bishop's church that the clergy/i],
  ['NOT NAMED', "the arrival scene's two siblings of U1's lines (structuralValidator.js:285, 286)", /cathedral's spire is the tallest|A cathedral dominates the skyline/i],
  ['NOT NAMED', 'a power description (rulingStructure.js:596, claimStanding.js:160)', /Major church institutions hold structural/i],
  ['U1 SURFACE', 'the governance conflict (governanceNarrative.js:488) on a surface U1 does not read', /church is demanding veto power/i],
];
const towns = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === CULTURE);
const per = new Map(); const cls = {}; const other = new Map();
for (const t of towns) for (const ls of Object.values(t.views)) for (const l of ls) {
  if (!CHURCH.test(l)) continue;
  const w = WRITERS.find(([, , re]) => re.test(l)); const k = w ? `${w[0]}|${w[1]}` : 'NOT NAMED|any other line';
  const e = per.get(k) || { towns: new Set(), lines: 0 }; e.towns.add(t.seed); e.lines += 1; per.set(k, e);
  const c = (cls[k.split('|')[0]] ||= { towns: new Set(), lines: 0 }); c.towns.add(t.seed); c.lines += 1;
  if (!w) { const i = Math.max(0, l.search(CHURCH) - 45); const k2 = l.slice(i, i + 110).replace(/\d+/g, "#"); const o = other.get(k2) || new Set(); o.add(t.seed); other.set(k2, o); }
}
console.log(`## am-church-left over ${towns.length} ${CULTURE} dossiers (${dir})\n`);
console.log('| class | towns | printed lines |'); console.log('|---|---|---|');
for (const [k, e] of Object.entries(cls)) console.log(`| ${k} | ${e.towns.size} | ${e.lines} |`);
console.log('\n| class | writer | towns | printed lines |'); console.log('|---|---|---|---|');
for (const [k, e] of [...per].sort((a, b) => b[1].towns.size - a[1].towns.size)) console.log(`| ${k.split('|')[0]} | ${k.split('|')[1]} | ${e.towns.size} | ${e.lines} |`);
console.log('\nany other line (110 characters around the church word, towns):');
for (const [l, s] of [...other].sort((a, b) => b[1].size - a[1].size).slice(0, 15)) console.log(`- ${s.size}: ${l}`);
