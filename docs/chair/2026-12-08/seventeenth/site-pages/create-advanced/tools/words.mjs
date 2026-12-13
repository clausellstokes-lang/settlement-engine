#!/usr/bin/env node
// words.mjs: table (f), the sample's Advanced fragment beside the product's printed lines. SITE-PAGE CREATE M2.
//   node words.mjs <chair>/.../samples/create/advanced.html part0/census > part0/f-words.md
// Fragment strings: every text run between tags (an <option>, a <button>, a <p>'s run...), the phone-only
// variants included. Product strings: the form column's printed lines from census.mjs (free and premium at 1440,
// folds closed and open; free at 390). A fragment string is SAME when a product line equals it or holds it whole,
// CASE when only letter case differs (a class sets it: no word changes), and OPEN when neither: the chair's mark
// (RULED / THE PRODUCT'S / SAMPLE-NEW) is given in the MARKS map below by hand, with its source. GONE: a line the
// product prints with every fold closed that no fragment string matches.
import { readFileSync, readdirSync } from 'node:fs';
const [frag, dir] = process.argv.slice(2);
const html = readFileSync(frag, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/&amp;/g, '&');
const runs = [...new Set(html.split(/<[^>]+>/).map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s && !/^[·]$/.test(s)))];
const prod = { closed: new Set(), all: new Set() };
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const j = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
  for (const k of ['closed', 'open']) for (const t of j[k].text || []) { prod.all.add(t); if (k === 'closed' && j.width === 1440) prod.closed.add(t); }
  for (const k of ['closed', 'open']) for (const i of j[k].items) if (i.choices) i.choices.forEach((c) => prod.all.add(c.replace(/^\[x\] /, '')));
}
const all = [...prod.all];
const MARKS = {
  'Size': 'RULED (rulings/create.md 5; SECOND-PASS 5): "Size" for "Settlement size"',
  'Help: Size': 'RULED (rulings/create.md 5): the mark\'s spoken name follows "Size"',
  'Leave blank for a random name': 'SAMPLE-NEW (rulings/create.md 3: listed for the owner\'s veto)',
  'Search services': 'SAMPLE-NEW (the label; the product\'s search carries only its placeholder "Search services…")',
  'Thorpe (5–30)': 'THE PRODUCT\'S? check: the product prints "Thorpe (5–30)" in the select',
};
const rows = runs.map((s) => {
  if (all.includes(s) || all.some((t) => t.includes(s))) return [s, 'SAME', ''];
  const lc = s.toLowerCase(); const hit = all.find((t) => t.toLowerCase() === lc || t.toLowerCase().includes(lc));
  if (hit) return [s, 'CASE', hit.slice(0, 60)];
  return [s, MARKS[s] ? MARKS[s].split(' ')[0] : 'OPEN', MARKS[s] || ''];
});
const gone = [...prod.closed].filter((t) => !runs.some((s) => s === t || t.includes(s) || s.includes(t) || s.toLowerCase() === t.toLowerCase()));
console.log('| # | Fragment prints | Mark | Product / source |\n|---|---|---|---|');
rows.forEach(([s, m, n], i) => console.log(`| ${i + 1} | ${s.replace(/\|/g, '/')} | ${m} | ${n.replace(/\|/g, '/')} |`));
console.log(`\nGONE candidates (the product prints them with every fold closed at 1440; no fragment string matches): ${gone.length}\n`);
gone.forEach((t) => console.log(`- ${t.replace(/\|/g, '/')}`));
console.log(`\nCounts: ${rows.length} fragment strings; SAME ${rows.filter((r) => r[1] === 'SAME').length}, CASE ${rows.filter((r) => r[1] === 'CASE').length}, other ${rows.filter((r) => !/SAME|CASE/.test(r[1])).length}.`);
