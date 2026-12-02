// PAGE-TRUTH 128 (PAGE-TRUTH 2): node pt-cmp.mjs <base run dir> <unit run dir>. A READER of two pt-run.sh outputs.
// cmp.mjs <base dir> <unit dir>: per corpus, towns moved (born, town, owner, session, player, grades), party lines, dealing repeats
import { readFileSync, readdirSync } from 'node:fs';
const load = (d) => { const m = new Map(); for (const f of readdirSync(d).filter((x) => /^pt\.\d+\.jsonl$/.test(x))) for (const l of readFileSync(`${d}/${f}`, 'utf8').split('\n').filter(Boolean)) { const j = JSON.parse(l); m.set(`${j.corpus}:${j.seed}`, j); } return m; };
const [A, B] = [load(process.argv[2]), load(process.argv[3])];
const rep = (j) => { const d = (j.dealing || []).filter(Boolean); return d.length !== new Set(d).size; };
const st = {};
for (const [k, a] of A) {
  const b = B.get(k); const c = a.corpus; const s = (st[c] ??= { n: 0, missing: 0, born: 0, town: 0, owner: 0, session: 0, player: 0, gPlayers: 0, gOwner: 0, partyOwnerA: 0, partyOwnerB: 0, partySessA: 0, partySessB: 0, partyPlayerA: 0, partyPlayerB: 0, repA: 0, repB: 0 });
  s.n++; if (!b) { s.missing++; continue; }
  if (a.born !== b.born) s.born++; if (a.town !== b.town) s.town++;
  for (const p of ['owner', 'session', 'player']) if (a[p]?.h !== b[p]?.h) s[p]++;
  if (JSON.stringify(a.grades?.players) !== JSON.stringify(b.grades?.players)) s.gPlayers++;
  if (JSON.stringify(a.grades?.owner) !== JSON.stringify(b.grades?.owner)) s.gOwner++;
  if (a.owner?.party?.length) s.partyOwnerA++; if (b.owner?.party?.length) s.partyOwnerB++;
  if (a.session?.party?.length) s.partySessA++; if (b.session?.party?.length) s.partySessB++;
  if (a.player?.party?.length) s.partyPlayerA++; if (b.player?.party?.length) s.partyPlayerB++;
  if (rep(a)) s.repA++; if (rep(b)) s.repB++;
}
console.log(JSON.stringify(st, null, 1));
