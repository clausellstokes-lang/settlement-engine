// old (git rev argv[2]) vs working tree: bytes, sha-equal pages, and the main page's text as a subsequence (removals only).
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
const rev = process.argv[2];
const dir = 'docs/samples/organic-craft/';
const sha = (b) => createHash('sha256').update(b).digest('hex');
const textOf = (html) => { const d = new JSDOM(html).window.document; const m = d.querySelector('.lk-ledger-page, [data-look-page="main"]') || d.body; return m.textContent.replace(/\s+/g, ''); };
let same = 0; const moved = [];
for (const f of readdirSync(dir).filter((f) => f.endsWith('.html')).sort()) {
  const now = readFileSync(dir + f);
  let old; try { old = execFileSync('git', ['show', `${rev}:${dir}${f}`], { maxBuffer: 1 << 26 }); } catch { moved.push(`${f}: NEW ${now.length}`); continue; }
  if (sha(old) === sha(now)) { same++; continue; }
  if (!f.startsWith('look-')) { moved.push(`${f}: ${old.length} -> ${now.length} (not a look page)`); continue; }
  const a = textOf(old.toString()); const b = textOf(now.toString());
  let i = 0; const removed = {};
  for (const ch of a) { if (i < b.length && b[i] === ch) i++; else removed[ch] = (removed[ch] || 0) + 1; }
  const sub = i === b.length;
  const rm = Object.entries(removed).sort((x, y) => y[1] - x[1]).map(([c, n]) => `${c}${n}`).join(' ');
  moved.push(`${f}: ${old.length} -> ${now.length} B; text ${a.length} -> ${b.length} chars; ${sub ? 'REMOVALS ONLY' : 'NOT A SUBSEQUENCE'}; removed ${a.length - b.length}${rm.length < 120 ? ` [${rm}]` : ''}`);
}
console.log(`byte-identical: ${same}`); for (const m of moved) console.log(m);
