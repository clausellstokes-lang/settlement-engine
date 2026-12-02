// the executed twin, pages and surfaces: born against twin per town, the office word folded ("Elder Priestess" -> "Elder Priest"): 0 lines differ
import { readFileSync } from 'node:fs';
const fold = (s) => String(s).replace(/Elder Priestess/g, 'Elder Priest');
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((j) => [j.id, j]));
const out = { towns: 0, surfaces: 0, lines: 0, differ: 0, errors: 0, ex: [] };
const cmp = (id, s, a, b) => { out.surfaces++; const A = (a || []).map(fold), B = (b || []).map(fold); out.lines += A.length;
  const sa = new Set(A), sb = new Set(B); for (const l of A) if (!sb.has(l)) { out.differ++; if (out.ex.length < 10) out.ex.push(`${id} [${s}] born only: ${l.slice(0, 140)}`); }
  for (const l of B) if (!sa.has(l)) { out.differ++; if (out.ex.length < 10) out.ex.push(`${id} [${s}] twin only: ${l.slice(0, 140)}`); } };
const HB = rd('/tmp/claude-0/rb/twin/harness127.born.jsonl'), HT = rd('/tmp/claude-0/rb/twin/harness127.twin.jsonl');
const SB = rd('/tmp/claude-0/rb/twin/surfaces.born.jsonl'), ST = rd('/tmp/claude-0/rb/twin/surfaces.twin.jsonl');
for (const [id, a] of HB) { out.towns++; const b = HT.get(id); if (a.error || b?.error) { out.errors++; continue; }
  for (const k of ['views', 'shareViews']) for (const tab of new Set([...Object.keys(a[k] || {}), ...Object.keys(b[k] || {})])) cmp(id, `${k}/${tab}`, a[k]?.[tab], b[k]?.[tab]); }
for (const [id, a] of SB) { const b = ST.get(id); for (const k of Object.keys(a)) { if (/Err$|^error$/.test(k)) { out.errors++; continue; } if (['id', 'ms'].includes(k)) continue;
  if (k === 'search') { for (const n of new Set([...Object.keys(a.search || {}), ...Object.keys(b.search || {})])) cmp(id, `search/${n}`, a.search?.[n], b.search?.[n]); } else cmp(id, k, a[k], b[k]); } }
console.log(JSON.stringify(out, null, 1));
