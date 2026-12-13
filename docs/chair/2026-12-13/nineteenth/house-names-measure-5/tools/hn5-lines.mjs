#!/usr/bin/env node
/**
 * hn5-lines.mjs (HOUSE NAMES MEASURE 5; the first reader's `cn-lines.mjs` copied and widened to this reader's rows; a
 * measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/house-names-measure-5/tools/hn5-lines.mjs <table.tsv> <culture> <detail.md>
 *
 * For every house the table renames in the culture (a NEW cell, or a RULED cell with a new name): its catalogue
 * descriptions (each tier), its tags, its description variants and their late siblings (`institutionDescVariants.js`),
 * its services' names and lines (`institutionServices.js`); each line tested for the OLD WORD the renaming leaves, by the
 * culture's word families in `hn5-proposals.mjs :: LINE_WORDS` (the first reader's families, widened); and whether the
 * church twins (`institutionDescChurchTwins.js`) already hold a set for that line's identity. Prints one row a house;
 * writes every line that carries the old word, with the phrase that would stand in its place, to <detail.md>.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LINE_WORDS } from './hn5-proposals.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (q) => import(resolve(ROOT, 'src', q));
const [tsv, culture, detailOut] = process.argv.slice(2);
if (!tsv || !culture || !detailOut) throw new Error('usage: hn5-lines.mjs <table.tsv> <culture> <detail.md>');
const cat = await src('data/institutionalCatalog.js');
const { INSTITUTION_DESC_VARIANTS, DESC_LATE_SIBLINGS } = await src('data/institutionDescVariants.js');
const { INSTITUTION_SERVICES } = await src('data/institutionServices.js');
const { DESC_CHURCH_TWIN_SETS } = await src('domain/display/institutionDescChurchTwins.js');

const lines = readFileSync(tsv, 'utf8').trim().split('\n');
const head = lines[0].split('\t');
const rows = lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));
const renamed = rows.filter((r) => r.kind === 'house' && r.culture === culture && r.cell !== 'TODAY' && r.proposed_label !== r.today_label);
const families = LINE_WORDS[culture] || [];
const familyOf = (name) => families.find(([re]) => re.test(name)) || null;
const twinIds = new Set(Object.keys(DESC_CHURCH_TWIN_SETS));
const out = [`# hn5-lines, ${culture}`, '', '| house | new name | lines read | with the old word | of those, twinned | the kinds that carry it | the phrase in its place |', '|---|---|---|---|---|---|---|'];
const detail = [`# THE LINES THAT CARRY THE OLD WORD, ${culture} (written by hn5-lines.mjs)`, ''];
let total = 0; let withOld = 0; let twinned = 0;
for (const r of renamed) {
  const name = r.stored;
  const fam = familyOf(name);
  /** @type {Array<{ id: string, kind: string, text: string }>} */
  const ls = [];
  for (const tier of cat.INSTITUTION_TIERS) for (const [shelf, block] of Object.entries(cat.institutionalCatalog[tier] || {})) {
    if (!block[name]) continue;
    const fm = cat.INSTITUTION_FAMILIES.find((f) => f.shelf === shelf && cat.familyNamesByTier(f).some((e) => e.tier === tier && e.name === name));
    const entry = fm ? { ...(fm.shared || {}), ...fm.at[tier] } : {};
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
  const re = fam ? fam[1] : null;
  const hit = re ? ls.filter((l) => re.test(l.text)) : [];
  const tw = hit.filter((l) => twinIds.has(l.id));
  total += ls.length; withOld += hit.length; twinned += tw.length;
  out.push(`| ${name} | ${r.proposed_shown} | ${ls.length} | ${hit.length} | ${tw.length} | ${[...new Set(hit.map((l) => l.kind))].join(', ') || '-'} | ${fam ? fam[2] : 'no old word in its family'} |`);
  if (hit.length) {
    detail.push(`## ${name} -> ${r.proposed_shown} (${hit.length} of ${ls.length} lines; in place: ${fam[2]})`, '');
    for (const l of hit) {
      const words = [...new Set((l.text.match(new RegExp(re.source, 'gi')) || []).map((w) => w.toLowerCase()))].join(', ');
      detail.push(`- \`${l.id}\` (${l.kind}${twinIds.has(l.id) ? ', a church twin holds it' : ''}): [${words}] ${l.text.length > 220 ? `${l.text.slice(0, 220)}...` : l.text}`);
    }
    detail.push('');
  }
}
writeFileSync(detailOut, detail.join('\n') + '\n');
console.log(`# hn5-lines ${culture}: ${renamed.length} renamed houses; ${total} lines read; ${withOld} carry the old word; ${twinned} of those already twinned -> ${detailOut}`);
console.log(out.join('\n'));
