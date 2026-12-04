// READER CLOSE (6): the client's public reader (toPublicSafe) and the SQL sanitizer (final chain) on the
// same towns: born (unedited) and edited (records48.json), compared leaf for leaf; tie roles counted by end.
// node parity.mjs <N born> <records.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { loadTree } from './births.mjs';
import { bootChain } from './chain2.mjs';

const [NB, RECS, OUT] = process.argv.slice(2);
const T = await loadTree('/home/user/settlement-engine');
const { db, fails } = await bootChain('/home/user/settlement-engine/supabase/migrations');
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const J = (v) => JSON.stringify(canon(v));
function leafDiff(a, b, p = '', out = []) {
  if (J(a) === J(b)) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) leafDiff(a[k], b[k], Array.isArray(a) ? `${p}[]` : (p ? `${p}.${k}` : k), out);
    return out;
  }
  out.push({ path: p, client: a === undefined ? '∅' : JSON.stringify(a).slice(0, 90), server: b === undefined ? '∅' : JSON.stringify(b).slice(0, 90) });
  return out;
}
function tieRoles(pub, src) {
  const people = new Map((src.npcs || []).filter((n) => n && n.id).map((n) => [n.id, n]));
  const c = { ties: 0, role1: 0, role2: 0, fromVeiled: 0, toVeiled: 0, role1OnVeiled: 0, role2OnVeiled: 0, role1NotParty: 0, role2NotParty: 0 };
  const veiled = (id) => { const n = people.get(id); const inst = n && n.institution; return !!(inst && typeof inst === 'object' && ['house', 'power'].includes(inst.kind) && (inst.key || inst.name) && inst.veiled !== false); };
  const servedRole = new Map((pub.npcs || []).filter((n) => n && n.id).map((n) => [n.id, n.role]));
  for (const t of pub.relationships || []) {
    if (!t || typeof t !== 'object') continue;
    c.ties++;
    if ('npc1Role' in t) { c.role1++; if (veiled(t.from)) c.role1OnVeiled++; if (t.npc1Role !== servedRole.get(t.from)) c.role1NotParty++; }
    if ('npc2Role' in t) { c.role2++; if (veiled(t.to)) c.role2OnVeiled++; if (t.npc2Role !== servedRole.get(t.to)) c.role2NotParty++; }
    if (veiled(t.from)) c.fromVeiled++;
    if (veiled(t.to)) c.toVeiled++;
  }
  return c;
}
const sum = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = (a[k] || 0) + v; return a; };
const towns = [];
const types = ['village', 'town', 'city', 'metropolis'];
for (let k = 0; k < Number(NB); k++) {
  const extra = { settType: types[k % 4] };
  if (k % 4 === 1) extra.stressTypes = ['infiltrated'];
  towns.push({ label: `born rc-p-${k}`, rec: T.birth(`rc-p-${k}`, extra) });
}
for (const r of JSON.parse(readFileSync(RECS, 'utf8')).records) towns.push({ label: `edited ${r.seed}`, rec: r.record });
const res = { chainFails: fails.length, towns: towns.length, equal: 0, differ: 0, diffPaths: {}, examples: [], ties: { client: {}, server: {} } };
for (const { label, rec } of towns) {
  const client = JSON.parse(JSON.stringify(T.ps.toPublicSafe(rec)));
  const server = (await db.query('select public._gallery_sanitize_public_json($1::jsonb) j', [JSON.stringify(rec)])).rows[0].j;
  sum(res.ties.client, tieRoles(client, rec));
  sum(res.ties.server, tieRoles(server, rec));
  const d = leafDiff(client, server);
  if (!d.length) { res.equal++; continue; }
  res.differ++;
  for (const x of d) {
    const key = x.path.replace(/\[\]/g, '[]');
    res.diffPaths[key] = (res.diffPaths[key] || 0) + 1;
    if (res.examples.length < 25) res.examples.push({ town: label, ...x });
  }
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, equal: res.equal, differ: res.differ, ties: res.ties, diffPaths: res.diffPaths }, null, 1));
