#!/usr/bin/env node
/**
 * cm3-gate-read.mjs (CULTURES MEASURE 3; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-3/tools/cm3-gate-read.mjs <gate.json> <out.json> [--culture=norse]
 *
 * Reads `cm3-gate.mjs`'s out file. Each family line is cut to its TEMPLATE (the 120 characters around its first family
 * word, digits as #); each template is given its WRITER, the first source line under `src/` (at this checkout, by
 * `git grep -F`) that holds the longest run of the template's own words that a source file holds (tried from 60
 * characters down to 18, around the family word; a template no run finds is "(writer not found by text)", a line
 * composed at print). Writes, per culture, per family and per template: towns, printed lines, the readers of the gate
 * that reach it (cm3-gate's `by`), one example of the line as the reader prints it outside the six, and the writer.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FAMILIES } from './cm3-gate-families.mjs';

const [gatePath, outPath, ...flags] = process.argv.slice(2);
const CULTURE = (flags.find((f) => f.startsWith('--culture=')) || '--culture=norse').split('=')[1];
const g = JSON.parse(readFileSync(resolve(gatePath), 'utf8'));
const lines = g.lines.filter((l) => l.culture === CULTURE);
const famRe = Object.fromEntries(FAMILIES);
const cache = new Map();
/** The writer of a template: the longest fixed run around the family word that a file under src/ holds. */
function writerOf(text, re) {
  const at = Math.max(0, text.search(re));
  for (const len of [60, 48, 40, 32, 26, 22, 18]) {
    for (const start of [Math.max(0, at - Math.floor(len / 2)), at, Math.max(0, at - len + 8)]) {
      const run = text.slice(start, start + len).replace(/#/g, '').trim();
      if (run.length < 12 || /[^\x20-\x7E]/.test(run)) continue;
      if (cache.has(run)) { if (cache.get(run)) return cache.get(run); continue; }
      let hit = null;
      try { hit = execFileSync('git', ['grep', '-n', '-F', '-I', '-e', run, '--', 'src'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n')[0].replace(/^(\S+?:\d+):.*$/, '$1'); } catch { hit = null; }
      cache.set(run, hit);
      if (hit) return hit;
    }
  }
  return '(writer not found by text)';
}
const out = {};
for (const [fam, re] of FAMILIES) {
  const L = lines.filter((l) => l.fams.includes(fam));
  const tpl = new Map();
  for (const l of L) {
    const i = Math.max(0, l.line.search(re) - 60);
    const k = l.line.slice(i, i + 120).replace(/\d+/g, '#');
    const e = tpl.get(k) || { towns: new Set(), lines: 0, by: new Set(), example: null, views: new Set() };
    e.towns.add(l.seed); e.lines += 1; for (const b of l.by) e.by.add(b); if (l.shown && !e.example) e.example = l.shown.slice(Math.max(0, l.shown.search(/./)), 200);
    e.views.add(l.view.startsWith('Print') ? 'Print' : l.view.split('/').slice(0, 2).join('/'));
    tpl.set(k, e);
  }
  out[fam] = {
    towns: new Set(L.map((l) => l.seed)).size, lines: L.length,
    reached: { towns: new Set(L.filter((l) => l.shown).map((l) => l.seed)).size, lines: L.filter((l) => l.shown).length },
    templates: [...tpl].sort((a, b) => b[1].towns.size - a[1].towns.size).map(([k, e]) => ({ template: k, towns: e.towns.size, lines: e.lines, by: [...e.by], example: e.example, views: [...e.views], writer: writerOf(k, re) })),
  };
}
writeFileSync(resolve(outPath), JSON.stringify({ culture: CULTURE, towns: new Set(g.perTown.filter((t) => t.culture === CULTURE).map((t) => t.seed)).size, families: out }, null, 1));
console.log(`cm3-gate-read ${CULTURE}: ${Object.entries(out).map(([f, e]) => `${f} ${e.towns}t/${e.lines}l (reached ${e.reached.towns}t/${e.reached.lines}l, ${e.templates.length} templates)`).join('; ')}`);
