// READER 128 DELTA: node you-printed.mjs <tree root> <run dir> — which POOLS the printed second-person lines come from.
// Every span of the walker's three trees that holds a second-person word (the walker's SECOND_PERSON_RE, its span reading)
// becomes a matcher: its literal text with each `${…}` / `{…}` slot read as "any text", at least 24 literal characters.
// Every printed line of the owner's page, the session screen and the players' page (rd.measure's `t/*.json.gz`) that holds a
// second-person word is matched against them; a line's pools are the pools of the spans it holds. Counted by TOWN (a pool
// once a town a page). The walker's three NAMED pools are marked. A census: it changes nothing.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join, relative } from 'node:path';
const [ROOT, RUN] = process.argv.slice(2);
const TREES = ['src/data', 'src/generators', 'src/domain'];
const SP = /\b(?:you|your|yours|yourself|yourselves)\b/i;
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
const NAMED = (k) => k.startsWith('src/data/narrativeData.js :: ARRIVAL_SCENES') || k.startsWith('src/data/arrivalProse.js') || k.startsWith('src/data/dossierStateProse/');
const TAG = (k) => (k.startsWith('src/data/dossierStateProse/') ? 'part(visitor rows)' : NAMED(k) ? 'named' : 'NOT');
const matchers = [];
for (const tree of TREES) {
  for (const file of walk(join(ROOT, tree))) {
    const rel = relative(ROOT, file).replace(/\\/g, '/');
    let inBlock = false; let exp = '(module top)';
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      const m = /^export\s+(?:const|function|let|default)\s*([A-Za-z0-9_$]*)/.exec(line); if (m) exp = m[1] || 'default';
      const t = line.trim();
      if (inBlock) { if (t.includes('*/')) inBlock = false; continue; }
      if (t.startsWith('/*')) { if (!t.includes('*/')) inBlock = true; continue; }
      if (t.startsWith('*') || t.startsWith('//')) continue;
      for (const raw of spansOf(line)) {
        if (!SP.test(raw)) continue;
        const s = raw.replace(/\\'/g, "'").replace(/\\"/g, '"');
        const parts = s.split(/\$\{[^}]*\}|\{[A-Za-z_]+\}/);
        if (parts.join('').replace(/\s+/g, '').length < 24) continue;
        const re = new RegExp(parts.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.+?'));
        matchers.push({ pool: `${rel} :: ${exp}`, re });
      }
    }
  }
}
const towns = new Map(); // pool -> { owner:Set, players:Set, session:Set, ex }
let nTowns = 0; let unmatched = new Map();
for (const f of readdirSync(join(RUN, 't')).filter((x) => x.endsWith('.json.gz'))) {
  let j; try { j = JSON.parse(gunzipSync(readFileSync(join(RUN, 't', f))).toString('utf8')); } catch { continue; } nTowns++;
  const key = `${j.summary.corpus}:${j.summary.seed}`;
  const pages = { owner: [...j.owner.chrome, ...Object.values(j.owner.full).flat()], session: j.session, players: [...j.player.chrome, ...Object.values(j.player.full).flat()] };
  for (const [page, lines] of Object.entries(pages)) {
    for (const l0 of lines) {
      const l = String(l0).replace(/^\[acc\] /, '');
      if (!SP.test(l)) continue;
      const hit = matchers.filter((m) => m.re.test(l));
      if (!hit.length) { const u = unmatched.get(l.slice(0, 120)) || { n: 0, page }; u.n++; unmatched.set(l.slice(0, 120), u); continue; }
      for (const pool of new Set(hit.map((h) => h.pool))) {
        const r = towns.get(pool) || { owner: new Set(), players: new Set(), session: new Set(), ex: l.slice(0, 160) }; r[page].add(key); towns.set(pool, r);
      }
    }
  }
}
console.log(`towns read ${nTowns}; matchers ${matchers.length}`);
console.log('NAMED\towner towns\tplayers towns\tsession towns\tpool\texample');
for (const [pool, r] of [...towns].sort((a, b) => b[1].owner.size + b[1].players.size - a[1].owner.size - a[1].players.size)) {
  console.log(`${TAG(pool)}\t${r.owner.size}\t${r.players.size}\t${r.session.size}\t${pool}\t${r.ex}`);
}
const all = (pred) => { const s = new Set(); for (const [pool, r] of towns) if (pred(pool)) for (const k of [...r.owner, ...r.players]) s.add(k); return s.size; };
console.log(`towns printing a line of a NAMED pool: ${all(NAMED)}; of a pool NOT named: ${all((p) => !NAMED(p))}`);
console.log(`unmatched second-person printed lines (first 25 by count):`);
for (const [l, u] of [...unmatched].sort((a, b) => b[1].n - a[1].n).slice(0, 25)) console.log(`  ${u.n}\t${u.page}\t${l}`);
