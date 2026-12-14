// WORDS-BUILD B: list every ruled table row, with its file column and its mark, as TSV.
// Run: node docs/chair/2026-12-08/seventeenth/words-build/tools/rowlist.mjs <words-dir> [extra table files...] > rows.tsv
// <words-dir> is the chair record's docs/chair/2026-12-05/sixteenth/site-look-research/words (read-only worktree).
// Output columns: table, section, row, file/where, mark/verdict/class, today (first 70 chars).
import fs from 'node:fs';
import path from 'node:path';
const [dir, ...extra] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => /^(PAGE-|PLEDGES|NOT-AI)/.test(f)).map((f) => path.join(dir, f)).concat(extra);
const cells = (l) => l.replace(/^\|/, '').replace(/\|\s*$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  let head = null; let section = '';
  for (let i = 0; i < lines.length; i += 1) {
    const l = lines[i];
    if (/^#{2,3} /.test(l)) section = l.replace(/^#+ /, '').slice(0, 40);
    if (!l.startsWith('|')) { head = null; continue; }
    if (/^\|[\s-|]+\|$/.test(l)) continue;
    const c = cells(l);
    if (!head) { head = c; continue; }
    const col = (re) => head.findIndex((h) => re.test(h));
    const iRow = col(/^(Row|#|No\.?)$/);
    if (iRow < 0) continue;
    const iFile = col(/File|Line|Where|Page and line|Attached/);
    const iMark = col(/^(Mark|Verdict|Class|Kind)$/);
    const iToday = col(/^(Today|Old|The line today|The line|The sentence|Today \(as)/);
    const out = [path.basename(f), section, c[iRow] ?? '', iFile >= 0 ? c[iFile] : '', iMark >= 0 ? c[iMark] : '', iToday >= 0 ? (c[iToday] || '').slice(0, 70) : ''];
    console.log(out.map((s) => s.replace(/\t/g, ' ')).join('\t'));
  }
}
