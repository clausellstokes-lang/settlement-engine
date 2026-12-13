#!/usr/bin/env node
/**
 * hn2-collisions.mjs (HOUSE NAMES MEASURE 2; a measure, it changes nothing under src or tests): a copy of the first
 * reader's cn-collisions.mjs, unchanged in its checks; RULED cells are checked as changed cells are.
 *
 *   node docs/chair/2026-12-13/nineteenth/house-names-measure-2/tools/hn2-collisions.mjs <table.tsv>
 *
 * Question (3) over a table written by `cn-table.mjs`. Per culture:
 *  (a) no two houses that can stand in one town print one name: the catalogue's tier blocks are complete (each holds
 *      every house that tier can seat), so two houses of one tier block are two houses that can stand together; checked
 *      on the shown name (what the roster prints) and on the label (what a stored sentence reads), ignoring case;
 *  (b) no printed name of a changed cell equals another house's key, the seam's label of another house (today's label or
 *      shown name), a services table key (the seam test's own key set), or a service's name;
 *  (c) a face: no proposed title equals another face's title, and no proposed honorific is another registry title's own
 *      name (the honorific guard's rule, `faceHonorifics.js :: namesAnotherOffice`);
 *  (d) ORDER AND SEARCH: how many changed houses move in an A-to-Z list (their first letter changes), and which old words
 *      a search would no longer find.
 * Prints markdown; exits 1 when (a), (b) or (c) finds a collision.
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (q) => import(resolve(ROOT, 'src', q));
const [tsv] = process.argv.slice(2);
if (!tsv) throw new Error('usage: hn2-collisions.mjs <table.tsv>');

const cat = await src('data/institutionalCatalog.js');
const seam = await src('domain/display/institutionDisplayName.js');
const { INSTITUTION_SERVICES } = await src('data/institutionServices.js');
const hon = await src('data/faceHonorifics.js');

const lines = readFileSync(tsv, 'utf8').trim().split('\n');
const head = lines[0].split('\t');
const rows = lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));
const lc = (s) => String(s).trim().toLowerCase();

const keys = new Set();
for (const block of Object.values(cat.institutionalCatalog)) for (const shelf of Object.values(block)) for (const n of Object.keys(shelf)) keys.add(n);
const serviceKeys = new Set(Object.keys(INSTITUTION_SERVICES));
const serviceNames = new Set();
for (const svc of Object.values(INSTITUTION_SERVICES)) for (const n of Object.keys(svc || {})) serviceNames.add(n);
const allNames = [...keys];

const out = [];
let bad = 0;
const cultures = [...new Set(rows.map((r) => r.culture))];
out.push(`# hn2-collisions over ${tsv.split('/').pop()}: ${rows.length} rows, cultures ${cultures.join(', ')}`);
out.push('', '| culture | changed houses | (a) same-town clashes, shown / label | (b) equals another key, label, service key, service name | (c) faces | (d) A-to-Z moves | (d) old words a search loses |', '|---|---|---|---|---|---|---|');
const detail = [];
for (const k of cultures) {
  const hs = rows.filter((r) => r.kind === 'house' && r.culture === k);
  const byName = new Map(hs.map((r) => [r.stored, r]));
  // (a) per tier block
  const clashes = [];
  for (const [tier, block] of Object.entries(cat.institutionalCatalog)) {
    for (const field of ['proposed_shown', 'proposed_label']) {
      const seen = new Map();
      for (const shelf of Object.values(block)) for (const n of Object.keys(shelf)) {
        const r = byName.get(n); if (!r) continue;
        const key = lc(r[field]);
        if (seen.has(key) && seen.get(key) !== n) clashes.push(`${tier}: "${r[field]}" (${field}) printed by "${seen.get(key)}" and "${n}"`);
        else seen.set(key, n);
      }
    }
  }
  // (b) changed cells against every other house's key and label, the services' keys and names
  const changed = hs.filter((r) => r.cell !== 'TODAY' && r.cell !== 'OFFICE');
  const eq = [];
  for (const r of changed) for (const name of [r.proposed_label, r.proposed_shown]) {
    const n = lc(name);
    for (const other of allNames) {
      if (other === r.stored) continue;
      if (lc(other) === n) eq.push(`"${name}" = the key of "${other}"`);
      if (lc(seam.institutionDisplayName(other)) === n || lc(seam.institutionHouseLabel(other)) === n) eq.push(`"${name}" = the seam's label of "${other}"`);
    }
    for (const s of serviceKeys) if (lc(s) === n && s !== r.stored) eq.push(`"${name}" = the services table key "${s}"`);
    for (const s of serviceNames) if (lc(s) === n) eq.push(`"${name}" = a service's name "${s}"`);
  }
  // (c) faces
  const fs = rows.filter((r) => r.kind === 'face' && r.culture === k);
  const faceTitles = new Set(Object.keys(hon.FACE_HONORIFICS).map(lc));
  const officeNames = new Set(Object.keys(hon.FACE_HONORIFICS).map((t) => t.replace(/^the\s+/i, '').toLowerCase().replace(/[^a-z]/g, '')));
  const fc = [];
  const crossTier = [];
  // faces that can stand in one town: the faces of the houses of one tier block
  const faceRow = new Map(fs.map((r) => [r.stored, r]));
  for (const [tier, block] of Object.entries(cat.institutionalCatalog)) {
    const shownTitles = new Map();
    for (const shelf of Object.values(block)) for (const n of Object.keys(shelf)) {
      const face = cat.faceOfRow(tier, n);
      const r = typeof face === 'string' ? faceRow.get(face) : null;
      if (!r) continue;
      const title = lc(r.proposed_label.split(' | ')[0]);
      if (shownTitles.has(title) && shownTitles.get(title) !== r.stored) fc.push(`${tier}: title "${title}" printed by faces "${shownTitles.get(title)}" and "${r.stored}"`);
      else shownTitles.set(title, r.stored);
    }
  }
  const everyTitle = new Map();
  for (const r of fs) {
    const title = lc(r.proposed_label.split(' | ')[0]);
    if (everyTitle.has(title) && everyTitle.get(title) !== r.stored) crossTier.push(`"${title}": "${everyTitle.get(title)}" and "${r.stored}"`);
    everyTitle.set(title, r.stored);
  }
  if (crossTier.length) detail.push(`- ${k} (c) one title on two faces that never stand in one town (a note, not a clash): ${crossTier.join('; ')}`);
  for (const r of fs) {
    const [title, honors] = r.proposed_label.split(' | ');
    if (r.cell === 'TODAY') continue;
    if (faceTitles.has(lc(title)) && lc(title) !== lc(r.stored)) fc.push(`"${title}" is the registry face "${title}"`);
    const own = r.stored.replace(/^the\s+/i, '').toLowerCase().replace(/[^a-z]/g, '');
    for (const hh of (honors || '').split(', ')) {
      const w = hh.toLowerCase().replace(/[^a-z]/g, '');
      if (w && w !== own && officeNames.has(w) && !own.includes(w)) fc.push(`honorific "${hh}" of "${r.stored}" is another office's name`);
    }
  }
  // (d) order and search
  const moves = changed.filter((r) => lc(r.proposed_shown)[0] !== lc(r.today_shown)[0]);
  const lost = new Set();
  for (const r of changed) {
    const newWords = new Set(lc(r.proposed_shown).split(/[^a-z]+/));
    for (const w of lc(r.today_shown).split(/[^a-z]+/)) if (w.length > 3 && !newWords.has(w)) lost.add(w);
  }
  bad += clashes.length + eq.length + fc.length;
  out.push(`| ${k} | ${changed.length} | ${clashes.length} | ${eq.length} | ${fc.length} | ${moves.length} | ${[...lost].sort().join(', ')} |`);
  if (clashes.length || eq.length || fc.length) detail.push(`### ${k}`, ...clashes.map((x) => `- (a) ${x}`), ...[...new Set(eq)].map((x) => `- (b) ${x}`), ...fc.map((x) => `- (c) ${x}`));
  detail.push(`- ${k} (d) A-to-Z: ${moves.map((r) => `"${r.today_shown}" -> "${r.proposed_shown}"`).join('; ') || 'none'}`);
}
out.push('', ...detail);
console.log(out.join('\n'));
process.exit(bad ? 1 : 0);
