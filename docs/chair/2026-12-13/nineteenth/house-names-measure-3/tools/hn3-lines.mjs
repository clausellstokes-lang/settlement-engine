#!/usr/bin/env node
/**
 * hn3-lines.mjs (HOUSE NAMES MEASURE 3; a measure, it changes nothing under src or tests). A copy of CULTURE NAMES
 * MEASURE 1's `cn-lines.mjs`, widened to this seat's rows: for every NEW cell of a culture in the table, every line that
 * belongs to the house (its catalogue descriptions at each tier, its description variants and their late siblings, its
 * services' names and lines, its catalogue tags) is read; a line that carries a word the new name leaves or denies
 * (`LINE_TWINS` in `hn3-proposals.mjs`) is named with the phrase that would stand in its place.
 *
 *   node docs/chair/2026-12-13/nineteenth/house-names-measure-3/tools/hn3-lines.mjs <table.tsv> [--all <out.txt>]
 *
 * Prints markdown: per culture and renamed house, the lines read, the lines with the old word, each such line with its
 * id, the word and its twin. With --all, every line of every renamed house is written to <out.txt> for the reader's own
 * reading (what else a new name might deny is judged there by hand and said in the report).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LINE_TWINS } from './hn3-proposals.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (q) => import(resolve(ROOT, 'src', q));
const [tsv, flag, allOut] = process.argv.slice(2);
if (!tsv) throw new Error('usage: hn3-lines.mjs <table.tsv> [--all <out.txt>]');
const cat = await src('data/institutionalCatalog.js');
const { INSTITUTION_DESC_VARIANTS, DESC_LATE_SIBLINGS } = await src('data/institutionDescVariants.js');
const { INSTITUTION_SERVICES } = await src('data/institutionServices.js');

const lines = readFileSync(tsv, 'utf8').trim().split('\n');
const head = lines[0].split('\t');
const rows = lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));

/** every line that belongs to a house */
function linesOf(name) {
  const ls = [];
  for (const tier of cat.INSTITUTION_TIERS) for (const [shelf, block] of Object.entries(cat.institutionalCatalog[tier] || {})) {
    if (!block[name]) continue;
    const fam = cat.INSTITUTION_FAMILIES.find((fm) => fm.shelf === shelf && cat.familyNamesByTier(fm).some((e) => e.tier === tier && e.name === name));
    const entry = fam ? { ...(fam.shared || {}), ...fam.at[tier] } : {};
    if (typeof entry.desc === 'string') ls.push({ id: `catalog:${tier}/${shelf}/${name}`, kind: 'description', text: entry.desc });
    for (const t of Array.isArray(entry.tags) ? entry.tags : []) ls.push({ id: `tag:${tier}/${name}/${t}`, kind: 'tag', text: String(t) });
    const vk = `${tier}|${shelf}|${name}`;
    (INSTITUTION_DESC_VARIANTS[vk] || []).forEach((v, i) => {
      const text = typeof v === 'string' ? v : v?.text;
      if (typeof text === 'string') ls.push({ id: `variant:${vk}#${i}`, kind: 'variant', text });
      (DESC_LATE_SIBLINGS?.[`variant:${vk}#${i}`] || []).forEach((sib, j) => { const t2 = typeof sib === 'string' ? sib : sib?.text; if (typeof t2 === 'string') ls.push({ id: `late:variant:${vk}#${i}#${j}`, kind: 'late sibling', text: t2 }); });
    });
  }
  for (const [svc, def] of Object.entries(INSTITUTION_SERVICES[name] || {})) {
    ls.push({ id: `service:${name}/${svc}`, kind: 'service name', text: svc });
    if (typeof def?.desc === 'string') ls.push({ id: `service:${name}/${svc}#desc`, kind: 'service line', text: def.desc });
  }
  return ls;
}

const out = [];
const dump = [];
let total = 0; let withOld = 0;
for (const culture of [...new Set(rows.map((r) => r.culture))]) {
  const renamed = rows.filter((r) => r.kind === 'house' && r.culture === culture && r.rule === 'NEW');
  const twins = LINE_TWINS[culture] || {};
  out.push(`## ${culture}: ${renamed.length} renamed houses`, '', '| house | new name | lines read | with the old word | each: id, word, twin |', '|---|---|---|---|---|');
  for (const r of renamed) {
    const ls = linesOf(r.stored);
    const hits = [];
    for (const l of ls) for (const [re, twin] of twins[r.stored] || []) { const m = l.text.match(re); if (m) hits.push(`${l.id} "${m[0]}" -> "${twin}"`); }
    total += ls.length; withOld += new Set(hits.map((h) => h.split(' "')[0])).size;
    out.push(`| ${r.stored} | ${r.proposed_shown} | ${ls.length} | ${new Set(hits.map((h) => h.split(' "')[0])).size} | ${hits.join('; ') || 'none'} |`);
    dump.push(`### ${culture} | ${r.stored} -> ${r.proposed_shown}`, ...ls.map((l) => `- [${l.kind}] ${l.id}: ${l.text}`));
  }
  out.push('');
}
console.log(`# hn3-lines over ${tsv.split('/').pop()}: ${total} lines read; ${withOld} carry a word the new name leaves\n`);
console.log(out.join('\n'));
if (flag === '--all' && allOut) writeFileSync(allOut, dump.join('\n') + '\n');
