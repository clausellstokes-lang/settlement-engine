#!/usr/bin/env node
/**
 * cn-lines.mjs (CULTURE NAMES MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/culture-names-measure/tools/cn-lines.mjs <table.tsv>
 *
 * Question (4) (c): the lines that carry a house's OLD word beside its name. For every house whose cell is not TODAY in
 * some culture of the table: its catalogue descriptions (each tier), its description variants and their late siblings
 * (`institutionDescVariants.js`), its services' names and lines (`institutionServices.js`) and its catalogue tags; each
 * line tested for the old word the renaming leaves (the word families below); and whether the church twins
 * (`institutionDescChurchTwins.js :: DESC_CHURCH_TWIN_SETS`) already hold a declared set for that line's identity. Prints
 * markdown: per house, the cultures that rename it, lines read, lines with the old word, and of those the twinned.
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const src = (q) => import(resolve(ROOT, 'src', q));
const [tsv] = process.argv.slice(2);
if (!tsv) throw new Error('usage: cn-lines.mjs <table.tsv>');
const cat = await src('data/institutionalCatalog.js');
const { INSTITUTION_DESC_VARIANTS, DESC_LATE_SIBLINGS } = await src('data/institutionDescVariants.js');
const { INSTITUTION_SERVICES } = await src('data/institutionServices.js');
const { DESC_CHURCH_TWIN_SETS } = await src('domain/display/institutionDescChurchTwins.js');

const lines = readFileSync(tsv, 'utf8').trim().split('\n');
const head = lines[0].split('\t');
const rows = lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));
const renamedIn = new Map();
for (const r of rows) if (r.kind === 'house' && r.cell !== 'TODAY') {
  if (!renamedIn.has(r.stored)) renamedIn.set(r.stored, []);
  renamedIn.get(r.stored).push(r.culture);
}
/** the old word a renaming leaves, by the house's family of words */
const OLD = [
  [/^(Access to parish church|Parish church|Parish churches|Cathedral|Great cathedral)/, /\b(church|churches|parish|cathedral|chapel|clergy|bishop|sacrament|consecrated|congregation)\b/i],
  [/^(Burial ground|Graveyard|Parish burial grounds|Burial grounds and charnel house|Cemetery network)$/, /\b(charnel|bones?|buri\w*|grave\w*|consecrated|coffin|tomb\w*|clergyman|congregation)\b/i],
  [/^Druid Circle$/, /\bdruid\w*/i],
  [/^(Alehouse|Ale house)$/, /\b(ale|alehouses?|brew\w*)\b/i],
  [/^Coaching inn$/, /\bcoach\w*/i],
  [/^(Market square|Multiple market squares|Daily markets|District markets)/, /\bsquares?\b/i],
  [/^Aqueduct or water system$/, /\baqueducts?\b/i],
  [/^Free company hall$/, /\bfree compan\w*/i],
  [/^Opera house$/, /\bopera\b/i],
  [/^Bardic college$/, /\b(bard\w*|amphitheat\w*)\b/i],
  [/^Gladiatorial school$/, /\b(gladiat\w*|arena)\b/i],
  [/^Colosseum\/arena$/, /\b(gladiat\w*|colosseum)\b/i],
  [/^(Lord's reeve|Village reeve)$/, /\boverseer\b/i],
];
const oldOf = (name) => (OLD.find(([re]) => re.test(name)) || [null, null])[1];
const twinIds = new Set(Object.keys(DESC_CHURCH_TWIN_SETS));
const out = ['| house | renamed in | lines read | with the old word | of those, twinned | the kinds that carry it |', '|---|---|---|---|---|---|'];
let total = 0; let withOld = 0; let twinned = 0;
for (const [name, cultures] of renamedIn) {
  const re = oldOf(name);
  /** @type {Array<{ id: string, kind: string, text: string }>} */
  const ls = [];
  for (const tier of cat.INSTITUTION_TIERS) for (const [shelf, block] of Object.entries(cat.institutionalCatalog[tier] || {})) {
    const row = block[name];
    if (!row) continue;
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
  const hit = re ? ls.filter((l) => re.test(l.text)) : [];
  const tw = hit.filter((l) => twinIds.has(l.id));
  total += ls.length; withOld += hit.length; twinned += tw.length;
  const kinds = [...new Set(hit.map((l) => l.kind))].join(', ');
  out.push(`| ${name} | ${[...new Set(cultures)].join(', ')} | ${ls.length} | ${hit.length} | ${tw.length} | ${kinds} |`);
}
console.log(`# cn-lines: ${renamedIn.size} renamed houses; ${total} lines read; ${withOld} carry the old word; ${twinned} of those already twinned`);
console.log(out.join('\n'));
