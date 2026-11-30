#!/usr/bin/env node
// COLD-READ PILOT (2026-11-30): node sample.mjs <read dir> — bar 3's sample, deterministic: per town, the owner page's
// prose lines (60+ characters, 10+ words, chrome excluded, each text once), 10 taken at evenly spaced places in page order.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const DIR = process.argv[2];
for (const d of readdirSync(DIR).filter((x) => x.startsWith('crp-')).sort()) {
  const w = JSON.parse(readFileSync(join(DIR, d, 'owner.json'), 'utf8'));
  const seen = new Set(); const prose = [];
  for (const v of w.views) for (const l of v.lines) if (l.text.length >= 60 && l.text.split(/\s+/).length >= 10 && !seen.has(l.text)) { seen.add(l.text); prose.push([v.name, l.text]); }
  console.log(`## ${d}: ${prose.length} prose lines; sample at every ${(prose.length / 10).toFixed(1)}`);
  for (let k = 0; k < 10; k++) { const [v, t] = prose[Math.floor((k + 0.5) * prose.length / 10)]; console.log(`${k + 1}. [${v}] ${t}`); }
}
