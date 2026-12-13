#!/usr/bin/env node
/**
 * hn2-lines.mjs (HOUSE NAMES MEASURE 2; a measure, it changes nothing under src or tests). The first reader's
 * `cn-lines.mjs`, widened to this pass's rows (start file point 6; N-11 point 5 (e)).
 *
 *   node docs/chair/2026-12-13/nineteenth/house-names-measure-2/tools/hn2-lines.mjs <table.tsv> [--all]
 *
 * For every house whose cell is NEW in a culture of the table: its catalogue descriptions (each tier), its tags, its
 * description variants and their late siblings (`institutionDescVariants.js`), its services' names and lines
 * (`institutionServices.js`); each line tested for the house's OLD words (`hn2-proposals.mjs :: LINES`); each line that
 * carries one named with the phrase that stands in its place in that culture, and the line as it would print. A line
 * whose old word no phrase covers, or that still carries one after its phrases, is NOT PRINTABLE YET. `--all` prints
 * every line read as well. Prints markdown; exits 0 (a finding, not a gate).
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LINES } from './hn2-proposals.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (q) => import(resolve(ROOT, 'src', q));
const [tsv, flag] = process.argv.slice(2);
if (!tsv) throw new Error('usage: hn2-lines.mjs <table.tsv> [--all]');
const cat = await src('data/institutionalCatalog.js');
const { INSTITUTION_DESC_VARIANTS, DESC_LATE_SIBLINGS } = await src('data/institutionDescVariants.js');
const { INSTITUTION_SERVICES } = await src('data/institutionServices.js');

const lines = readFileSync(tsv, 'utf8').trim().split('\n');
const head = lines[0].split('\t');
const rows = lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));
const linesOf = (name) => {
  /** @type {Array<{ id: string, kind: string, text: string }>} */
  const ls = [];
  for (const tier of cat.INSTITUTION_TIERS) for (const [shelf, block] of Object.entries(cat.institutionalCatalog[tier] || {})) {
    if (!block[name]) continue;
    const fam = cat.INSTITUTION_FAMILIES.find((fm) => fm.shelf === shelf && cat.familyNamesByTier(fm).some((e) => e.tier === tier && e.name === name));
    const entry = fam ? { ...(fam.shared || {}), ...fam.at[tier] } : {};
    if (typeof entry.desc === 'string') ls.push({ id: `catalog:${tier}/${shelf}/${name}`, kind: 'description', text: entry.desc });
    for (const t of Array.isArray(entry.tags) ? entry.tags : []) ls.push({ id: `tag:${tier}/${name}/${t}`, kind: 'tag', text: String(t) });
    const vk = `${tier}|${shelf}|${name}`;
    (INSTITUTION_DESC_VARIANTS[vk] || []).forEach((vv, i) => {
      const text = typeof vv === 'string' ? vv : vv?.text;
      if (typeof text === 'string') ls.push({ id: `variant:${vk}#${i}`, kind: 'variant', text });
      (DESC_LATE_SIBLINGS?.[`variant:${vk}#${i}`] || []).forEach((sib, j) => { const t2 = typeof sib === 'string' ? sib : sib?.text; if (typeof t2 === 'string') ls.push({ id: `late:variant:${vk}#${i}#${j}`, kind: 'late sibling', text: t2 }); });
    });
  }
  for (const [svc, def] of Object.entries(INSTITUTION_SERVICES[name] || {})) {
    ls.push({ id: `service:${name}/${svc}`, kind: 'service name', text: svc });
    if (typeof def?.desc === 'string') ls.push({ id: `service:${name}/${svc}#desc`, kind: 'service line', text: def.desc });
  }
  // one line text read once per house (a shared description stands at several tiers)
  const seenText = new Set();
  return ls.filter((l) => (seenText.has(`${l.kind}|${l.text}`) ? false : (seenText.add(`${l.kind}|${l.text}`), true)));
};

const out = [];
const summary = ['| culture | house | new name | lines read | with an old word | covered by a phrase | NOT PRINTABLE YET |', '|---|---|---|---|---|---|---|'];
let blocked = 0;
for (const r of rows) {
  if (r.kind !== 'house' || r.rule !== 'NEW') continue;
  const spec = LINES[r.stored];
  if (!spec) { out.push(`- ${r.culture} "${r.stored}": NO LINES ENTRY (the tool's data is incomplete)`); blocked += 1; continue; }
  const ls = linesOf(r.stored);
  const twins = (spec.twins && spec.twins[r.culture]) || [];
  const hits = spec.old ? ls.filter((l) => spec.old.test(l.text)) : [];
  let covered = 0; let stuck = 0;
  const detail = [];
  for (const l of hits) {
    let text = l.text; const used = [];
    // every match of a phrase, any case; the replacement keeps the matched text's first letter's case
    for (const [find, rep] of twins) {
      const all = new RegExp(find.source, 'gi');
      if (!new RegExp(find.source, 'i').test(text)) continue;
      text = text.replace(all, (m, ...g) => {
        const r = rep.replace(/\$(\d)/g, (_, i) => g[Number(i) - 1] ?? '');
        return m[0] === m[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r[0].toLowerCase() + r.slice(1);
      });
      used.push(`"${find.source.replace(/\\b/g, '').replace(/^\^|\$$/g, '')}" -> "${rep}"`);
    }
    const still = spec.old.test(text);
    if (used.length && !still) covered += 1; else stuck += 1;
    detail.push(`  - [${l.kind}] ${l.id}: "${l.text}"${used.length ? `\n    PHRASE: ${used.join('; ')}\n    PRINTS: "${text}"` : ''}${still ? '\n    NOT PRINTABLE YET: the old word stays' : ''}`);
  }
  blocked += stuck;
  summary.push(`| ${r.culture} | ${r.stored} | ${r.proposed_shown} | ${ls.length} | ${hits.length} | ${covered} | ${stuck} |`);
  out.push(`- **${r.culture} ${r.stored} -> ${r.proposed_shown}**: ${ls.length} lines read, ${hits.length} with an old word${spec.old ? ` (${spec.old})` : ' (none declared: the new name denies nothing its lines say)'}`, ...detail);
  if (flag === '--all') out.push(...ls.filter((l) => !hits.includes(l)).map((l) => `  - (clean) [${l.kind}] "${l.text}"`));
}
console.log(`# hn2-lines over ${tsv.split('/').pop()}: ${blocked} line(s) NOT PRINTABLE YET\n`);
console.log(summary.join('\n'));
console.log('');
console.log(out.join('\n'));
