#!/usr/bin/env node
/**
 * g2b-batch1.mjs (SUPPLY 2): checks the proposed rows of g2b-batch1-rows.mjs against the goods table and the owed list
 * and writes data/G2b-batch1.tsv with the counts. Run from the root:
 *   node docs/chair/2026-12-11/eighteenth/supply/tools/g2b-batch1.mjs <ids.txt>
 * (<ids.txt>: the batch's catalogue ids, one a line: the look city's houses, the cases', the houses of trade.)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { SUPPLY_GOODS } from '../../../../../../src/data/supplyGoods.js';
import { SUPPLY_RECIPES_OWED, SUPPLY_GROUNDS, SUPPLY_RECIPES } from '../../../../../../src/data/supplyRecipes.js';
import { HOUSES, GROUNDS, CLASSES, SERVICES, PLACE_GIVES, PENDING_GOODS } from './g2b-batch1-rows.mjs';

const ids = readFileSync(process.argv[2], 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const errs = [];
const byId = new Map(HOUSES.map((h) => [h.id, h]));
for (const id of ids) if (!byId.has(id)) errs.push(`no row: ${id}`);
for (const h of HOUSES) if (!ids.includes(h.id)) errs.push(`row not in batch: ${h.id}`);
const good = (k, where) => { if (PENDING_GOODS[k]) return; if (!SUPPLY_GOODS[k]) errs.push(`${where}: no good ${k}`); else if (CLASSES[k]) errs.push(`${where}: names a class ${k}`); };
const marks = { R: 0, J: 0, L: 0 }; const tally = { READ: 0, 'READ with a judged part': 0, JUDGED: 0, 'LIKENESS, judged': 0 }; let doubts = 0;
const rows = [];
for (const h of HOUSES) {
  if (!SUPPLY_RECIPES_OWED.includes(h.id) && !SUPPLY_RECIPES[h.id]) errs.push(`neither owed nor built: ${h.id}`);
  const r = h.share ? byId.get(h.share) : h;
  if (!r || r.share) errs.push(`${h.id}: share ${h.share} not a written row`);
  const wins = r.wins || []; const needs = r.needs || []; const makes = r.makes || [];
  for (const g of wins) if (!SUPPLY_GROUNDS[g]) errs.push(`${h.id}: no ground ${g}`);
  if (needs.length + (wins.length ? 1 : 0) > 3) errs.push(`${h.id}: more than three needs`);
  needs.forEach((n, i) => n.forEach((k) => good(k, `${h.id} n${i + 1}`)));
  makes.forEach((k) => good(k, `${h.id} makes`));
  const uses = r.uses || [];
  if (uses.length > 3) errs.push(`${h.id}: more than three uses`);
  uses.forEach((n, i) => n.forEach((k) => good(k, `${h.id} u${i + 1}`)));
  for (const k of [...needs.flat(), ...uses.flat()]) if (makes.includes(k)) errs.push(`${h.id}: needs or uses what it makes: ${k}`);
  for (const d of r.dw || []) if (!SUPPLY_RECIPES_OWED.includes(d) && !SUPPLY_RECIPES[d]) errs.push(`${h.id}: doesWorkOf ${d} unknown`);
  if (((!needs.length && !wins.length) || (!makes.length && !wins.length)) && !r.sentence) errs.push(`${h.id}: empty with no sentence`);
  for (const k of needs.flat()) if (SUPPLY_GOODS[k]?.kind === 'condition' && wins.length) errs.push(`${h.id}: condition beside wins`);
  for (const [fk, fv] of Object.entries(h.f || {})) {
    for (const part of String(fv).split(/;\s*(?=[RJL] )/)) { const m = part.trim()[0]; if (marks[m] === undefined) errs.push(`${h.id}.${fk}: bad mark`); }
    const lead = String(fv).trim()[0]; tally[lead === 'L' ? 'LIKENESS, judged' : lead === 'J' ? 'JUDGED' : /; J /.test(fv) ? 'READ with a judged part' : 'READ']++;
  }
  if (h.doubt) doubts++;
  const fmt = (n) => n.join(' | ');
  rows.push([h.id, h.share ? `shares ${h.share}` : '', wins.join(' | '), fmt(needs[0] || []), fmt(needs[1] || []), fmt(needs[2] || []), uses.map(fmt).join(' ; '), makes.join(', '), (r.dw || []).join(', '), r.trade ? 'house of trade' : '', r.sentence || '',
    ['w', 'n1', 'n2', 'n3', 'm', 'd'].filter((k) => h.f?.[k]).map((k) => `${k}: ${h.f[k]}`).join(' // '), [h.ruled, h.doubt].filter(Boolean).join('; ')].join('\t'));
}
const grows = [];
let gmarks = 0;
for (const [g, v] of Object.entries(GROUNDS)) {
  if (!SUPPLY_GROUNDS[g]) errs.push(`no ground ${g}`);
  v.gives.forEach((k) => good(k, `ground ${g}`)); gmarks += v.gives.length;
  const pairs = SUPPLY_GROUNDS[g].standsInFor.map((o) => `${o}: ${v.gives.filter((k) => GROUNDS[o]?.gives.includes(k)).join(', ') || 'NONE (listed, not removed)'}`);
  grows.push([g, v.gives.join(', '), v.f, pairs.join(' ; ')].join('\t'));
}
if (Object.keys(GROUNDS).length !== Object.keys(SUPPLY_GROUNDS).length) errs.push('grounds not whole');
for (const k of Object.keys(CLASSES)) if (!SUPPLY_GOODS[k]) errs.push(`class ${k} no good`);
const svc = Object.keys(SUPPLY_GOODS).filter((k) => SUPPLY_GOODS[k].kind === 'service');
for (const k of svc) if (!SERVICES[k]) errs.push(`service ${k} unmarked`);
for (const k of Object.keys(PLACE_GIVES)) if (SUPPLY_GOODS[k]?.kind !== 'condition') errs.push(`place gives ${k} not a condition`);
const out = 'docs/chair/2026-12-11/eighteenth/supply/data/G2b-batch1.tsv';
const head = ['catalogue id', 'family', 'wins', 'need 1', 'need 2', 'need 3', 'uses', 'makes', 'does work of', 'shape', 'sentence', 'marks', 'doubt'];
const txt = [`# G2b BATCH 1, AS RULED (SUPPLY 2; the chair's ruling applied in tools/g2b-batch1-rows.mjs). Houses ${HOUSES.length} (${HOUSES.filter((h) => !h.share).length} written, ${HOUSES.filter((h) => h.share).length} by reference). Marks: R READ, J JUDGED, L LIKENESS judged. Rows and tables: see tools/g2b-batch1-rows.mjs.`,
  head.join('\t'), ...rows, '', '# THE GROUNDS (33): gives; marks; standsInFor and the good both give', ['ground', 'gives', 'marks', 'stands in for: good both give'].join('\t'), ...grows, '',
  '# THE CLASS MARK: names that stand for a set and that nothing yields', ['good', 'members (for a reader; never written in a recipe)'].join('\t'), ...Object.entries(CLASSES).map(([k, v]) => `${k}\t${v}`), '',
  '# THE SERVICES: also had over an open road', ['service', 'over the road', 'mark'].join('\t'), ...Object.entries(SERVICES).map(([k, [b, m]]) => `${k}\t${b ? 'yes' : 'no'}\t${m}`), '',
  '# THE PLACE\'S CONDITIONS (SUPPLY_PLACE_GIVES) this batch needs', ...Object.entries(PLACE_GIVES).map(([k, v]) => `${k}\t${v.join(', ')}`)].join('\n') + '\n';
writeFileSync(out, txt);
const factCount = HOUSES.reduce((a, h) => a + Object.keys(h.f || {}).length, 0);
console.log(JSON.stringify({ houses: HOUSES.length, written: HOUSES.filter((h) => !h.share).length, facts: factCount, tally, doubts, grounds: Object.keys(GROUNDS).length, groundGoods: gmarks, classes: Object.keys(CLASSES).length, overRoad: Object.values(SERVICES).filter(([b]) => b).length }));
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
