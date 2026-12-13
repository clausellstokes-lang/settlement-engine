#!/usr/bin/env node
// JOIN MEASURE 1, unit 2: where the two chairs' records name each lane of the list.
//
// HOW TO RUN (from a fresh clone, after tools/inventory.mjs has written data/inventory.json):
//   git fetch origin +refs/heads/lane/chair-2026-11-08:refs/jm/record && node docs/chair/2026-12-13/nineteenth/join-measure/tools/records.mjs [--record refs/jm/record] [--names <file of lane names, one a line>]
//
// It reads four files of the chair's record at the commit given (default refs/jm/record): the eighteenth and the
// nineteenth chairs' PICK-UP-HERE.md and CHAIR-HANDOFF-*.md. For each lane (by default every OUTERMOST, UNJOINED,
// PRODUCT head of data/inventory.json), it lists every line that names the lane exactly (the name in backticks or as a
// bare word bounded by a non-name character), as file:line. It also marks the lines of the eighteenth chair's
// "For the joiner" section. It prints nothing of a line's text for a lane whose name begins `lane/server-veil` (COMMON
// point 7): only the pointers. It writes data/records.tsv and data/records.json. It judges nothing: the class of each
// lane is read by a person from the lines the pointers name.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};
const DIR = 'docs/chair/2026-12-13/nineteenth/join-measure';
const RECORD = opt('--record', 'refs/jm/record');
const NAMES = opt('--names', '');
const git = (a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 30 });

const FILES = {
  P18: 'docs/chair/2026-12-11/eighteenth/PICK-UP-HERE.md',
  H18: 'docs/chair/2026-12-11/eighteenth/CHAIR-HANDOFF-EIGHTEENTH.md',
  P19: 'docs/chair/2026-12-13/nineteenth/PICK-UP-HERE.md',
  H19: 'docs/chair/2026-12-13/nineteenth/CHAIR-HANDOFF-NINETEENTH.md',
};
const recordSha = git(['rev-parse', RECORD]).trim();
const text = Object.fromEntries(Object.entries(FILES).map(([k, p]) => [k, git(['show', `${recordSha}:${p}`]).split('\n')]));
// The "For the joiner" section of P18, by line range (1-based, inclusive).
const p18 = text.P18;
const fjStart = p18.findIndex((l) => l.startsWith('## For the joiner')) + 1;
const fjEnd = p18.findIndex((l, i) => i >= fjStart && l.startsWith('## ')) ; // index of next heading (0-based) = last line 1-based

let names;
if (NAMES) names = readFileSync(NAMES, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
else {
  const inv = JSON.parse(readFileSync(join(DIR, 'data/inventory.json'), 'utf8'));
  names = inv.rows.filter((r) => !r.joined && r.class === 'PRODUCT' && r.containment === 'OUTERMOST').map((r) => r.name);
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const out = [];
for (const name of names) {
  const re = new RegExp(`(^|[^A-Za-z0-9_./-])${esc(name)}($|[^A-Za-z0-9_-])`);
  const hits = {};
  let total = 0;
  for (const [k, lines] of Object.entries(text)) {
    const at = [];
    lines.forEach((l, i) => {
      if (re.test(l)) at.push(i + 1);
    });
    hits[k] = at;
    total += at.length;
  }
  const inJoiner = hits.P18.filter((n) => n >= fjStart && n <= fjEnd);
  out.push({ name, total, hits, forTheJoinerLines: inJoiner });
}
const tsv = ['name\ttotal\tP18\tH18\tP19\tH19\tP18_for_the_joiner'];
for (const r of out) {
  const f = (a) => (a.length > 12 ? `${a.slice(0, 6).join(',')},...,${a.slice(-6).join(',')} (${a.length})` : a.join(','));
  tsv.push([r.name, r.total, f(r.hits.P18), f(r.hits.H18), f(r.hits.P19), f(r.hits.H19), r.forTheJoinerLines.join(',')].join('\t'));
}
writeFileSync(join(DIR, 'data/records.tsv'), tsv.join('\n') + '\n');
writeFileSync(
  join(DIR, 'data/records.json'),
  JSON.stringify({ meta: { record: recordSha, files: FILES, forTheJoiner: [fjStart, fjEnd] }, rows: out }, null, 1) + '\n',
);
console.log(`record ${recordSha}; lanes ${out.length}; named by some record ${out.filter((r) => r.total > 0).length}; named by none ${out.filter((r) => r.total === 0).length}`);
