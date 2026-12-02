// READER 128 DELTA: node s10-diff.mjs <line run> <stored run> [tip run] — the chair's 128-S10 class, read off two corpus runs:
// <line run>  = the LINE's records rendered by the LINE (rd.measure on the line: what a saved town printed there);
// <stored run> = the SAME stored records rendered by the TIP (rds.measure: what that saved town prints after the release);
// [tip run]   = (optional) the tip's own newborns on the tip, for the "new form whole" side.
// Per town and page (the owner's page, the session screen, the players' page): every printed line on one side only, folded by
// the town's name, tallied as LINE-ONLY / STORED-ON-TIP-ONLY with an example town. Then every STORED-ON-TIP line is searched for
// a DOUBLED sentence (one sentence printed twice in a line, or two sentences of one line opening with the same five words), and
// for a MIXED line (a sentence the line prints that the tip's newborns never print, beside one the tip's newborns print that the
// line never printed). A census: it changes nothing.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [LINE, STORED, TIP] = process.argv.slice(2);
const load = (dir, f) => { try { return JSON.parse(gunzipSync(readFileSync(`${dir}/t/${f}`)).toString('utf8')); } catch { return null; } };
const pagesOf = (j) => ({ owner: [...j.owner.chrome.map((l) => ['(chrome)', l]), ...Object.entries(j.owner.full).flatMap(([v, ls]) => ls.map((l) => [v, String(l).replace(/^\[acc\] /, '')]))],
  session: (j.session || []).map((l) => ['session', String(l)]),
  players: [...j.player.chrome.map((l) => ['(chrome)', l]), ...Object.entries(j.player.full).flatMap(([v, ls]) => ls.map((l) => [v, String(l).replace(/^\[acc\] /, '')]))] });
const fold = (l, name) => (name ? String(l).split(name).join('{town}') : String(l));
const sentences = (l) => String(l).split(/(?<=[.!?])\s+(?=[A-Z“"])/).map((s) => s.trim()).filter((s) => s.length > 12);
const tally = new Map(); const doubled = []; let towns = 0; let townsMoved = 0;
const files = readdirSync(`${STORED}/t`).filter((x) => x.endsWith('.json.gz')).sort();
// sentence vocabularies for MIXED: the line's printed sentences and the tip newborns' (when a tip run is given)
const lineSent = new Set(); const tipSent = new Set();
const pairs = [];
for (const f of files) {
  const a = load(LINE, f); const b = load(STORED, f); if (!a || !b) continue; towns++;
  const name = String(b.town?.name || '');
  const pa = pagesOf(a); const pb = pagesOf(b);
  let moved = false;
  for (const page of ['owner', 'session', 'players']) {
    const la = pa[page].map(([v, l]) => `${v} :: ${fold(l, name)}`); const lb = pb[page].map(([v, l]) => `${v} :: ${fold(l, name)}`);
    for (const [, l] of pa[page]) for (const s of sentences(fold(l, name))) lineSent.add(s);
    const sa = new Set(la); const sb = new Set(lb);
    const onlyA = la.filter((l) => !sb.has(l)); const onlyB = lb.filter((l) => !sa.has(l));
    if (onlyA.length || onlyB.length) moved = true;
    for (const l of onlyA) { const k = `${page}\tLINE-ONLY\t${l}`; const t = tally.get(k) || { n: 0, ex: f }; t.n++; tally.set(k, t); }
    for (const l of onlyB) { const k = `${page}\tSTORED-ON-TIP-ONLY\t${l}`; const t = tally.get(k) || { n: 0, ex: f }; t.n++; tally.set(k, t); pairs.push([f, page, l]); }
    for (const [v, l] of pb[page]) {
      if (sa.has(`${v} :: ${fold(l, name)}`)) continue; // only a line the line never printed (a doubled sentence the line printed too is the line's own)
      const ss = sentences(fold(l, name)); const seen = new Map();
      for (const s of ss) { const key6 = s.split(/\s+/).slice(0, 5).join(' '); if (seen.has(s)) doubled.push([f, page, v, 'the same sentence twice', fold(l, name)]); else if ([...seen.values()].includes(key6) && key6.split(' ').length >= 5) doubled.push([f, page, v, 'two sentences opening alike', fold(l, name)]); seen.set(s, key6); }
    }
  }
  if (moved) townsMoved++;
}
if (TIP) for (const f of readdirSync(`${TIP}/t`).filter((x) => x.endsWith('.json.gz'))) { const j = load(TIP, f); if (!j) continue; const name = String(j.town?.name || ''); for (const page of Object.values(pagesOf(j))) for (const [, l] of page) for (const s of sentences(fold(l, name))) tipSent.add(s); }
const mixed = TIP ? pairs.filter(([, , l]) => { const ss = sentences(l.split(' :: ').slice(1).join(' :: ')); return ss.some((s) => lineSent.has(s) && !tipSent.has(s)) && ss.some((s) => tipSent.has(s) && !lineSent.has(s)); }) : [];
console.log(JSON.stringify({ towns, townsWithAnyMovedLine: townsMoved, distinctMovedLines: tally.size, doubledLines: doubled.length, mixedLines: TIP ? mixed.length : 'no tip run given' }));
const dedupe = (rows) => { const m = new Map(); for (const r of rows) { const k = r.slice(1).join('\t'); const e = m.get(k) || { n: 0, ex: r[0] }; e.n++; m.set(k, e); } return [...m].sort((x, y) => y[1].n - x[1].n); };
console.log('DOUBLED (stored on the tip):'); for (const [k, e] of dedupe(doubled).slice(0, 30)) console.log(`  ${e.n}\t${e.ex}\t${k.slice(0, 400)}`);
console.log('MIXED (stored on the tip):'); for (const [k, e] of dedupe(mixed).slice(0, 30)) console.log(`  ${e.n}\t${e.ex}\t${k.slice(0, 400)}`);
console.log('MOVED LINES, by count:'); for (const [k, t] of [...tally].sort((x, y) => y[1].n - x[1].n).slice(0, 80)) console.log(`  ${t.n}\t${t.ex}\t${k.slice(0, 360)}`);
