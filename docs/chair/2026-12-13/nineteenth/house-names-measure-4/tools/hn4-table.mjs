#!/usr/bin/env node
/**
 * hn4-table.mjs (HOUSE NAMES MEASURE 4; a measure, it changes nothing under src or tests). Copied from the first reader's
 * `cn-table.mjs` and changed: the cells come from `hn4-proposals.mjs`, one verdict each (NEW, RULED, SAME, NOWORD,
 * NOCOUNTER, GAME, STAPLE), and a house with no reasoned cell stops the run.
 *
 *   node docs/chair/2026-12-13/nineteenth/house-names-measure-4/tools/hn4-table.mjs <out.tsv> [culture,culture,...]
 *
 * TABLE-2.tsv in the first reader's twelve columns: kind, culture, shelf, stored, tiers, today_label (the seam's
 * `institutionDisplayName`), today_shown (the seam's `institutionHouseLabel`), cell (PROPOSED for NEW, RULED, TODAY for
 * the rest), proposed_label, proposed_shown, rule (the verdict), reason. A face's today is its printed title and its
 * honorific (a man holder, the seedless pick, through the culture's overlay and U1's door, as the product prints them).
 */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from './hn4-proposals.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (q) => import(resolve(ROOT, 'src', q));
const [out, which] = process.argv.slice(2);
if (!out) throw new Error('usage: hn4-table.mjs <out.tsv> [culture,...]');
const cultures = which ? which.split(',') : P.CULTURES.filter((k) => P.CULTURE_DATA[k]);

const cat = await src('data/institutionalCatalog.js');
const seam = await src('domain/display/institutionDisplayName.js');
const hon = await src('data/faceHonorifics.js');
const holder = await src('data/holderTitleForms.js');
const leaf = await src('domain/display/churchLinesElsewhere.js');
const T = { thorp: 'T', hamlet: 'H', village: 'V', town: 'W', city: 'C', metropolis: 'M' };

const houses = [];
const seen = new Map();
for (const shelf of cat.SHELF_ORDER) for (const fam of cat.INSTITUTION_FAMILIES) {
  if (fam.shelf !== shelf) continue;
  for (const { tier, name } of cat.familyNamesByTier(fam)) {
    if (!seen.has(name)) { const h = { name, shelf, tiers: [] }; seen.set(name, h); houses.push(h); }
    seen.get(name).tiers.push(T[tier]);
  }
}

/** the cell of a house in a culture: [verdict, label|null, reason] */
const cellOf = (k, h) => {
  const d = P.CULTURE_DATA[k];
  const c = d.cells[h.name];
  if (c) return c;
  if (P.STAPLE_HOUSES.has(h.name)) return ['STAPLE', null, "the staple lane's row: plain; where it stands goes by the bread share (U5), the miller's face by culture is the South Asian builder's (U6)"];
  if (P.GAME_SHELVES.has(h.shelf)) return ['GAME', null, d.gameWhy];
  if (d.own[h.name]) return ['SAME', null, d.sameWhy(d.own[h.name])];
  return null;
};

const rows = [['kind', 'culture', 'shelf', 'stored', 'tiers', 'today_label', 'today_shown', 'cell', 'proposed_label', 'proposed_shown', 'rule', 'reason']];
const tally = {};
const missing = [];
const verdictOf = new Map();
for (const k of cultures) {
  for (const h of houses) {
    const todayLabel = seam.institutionDisplayName(h.name);
    const todayShown = seam.institutionHouseLabel(h.name);
    const c = cellOf(k, h);
    if (!c) { missing.push(`${k}: ${h.name}`); continue; }
    const [v, to, why] = c;
    const label = to ?? todayLabel;
    const shown = to ? P.shownOf(to) : todayShown;
    const cell = v === 'NEW' ? 'PROPOSED' : v === 'RULED' ? 'RULED' : 'TODAY';
    verdictOf.set(`${k}|${h.name}`, v);
    rows.push(['house', k, h.shelf, h.name, h.tiers.join(''), todayLabel, todayShown, cell, label, shown, v, why]);
    tally[`${k}|${v}`] = (tally[`${k}|${v}`] || 0) + 1;
  }
}
if (missing.length) { console.error(`hn4-table: ${missing.length} houses with no cell:\n${missing.join('\n')}`); process.exit(1); }

// the faces: every title the catalogue declares, with the houses it sits in
const faceHouses = new Map();
for (const h of houses) for (const tier of Object.keys(T)) {
  const face = cat.faceOfRow(tier, h.name);
  if (typeof face !== 'string' || face === cat.FACE_SEAT) continue;
  if (!faceHouses.has(face)) faceHouses.set(face, { shelf: h.shelf, names: new Set() });
  faceHouses.get(face).names.add(h.name);
}
for (const k of cultures) {
  const rec = { config: { culture: k }, culturalIdentity: { key: k } };
  const faces = P.CULTURE_DATA[k].faces;
  for (const [face, { shelf, names }] of [...faceHouses].sort((a, b) => a[0].localeCompare(b[0]))) {
    const stored = holder.titleForHolder(face, 'male');
    const shownTitle = leaf.titleShownIn(stored, rec, 'male');
    const honor = hon.honorificOfTitle(face, 'male', '', { culture: k });
    const today = `${shownTitle} | ${honor}`;
    const c = faces[face];
    const elsewhere = P.FACES_ELSEWHERE[face];
    const proposed = c ? `${c[0] || shownTitle} | ${(c[1] || [honor]).join(', ')}` : today;
    const v = c ? 'NEW' : elsewhere ? 'ELSEWHERE' : 'SAME';
    const why = c ? c[2] : elsewhere || `follows its house${names.size > 1 ? 's' : ''}: ${[...names].map((n) => `${n} (${verdictOf.get(`${k}|${n}`)})`).join('; ')}`;
    rows.push(['face', k, shelf, face, [...names].join('; '), today, today, c ? 'PROPOSED' : 'TODAY', proposed, proposed, v, why]);
    tally[`${k}|face ${v}`] = (tally[`${k}|face ${v}`] || 0) + 1;
  }
  for (const f of Object.keys(faces)) if (!faceHouses.has(f)) { console.error(`hn4-table: proposed face "${f}" is no catalogue face`); process.exit(1); }
}

writeFileSync(out, rows.map((r) => r.map((x) => String(x).replace(/\t/g, ' ')).join('\t')).join('\n') + '\n');
console.log(`hn4-table: ${rows.length - 1} rows (${houses.length} houses, ${faceHouses.size} faces) for ${cultures.join(',')} -> ${out}`);
console.log(JSON.stringify(tally));
