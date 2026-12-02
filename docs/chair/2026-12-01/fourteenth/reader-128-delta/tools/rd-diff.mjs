// READER 128: node rd-diff.mjs <base run dir> <tip run dir> <out.json>
// Town by town (rd.measure.jsx's per-town gz), base against tip:
//   - the RECORD: every leaf of the stamped town that differs, each ATTRIBUTED: U1 (the old leaf, with U1's fourteen
//     rewrites applied, IS the new leaf), U4 (a card's presentation row, or a leaf that differs only by the swap of that
//     town's old presentation texts for its new ones), else OTHER;
//   - the PAGES (owner, session, players): per view, the multiset of lines removed and added, each removed line PAIRED with
//     an added one by the same U1 / U4 rule; on the players' page a Foundations row whose only change is the social-trust
//     band is U2; whatever is left unpaired is OTHER, and is printed whole.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [A, B, OUT] = process.argv.slice(2);
// U1's rewrites, exactly as the diff of 08bbea4e7..0ec4cf5fe writes them (src/data/stressTypes.js, crisisHooks.js, historyData.js,
// safetyProfile.js, the DS-POW-6 leaf). Applied to an OLD leaf in order; a leaf they turn into the NEW leaf is U1's.
const U1 = [
  [' The players arrive as this decision is being forced.', ''],
  [' The players can intervene in how this plays out.', ''],
  ['someone the players will recognise', 'someone everyone here knows'],
  [" The players can't avoid taking a side.", ''],
  [" The players know something that could help identify them, or they are the only people who don't have a motive.", ''],
  [' The players can notice if they pay attention.', ''],
  ['have each approached the players for support', 'are each gathering support'],
  [', and the players have already met them', ''],
  ['Someone approached the party seeking legitimate authority to settle a dispute.', 'Someone is looking for a legitimate authority to settle a dispute.'],
  ['A guild merchant hired the party, then asked for something the guild forbids;', 'A guild merchant is paying outsiders for something the guild forbids;'],
  ['; every one of them is a thread the party can pull.', '.'],
];
const u1 = (s) => { let t = s; for (const [a, b] of U1) t = t.split(a).join(b); return t; };
const load = (dir, f) => JSON.parse(gunzipSync(readFileSync(`${dir}/t/${f}`)).toString('utf8'));
function flat(v, p = '', out = new Map()) {
  if (v && typeof v === 'object') {
    const ks = Object.keys(v);
    if (!ks.length) out.set(p, Array.isArray(v) ? '[]' : '{}');
    for (const k of ks) flat(v[k], p ? `${p}.${k}` : k, out);
  } else out.set(p, v);
  return out;
}
const PRES = /^npcs\.(\d+)\.presentation\.(impression|disposition|behaviour)$/;
const files = readdirSync(`${A}/t`).filter((f) => f.endsWith('.json.gz'));
const res = { towns: 0, missing: 0, moved: { born: 0, town: 0, owner: 0, session: 0, player: 0, gradesPlayers: 0, gradesOwner: 0 },
  byCorpus: {}, leaves: { U1: 0, U4: 0, OTHER: 0 }, lines: { U1: 0, U4: 0, U2: 0, QUOTE: 0, OTHER: 0 }, other: [], quotes: [], u4Towns: [], u1Towns: [], u2Towns: [], playerMovedNotU2: [] };
