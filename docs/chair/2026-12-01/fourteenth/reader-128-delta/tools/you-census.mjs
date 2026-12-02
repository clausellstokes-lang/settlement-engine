// READER 128 DELTA: node you-census.mjs <tree root> — every SECOND-PERSON span (the walker's own SECOND_PERSON_RE, its own
// comment-skipping and span reading, copied from tests/lint/partyPlacingLines.walker.test.js at ab01c1481) in the walker's
// three trees, grouped by FILE and by the top-level EXPORT it sits in, so the pools the walker names can be set beside the
// pools it does not. A census by reading source; it prints counts and three examples a pool. Changes nothing.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const ROOT = process.argv[2];
const TREES = ['src/data', 'src/generators', 'src/domain'];
const SECOND_PERSON_RE = /\b(?:you|your|yours|yourself|yourselves)\b/i;
function walk(dir, out = []) { for (const e of readdirSync(dir)) { const p = join(dir, e); if (statSync(p).isDirectory()) walk(p, out); else if (/\.(js|jsx|mjs)$/.test(p)) out.push(p); } return out; }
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
const pools = new Map();
for (const tree of TREES) {
  for (const file of walk(join(ROOT, tree))) {
    const rel = relative(ROOT, file).replace(/\\/g, '/');
    let inBlock = false; let exp = '(module top)';
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      const m = /^export\s+(?:const|function|let|default)\s*([A-Za-z0-9_$]*)/.exec(line);
      if (m) exp = m[1] || 'default';
      const t = line.trim();
      if (inBlock) { if (t.includes('*/')) inBlock = false; continue; }
      if (t.startsWith('/*')) { if (!t.includes('*/')) inBlock = true; continue; }
      if (t.startsWith('*') || t.startsWith('//')) continue;
      for (const s of spansOf(line)) {
        if (!SECOND_PERSON_RE.test(s)) continue;
        const k = `${rel} :: ${exp}`;
        const p = pools.get(k) || { n: 0, ex: [] }; p.n++; if (p.ex.length < 3) p.ex.push(s.slice(0, 140)); pools.set(k, p);
      }
    }
  }
}
const rows = [...pools].sort((a, b) => b[1].n - a[1].n);
console.log(`pools with a second-person span: ${rows.length}; spans: ${rows.reduce((a, [, p]) => a + p.n, 0)}`);
for (const [k, p] of rows) console.log(`${p.n}\t${k}\t${p.ex.join(' || ')}`);
