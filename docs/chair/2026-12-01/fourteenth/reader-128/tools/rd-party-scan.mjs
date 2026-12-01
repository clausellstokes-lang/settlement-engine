// READER 128: node rd-party-scan.mjs <tree root> — the party walker's own span reader (tests/lint/partyPlacingLines.walker.test.js
// :: spansOf, copied) run over EVERY source tree under src/ (not only data, generators, domain), with the walker's PARTY_RE and a
// WIDER one (the reader's: second-person arrival and travel, "adventurers", "outsiders", "strangers", "newcomers" as the
// party), printing each hit with its tree, file and span, and whether the walker would see it (its trees and its regex).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const ROOT = process.argv[2];
const WALKED = ['src/data', 'src/generators', 'src/domain'];
const PARTY_RE = /\b(the players|your players|my players|your party|the party|the PCs?|player characters?|adventurers like you|a (?:clever )?party (?:could|may)|you and your (?:companions|party|friends|group)|your (?:group|companions))\b/i;
const WIDE_RE = /\b(the players|your players|my players|your party|the party|the PCs?|player characters?|adventurers|a (?:clever )?party\b|your (?:group|companions|journey|arrival|travels|road)|you (?:arrive|enter|approach|reach|come)|as you\b|when you (?:arrive|enter|reach|come)|strangers like you|travell?ers like you|visitors like you|outsiders|the heroes|the newcomers?)\b/i;
const walk = (dir, out = []) => { for (const e of readdirSync(dir)) { const p = join(dir, e); if (statSync(p).isDirectory()) walk(p, out); else if (/\.(js|jsx|mjs)$/.test(p)) out.push(p); } return out; };
function spansOf(line) {
  const out = []; let q = null; let start = 0;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '\\') { i++; continue; } if (c === q) { out.push(line.slice(start, i)); q = null; } continue; }
    if (c === '/' && line[i + 1] === '/') break;
    if (c === "'" || c === '"' || c === '`') { q = c; start = i + 1; }
  }
  if (q) out.push(line.slice(start));
  return out;
}
const hits = [];
for (const file of walk(join(ROOT, 'src'))) {
  const rel = relative(ROOT, file).replace(/\\/g, '/');
  const tree = rel.split('/').slice(0, 2).join('/');
  let inBlock = false; let n = 0;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    n++;
    const t = line.trim();
    if (inBlock) { if (t.includes('*/')) inBlock = false; continue; }
    if (t.startsWith('/*')) { if (!t.includes('*/')) inBlock = true; continue; }
    if (t.startsWith('*') || t.startsWith('//')) continue;
    for (const s of spansOf(line)) {
      if (!WIDE_RE.test(s)) continue;
      const walkerSees = WALKED.includes(tree) && PARTY_RE.test(s);
      hits.push({ rel, n, tree, walkerSees, narrow: PARTY_RE.test(s), span: s.length > 400 ? `${s.slice(0, 400)}…` : s });
    }
  }
}
for (const h of hits) console.log(`${h.walkerSees ? 'WALKED' : h.narrow ? 'UNWALKED-NARROW' : 'WIDE-ONLY'}\t${h.rel}:${h.n}\t${h.span}`);
