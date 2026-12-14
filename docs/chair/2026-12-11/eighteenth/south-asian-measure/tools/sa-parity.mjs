#!/usr/bin/env node
/**
 * sa-parity.mjs (SOUTH ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-parity.mjs
 *
 * Question (1): every table the engine keys by culture, each culture's entry counted (names by kind, titles by tier,
 * lines by surface), South Asian beside the eleven's least, median and most. Tables are imported where exported; a
 * table not exported (demandProfile.js) is counted from its source text by its keys. Prints markdown.
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (p) => import(resolve(ROOT, 'src', p));
const K = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];
const rows = [];
const add = (table, measure, f) => {
  const v = Object.fromEntries(K.map((k) => [k, f(k)]));
  const xs = K.map((k) => v[k]).sort((a, b) => a - b);
  rows.push({ table, measure, sa: v.south_asian, min: xs[0], med: xs[5], max: xs[10], lt: K.filter((k) => v[k] < v.south_asian).length, v });
};
const len = (x) => (Array.isArray(x) ? x.length : x && typeof x === 'object' ? Object.keys(x).length : 0);

const { CULTURE_PROFILES, CULTURE_LINE_SIBLINGS } = await src('data/cultureProfiles.js');
for (const dim of ['builtForm', 'civicPattern', 'exchangePattern', 'foodways', 'sacredLife', 'defensePattern', 'socialTexture', 'architecturalDetails']) {
  add('cultureProfiles.js CULTURE_PROFILES', `${dim} lines`, (k) => len(CULTURE_PROFILES[k]?.[dim]));
  add('cultureProfiles.js CULTURE_PROFILES', `${dim} lines with no needs (print anywhere)`, (k) => (CULTURE_PROFILES[k]?.[dim] || []).filter((l) => typeof l === 'string' || !l.needs?.length).length);
}
add('cultureProfiles.js CULTURE_PROFILES', 'institutionBias categories', (k) => len(CULTURE_PROFILES[k]?.institutionBias?.categories));
add('cultureProfiles.js CULTURE_PROFILES', 'institutionBias keywords', (k) => len(CULTURE_PROFILES[k]?.institutionBias?.keywords));
if (CULTURE_LINE_SIBLINGS) {
  const texts = (k) => new Set(Object.values(CULTURE_PROFILES[k] || {}).flatMap((d) => (Array.isArray(d) ? d.map((l) => (typeof l === 'string' ? l : l.text)) : [])));
  add('cultureProfiles.js CULTURE_LINE_SIBLINGS', 'lines with a twin', (k) => { const t = texts(k); return Object.keys(CULTURE_LINE_SIBLINGS).filter((x) => t.has(x)).length; });
}
const { NAMING_DATA } = await src('data/namingData.js');
for (const kind of ['settlementPrefixes', 'settlementSuffixes', 'maleNames', 'femaleNames', 'surnames', 'titles']) add('namingData.js NAMING_DATA', kind, (k) => len(NAMING_DATA[k]?.[kind]));
const { CULTURE_OFFICE_TITLES, OFFICE_TIERS } = await src('data/cultureOfficeTitles.js');
add('cultureOfficeTitles.js', 'families', (k) => len(CULTURE_OFFICE_TITLES[k]));
OFFICE_TIERS.forEach((tier) => add('cultureOfficeTitles.js', `filled cells at ${tier}`, (k) => Object.values(CULTURE_OFFICE_TITLES[k] || {}).filter((ladder) => ladder?.[tier] != null).length));
add('cultureOfficeTitles.js', 'distinct title words', (k) => new Set(Object.values(CULTURE_OFFICE_TITLES[k] || {}).flatMap((l) => Object.values(l || {}).map((c) => (typeof c === 'string' ? c : `${c.male}/${c.female}`)))).size);
const { FACE_HONORIFICS_BY_CULTURE } = await src('data/faceHonorifics.js');
add('faceHonorifics.js FACE_HONORIFICS_BY_CULTURE', 'roles styled', (k) => len(FACE_HONORIFICS_BY_CULTURE[k]));
const AP = await src('data/arrivalProse.js');
for (const t of ['ARRIVAL_PEOPLE']) add('arrivalProse.js', `${t} lines`, (k) => len(AP[t]?.[k]));
const TC = await src('data/traditionCorpus.js');
add('traditionCorpus.js TRADITION_CULTURE_FLAVOR', 'adjectives', (k) => len(TC.TRADITION_CULTURE_FLAVOR[k]));
if (TC.TRADITION_SEASON_LABELS) add('traditionCorpus.js TRADITION_SEASON_LABELS', 'entries', (k) => len(TC.TRADITION_SEASON_LABELS[k]));
const QG = await src('domain/summary/settlementQuickGuide.js');
const dp = readFileSync(resolve(ROOT, 'src/generators/demandProfile.js'), 'utf8');
add('demandProfile.js (source text)', 'faction tables keyed', (k) => (dp.match(new RegExp(`^\\s*${k}\\s*:`, 'gm')) || []).length);
add('demandProfile.js (source text)', 'goods named', (k) => (dp.match(new RegExp(`^\\s*${k}\\s*:\\s*\\[\\[(.*)\\]\\]`, 'gm')) || []).reduce((n, l) => n + (l.match(/'[^']+'/g) || []).length, 0));
const qg = readFileSync(resolve(ROOT, 'src/domain/summary/settlementQuickGuide.js'), 'utf8');
add('settlementQuickGuide.js (source text)', 'keyed entries', (k) => (qg.match(new RegExp(`^\\s*\\[?(SCOPE_PHRASE\\.)?${k}\\]?\\s*:`, 'gm')) || []).length);

console.log('| table | measure | South Asian | least | median | most | cultures below SA |');
console.log('|---|---|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.table} | ${r.measure} | ${r.sa} | ${r.min} | ${r.med} | ${r.max} | ${r.lt} |`);
console.log('\nPer culture (same order):\n');
console.log(`| measure | ${K.join(' | ')} |`); console.log(`|---|${K.map(() => '---').join('|')}|`);
for (const r of rows) console.log(`| ${r.table.split(' ')[0]} ${r.measure} | ${K.map((k) => r.v[k]).join(' | ')} |`);
