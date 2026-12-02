// READER 127-4: pages and surfaces, mint ON (tip) against mint OFF, per town per surface, as MULTISETS of printed lines with the office
// word folded ("Elder Priestess" -> "Elder Priest"). Any line on one side and not the other (or printed a different number of times)
// is a difference beyond the office word. Also counts, raw, the lines printing each form, and every line naming the holder.
// usage: node cmp4.mjs <dir> <kind: surf|page> <holders.json> <out.json>
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const [D, K, HOLD, OUT] = process.argv.slice(2);
const fold = (s) => String(s).replace(/Elder Priestess/g, 'Elder Priest');
const rd = (t) => new Map(['a', 'b'].flatMap((x) => (existsSync(`${D}/${K}-${t}-${x}.jsonl`) ? readFileSync(`${D}/${K}-${t}-${x}.jsonl`, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [])).map((j) => [j.id, j]));
const A = rd('tip'), B = rd('off');
const holders = new Map(JSON.parse(readFileSync(HOLD, 'utf8')).filter((h) => h.gender === 'female').map((h) => [h.id, h]));
const res = { towns: 0, surfaces: 0, lines: 0, differ: 0, errors: [], ex: [], formLines: { tipPriestess: 0, tipPriest: 0, offPriestess: 0, offPriest: 0 }, herLinesWithMansWord: [], perSurface: {} };
const bag = (arr) => { const m = new Map(); for (const l of arr || []) { const f = fold(l); m.set(f, (m.get(f) || 0) + 1); } return m; };
const flat = (v) => (Array.isArray(v) ? v.flatMap(flat) : v && typeof v === 'object' ? Object.values(v).flatMap(flat) : v == null ? [] : [String(v)]);
function cmp(id, s, a, b) {
  res.surfaces++; const ps = (res.perSurface[s.split('/')[0]] ||= { surfaces: 0, lines: 0, differ: 0 }); ps.surfaces++;
  const la = flat(a), lb = flat(b); res.lines += la.length; ps.lines += la.length;
  for (const l of la) { if (l.includes('Elder Priestess')) res.formLines.tipPriestess++; else if (/Elder Priest\b/.test(l)) res.formLines.tipPriest++; }
  for (const l of lb) { if (l.includes('Elder Priestess')) res.formLines.offPriestess++; else if (/Elder Priest\b/.test(l)) res.formLines.offPriest++; }
  const her = holders.get(id); if (her) for (const l of la) if (l.includes(her.name.split(' ')[0]) && /Elder Priest\b(?!ess)/.test(l)) res.herLinesWithMansWord.push(`${id} [${s}] ${l.slice(0, 160)}`);
  const ba = bag(la), bb = bag(lb);
  for (const [l, n] of ba) if ((bb.get(l) || 0) !== n) { res.differ++; ps.differ++; if (res.ex.length < 20) res.ex.push(`${id} [${s}] tip x${n} off x${bb.get(l) || 0}: ${l.slice(0, 160)}`); }
  for (const [l, n] of bb) if (!ba.has(l)) { res.differ++; ps.differ++; if (res.ex.length < 20) res.ex.push(`${id} [${s}] off only x${n}: ${l.slice(0, 160)}`); }
}
for (const [id, a] of A) {
  const b = B.get(id); res.towns++;
  if (!b) { res.errors.push(`${id}: missing off`); continue; }
  if (a.error || b.error) { res.errors.push(`${id}: ${a.error || ''} | ${b.error || ''}`.slice(0, 300)); continue; }
  for (const k of Object.keys(a)) {
    if (['id', 'ms', 'reps'].includes(k)) continue;
    if (/Err$/.test(k)) { res.errors.push(`${id} ${k}: ${String(a[k]).slice(0, 200)}`); continue; }
    if (K === 'page' && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) { for (const tab of new Set([...Object.keys(a[k] || {}), ...Object.keys(b[k] || {})])) cmp(id, `${k}/${tab}`, a[k]?.[tab], b[k]?.[tab]); }
    else if (k === 'search') { for (const n of new Set([...Object.keys(a.search || {}), ...Object.keys(b.search || {})])) cmp(id, `search/${n}`, a.search?.[n], b.search?.[n]); }
    else cmp(id, k, a[k], b[k]);
  }
  for (const k of Object.keys(b)) if (/Err$/.test(k)) res.errors.push(`${id} off ${k}: ${String(b[k]).slice(0, 200)}`);
}
res.herLinesWithMansWordCount = res.herLinesWithMansWord.length; res.herLinesWithMansWord = res.herLinesWithMansWord.slice(0, 15);
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, surfaces: res.surfaces, lines: res.lines, differ: res.differ, errors: res.errors.length, formLines: res.formLines, herLinesWithMansWord: res.herLinesWithMansWordCount, perSurface: res.perSurface }));
