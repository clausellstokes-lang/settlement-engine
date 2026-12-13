#!/usr/bin/env node
// JOIN MEASURE 1, unit 1: the tables of REPORT.md's unit 1, rendered from data/inventory.json (and data/records.json
// for the column "named by the two chairs' records").
//
// HOW TO RUN (after tools/inventory.mjs and tools/records.mjs):
//   node docs/chair/2026-12-13/nineteenth/join-measure/tools/unit1-tables.mjs > /tmp/unit1.md
// It also writes data/list-that-matters.tsv: every OUTERMOST, UNJOINED, PRODUCT head, one row, newest first.
import { readFileSync, writeFileSync } from 'node:fs';

const D = 'docs/chair/2026-12-13/nineteenth/join-measure/data';
const inv = JSON.parse(readFileSync(`${D}/inventory.json`, 'utf8'));
const rec = JSON.parse(readFileSync(`${D}/records.json`, 'utf8'));
const named = new Map(rec.rows.map((r) => [r.name, r.total]));
const rows = inv.rows;
const F = ['src', 'tests', 'e2e', 'scripts', 'supabase', 'docs', 'other'];
const lane = (r) => r.name.startsWith('lane/');
const c = (f) => `${rows.filter(f).length} (${rows.filter((r) => f(r) && lane(r)).length})`;

const out = [];
out.push(`Rows read at the tips of \`refs/jm/heads/*\` as fetched (a run with --no-fetch reuses the last fetch); checked against ls-remote at ${inv.meta.lsRemoteReadAt}: heads moved since the fetch: ${inv.meta.moved.length ? inv.meta.moved.map((m) => `\`${m.name}\``).join(', ') : 'none'}. Base \`${inv.meta.base}\`.`, '');
out.push('| class | heads (of them `lane/*`) |', '|---|---|');
out.push(`| every head | ${c(() => true)} |`);
out.push(`| JOINED (tip an ancestor of the fourth join) | ${c((r) => r.joined)} |`);
for (const cls of ['PRODUCT', 'DOCUMENTS ALONE', 'NO FILE', 'UNRELATED'])
  for (const ct of ['OUTERMOST', 'CONTAINED'])
    out.push(`| UNJOINED, ${cls}, ${ct} | ${c((r) => !r.joined && r.class === cls && r.containment === ct)} |`);
const LM = rows.filter((r) => !r.joined && r.class === 'PRODUCT' && r.containment === 'OUTERMOST');
out.push('', '| of the OUTERMOST UNJOINED PRODUCT heads | heads |', '|---|---|');
out.push(`| all | ${LM.length} |`);
out.push(`| own product 0 (every product commit also held by another outermost head) | ${LM.filter((r) => r.ownProduct === 0).length} |`);
out.push(`| own product > 0 | ${LM.filter((r) => r.ownProduct > 0).length} |`);
out.push(`| product residue 0 (every product file it changed stands in the base as on the lane) | ${LM.filter((r) => r.residue === 0).length} |`);
out.push(`| named by the two chairs' records | ${LM.filter((r) => named.get(r.name) > 0).length} |`);
const months = {};
for (const r of LM) {
  const k = r.date.slice(0, 7);
  months[k] ??= [0, 0];
  months[k][0] += 1;
  if (r.ownProduct > 0) months[k][1] += 1;
}
out.push('', '| month of the last commit | outermost unjoined product heads | of them with own product |', '|---|---|---|');
for (const k of Object.keys(months).sort()) out.push(`| ${k} | ${months[k][0]} | ${months[k][1]} |`);

const fmt = (r) => F.map((f) => r.byFolder[f]).join(' / ');
out.push(
  '',
  '### Every outermost unjoined product head of December with product commits of its own',
  '',
  'Files by folder: src / tests / e2e / scripts / supabase / docs / other, against its merge base with the fourth join.',
  '"own" is the count of product files its own commits touch; "named" is the count of lines of the two chairs\' records',
  'that name it (unit 2).',
  '',
  '| lane | tip | last commit | commits ahead | files | by folder | own | named |',
  '|---|---|---|---|---|---|---|---|',
);
for (const r of LM.filter((x) => x.ownProduct > 0 && x.date >= '2026-12').sort((a, b) => b.date.localeCompare(a.date)))
  out.push(`| \`${r.name}\` | \`${r.tip.slice(0, 10)}\` | ${r.date.slice(0, 16)} | ${r.ahead} | ${r.files} | ${fmt(r)} | ${r.ownProduct} | ${named.get(r.name) ?? 0} |`);
out.push(
  '',
  '### Outermost unjoined product heads of December whose product commits another head holds',
  '',
  '| lane | tip | last commit | commits ahead | files | by folder | product carried by |',
  '|---|---|---|---|---|---|---|',
);
for (const r of LM.filter((x) => x.ownProduct === 0 && x.date >= '2026-12').sort((a, b) => b.date.localeCompare(a.date)))
  out.push(
    `| \`${r.name}\` | \`${r.tip.slice(0, 10)}\` | ${r.date.slice(0, 16)} | ${r.ahead} | ${r.files} | ${fmt(r)} | ${(r.productCarriedBy || [])
      .slice(0, 3)
      .map((n) => `\`${n}\``)
      .join(', ')}${(r.productCarriedBy || []).length > 3 ? `, and ${r.productCarriedBy.length - 3} more` : ''} |`,
  );
console.log(out.join('\n'));

const tsv = ['name\ttip\tlast_commit_date\tahead\tfiles\tsrc\ttests\te2e\tscripts\tsupabase\tdocs\tother\tproduct_residue\tunique_commits\town_product\tproduct_carried_by\tnamed_by_records'];
for (const r of LM.sort((a, b) => b.date.localeCompare(a.date)))
  tsv.push([r.name, r.tip, r.date, r.ahead, r.files, ...F.map((f) => r.byFolder[f]), r.residue, r.uniqueCommits, r.ownProduct, (r.productCarriedBy || []).join(','), named.get(r.name) ?? 0].join('\t'));
writeFileSync(`${D}/list-that-matters.tsv`, tsv.join('\n') + '\n');
