// READER 128 DELTA: node slice-fails.mjs <out dir> [known.tsv ...] — every failing test of a slice run (vitest JSON reports
// part.*.json), by file and full title, set beside the line's known reds (the shard lists: file \t title \t message): which
// reds are KNOWN (the line's), which are NEW; and files that failed to run (a suite error) are listed by name.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { relative } from 'node:path';
const [OUT, ...KNOWN] = process.argv.slice(2);
const known = new Set();
for (const f of KNOWN) for (const l of readFileSync(f, 'utf8').split('\n').filter(Boolean)) { const [file, title] = l.split('\t'); known.add(`${file}\t${title}`); }
const fails = []; const suiteErrors = []; let files = 0; let tests = 0; let passed = 0;
for (const p of readdirSync(OUT).filter((x) => /^part\.\d+\.json$/.test(x)).sort()) {
  const j = JSON.parse(readFileSync(`${OUT}/${p}`, 'utf8'));
  for (const tr of j.testResults || []) {
    files++;
    const rel = tr.name.includes('/tests/') ? `tests/${tr.name.split('/tests/').slice(1).join('/tests/')}` : tr.name;
    if (tr.status === 'failed' && !(tr.assertionResults || []).some((a) => a.status === 'failed')) suiteErrors.push(`${rel}\t${String(tr.message || '').slice(0, 160)}`);
    for (const a of tr.assertionResults || []) {
      tests++; if (a.status === 'passed') passed++;
      if (a.status === 'failed') { const title = [...(a.ancestorTitles || []), a.title].join(' > '); fails.push({ file: rel, title, msg: String((a.failureMessages || [])[0] || '').split('\n')[0].slice(0, 160) }); }
    }
  }
}
const isKnown = (f) => known.has(`${f.file}\t${f.title}`);
const newOnes = fails.filter((f) => !isKnown(f));
const byFile = new Map(); for (const f of fails) byFile.set(f.file, (byFile.get(f.file) || 0) + 1);
console.log(JSON.stringify({ files, tests, passed, failed: fails.length, redFiles: byFile.size, known: fails.length - newOnes.length, NEW: newOnes.length, suiteErrors: suiteErrors.length }));
console.log('RED FILES:'); for (const [f, n] of [...byFile].sort()) console.log(`  ${n}\t${f}`);
console.log('NEW (not among the known reds):'); for (const f of newOnes) console.log(`  ${f.file}\t${f.title}\t${f.msg}`);
console.log('SUITE ERRORS:'); for (const s of suiteErrors) console.log(`  ${s}`);
