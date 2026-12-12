#!/usr/bin/env node
/**
 * g2b-batch2.mjs (SUPPLY 2): checks one file of batch 2's proposed rows and writes its TSV with the counts, by the
 * checks of g2b-batch1.mjs (a share may name a written row of batch 1 or of any file of batch 2). Run from the root:
 *   node docs/chair/2026-12-11/eighteenth/supply/tools/g2b-batch2.mjs <family> <ids.txt>
 * reads tools/g2b-batch2-<family>-rows.mjs, writes data/G2b-batch2-<family>.tsv.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { SUPPLY_GOODS } from '../../../../../../src/data/supplyGoods.js';
import { SUPPLY_RECIPES_OWED, SUPPLY_GROUNDS, SUPPLY_RECIPES } from '../../../../../../src/data/supplyRecipes.js';
import { HOUSES as B1, CLASSES } from './g2b-batch1-rows.mjs';

const [fam, idsFile] = process.argv.slice(2);
const { HOUSES } = await import(`./g2b-batch2-${fam}-rows.mjs`);
const ids = readFileSync(idsFile, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const b1ids = new Set(readFileSync(new URL('../data/G2b-batch1-ids.txt', import.meta.url), 'utf8').split('\n').filter(Boolean));
const errs = [];
const others = [];
for (const o of ['economy', 'civic', 'other']) if (o !== fam) others.push(...(await import(`./g2b-batch2-${o}-rows.mjs`)).HOUSES);
const byId = new Map([...B1, ...others, ...HOUSES].map((h) => [h.id, h]));
for (const id of ids) if (!HOUSES.some((h) => h.id === id)) errs.push(`no row: ${id}`);
for (const h of HOUSES) { if (!ids.includes(h.id)) errs.push(`row not in file's ids: ${h.id}`); if (b1ids.has(h.id)) errs.push(`in batch 1: ${h.id}`); }
if (HOUSES.length > 80) errs.push('more than eighty rows');
const good = (k, where) => { if (!SUPPLY_GOODS[k]) errs.push(`${where}: no good ${k}`); else if (CLASSES[k]) errs.push(`${where}: names a class ${k}`); };
const tally = { READ: 0, 'READ with a judged part': 0, JUDGED: 0, 'LIKENESS, judged': 0 }; let doubts = 0;
const rows = [];
for (const h of HOUSES) {
  if (!SUPPLY_RECIPES_OWED.includes(h.id) && !SUPPLY_RECIPES[h.id]) errs.push(`neither owed nor built: ${h.id}`);
  const r = h.share ? byId.get(h.share) : h;
  if (!r || r.share) errs.push(`${h.id}: share ${h.share} not a written row`);
  const wins = r?.wins || []; const needs = r?.needs || []; const makes = r?.makes || [];
  for (const g of wins) if (!SUPPLY_GROUNDS[g]) errs.push(`${h.id}: no ground ${g}`);
  if (needs.length + (wins.length ? 1 : 0) > 3) errs.push(`${h.id}: more than three needs`);
  needs.forEach((n, i) => n.forEach((k) => good(k, `${h.id} n${i + 1}`)));
  makes.forEach((k) => good(k, `${h.id} makes`));
  const uses = r?.uses || [];
  if (uses.length > 3) errs.push(`${h.id}: more than three uses`);
  uses.forEach((n, i) => n.forEach((k) => good(k, `${h.id} u${i + 1}`)));
  for (const k of [...needs.flat(), ...uses.flat()]) if (makes.includes(k)) errs.push(`${h.id}: needs or uses what it makes: ${k}`);
  if (makes.includes('crime') && makes.some((k) => ['raw', 'worked', 'finished'].includes(SUPPLY_GOODS[k]?.kind))) errs.push(`${h.id}: a house of crime makes a carried good`);
  for (const d of r?.dw || []) if (!SUPPLY_RECIPES_OWED.includes(d) && !SUPPLY_RECIPES[d]) errs.push(`${h.id}: doesWorkOf ${d} unknown`);
  if (((!needs.length && !wins.length) || (!makes.length && !wins.length)) && !r?.sentence) errs.push(`${h.id}: empty with no sentence`);
  for (const [fk, fv] of Object.entries(h.f || {})) {
    for (const part of String(fv).split(/;\s*(?=[RJL] )/)) { if (!'RJL'.includes(part.trim()[0])) errs.push(`${h.id}.${fk}: bad mark`); }
    const lead = String(fv).trim()[0]; tally[lead === 'L' ? 'LIKENESS, judged' : lead === 'J' ? 'JUDGED' : /; J /.test(fv) ? 'READ with a judged part' : 'READ']++;
  }
  if (h.doubt) doubts++;
  const fmt = (n) => n.join(' | ');
  rows.push([h.id, h.share ? `shares ${h.share}` : '', wins.join(' | '), fmt(needs[0] || []), fmt(needs[1] || []), fmt(needs[2] || []), uses.map(fmt).join(' ; '), makes.join(', '), (r?.dw || []).join(', '), r?.trade ? 'house of trade' : '', r?.sentence || '',
    ['w', 'n1', 'n2', 'n3', 'm', 'd'].filter((k) => h.f?.[k]).map((k) => `${k}: ${h.f[k]}`).join(' // '), [h.ruled, h.doubt].filter(Boolean).join('; ')].join('\t'));
}
const head = ['catalogue id', 'family', 'wins', 'need 1', 'need 2', 'need 3', 'uses', 'makes', 'does work of', 'shape', 'sentence', 'marks', 'doubt'];
const facts = Object.values(tally).reduce((a, b) => a + b, 0);
writeFileSync(`docs/chair/2026-12-11/eighteenth/supply/data/G2b-batch2-${fam}.tsv`,
  [`# G2b BATCH 2, ${fam.toUpperCase()}, AS RULED (SUPPLY 2; the chair's ruling applied at the end of the rows file). Houses ${HOUSES.length} (${HOUSES.filter((h) => !h.share).length} written, ${HOUSES.filter((h) => h.share).length} by reference). Marks: R READ, J JUDGED, L LIKENESS judged. Rows: tools/g2b-batch2-${fam}-rows.mjs; abbreviations in tools/g2b-batch1-rows.mjs.`,
    head.join('\t'), ...rows].join('\n') + '\n');
console.log(JSON.stringify({ family: fam, houses: HOUSES.length, written: HOUSES.filter((h) => !h.share).length, facts, tally, doubts }));
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
