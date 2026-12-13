#!/usr/bin/env node
/**
 * cn-table.mjs (CULTURE NAMES MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/culture-names-measure/tools/cn-table.mjs <out.tsv> <five|six|all>
 *
 * THE TABLE of question (2), as data a builder can read: one row for a house and a culture, and one for a face's title and
 * a culture. Columns: kind, culture, shelf, stored (the key), tiers, today_label (the seam's `institutionDisplayName`),
 * today_shown (the seam's `institutionHouseLabel`, what the roster prints), cell (TODAY | PROPOSED | RULED),
 * proposed_label, proposed_shown, rule, reason. A face's today is its printed title and its honorific (a man holder,
 * the seedless pick, through the culture's overlay and U1's door as the product prints them today). Every house beside
 * every culture carries a cell; "as printed today" is a cell and never a gap (N-8 point 4 (d)).
 */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from './cn-proposals.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (q) => import(resolve(ROOT, 'src', q));
const [out, which = 'five'] = process.argv.slice(2);
if (!out) throw new Error('usage: cn-table.mjs <out.tsv> <five|six|all>');

const cat = await src('data/institutionalCatalog.js');
const seam = await src('domain/display/institutionDisplayName.js');
const hon = await src('data/faceHonorifics.js');
const holder = await src('data/holderTitleForms.js');
const leaf = await src('domain/display/churchLinesElsewhere.js');

const cultures = which === 'five' ? [...P.FIVE] : which === 'six' ? [...P.SIX, ...P.NONE_AND_MIXED] : [...P.FIVE, ...P.SIX, ...P.NONE_AND_MIXED];
const T = { thorp: 'T', hamlet: 'H', village: 'V', town: 'W', city: 'C', metropolis: 'M' };

/** every catalogue name, in shelf order, then registry order, then tier order */
const houses = [];
const seen = new Map();
for (const shelf of cat.SHELF_ORDER) for (const fam of cat.INSTITUTION_FAMILIES) {
  if (fam.shelf !== shelf) continue;
  for (const { tier, name } of cat.familyNamesByTier(fam)) {
    if (!seen.has(name)) { const h = { name, shelf, tiers: [] }; seen.set(name, h); houses.push(h); }
    seen.get(name).tiers.push(T[tier]);
  }
}

const recordOf = (k) => (k === '(none)' ? {} : { config: { culture: k }, culturalIdentity: { key: k } });
const ruleOf = (h, k) => {
  if (k === '(none)') return 'NEUTRAL';
  if (k === 'mixed') return 'BLEND';
  if (P.NO_COUNTERPART[k]?.includes(h.name)) return 'NOCOUNTER';
  if (P.STAPLE_HOUSES.has(h.name)) return 'STAPLE';
  if (['Magic', 'Exotic', 'Adventuring'].includes(h.shelf) || P.GAME_OWN.has(h.name)) return 'GAME';
  if (P.SIX.includes(k) && (P.SEAM_KEPT.has(h.name) || h.name === 'Druid Circle')) return 'OWNER0918';
  if (P.SEAM_KEPT.has(h.name)) return 'SEAM';
  return 'PLAIN';
};

const rows = [['kind', 'culture', 'shelf', 'stored', 'tiers', 'today_label', 'today_shown', 'cell', 'proposed_label', 'proposed_shown', 'rule', 'reason']];
const tally = {};
for (const k of cultures) {
  for (const h of houses) {
    const todayLabel = seam.institutionDisplayName(h.name);
    const todayShown = seam.institutionHouseLabel(h.name);
    const c = (P.HOUSES[h.name] || {})[k] || (P.SIX_HOUSES?.[h.name] || {})[k] || (k === 'mixed' ? P.BLEND_CELLS?.[h.name] : null);
    const office = !c && Boolean(P.OFFICE_REGISTER?.[k]) && P.OFFICE_HOUSES.includes(h.name);
    const cell = c ? (c.ruled ? 'RULED' : 'PROPOSED') : office ? 'OFFICE' : 'TODAY';
    const to = c ? c.to : todayLabel;
    const shown = c ? seam.institutionHouseLabel(c.to) : todayShown;
    const rule = c ? (c.ruled ? 'RULED' : 'NEW') : office ? 'OFFICE' : ruleOf(h, k);
    rows.push(['house', k, h.shelf, h.name, h.tiers.join(''), todayLabel, todayShown, cell, to, shown, rule, c ? c.why : office ? `the office word follows ${P.OFFICE_REGISTER[k]} office register (N-11 (c)); today's label until it is ruled` : P.RULES[rule]]);
    tally[`${k}|${cell}`] = (tally[`${k}|${cell}`] || 0) + 1;
  }
}

// the faces: every title the catalogue declares
const faceHouses = new Map();
for (const h of houses) for (const tier of Object.keys(T)) {
  const face = cat.faceOfRow(tier, h.name);
  if (typeof face !== 'string' || face === cat.FACE_SEAT) continue;
  if (!faceHouses.has(face)) faceHouses.set(face, { shelf: h.shelf, names: new Set() });
  faceHouses.get(face).names.add(h.name);
}
for (const k of cultures) {
  const rec = recordOf(k);
  for (const [face, { shelf, names }] of [...faceHouses].sort((a, b) => a[0].localeCompare(b[0]))) {
    const stored = holder.titleForHolder(face, 'male');
    const shownTitle = leaf.titleShownIn(stored, rec, 'male');
    const honor = hon.honorificOfTitle(face, 'male', '', { culture: k === '(none)' ? null : k });
    const today = `${shownTitle} | ${honor}`;
    const c = (P.FACES[face] || {})[k] || (P.SIX_FACES?.[face] || {})[k];
    const elsewhere = P.FACES_ELSEWHERE[face];
    const proposed = c ? `${c.title || shownTitle} | ${(c.honorifics || [honor]).join(', ')}` : today;
    const cell = c ? 'PROPOSED' : 'TODAY';
    const rule = c ? 'NEW' : elsewhere ? 'ELSEWHERE' : (k === '(none)' ? 'NEUTRAL' : k === 'mixed' ? 'BLEND' : 'PLAIN');
    rows.push(['face', k, shelf, face, [...names].join('; '), today, today, cell, proposed, proposed, rule, c ? c.why : elsewhere || P.RULES[rule] || '']);
    tally[`${k}|face ${cell}`] = (tally[`${k}|face ${cell}`] || 0) + 1;
  }
}

writeFileSync(out, rows.map((r) => r.map((x) => String(x).replace(/\t/g, ' ')).join('\t')).join('\n') + '\n');
console.log(`cn-table: ${rows.length - 1} rows (${houses.length} houses, ${faceHouses.size} faces) for ${cultures.join(',')} -> ${out}`);
console.log(JSON.stringify(tally));