const bump = (c, k) => { const s = (res.byCorpus[c] ??= { n: 0, born: 0, town: 0, owner: 0, session: 0, player: 0, gPlayers: 0, gOwner: 0 }); s[k]++; };
for (const f of files) {
  if (!existsSync(`${B}/t/${f}`)) { res.missing++; continue; }
  const a = load(A, f); const b = load(B, f); res.towns++;
  const key = `${a.summary.corpus}:${a.summary.seed}`; const c = a.summary.corpus; bump(c, 'n');
  // ── the record ──
  const swaps = [];
  if (a.summary.born !== b.summary.born) { res.moved.born++; bump(c, 'born'); }
  if (a.summary.town !== b.summary.town) {
    res.moved.town++; bump(c, 'town');
    const fa = flat(a.town); const fb = flat(b.town);
    const paths = new Set([...fa.keys(), ...fb.keys()]);
    const diffs = [];
    for (const p of paths) { const x = fa.get(p); const y = fb.get(p); if (x !== y) diffs.push([p, x, y]); }
    for (const [p, x, y] of diffs) { const m = PRES.exec(p); if (m && typeof x === 'string' && typeof y === 'string') swaps.push([x, y]); }
    let sawU1 = false; let sawU4 = false;
    for (const [p, x, y] of diffs) {
      let why = 'OTHER';
      if (PRES.test(p)) why = 'U4';
      else if (typeof x === 'string' && typeof y === 'string' && u1(x) === y) why = 'U1';
      else if (typeof x === 'string' && typeof y === 'string') { let t = x; for (const [o, n] of swaps) t = t.split(o).join(n); if (t === y) why = 'U4'; else if (u1(t) === y) why = 'U1+U4'; }
      if (why === 'U1+U4') { res.leaves.U1++; res.leaves.U4++; sawU1 = sawU4 = true; continue; }
      res.leaves[why]++;
      if (why === 'U1') sawU1 = true; if (why === 'U4') sawU4 = true;
      if (why === 'OTHER') res.other.push({ town: key, where: 'record', path: p, base: x, tip: y });
    }
    if (sawU1) res.u1Towns.push(key); if (sawU4) res.u4Towns.push(key);
  }
  // ── the pages ──
  const gp = JSON.stringify(a.summary.grades.players) !== JSON.stringify(b.summary.grades.players);
  if (gp) { res.moved.gradesPlayers++; bump(c, 'gPlayers'); res.u2Towns.push(key); }
  if (JSON.stringify(a.summary.grades.owner) !== JSON.stringify(b.summary.grades.owner)) { res.moved.gradesOwner++; bump(c, 'gOwner'); }
  for (const [page, h] of [['owner', 'hOwner'], ['session', 'hSession'], ['player', 'hPlayer']]) {
    if (a.summary[h] === b.summary[h]) continue;
    res.moved[page]++; bump(c, page);
    const views = page === 'session' ? { session: [a.session, b.session] }
      : Object.fromEntries([...new Set([...Object.keys(a[page].full), ...Object.keys(b[page].full), '(chrome)'])].map((v) => [v, v === '(chrome)' ? [a[page].chrome, b[page].chrome] : [a[page].full[v] || [], b[page].full[v] || []]]));
    let unexplained = 0;
    for (const [v, [la, lb]] of Object.entries(views)) {
      const cnt = new Map(); for (const l of la) cnt.set(l, (cnt.get(l) || 0) + 1); for (const l of lb) cnt.set(l, (cnt.get(l) || 0) - 1);
      const gone = []; const came = [];
      for (const [l, n] of cnt) { for (let i = 0; i < n; i++) gone.push(l); for (let i = 0; i < -n; i++) came.push(l); }
      const left = came.slice();
      for (const g of gone) {
        let why = null; let idx = -1;
        idx = left.indexOf(u1(g)); if (idx >= 0) why = 'U1';
        if (why === null) {
          // U4: the old line with ONE of the town's re-dealt rows swapped in (a line held twice on the base may go to two
          // different rows), else all of them chained, each with and without U1's rewrites
          const cands = [...swaps.map(([o, n]) => g.split(o).join(n)), swaps.reduce((t, [o, n]) => t.split(o).join(n), g), [...swaps].reverse().reduce((t, [o, n]) => t.split(o).join(n), g)].filter((t) => t !== g);
          for (const t of cands) { idx = left.indexOf(t); if (idx < 0) idx = left.indexOf(u1(t)); if (idx >= 0) { why = 'U4'; break; } }
        }
        // a townsperson's quote, or the line naming its speaker, in a town whose RECORD moved: the quote plan re-planned
        if (why === null && swaps.length && (/^“.*”$/.test(g) || /^[^“”]{3,80}, (the|a|an) [^“”]{2,80}$/.test(g))) {
          idx = left.findIndex((l) => (/^“.*”$/.test(g) ? /^“.*”$/.test(l) : /^[^“”]{3,80}, (the|a|an) [^“”]{2,80}$/.test(l)));
          if (idx >= 0) why = 'QUOTE';
        }
        if (why === null && page === 'player' && /^Social trust/.test(g)) { idx = left.findIndex((l) => /^Social trust/.test(l)); if (idx >= 0) why = 'U2'; }
        if (why !== null) { if (why === 'QUOTE') res.quotes.push({ town: key, where: `${page}:${v}`, gone: g, came: left[idx] }); left.splice(idx, 1); res.lines[why]++; continue; }
        res.lines.OTHER++; unexplained++; res.other.push({ town: key, where: `${page}:${v}`, gone: g });
      }
      for (const l of left) { res.lines.OTHER++; unexplained++; res.other.push({ town: key, where: `${page}:${v}`, came: l }); }
    }
    if (page === 'player' && !gp && !swaps.length) res.playerMovedNotU2.push(key);
  }
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, missing: res.missing, moved: res.moved, byCorpus: res.byCorpus, leaves: res.leaves, lines: res.lines, otherCount: res.other.length, quoteCount: res.quotes.length, quoteTowns: [...new Set(res.quotes.map((q) => q.town))].length, u1Towns: res.u1Towns.length, u4Towns: res.u4Towns.length, u2Towns: res.u2Towns.length, playerMovedNotU2: res.playerMovedNotU2.length }, null, 1));
