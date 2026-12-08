// WORDS CHECK B2, part 3: (a) THE LANE'S ROWS, MY OWN LIST: every row of every words table (PAGE-*, PLEDGES, NOT-AI,
// KILL-LIST, SIGNS-*, and the frame tables) whose file cell names a file of lane B's pages (the files the builder's
// ROWS-B.tsv names, and every product file the lane changed), set beside ROWS-B.tsv by table and row id: a row of mine
// that ROWS-B does not hold is listed (then read by hand: STATE says which hold elsewhere). (b) EVERY ROW THE BUILDER'S
// parts/*.md COUNT AS STANDING, KEPT, NOT BUILT, MOVED, HELD, STOP OR SUPERSEDED, checked at the tip by script: the cell
// the status says must stand (STANDING: the new; the rest: the old) is found in the named file, loosely (quotes, dashes,
// case and spaces folded; a cell cut by "..." must have each long part found). A miss is read by hand.
// Run from the repository root:
//   node docs/chair/2026-12-08/seventeenth/words-check/B/tools/part3.mjs <words-dir> <frame-dir> <words-build-dir> <tip> <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const [wordsDir, frameDir, wbDir, tip, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
const cells = (l) => l.replace(/^\|/, '').replace(/\|\s*$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
const loose = (s) => s.replace(/&rsquo;|&apos;|&#39;/g, "'").replace(/&ldquo;|&rdquo;|&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')
  .replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...').replace(/~~|\*\*|`/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const base = (f) => path.basename(f.replace(/[`:].*$/, ''));
// lane B's files
const rowsB = fs.readFileSync(path.join(wbDir, 'ROWS-B.tsv'), 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t'));
const changed = git('diff', '--name-only', '1aeee92d6a', tip, '--', 'src').trim().split('\n');
const laneFiles = new Set(changed.map((f) => path.basename(f)));
for (const r of rowsB) for (const m of (r[3] || '').matchAll(/([A-Za-z][\w.-]*\.(?:jsx?|mjs|ts))/g)) laneFiles.add(m[1]);
const heldB = new Set(rowsB.map((r) => `${r[1]}|${r[2]}`));
// (a) my list
const tables = fs.readdirSync(wordsDir).filter((f) => /^(PAGE-|PLEDGES|NOT-AI|KILL-LIST|SIGNS-)/.test(f)).map((f) => path.join(wordsDir, f))
  .concat(fs.readdirSync(frameDir).map((f) => path.join(frameDir, f)));
const mine = ['table\tline\trow\tfiles named\tin ROWS-B'];
let nMine = 0, nNotB = 0;
for (const t of tables) {
  const lines = fs.readFileSync(t, 'utf8').split('\n');
  lines.forEach((l, i) => {
    if (!/^\|/.test(l) || /^\|\s*-/.test(l)) return;
    const c = cells(l); const id = (c[0] || '').replace(/\*\*/g, '');
    if (!id || /^(row|id|#)$/i.test(id)) return;
    const named = [...l.matchAll(/([A-Za-z][\w.-]*\.(?:jsx?|mjs|ts))/g)].map((m) => m[1]).filter((f) => laneFiles.has(f));
    if (!named.length) return;
    nMine++; const held = heldB.has(`${path.basename(t)}|${id}`); if (!held) nNotB++;
    mine.push([path.basename(t), i + 1, id, [...new Set(named)].join(' '), held ? 'yes' : 'NO'].join('\t'));
  });
}
fs.writeFileSync(path.join(out, 'P3-rows-mine.tsv'), mine.join('\n') + '\n');
// (b) the builder's statuses, at the tip
const tipFiles = git('ls-tree', '-r', '--name-only', tip, '--', 'src').trim().split('\n');
const resolve = (b) => tipFiles.filter((f) => path.basename(f) === b);
const status = ['part\tline\truling\trow\twhere\tstatus\tcell that must stand\tfound at tip'];
const tally = {};
for (const pf of fs.readdirSync(path.join(wbDir, 'parts'))) {
  fs.readFileSync(path.join(wbDir, 'parts', pf), 'utf8').split('\n').forEach((l, i) => {
    if (!/^\|/.test(l) || /^\|\s*-/.test(l)) return;
    const c = cells(l); if (c.length < 5) return;
    const k = c.findIndex((x, j) => j >= 3 && /^(STANDING|KEPT|NOT BUILT|MOVED|HELD|STOP|SUPERSEDED|CUT)/.test(x)); if (k < 0) return;
    const st = c[k]; const kind = st.match(/^(STANDING|KEPT|NOT BUILT|MOVED|HELD|STOP|SUPERSEDED|CUT)/)[1];
    const oldC = c[k - 2], newC = c[k - 1], where = c[k - 3], id = c[k - 4] ?? c[0];
    // STANDING: the new stands (or the old, where the new is "the same"); SUPERSEDED, CUT: the old is gone;
    // MOVED: what stands is in the status cell (read by hand); the rest: the old stands.
    const want = kind === 'STANDING' && !/^the same$/i.test(newC) ? newC : oldC;
    const fb = base((where.match(/`([^`]+)`/) || [, where])[1].replace(/^H:.*/, 'HowToUse.jsx').replace(/^AM:.*/, 'AboutManifesto.jsx'));
    const paths = resolve(fb);
    let found = 'no file named';
    if (paths.length) {
      const text = loose(paths.map((q) => git('show', `${tip}:${q}`)).join('\n').replace(/\{' '\}/g, ' ').replace(/\n\s*/g, ' '));
      const parts = loose(want.replace(/\([^)]*\)$/, '')).replace(/^"|"$/g, '').split(/\.\.\.|\{[^}]*\}/).map((x) => x.trim()).filter((x) => x.length >= 12);
      found = !parts.length ? 'nothing to look for' : parts.every((q) => text.includes(q)) ? 'yes' : parts.some((q) => text.includes(q)) ? 'PART' : 'NO';
      if (/^(SUPERSEDED|CUT)$/.test(kind)) found = found === 'NO' ? 'gone, as it says' : `STILL PRINTS (${found})`;
      if (kind === 'MOVED') found = `read by hand (old: ${found})`;
    }
    tally[`${kind} ${found}`] = (tally[`${kind} ${found}`] || 0) + 1;
    status.push([pf, i + 1, c[0], id, where, st.slice(0, 60), want.slice(0, 160), found].join('\t'));
  });
}
fs.writeFileSync(path.join(out, 'P3-status-read.tsv'), status.join('\n') + '\n');
console.log(JSON.stringify({ laneFiles: laneFiles.size, mine: nMine, notInRowsB: nNotB, statusRows: status.length - 1, tally }));
