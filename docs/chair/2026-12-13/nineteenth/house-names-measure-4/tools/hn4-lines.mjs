#!/usr/bin/env node
/**
 * hn4-lines.mjs (HOUSE NAMES MEASURE 4; a measure, it changes nothing under src or tests). The first reader's
 * `cn-lines.mjs` widened to this seat's rows: for every house whose cell is NEW in a culture of the table, its lines (the
 * catalogue's descriptions at each tier, its description variants and their late siblings, its services' names and lines,
 * its tags), each tested for the OLD WORD its renaming leaves (`hn4-proposals.mjs :: OLD_WORDS`), and each such line named
 * with the phrase that would stand in its place. Prints markdown per culture; with a second argument writes every such
 * line as TSV (culture, house, new name, line id, kind, the old word, the twin phrase, the line).
 *
 *   node docs/chair/2026-12-13/nineteenth/house-names-measure-4/tools/hn4-lines.mjs <table.tsv> [lines.tsv]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OLD_WORDS } from './hn4-proposals.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (q) => import(resolve(ROOT, 'src', q));
const [tsv, outTsv] = process.argv.slice(2);
if (!tsv) throw new Error('usage: hn4-lines.mjs <table.tsv> [lines.tsv]');
const cat = await src('data/institutionalCatalog.js');
const { INSTITUTION_DESC_VARIANTS, DESC_LATE_SIBLINGS } = await src('data/institutionDescVariants.js');
const { INSTITUTION_SERVICES } = await src('data/institutionServices.js');

const lines = readFileSync(tsv, 'utf8').trim().split('\n');
const head = lines[0].split('\t');
const rows = lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));

/** every line that belongs to a house */
const linesOf = (name) => {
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
};

const detail = [['culture', 'house', 'new_name', 'line_id', 'kind', 'old_word', 'twin', 'line']];
const out = [];
let total = 0; let withOld = 0;
for (const k of [...new Set(rows.map((r) => r.culture))]) {
  out.push(`## ${k}`, '', '| house | new name | lines read | with the old word | the old words | the twin |', '|---|---|---|---|---|---|');
  for (const r of rows.filter((x) => x.kind === 'house' && x.culture === k && x.rule === 'NEW')) {
    const ow = OLD_WORDS.find(([h]) => h === r.stored);
    const ls = linesOf(r.stored);
    const hit = ow ? ls.filter((l) => ow[1].test(l.text)) : [];
    total += ls.length; withOld += hit.length;
    const words = [...new Set(hit.map((l) => (l.text.match(ow[1]) || [''])[0].toLowerCase()))];
    for (const l of hit) detail.push([k, r.stored, r.proposed_shown, l.id, l.kind, (l.text.match(ow[1]) || [''])[0], ow[2], l.text]);
    out.push(`| ${r.stored} | ${r.proposed_shown} | ${ls.length} | ${hit.length} | ${words.join(', ') || (ow ? 'none' : 'NO OLD WORD DECLARED')} | ${ow ? ow[2] : ''} |`);
  }
  out.push('');
}
if (outTsv) writeFileSync(outTsv, detail.map((r) => r.map((x) => String(x).replace(/[\t\n]/g, ' ')).join('\t')).join('\n') + '\n');
console.log(`# hn4-lines: ${total} lines read; ${withOld} carry the old word${outTsv ? `; each written to ${outTsv.split('/').pop()}` : ''}`);
console.log(out.join('\n'));
