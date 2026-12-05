// docs/chair/2026-12-04/fifteenth/close2/tools/keep-both-json-rows.mjs <conflicted file> <ours.json> <theirs.json>
// The chair's ruling for scripts/mutation-coverage-manifest.json at the third join: keep BOTH sides' rows, never drop one.
// Resolves each conflict hunk TEXTUALLY (ours' lines, then theirs'), adding the one comma JSON needs between them, so no
// untouched row is reformatted; then PROVES the result: it parses, every section holds exactly the union of both sides'
// keys, and no key both sides carry has two different values. Any failure exits 1 and writes nothing.
import { readFileSync, writeFileSync } from 'node:fs';
const [file, oursPath, theirsPath] = process.argv.slice(2);
const lines = readFileSync(file, 'utf8').split('\n');
const out = []; let mode = null; let ours = []; let theirs = [];
const endsOpen = (l) => /[{[,]\s*$/.test(l.trim()) || l.trim() === '';
for (const l of lines) {
  if (l.startsWith('<<<<<<< ')) { mode = 'ours'; ours = []; theirs = []; continue; }
  if (l === '=======' && mode === 'ours') { mode = 'theirs'; continue; }
  if (l.startsWith('>>>>>>> ') && mode === 'theirs') {
    const o = ours.filter((x) => x.trim() !== ''); const t = theirs.filter((x) => x.trim() !== '');
    if (o.length && t.length && !endsOpen(o[o.length - 1])) o[o.length - 1] = `${o[o.length - 1]},`;
    out.push(...o, ...t); mode = null; continue;
  }
  if (mode === 'ours') ours.push(l); else if (mode === 'theirs') theirs.push(l); else out.push(l);
}
if (mode) { console.error('unterminated conflict hunk'); process.exit(1); }
const text = out.join('\n');
let merged; try { merged = JSON.parse(text); } catch (e) { console.error(`the kept-both text does not parse: ${e.message}`); process.exit(1); }
const a = JSON.parse(readFileSync(oursPath, 'utf8')), b = JSON.parse(readFileSync(theirsPath, 'utf8'));
const problems = [];
for (const sec of new Set([...Object.keys(a), ...Object.keys(b)])) {
  const A = a[sec], B = b[sec], M = merged[sec];
  if (A && B && typeof A === 'object' && !Array.isArray(A) && typeof B === 'object' && !Array.isArray(B)) {
    const want = new Set([...Object.keys(A), ...Object.keys(B)]); const got = new Set(Object.keys(M || {}));
    for (const k of want) if (!got.has(k)) problems.push(`${sec}:${k} dropped`);
    for (const k of got) if (!want.has(k)) problems.push(`${sec}:${k} invented`);
    for (const k of want) if (k in A && k in B && JSON.stringify(A[k]) !== JSON.stringify(B[k])) problems.push(`${sec}:${k} differs between the sides`);
    for (const k of got) { const src = k in A ? A[k] : B[k]; if (JSON.stringify(M[k]) !== JSON.stringify(src)) problems.push(`${sec}:${k} value changed`); }
  } else if (JSON.stringify(A) !== JSON.stringify(B) && JSON.stringify(M) !== JSON.stringify(A) && JSON.stringify(M) !== JSON.stringify(B)) problems.push(`${sec} differs`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
writeFileSync(file, text);
const n = (o) => `${Object.keys(o.rationales || {}).length} rationales / ${Object.keys(o.invariants || {}).length} invariants`;
console.log(`kept both: ours ${n(a)}, theirs ${n(b)}, merged ${n(merged)}`);
