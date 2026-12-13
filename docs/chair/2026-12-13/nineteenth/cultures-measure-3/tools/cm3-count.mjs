#!/usr/bin/env node
/**
 * cm3-count.mjs (CULTURES MEASURE 3; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-3/tools/cm3-count.mjs <renderDir> <culture> [--outside-profile] [--prefix=r2] <label=regex> ...
 *
 * Over the rendered towns of one culture (`sab-render.mjs`'s rows), for each pattern: the towns that print it, the
 * printed lines (with repeats across views), the surfaces, and the two commonest lines around the match. With
 * `--outside-profile`, a line that holds any sentence of the culture's own profile (`cultureProfiles.js`, every text
 * of its lists) is not counted, so a promise is counted only where the town prints it outside the culture card's own
 * sentences, as `cm-promises.mjs` reads it. With `--prefix=`, only the seeds of that prefix (the banked corpus: `r2`).
 * A regex is JavaScript's, case-sensitive unless it starts with `(?i)`, which is read as the `i` flag.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { CULTURE_PROFILES } from '../../../../../../src/data/cultureProfiles.js';

const [dir, culture, ...rest] = process.argv.slice(2);
const outside = rest.includes('--outside-profile');
const prefix = (rest.find((a) => a.startsWith('--prefix=')) || '').split('=')[1];
const pats = rest.filter((a) => !a.startsWith('--')).map((a) => { const i = a.indexOf('='); const src = a.slice(i + 1); return [a.slice(0, i), src.startsWith('(?i)') ? new RegExp(src.slice(4), 'i') : new RegExp(src)]; });
const own = [];
const walk = (v) => { if (typeof v === 'string') { if (v.length > 30) own.push(v.replace(/\.$/, '')); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'key' && k !== 'label' && walk(x)); };
walk(CULTURE_PROFILES[culture]);
const rows = readdirSync(join(resolve(dir), 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(resolve(dir), 'rows', f), 'utf8')))
  .filter((r) => r.culture === culture && (!prefix || r.seed.startsWith(prefix)));
console.log(`cm3-count over ${rows.length} ${culture} towns${prefix ? ` (prefix ${prefix})` : ''}${outside ? ', outside the profile\'s own sentences' : ''}\n`);
console.log('| label | towns | lines | surfaces | commonest lines (count) |'); console.log('|---|---|---|---|---|');
for (const [label, re] of pats) {
  let towns = 0; let lines = 0; const views = new Set(); const ex = new Map();
  for (const r of rows) {
    let hit = 0;
    for (const [v, ls] of Object.entries(r.views)) for (const l of ls) {
      if (!re.test(l)) continue;
      if (outside && own.some((s) => l.includes(s))) continue;
      hit += 1; lines += 1; views.add(v.startsWith('Print') ? 'Print' : v.split('/')[0]);
      const i = Math.max(0, l.search(re) - 35); const k = l.slice(i, i + 80).replace(/\d+/g, '#'); ex.set(k, (ex.get(k) || 0) + 1);
    }
    if (hit) towns += 1;
  }
  console.log(`| ${label} | ${towns} | ${lines} | ${[...views].join(', ')} | ${[...ex].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, n]) => `"${k.replace(/\|/g, '/')}" (${n})`).join('; ')} |`);
}
