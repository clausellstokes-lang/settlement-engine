// READER 128 DELTA: node tip-vs-base.mjs <base run dir> <known.tsv,...> <tip run dir> [<tip run dir> ...]
// Every test RED at the tip (vitest JSON reports part.*.json in each tip run dir), by file and full title, set beside
// (a) the same test at the BASE (the base run holds the tip's red files run by name at the line): red / passed / skipped /
//     ABSENT (the file or the title is not at the base), and
// (b) the LAND128 shards' known reds (file \t title \t message): KNOWN or not.
// Prints the totals and every row; "NEW AT THE TIP" = red at the tip and NOT red at the base. A census: it changes nothing.
import { readFileSync, readdirSync } from 'node:fs';
const [BASE, KNOWN, ...TIPS] = process.argv.slice(2);
const rel = (n) => (n.includes('/tests/') ? `tests/${n.split('/tests/').slice(1).join('/tests/')}` : n);
const runOf = (dir) => {
  const m = new Map();
  for (const p of readdirSync(dir).filter((x) => /^part\.\d+\.json$/.test(x))) {
    const j = JSON.parse(readFileSync(`${dir}/${p}`, 'utf8'));
    for (const tr of j.testResults || []) {
      const file = rel(tr.name);
      if (tr.status === 'failed' && !(tr.assertionResults || []).some((a) => a.status === 'failed')) m.set(`${file}\t(the file failed to load)`, 'failed');
      for (const a of tr.assertionResults || []) m.set(`${file}\t${[...(a.ancestorTitles || []), a.title].join(' > ')}`, a.status);
    }
  }
  return m;
};
const known = new Set();
for (const f of KNOWN.split(',')) for (const l of readFileSync(f, 'utf8').split('\n').filter(Boolean)) { const [file, title] = l.split('\t'); known.add(`${file}\t${title}`); }
const base = runOf(BASE);
const rows = []; let tipTests = 0;
for (const d of TIPS) for (const [k, s] of runOf(d)) { tipTests++; if (s === 'failed') rows.push([k, base.get(k) || 'ABSENT', known.has(k) ? 'KNOWN' : 'not-known']); }
const newAtTip = rows.filter(([, b]) => b !== 'failed');
const notKnown = rows.filter(([, , k]) => k !== 'KNOWN');
const files = new Set(rows.map(([k]) => k.split('\t')[0]));
console.log(JSON.stringify({ tipTests, tipRed: rows.length, tipRedFiles: files.size, redAtBaseToo: rows.length - newAtTip.length, NEW_AT_THE_TIP: newAtTip.length, notInTheKnownList: notKnown.length }));
for (const [k, b, kn] of rows.sort()) console.log(`${b === 'failed' ? 'red at base' : `BASE ${b}`}\t${kn}\t${k.slice(0, 300)}`);
