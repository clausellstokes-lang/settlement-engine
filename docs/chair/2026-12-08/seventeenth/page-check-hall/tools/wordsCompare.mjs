#!/usr/bin/env node
// wordsCompare.mjs (PAGE CHECK HALL): READING 3 from hallCensus.mjs's files. For each state and width, the printed text
// of main base beside tip, as lines with empty lines set aside: lines gone, lines new (a line diff by multiset), the
// count of words (letter-bearing tokens) of main and of the shell (body less main), and whether the texts are equal
// once every space and line end is set aside.
//
//   node wordsCompare.mjs <base dir> <tip dir>
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const [A, B] = process.argv.slice(2);
const lines = (t) => (t || '').split('\n').map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
const words = (t) => (t || '').split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
for (const f of readdirSync(A).filter((x) => x.endsWith('.json')).sort()) {
  const a = JSON.parse(readFileSync(join(A, f), 'utf8')).text; const b = JSON.parse(readFileSync(join(B, f), 'utf8')).text;
  const la = lines(a.main); const lb = lines(b.main);
  const ca = new Map(); for (const l of la) ca.set(l, (ca.get(l) || 0) + 1);
  const cb = new Map(); for (const l of lb) cb.set(l, (cb.get(l) || 0) + 1);
  const gone = []; const added = [];
  for (const k of new Set([...ca.keys(), ...cb.keys()])) {
    const d = (cb.get(k) || 0) - (ca.get(k) || 0);
    if (d < 0) gone.push(`${-d}x ${k}`); if (d > 0) added.push(`${d}x ${k}`);
  }
  const flat = (t) => (t || '').replace(/\s+/g, '');
  const shell = (t) => words(t.body) - words(t.main);
  const order = JSON.stringify(la) === JSON.stringify(lb) ? 'same lines, same order' : (gone.length || added.length ? 'lines differ' : 'same lines, ORDER differs');
  console.log(`== ${f}: main words ${words(a.main)} -> ${words(b.main)}; shell words ${shell(a)} -> ${shell(b)}; ${order}; all characters equal (spaces set aside): ${flat(a.main) === flat(b.main)}`);
  for (const g of gone) console.log('  - ' + g);
  for (const n of added) console.log('  + ' + n);
}
