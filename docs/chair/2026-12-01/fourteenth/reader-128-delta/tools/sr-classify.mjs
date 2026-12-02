// READER 128 DELTA: node sr-classify.mjs <line run> <stored run> — EVERY printed line that differs between a line-born record
// rendered by the LINE (rd.measure) and the SAME stored record opened by a tip (rds.measure), per town and page (owner, session,
// players), folded by the town's name, CLASSED by the causes named at ab01c1481 (D14):
//   U2: a players' Summary/Foundations grade row ("Social trust…"), derived at view;
//   DSPOW6: an owner's Systems/Power line equal to the line's less "; every one of them is a thread the party can pull." ;
//   OCCUPIED: an owner's line holding the occupation hook ("A resistance cell needs outside help");
//   UNEXPLAINED: anything else (listed whole). Also: any line holding the collaborator sentence twice (DOUBLED). A census.
import { readFileSync, readdirSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const [LINE, STORED] = process.argv.slice(2);
const load = (dir, f) => { try { return JSON.parse(gunzipSync(readFileSync(`${dir}/t/${f}`)).toString('utf8')); } catch { return null; } };
const pagesOf = (j) => ({ owner: [...j.owner.chrome.map((l) => ['(chrome)', l]), ...Object.entries(j.owner.full).flatMap(([v, ls]) => ls.map((l) => [v, String(l).replace(/^\[acc\] /, '')]))],
  session: (j.session || []).map((l) => ['session', String(l)]),
  players: [...j.player.chrome.map((l) => ['(chrome)', l]), ...Object.entries(j.player.full).flatMap(([v, ls]) => ls.map((l) => [v, String(l).replace(/^\[acc\] /, '')]))] });
const fold = (l, name) => (name ? String(l).split(name).join('{town}') : String(l));
const CLAUSE = '; every one of them is a thread the party can pull.';
const LEAD = "The occupation's local collaborators include ";
const cls = { U2: new Set(), DSPOW6: new Set(), OCCUPIED: new Set(), UNEXPLAINED: new Set() }; const lines = { U2: 0, DSPOW6: 0, OCCUPIED: 0, UNEXPLAINED: 0 };
const unexplained = []; const doubled = []; let towns = 0; let moved = 0;
for (const f of readdirSync(`${STORED}/t`).filter((x) => x.endsWith('.json.gz')).sort()) {
  const a = load(LINE, f); const b = load(STORED, f); if (!a || !b) continue; towns++;
  const name = String(b.town?.name || ''); const pa = pagesOf(a); const pb = pagesOf(b); let m = false;
  for (const page of ['owner', 'session', 'players']) {
    const la = pa[page].map(([v, l]) => `${v} :: ${fold(l, name)}`); const lb = pb[page].map(([v, l]) => `${v} :: ${fold(l, name)}`);
    const sa = new Set(la); const sb = new Set(lb);
    const onlyA = la.filter((l) => !sb.has(l)); const onlyB = lb.filter((l) => !sa.has(l));
    for (const l of lb) if (l.split(LEAD).length - 1 > 1) doubled.push(`${f}\t${page}\t${l}`);
    if (onlyA.length || onlyB.length) m = true;
    for (const [side, list, other] of [['LINE-ONLY', onlyA, onlyB], ['STORED-ONLY', onlyB, onlyA]]) for (const l of list) {
      let c = 'UNEXPLAINED';
      if (page === 'players' && /^Summary\/Foundations :: Social trust/.test(l)) c = 'U2';
      else if (page === 'owner' && /^Systems\/Power :: /.test(l) && (side === 'LINE-ONLY' ? other.includes(l.split(CLAUSE).join('.').replace('..', '.')) || other.some((o) => l.replace(CLAUSE, '.') === o) : other.some((o) => o.replace(CLAUSE, '.') === l))) c = 'DSPOW6';
      else if (page === 'owner' && /A resistance cell needs outside help/.test(l)) c = 'OCCUPIED';
      cls[c].add(f); lines[c]++;
      if (c === 'UNEXPLAINED') unexplained.push(`${f}\t${page}\t${side}\t${l.slice(0, 400)}`);
    }
  }
  if (m) moved++;
}
console.log(JSON.stringify({ towns, townsWithAnyMovedLine: moved, linesByClass: lines, townsByClass: Object.fromEntries(Object.entries(cls).map(([k, v]) => [k, v.size])), doubled: doubled.length }));
for (const d of doubled.slice(0, 20)) console.log(`DOUBLED\t${d.slice(0, 400)}`);
for (const u of unexplained.slice(0, 60)) console.log(`UNEXPLAINED\t${u}`);
