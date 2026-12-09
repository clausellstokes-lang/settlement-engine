#!/usr/bin/env node
// censusCompare.mjs (PAGE CHECK HALL): base beside tip for every file hallCensus.mjs wrote. Controls are compared as
// SORTED MULTISETS of their whole line (role, name, state, where, tag, href, target, type, field name, autocomplete);
// the roll's spoken names IN PAGE ORDER; the drawer's paint; the page's errors. Prints only what differs, then counts.
//
//   node censusCompare.mjs <base dir> <tip dir> [--where main,dialog,header,footer,other]
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const [A, B] = process.argv.slice(2);
const line = (r) => [r.role, JSON.stringify(r.name), r.state || '-', r.where, r.tag, r.href ?? '-', r.target ?? '-', r.type ?? '-', r.fieldName ?? '-', r.autocomplete ?? '-'].join(' | ');
let same = 0; let differ = 0;
for (const f of readdirSync(A).filter((x) => x.endsWith('.json')).sort()) {
  const a = JSON.parse(readFileSync(join(A, f), 'utf8')); const b = JSON.parse(readFileSync(join(B, f), 'utf8'));
  const ca = new Map(); for (const r of a.rows) ca.set(line(r), (ca.get(line(r)) || 0) + 1);
  const cb = new Map(); for (const r of b.rows) cb.set(line(r), (cb.get(line(r)) || 0) + 1);
  const out = [];
  for (const k of new Set([...ca.keys(), ...cb.keys()])) {
    const d = (cb.get(k) || 0) - (ca.get(k) || 0);
    if (d) out.push(`${d > 0 ? '+' : '-'}${Math.abs(d)} ${k}`);
  }
  const roll = JSON.stringify(a.roll) === JSON.stringify(b.roll) ? null : { base: a.roll, tip: b.roll };
  const paint = JSON.stringify(a.paint) === JSON.stringify(b.paint) ? null : { base: a.paint, tip: b.paint };
  const errs = a.errors.length || b.errors.length ? { base: a.errors, tip: b.errors } : null;
  if (out.length || roll || paint || errs) {
    differ++;
    console.log(`== ${f} (base ${a.rows.length}, tip ${b.rows.length}; roll ${a.roll.length}/${b.roll.length})`);
    for (const o of out.sort()) console.log('  ' + o);
    if (roll) console.log('  ROLL', JSON.stringify(roll));
    if (paint) console.log('  PAINT', JSON.stringify(paint));
    if (errs) console.log('  ERRORS', JSON.stringify(errs));
  } else { same++; console.log(`== ${f}: EQUAL (${a.rows.length} controls; roll ${JSON.stringify(a.roll)}${a.paint ? '; paint equal' : ''})`); }
}
console.log(`state-widths equal: ${same}; differing: ${differ}`);
