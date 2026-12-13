#!/usr/bin/env node
/**
 * hn2-table.mjs (HOUSE NAMES MEASURE 2; a measure, it changes nothing under src or tests). A copy of the first reader's
 * `culture-names-measure/tools/cn-table.mjs`, changed to the second pass's verdicts.
 *
 *   node docs/chair/2026-12-13/nineteenth/house-names-measure-2/tools/hn2-table.mjs <out.tsv> [culture,...]
 *
 * TABLE-2: one row for a house and a culture, and one for a face's title and a culture, in the first reader's twelve
 * columns: kind, culture, shelf, stored (the key), tiers, today_label (the seam's `institutionDisplayName`), today_shown
 * (the seam's `institutionHouseLabel`), cell (PROPOSED | RULED | TODAY), proposed_label, proposed_shown, rule (NEW |
 * RULED | SAME | NOWORD | NOCOUNTER | GAME | STAPLE, and for a face ELSEWHERE), reason (with its sources and grades).
 * Every house beside every culture carries a verdict; a name without one throws, none skipped. RULED cells are read from
 * the first reader's proposals (the chair's words, N-11 point 5 and N-12 point 4) and from `RULED_AS_TODAY`.
 */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from './hn2-proposals.mjs';
import * as P1 from '../../culture-names-measure/tools/cn-proposals.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (q) => import(resolve(ROOT, 'src', q));
const [out, which] = process.argv.slice(2);
if (!out) throw new Error('usage: hn2-table.mjs <out.tsv> [culture,...]');
const cultures = which ? which.split(',') : [...P.CULTURES];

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
const srcText = (ids) => (ids && ids.length ? ` [sources: ${ids.map((id) => { const s = P.SOURCES[id]; if (!s) throw new Error(`unknown source ${id}`); return `${id} (${s.grade})`; }).join('; ')}]` : '');

/** the verdict of a house in a culture, with the ruled cells resolved */
const verdictOf = (name, k) => {
  const mine = P.BY_CULTURE[k]?.[name];
  if (!mine) throw new Error(`no verdict for "${name}" in ${k}: none is skipped`);
  if (mine.rule !== 'RULED') return mine;
  const ruled = P1.HOUSES[name]?.[k];
  const asToday = P.RULED_AS_TODAY[k]?.[name];
  if (ruled && asToday) throw new Error(`"${name}" in ${k} is both ruled and ruled as today`);
  if (ruled) return { rule: 'RULED', to: ruled.to, why: `RULED (N-11 point 5, N-12 point 4): ${ruled.why}${P.RULED_JUDGED[k]?.[name] ? `; ${P.RULED_JUDGED[k][name]}` : ''}`, src: [] };
  if (asToday) return { rule: 'RULED', to: null, why: `RULED as printed today (${asToday})`, src: [] };
  throw new Error(`"${name}" in ${k} is marked RULED but the record rules no cell for it`);
};

const rows = [['kind', 'culture', 'shelf', 'stored', 'tiers', 'today_label', 'today_shown', 'cell', 'proposed_label', 'proposed_shown', 'rule', 'reason']];
const tally = {};
const verdicts = new Map();
for (const k of cultures) {
  for (const h of houses) {
    const todayLabel = seam.institutionDisplayName(h.name);
    const todayShown = seam.institutionHouseLabel(h.name);
    const vd = verdictOf(h.name, k);
    verdicts.set(`${k}|${h.name}`, vd);
    const to = vd.to || todayLabel;
    const shown = vd.to ? seam.institutionHouseLabel(vd.to) : todayShown;
    const cell = vd.rule === 'NEW' ? 'PROPOSED' : vd.rule === 'RULED' ? 'RULED' : 'TODAY';
    rows.push(['house', k, h.shelf, h.name, h.tiers.join(''), todayLabel, todayShown, cell, to, shown, vd.rule, `${vd.why}${srcText(vd.src)}`]);
    tally[`${k}|${vd.rule}`] = (tally[`${k}|${vd.rule}`] || 0) + 1;
  }
}

