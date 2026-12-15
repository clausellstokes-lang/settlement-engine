#!/usr/bin/env node
/**
 * wordsTable.mjs: part 0 (f) of SITE-PAGE PRICING. The sample's strings beside the product's.
 *
 *   node docs/chair/2026-12-08/seventeenth/site-pages/pricing/tools/wordsTable.mjs \
 *     <sample new.html> <proof run>/pricing@1440.txt > words.tsv
 *
 * The sample: every text-bearing block of the fragment (headings, paragraphs, cells, buttons,
 * summaries), tags stripped, one string each, in document order. The product: the page's own
 * printed lines (the proof tool's text after "== PAGE ==").
 * Out, tab-separated: side, mark, string. side S = a sample string, with SAME when the product
 * prints it verbatim (whitespace folded), else "?" (a row a reader classes as RULED, THE
 * PRODUCT'S or SAMPLE-NEW). side P = a product line the sample prints nowhere: "GONE?" (a
 * reader classes it). Nothing is classed by guess here.
 */
import { readFileSync } from 'node:fs';

const [samplePath, basePath] = process.argv.slice(2);
if (!samplePath || !basePath) { console.error('usage: wordsTable.mjs <new.html> <pricing@1440.txt>'); process.exit(2); }

const fold = (s) => s.replace(/\s+/g, ' ').replace(/[’]/g, "'").trim();
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// The fragment: drop comments and the drawn buttons' inline styles, then cut at block ends.
let html = readFileSync(samplePath, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
html = html.replace(/<span class="sg-vh">[^<]*<\/span>/g, '');          // screen-reader twins of a tick
html = html.replace(/<span data-launch-pill=""[^>]*>([^<]*)<\/span>/g, '\n$1\n');
const BLOCK = /<\/(h1|h2|h3|h4|p|th|td|summary|button|a|li)>|<br\s*\/?>/g;
const sample = decode(html.replace(BLOCK, '\n').replace(/<[^>]+>/g, ''))
  .split('\n').map(fold).filter(Boolean);

const baseText = readFileSync(basePath, 'utf8');
const page = baseText.slice(baseText.indexOf('== PAGE ==') + '== PAGE =='.length);
const product = page.split('\n').map(fold).filter((l) => l && l !== '✓');
const productAll = fold(product.join(' '));
const sampleAll = fold(sample.join(' '));

for (const s of sample) console.log(['S', productAll.includes(s) ? 'SAME' : '?', s].join('\t'));
for (const p of product) if (!sampleAll.includes(p)) console.log(['P', 'GONE?', p].join('\t'));
