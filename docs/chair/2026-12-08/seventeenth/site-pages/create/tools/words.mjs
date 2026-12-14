#!/usr/bin/env node
/**
 * words.mjs: SITE-PAGE CREATE M1, table (f). Every string a sample fragment prints, top to bottom,
 * beside the product's string for the same thing at the base, with one mark; then every line the
 * product prints that the fragment does not (GONE).
 *
 * The product's text is the proof tool's printed text of the page (`<run>/<id>@1440.txt`, its
 * "== PAGE ==" part). A fragment string printed verbatim by the product (case aside: case set by a
 * class changes no word) is SAME by machine. Every other row's mark is the seat's reading, kept in
 * the marks file (JSON: { "<fragment string>": ["MARK", "product string", "note"] }) so the table is
 * rebuilt by this script, never typed.
 *
 * RUN: node words.mjs --fragment <basic.html> --text <run>/create-basic@1440.txt --marks <marks.json>
 *      [--placeholders "<product placeholder>|..."]
 */
import { readFileSync } from 'node:fs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith('--') ? [...a, [v.slice(2), all[i + 1]]] : a), []));
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const low = (s) => norm(s).toLowerCase();

// the fragment's printed strings: text between tags, and each placeholder, in document order
const html = readFileSync(args.fragment, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const frag = [];
for (const m of html.matchAll(/placeholder="([^"]*)"|>([^<]+)</g)) {
  const s = norm((m[1] ?? m[2] ?? '').replace(/&amp;/g, '&').replace(/&#39;/g, "'"));
  if (s) frag.push(s);
}

const txt = readFileSync(args.text, 'utf8');
const pagePart = txt.split('== PAGE ==')[1] || '';
const product = pagePart.split('\n').map(norm).filter(Boolean);
for (const p of (args.placeholders || '').split('|').filter(Boolean)) product.push(norm(p));
const productLow = new Set(product.map(low));
const marks = args.marks ? JSON.parse(readFileSync(args.marks, 'utf8')) : {};

const esc = (s) => String(s).replace(/\|/g, '\\|');
const rows = [];
const counts = {};
for (const s of frag) {
  let row;
  if (productLow.has(low(s))) row = ['SAME', s, s, ''];
  else if (marks[s]) row = [marks[s][0], s, marks[s][1], marks[s][2] || ''];
  else row = ['UNMARKED', s, '?', 'no product line equals it and no mark is kept'];
  counts[row[0]] = (counts[row[0]] || 0) + 1;
  rows.push(row);
}
const fragLow = new Set(frag.map(low));
const claimed = new Set(Object.values(marks).map((m) => low(m[1] || '')));
const gone = [];
for (const p of product) {
  const g = marks[`GONE:${p}`];
  if (fragLow.has(low(p)) || (!g && claimed.has(low(p)))) continue;
  gone.push([g ? g[0] : 'GONE', p, g ? g[2] || '' : '']);
}
process.stdout.write(`| # | Mark | The fragment prints | The product prints at the base | Note |\n|---|---|---|---|---|\n`);
rows.forEach((r, i) => process.stdout.write(`| ${i + 1} | ${r[0]} | ${esc(r[1])} | ${esc(r[2])} | ${esc(r[3])} |\n`));
process.stdout.write(`\nLines the product prints that the fragment does not (each GONE unless a mark says otherwise):\n\n| Mark | The product prints | Note |\n|---|---|---|\n`);
gone.forEach((g) => process.stdout.write(`| ${g[0]} | ${esc(g[1])} | ${esc(g[2])} |\n`));
process.stdout.write(`\nCounts: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ')}; GONE-side lines ${gone.length}\n`);
