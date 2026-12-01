// 127-33: the pages and surfaces of every woman holder's town on the new tip (stored base word, printed by the door) against
// 61c58ed56's own output on its births (the minted word stored, printed as stored): EXACT, no folding; and every line that prints
// the man's office word "Elder Priest" (each of these towns holds ONE holder of the office: her)
import { readFileSync } from 'node:fs';
const [OLDH, OLDS, NEWH, NEWS] = process.argv.slice(2);
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((j) => [j.id, j]));
const MAN = /\bElder Priest\b(?!ess)/;
const out = { towns: 0, surfaces: 0, lines: 0, differ: 0, errors: 0, manLines: 0, herLines: 0, ex: [], man: [] };
const cmp = (id, s, a, b) => { out.surfaces++; const A = a || [], B = b || []; out.lines += B.length;
  for (const l of B) { if (MAN.test(l)) { out.manLines++; if (out.man.length < 12) out.man.push(`${id} [${s}] ${l.slice(0, 160)}`); } if (/Elder Priestess/.test(l)) out.herLines++; }
  const sa = new Set(A), sb = new Set(B); for (const l of A) if (!sb.has(l)) { out.differ++; if (out.ex.length < 12) out.ex.push(`${id} [${s}] old only: ${l.slice(0, 160)}`); }
  for (const l of B) if (!sa.has(l)) { out.differ++; if (out.ex.length < 12) out.ex.push(`${id} [${s}] new only: ${l.slice(0, 160)}`); } };
const HA = rd(OLDH), HB = rd(NEWH), SA = rd(OLDS), SB = rd(NEWS);
for (const [id, b] of HB) { out.towns++; const a = HA.get(id); if (!a || a.error || b.error) { out.errors++; out.ex.push(`${id} error ${b.error || 'no old'}`.slice(0, 200)); continue; }
  for (const k of ['views', 'shareViews']) for (const tab of new Set([...Object.keys(a[k] || {}), ...Object.keys(b[k] || {})])) cmp(id, `${k}/${tab}`, a[k]?.[tab], b[k]?.[tab]); }
for (const [id, b] of SB) { const a = SA.get(id) || {}; for (const k of Object.keys(b)) { if (/Err$|^error$/.test(k)) { out.errors++; out.ex.push(`${id} ${k}: ${String(b[k]).slice(0, 160)}`); continue; } if (['id', 'ms'].includes(k)) continue;
  if (k === 'search') { for (const n of new Set([...Object.keys(a.search || {}), ...Object.keys(b.search || {})])) cmp(id, `search/${n}`, a.search?.[n], b.search?.[n]); } else cmp(id, k, a[k], b[k]); } }
console.log(JSON.stringify(out, null, 1));
