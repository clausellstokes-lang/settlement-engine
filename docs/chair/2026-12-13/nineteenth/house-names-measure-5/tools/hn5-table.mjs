#!/usr/bin/env node
/**
 * hn5-table.mjs (HOUSE NAMES MEASURE 5; a changed copy of the first reader's `cn-table.mjs`; a measure, it changes
 * nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/house-names-measure-5/tools/hn5-table.mjs <out.tsv> <culture[,culture...]>
 *
 * TABLE-2 in the first reader's twelve columns: kind, culture, shelf, stored, tiers, today_label, today_shown, cell
 * (TODAY | PROPOSED | RULED), proposed_label, proposed_shown, rule (NEW | RULED | SAME | NOWORD | NOCOUNTER | GAME |
 * STAPLE for a house; NEW | ELSEWHERE | FOLLOWS for a face), reason. One row for a house and a culture, one for a face's
 * title and a culture. EVERY HOUSE BESIDE EVERY NAMED CULTURE CARRIES ONE CELL from `hn5-proposals.mjs`: a gap, or a
 * cell for a name the catalogue does not hold, throws (the table whole by test). A face's today is its printed title and
 * its honorific (a man holder, the seedless pick), as the first reader's tool reads them.
 */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from './hn5-proposals.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (q) => import(resolve(ROOT, 'src', q));
const [out, which = 'latin'] = process.argv.slice(2);
if (!out) throw new Error('usage: hn5-table.mjs <out.tsv> <culture[,culture...]>');
const cultures = which.split(',');
for (const k of cultures) if (!P.CULTURES.includes(k)) throw new Error(`not this reader's culture: ${k}`);
const BY = { latin: P.LATIN, greek: P.GREEK, slavic: P.SLAVIC };

const cat = await src('data/institutionalCatalog.js');
const seam = await src('domain/display/institutionDisplayName.js');
const hon = await src('data/faceHonorifics.js');
const holder = await src('data/holderTitleForms.js');
const leaf = await src('domain/display/churchLinesElsewhere.js');
const T = { thorp: 'T', hamlet: 'H', village: 'V', town: 'W', city: 'C', metropolis: 'M' };

/** every catalogue name, in shelf order, then registry order, then tier order (as the first reader's tool) */
const houses = [];
const seen = new Map();
for (const shelf of cat.SHELF_ORDER) for (const fam of cat.INSTITUTION_FAMILIES) {
  if (fam.shelf !== shelf) continue;
  for (const { tier, name } of cat.familyNamesByTier(fam)) {
    if (!seen.has(name)) { const h = { name, shelf, tiers: [] }; seen.set(name, h); houses.push(h); }
    seen.get(name).tiers.push(T[tier]);
  }
}

const rows = [['kind', 'culture', 'shelf', 'stored', 'tiers', 'today_label', 'today_shown', 'cell', 'proposed_label', 'proposed_shown', 'rule', 'reason']];
const tally = {};
const gaps = [];
for (const k of cultures) {
  const table = BY[k];
  if (!table) throw new Error(`no cells yet for ${k}`);
  for (const n of Object.keys(table)) if (!seen.has(n)) throw new Error(`${k}: a cell for a name the catalogue does not hold: ${n}`);
  for (const h of houses) {
    const c = table[h.name];
    if (!c) { gaps.push(`${k} | ${h.name}`); continue; }
    if (!P.RULES[c.rule]) throw new Error(`${k} | ${h.name}: unknown rule ${c.rule}`);
    if (c.rule === 'NEW' && !c.to) throw new Error(`${k} | ${h.name}: a NEW cell with no name`);
    const todayLabel = seam.institutionDisplayName(h.name);
    const todayShown = seam.institutionHouseLabel(h.name);
    const to = c.to ?? todayLabel;
    const shown = c.to ? seam.institutionHouseLabel(c.to) : todayShown;
    // the cell column says what prints: a RULED cell that keeps today's name is TODAY there, as the first reader's table has it
    const col = c.rule === 'NEW' ? 'PROPOSED' : c.rule === 'RULED' && c.to ? 'RULED' : 'TODAY';
    rows.push(['house', k, h.shelf, h.name, h.tiers.join(''), todayLabel, todayShown, col, to, shown, c.rule, c.why]);
    const t = (tally[k] ||= {});
    t[c.rule] = (t[c.rule] || 0) + 1;
    if (c.rule === 'NEW' || (c.rule === 'RULED' && c.to)) (t[`changed:${h.shelf}`] = (t[`changed:${h.shelf}`] || 0) + 1);
  }
}
if (gaps.length) throw new Error(`THE TABLE IS NOT WHOLE: ${gaps.length} houses carry no cell: ${gaps.join('; ')}`);

// the faces: every title the catalogue declares (as the first reader's tool)
const faceHouses = new Map();
for (const h of houses) for (const tier of Object.keys(T)) {
  const f = cat.faceOfRow(tier, h.name);
  if (typeof f !== 'string' || f === cat.FACE_SEAT) continue;
  if (!faceHouses.has(f)) faceHouses.set(f, { shelf: h.shelf, names: new Set() });
  faceHouses.get(f).names.add(h.name);
}
for (const k of cultures) {
  const rec = { config: { culture: k }, culturalIdentity: { key: k } };
  for (const [f, { shelf, names }] of [...faceHouses].sort((a, b) => a[0].localeCompare(b[0]))) {
    const stored = holder.titleForHolder(f, 'male');
    const shownTitle = leaf.titleShownIn(stored, rec, 'male');
    const honor = hon.honorificOfTitle(f, 'male', '', { culture: k });
    const today = `${shownTitle} | ${honor}`;
    const c = P.FACES[k]?.[f];
    const elsewhere = P.FACES_ELSEWHERE[f];
    const proposed = c ? `${c.title} | ${honor}` : today;
    const rule = c ? 'NEW' : elsewhere ? 'ELSEWHERE' : 'FOLLOWS';
    const why = c ? c.why : elsewhere || `the title stands beside its house (${[...names].map((n) => `${n}: ${BY[k][n].rule}${BY[k][n].to ? ` "${BY[k][n].to}"` : ''}`).join('; ')})`;
    rows.push(['face', k, shelf, f, [...names].join('; '), today, today, c ? 'PROPOSED' : 'TODAY', proposed, proposed, rule, why]);
    const t = (tally[k] ||= {});
    t[`face ${rule}`] = (t[`face ${rule}`] || 0) + 1;
  }
  for (const f of Object.keys(P.FACES[k] || {})) if (!faceHouses.has(f)) throw new Error(`${k}: a face cell for a title the catalogue does not declare: ${f}`);
}

writeFileSync(out, rows.map((r) => r.map((x) => String(x).replace(/\t/g, ' ')).join('\t')).join('\n') + '\n');
console.log(`hn5-table: ${rows.length - 1} rows (${houses.length} houses, ${faceHouses.size} faces) for ${cultures.join(',')} -> ${out}`);
for (const [k, t] of Object.entries(tally)) console.log(`${k}: ${JSON.stringify(t)}`);