// the faces: every title the catalogue declares, beside the houses it sits in
const faceHouses = new Map();
for (const h of houses) for (const tier of Object.keys(T)) {
  const face = cat.faceOfRow(tier, h.name);
  if (typeof face !== 'string' || face === cat.FACE_SEAT) continue;
  if (!faceHouses.has(face)) faceHouses.set(face, { shelf: h.shelf, names: new Set() });
  faceHouses.get(face).names.add(h.name);
}
for (const k of cultures) {
  const rec = { config: { culture: k }, culturalIdentity: { key: k } };
  for (const [face, { shelf, names }] of [...faceHouses].sort((a, b) => a[0].localeCompare(b[0]))) {
    const stored = holder.titleForHolder(face, 'male');
    const shownTitle = leaf.titleShownIn(stored, rec, 'male');
    const honor = hon.honorificOfTitle(face, 'male', '', { culture: k });
    const today = `${shownTitle} | ${honor}`;
    const mine = P.FACES[k]?.[face];
    const ruled = P1.FACES[face]?.[k];
    const elsewhere = P1.FACES_ELSEWHERE[face];
    const hv = [...names].map((n) => verdicts.get(`${k}|${n}`));
    const newHouses = [...names].filter((n) => verdicts.get(`${k}|${n}`).rule === 'NEW');
    let cell; let proposed; let rule; let reason;
    if (mine) {
      cell = 'PROPOSED'; rule = 'NEW'; proposed = `${mine.title} | ${mine.honorifics.join(', ')}`;
      reason = `${mine.why}${ruled ? ` (amends the RULED cell "${ruled.title || shownTitle} | ${(ruled.honorifics || [honor]).join(', ')}")` : ''}${elsewhere ? ` (the cell was another unit's: ${elsewhere})` : ''}`;
    } else if (ruled) {
      cell = 'RULED'; rule = 'RULED'; proposed = `${ruled.title || shownTitle} | ${(ruled.honorifics || [honor]).join(', ')}`;
      reason = `RULED (N-11 point 5 (a), N-12 point 4 (d)): ${ruled.why}${P.FACE_NOTES[k]?.[face] ? `; ${P.FACE_NOTES[k][face]}` : ''}`;
    } else {
      cell = 'TODAY'; proposed = today;
      if (elsewhere) { rule = 'ELSEWHERE'; reason = `${elsewhere}${P.FACE_NOTES[k]?.[face] ? `; ${P.FACE_NOTES[k][face]}` : ''}`; }
      else if (P.FACE_NOTES[k]?.[face]) { rule = 'SAME'; reason = P.FACE_NOTES[k][face]; }
      else if (hv.every((x) => x.rule === 'GAME')) { rule = 'GAME'; reason = "the face of the game's own house; its title reads true"; }
      else if (hv.every((x) => x.rule === 'NOCOUNTER')) { rule = 'NOCOUNTER'; reason = 'the face of a house that world had not; its title stays with the name'; }
      else if (newHouses.length) { rule = 'SAME'; reason = `its title reads true beside its house's new name (${newHouses.join(', ')})`; }
      else { rule = 'SAME'; reason = 'its house keeps its name, and the title is plain and true there'; }
    }
    rows.push(['face', k, shelf, face, [...names].join('; '), today, today, cell, proposed, proposed, rule, reason]);
    tally[`${k}|face ${rule}`] = (tally[`${k}|face ${rule}`] || 0) + 1;
  }
}

writeFileSync(out, rows.map((r) => r.map((x) => String(x).replace(/\t/g, ' ')).join('\t')).join('\n') + '\n');
console.log(`hn2-table: ${rows.length - 1} rows (${houses.length} houses, ${faceHouses.size} faces) for ${cultures.join(',')} -> ${out}`);
console.log(JSON.stringify(tally));
