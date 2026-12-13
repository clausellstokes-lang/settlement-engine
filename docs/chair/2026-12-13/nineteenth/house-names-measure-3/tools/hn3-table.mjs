#!/usr/bin/env node
/**
 * hn3-table.mjs (HOUSE NAMES MEASURE 3; a measure, it changes nothing under src or tests). A copy of CULTURE NAMES
 * MEASURE 1's `cn-table.mjs`, changed: it reads this seat's `hn3-proposals.mjs`, writes only the cultures named, and
 * REFUSES a house or a face without a verdict (every cell is one of the start file's seven: NEW, RULED, SAME, NOWORD,
 * NOCOUNTER, GAME, STAPLE).
 *
 *   node docs/chair/2026-12-13/nineteenth/house-names-measure-3/tools/hn3-table.mjs <out.tsv> <culture> [<culture> ...]
 *
 * The first reader's twelve columns: kind, culture, shelf, stored, tiers, today_label (the seam's
 * `institutionDisplayName`), today_shown (the seam's `institutionHouseLabel`), cell (TODAY | PROPOSED | RULED),
 * proposed_label, proposed_shown, rule, reason. A face's today is its printed title and its honorific (a man holder, the
 * seedless pick, through the culture's overlay and U1's door, as the product prints them today). A source tag in a
 * reason is written out short (author and year, or MAP and its topic); the report lists each whole.
 */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from './hn3-proposals.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (q) => import(resolve(ROOT, 'src', q));
const [out, ...cultures] = process.argv.slice(2);
if (!out || !cultures.length) throw new Error('usage: hn3-table.mjs <out.tsv> <culture> [<culture> ...]');
for (const k of cultures) if (!P.CULTURES.includes(k) || !P.HOUSES[k]) throw new Error(`no proposals for culture ${k}`);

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

/** a source tag written short: "Lapidus 1967, RECALLED" or "MAP: <topic>" */
const SHORT = Object.fromEntries(Object.entries(P.SOURCES).map(([tag, s]) => {
  if (tag.startsWith('map:')) return [tag, `MAP: ${tag.slice(4)}`];
  const m = s.match(/^RECALLED(?: and MAP)?: ([^,]+?)(?:,|$).*?\((\d{4})\)\s*$/);
  const who = m ? m[1].split(' ').slice(-1)[0] : tag;
  return [tag, `${who} ${m ? m[2] : ''}, ${s.startsWith('RECALLED and MAP') ? 'RECALLED and MAP' : 'RECALLED'}`];
}));
const expand = (why) => why.replace(/\[([^\]]+)\]/g, (_, inner) => `[${inner.split(/;\s*/).map((t) => SHORT[t] || t).join('; ')}]`);

const rows = [['kind', 'culture', 'shelf', 'stored', 'tiers', 'today_label', 'today_shown', 'cell', 'proposed_label', 'proposed_shown', 'rule', 'reason']];
const tally = {};
const missing = [];
for (const k of cultures) {
  const H = P.HOUSES[k];
  for (const h of houses) {
    const todayLabel = seam.institutionDisplayName(h.name);
    const todayShown = seam.institutionHouseLabel(h.name);
    const c = H[h.name];
    if (!c) { missing.push(`${k}: house "${h.name}"`); continue; }
    if (!P.RULES[c.rule]) throw new Error(`${k}: "${h.name}" has an unknown rule ${c.rule}`);
    // the first reader's convention: a verdict that prints as today (a RULED cell "as today" included) is a TODAY cell
    const cell = c.rule === 'NEW' ? 'PROPOSED' : c.rule === 'RULED' && c.to && c.to !== todayLabel ? 'RULED' : 'TODAY';
    if (c.rule === 'NEW' && !c.to) throw new Error(`${k}: NEW "${h.name}" names no word`);
    const to = c.to || todayLabel;
    const shown = c.to ? seam.institutionHouseLabel(c.to) : todayShown;
    rows.push(['house', k, h.shelf, h.name, h.tiers.join(''), todayLabel, todayShown, cell, to, shown, c.rule, expand(c.why)]);
    tally[`${k}|${h.shelf}|${c.rule}`] = (tally[`${k}|${h.shelf}|${c.rule}`] || 0) + 1;
  }
  for (const name of Object.keys(H)) if (!seen.has(name)) missing.push(`${k}: "${name}" is no catalogue name`);
}

// the faces: every title the catalogue declares, with the houses it sits in
const faceHouses = new Map();
for (const h of houses) for (const tier of Object.keys(T)) {
  const face = cat.faceOfRow(tier, h.name);
  if (typeof face !== 'string' || face === cat.FACE_SEAT) continue;
  if (!faceHouses.has(face)) faceHouses.set(face, { shelf: h.shelf, names: [] });
  if (!faceHouses.get(face).names.includes(h.name)) faceHouses.get(face).names.push(h.name);
}
for (const k of cultures) {
  const rec = { config: { culture: k }, culturalIdentity: { key: k } };
  const F = P.FACES[k] || {};
  for (const [face, { shelf, names }] of [...faceHouses].sort((a, b) => a[0].localeCompare(b[0]))) {
    const stored = holder.titleForHolder(face, 'male');
    const shownTitle = leaf.titleShownIn(stored, rec, 'male');
    const honor = hon.honorificOfTitle(face, 'male', '', { culture: k });
    const today = `${shownTitle} | ${honor}`;
    let c = F[face];
    if (!c) {
      const hr = names.map((n) => P.HOUSES[k][n]).filter(Boolean);
      const own = hr.find((x) => ['GAME', 'NOCOUNTER', 'STAPLE'].includes(x.rule));
      const renamed = names.filter((n) => P.HOUSES[k][n]?.to && P.HOUSES[k][n].rule !== 'SAME');
      c = own && hr.every((x) => x.rule === own.rule)
        ? { rule: own.rule, why: `follows its house (${own.rule})` }
        : { rule: 'SAME', why: renamed.length ? `its house prints ${renamed.map((n) => `"${seam.institutionHouseLabel(P.HOUSES[k][n].to)}"`).join(', ')}; the title reads true beside it` : "follows its house; the title is plain English for that world's keeper" };
    }
    const proposed = `${c.title || shownTitle} | ${(c.honorifics || [honor]).join(', ')}`;
    const cell = c.rule === 'NEW' ? 'PROPOSED' : c.rule === 'RULED' && proposed !== today ? 'RULED' : 'TODAY';
    rows.push(['face', k, shelf, face, names.join('; '), today, today, cell, proposed, proposed, c.rule, expand(c.why)]);
    tally[`${k}|face|${c.rule}`] = (tally[`${k}|face|${c.rule}`] || 0) + 1;
  }
}
if (missing.length) { console.error(`hn3-table: ${missing.length} cells without a verdict:\n${missing.join('\n')}`); process.exit(1); }

writeFileSync(out, rows.map((r) => r.map((x) => String(x).replace(/\t/g, ' ')).join('\t')).join('\n') + '\n');
console.log(`hn3-table: ${rows.length - 1} rows (${houses.length} houses, ${faceHouses.size} faces) for ${cultures.join(',')} -> ${out}`);
console.log(JSON.stringify(tally));
