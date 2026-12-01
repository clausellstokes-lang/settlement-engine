// READER 128: node rd-u4.mjs <tree root (for the pools)> <base run dir> <tip run dir> — U4 on the corpus, base against tip:
//   - on the RECORD: towns holding a "How they deal" line twice, by the line's source (a coherence-overlay row,
//     NPC_PRESENTATION_MODES; a trait-pair line, data/people/dealingLines.js; else a title row or other);
//   - on the PAGES: towns whose owner's page (World/NPCs) or players' page prints the same "How they deal" line twice
//     (the run keeps every printed line with its multiplicity);
//   - the moved births: every town whose born record moved, and whether it held a repeat on the base.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [root, A, B] = process.argv.slice(2);
const { NPC_PRESENTATION_MODES } = await import(`${root}/src/data/npcData.js`);
const { DEALING_POOL_OF_FIRST_LINE } = await import(`${root}/src/data/people/dealingLines.js`);
const OVERLAY = new Set(Object.values(NPC_PRESENTATION_MODES).flat().map((p) => p.behaviour.trim()));
const TRAIT = new Set([...DEALING_POOL_OF_FIRST_LINE.values()].flat().map((l) => l.trim()));
const srcOf = (l) => (OVERLAY.has(l) ? 'overlay' : TRAIT.has(l) ? 'trait' : 'title/other');
const load = (d, f) => JSON.parse(gunzipSync(readFileSync(`${d}/t/${f}`)).toString('utf8'));
const recRepeats = (j) => { const c = new Map(); for (const l of j.summary.dealing) if (typeof l === 'string') c.set(l.trim(), (c.get(l.trim()) || 0) + 1); return [...c].filter(([, n]) => n > 1).map(([l, n]) => ({ l, n, src: srcOf(l) })); };
const pageRepeats = (lines) => { const c = new Map(); for (const x of lines) { const m = /^How they deal (.*)$/.exec(x); if (m) c.set(m[1].trim(), (c.get(m[1].trim()) || 0) + 1); } return [...c].filter(([, n]) => n > 1).length; };
const out = {};
for (const [tag, dir] of [['base', A], ['tip', B]]) {
  const s = { towns: 0, recTowns: { C: 0, V: 0 }, bySource: { overlay: 0, trait: 0, 'title/other': 0 }, ownerPageTowns: 0, playerPageTowns: 0, pageNotRecord: [], playersNotOwner: [] };
  for (const f of readdirSync(`${dir}/t`).filter((x) => x.endsWith('.json.gz'))) {
    const j = load(dir, f); s.towns++;
    const r = recRepeats(j);
    if (r.length) s.recTowns[j.summary.corpus]++;
    for (const x of r) s.bySource[x.src]++;
    if (pageRepeats(j.owner.full['World/NPCs'] || [])) s.ownerPageTowns++;
    if (pageRepeats(Object.values(j.player.full).flat())) s.playerPageTowns++;
    // ONE LINE ON EVERY SURFACE: the owner's page prints exactly the record's lines (as a multiset), the players' page the owner's
    const ms = (a) => JSON.stringify([...a].sort());
    const own = (j.owner.full['World/NPCs'] || []).filter((l) => /^How they deal /.test(l)).map((l) => l.slice(14).trim());
    const ply = Object.values(j.player.full).flat().filter((l) => /^How they deal /.test(l)).map((l) => l.slice(14).trim());
    const rec = j.summary.dealing.filter((l) => typeof l === 'string' && l.trim()).map((l) => l.trim());
    if (ms(own) !== ms(rec)) s.pageNotRecord.push(`${j.summary.corpus}:${j.summary.seed}`);
    if (ms(ply) !== ms(own)) s.playersNotOwner.push(`${j.summary.corpus}:${j.summary.seed}`);
  }
  out[tag] = s;
}
// moved births and their base repeats
let moved = 0; let movedWithRepeat = 0; const movedNoRepeat = [];
for (const f of readdirSync(`${A}/t`).filter((x) => x.endsWith('.json.gz'))) {
  if (!existsSync(`${B}/t/${f}`)) continue;
  const a = load(A, f); const b = load(B, f);
  if (a.summary.born === b.summary.born) continue;
  // a birth U1 moved and U4 did not is counted apart: its dealing lines are equal on both trees
  const dealingMoved = JSON.stringify(a.summary.dealing) !== JSON.stringify(b.summary.dealing);
  if (!dealingMoved) continue;
  moved++;
  if (recRepeats(a).length) movedWithRepeat++; else movedNoRepeat.push(`${a.summary.corpus}:${a.summary.seed}`);
}
out.dealingMovedBirths = { moved, movedWithRepeat, movedNoRepeat };
console.log(JSON.stringify(out, null, 1));
