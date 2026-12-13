#!/usr/bin/env node
// JOIN MEASURE 1, unit 3: for every pair of lanes of a list, the files that both change against the fourth join.
//
// HOW TO RUN (after tools/inventory.mjs has fetched refs/jm/heads/*):
//   node docs/chair/2026-12-13/nineteenth/join-measure/tools/overlaps.mjs --names <file, one lane a line> [--base <sha>] [--top 10] [--pair a,b ...] [--out <prefix>]
//
// A lane's files are `git diff --name-only <merge base with the base> <tip>` (what a merge into the base would bring),
// read at the tips of refs/jm/heads/* (the tip of each is printed). Writes <prefix>.tsv (every pair with a shared file,
// with the count of shared files outside docs, and the DIFFERING count: of those, the files whose content differs
// between the two tips, the surface a merge of both can conflict on; sorted by that count outside docs, heaviest first) and <prefix>-files.txt (the
// shared files by name, for the --top heaviest pairs by shared product files and for every --pair named).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (n, d) => (args.indexOf(n) >= 0 ? args[args.indexOf(n) + 1] : d);
const BASE = opt('--base', 'cdd43784ba505aab9a3b9dbe4c02002aa6e83abd');
const TOP = Number(opt('--top', '10'));
const OUT = opt('--out', 'docs/chair/2026-12-13/nineteenth/join-measure/data/overlaps');
const pairs = [];
args.forEach((a, i) => a === '--pair' && pairs.push(args[i + 1].split(',')));
const names = readFileSync(opt('--names', ''), 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const git = (a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 30 });

const files = new Map();
const tips = {};
for (const n of names) {
  const tip = git(['rev-parse', `refs/jm/heads/${n}`]).trim();
  tips[n] = tip;
  const mb = git(['merge-base', BASE, tip]).trim();
  const out = git(['diff', '--no-renames', '--name-only', mb, tip]).trim();
  files.set(n, new Set(out ? out.split('\n') : []));
}
const blobCache = new Map();
const blobs = (tip) => {
  if (!blobCache.has(tip)) {
    const m = new Map();
    for (const l of git(['ls-tree', '-r', tip]).split('\n')) {
      const t = l.indexOf('\t');
      if (t > 0) m.set(l.slice(t + 1), l.slice(0, t).split(' ')[2]);
    }
    blobCache.set(tip, m);
  }
  return blobCache.get(tip);
};
const rows = [];
for (let i = 0; i < names.length; i++) {
  for (let j = i + 1; j < names.length; j++) {
    const a = files.get(names[i]);
    const b = files.get(names[j]);
    const shared = [...a].filter((f) => b.has(f));
    if (!shared.length) continue;
    const product = shared.filter((f) => !f.startsWith('docs/'));
    // DIFFERING: of the files both change against the base, those whose content differs between the two tips. A file
    // both carry from common history, unchanged since, is equal in both and a merge of the two cannot conflict on it.
    const ta = blobs(tips[names[i]]);
    const tb = blobs(tips[names[j]]);
    const diverged = shared.filter((f) => ta.get(f) !== tb.get(f));
    const dprod = diverged.filter((f) => !f.startsWith('docs/'));
    rows.push({ a: names[i], b: names[j], shared: shared.length, product: product.length, list: shared.sort(), diverged: diverged.length, dprod: dprod.sort() });
  }
}
rows.sort((x, y) => y.dprod.length - x.dprod.length || y.product - x.product || y.shared - x.shared || x.a.localeCompare(y.a));
writeFileSync(
  `${OUT}.tsv`,
  ['lane_a\tlane_b\tshared_files\tshared_outside_docs\tdiffering_files\tdiffering_outside_docs', ...rows.map((r) => `${r.a}\t${r.b}\t${r.shared}\t${r.product}\t${r.diverged}\t${r.dprod.length}`)].join('\n') + '\n',
);
const want = rows.slice(0, TOP);
for (const [a, b] of pairs) {
  const r = rows.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
  want.push(r ?? { a, b, shared: 0, product: 0, list: [], diverged: 0, dprod: [] });
}
const txt = [`base ${BASE}`, ...names.map((n) => `tip ${n} ${tips[n]}`), ''];
for (const r of want) {
  txt.push(`## ${r.a} x ${r.b}: against the base ${r.shared} shared (${r.product} outside docs); differing between the two tips ${r.diverged} (${r.dprod.length} outside docs), these:`);
  for (const f of r.dprod) txt.push(`  ${f}`);
  const d = r.diverged - r.dprod.length;
  if (d) txt.push(`  (and ${d} under docs)`);
  txt.push('');
}
writeFileSync(`${OUT}-files.txt`, txt.join('\n'));
console.log(`lanes ${names.length}; pairs with a shared file ${rows.length}; with a shared file outside docs ${rows.filter((r) => r.product).length}`);
for (const r of rows.slice(0, TOP)) console.log(`${r.dprod.length}\t${r.diverged}\t${r.product}\t${r.shared}\t${r.a} x ${r.b}`);
