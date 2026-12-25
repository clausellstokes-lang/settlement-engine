// CONFLICT PEOPLE, proof (a) and (b), step 1: the births, written one a line to a file OUTSIDE the checkout.
//   node docs/chair/2026-12-25/conflict-people/proof/dump.mjs <out.jsonl> <shard> <of>      (three shards side by side take a few minutes)
// 40 quiet births a size and 20 a size under one chosen crisis, each with the record a reader is served at rest.
// `choice` is filled only where a probe is set (see STATE.md): the pair of people each conflict was chosen by, at the moment of the choice.
import fs from 'node:fs';
import { birth, L, server, TIERS } from './h.mjs';
const [, , out, shardArg, ofArg] = process.argv;
const shard = Number(shardArg), of = Number(ofArg);
let playersRecordAtRest = null;
try { ({ playersRecordAtRest } = await L('src/domain/display/playersRecordAtRest.js')); } catch { /* none */ }
const CRISES = ['under_siege', 'occupied', 'famine', 'succession_void', 'insurgency', 'plague_onset'];
const slim = (s) => s && ({
  name: s.name, tier: s.tier, _seed: s._seed,
  npcs: (s.npcs || []).map((c) => (c && typeof c === 'object' ? { id: c.id, name: c.name, ousted: c.ousted, memberships: c.memberships, institution: c.institution && { kind: c.institution.kind, key: c.institution.key, veiled: c.institution.veiled } } : c)),
  relationships: (s.relationships || []).map((t) => ({ id: t.id, from: t.from, to: t.to, type: t.type, archetypeKey: t.archetypeKey, typeName: t.typeName, covert: t.covert })),
  conflicts: s.conflicts, psConflicts: s.powerStructure?.conflicts, factions: (s.powerStructure?.factions || []).map((f) => ({ faction: f.faction, hidden: f.hidden })),
});
let calls = [];
globalThis.__probe = (x) => calls.push(x);
const jobs = [];
for (const size of TIERS) { for (let i = 0; i < 40; i += 1) jobs.push([size, `proof-${size}-${i}`, []]); for (let i = 0; i < 20; i += 1) jobs.push([size, `proof-crisis-${size}-${i}`, [CRISES[i % CRISES.length]]]); }
const fd = fs.openSync(out, 'w');
jobs.forEach(([size, seed, crises], k) => {
  if (k % of !== shard) return;
  calls = [];
  let s;
  try { s = birth(seed, size, crises); } catch (e) { fs.writeSync(fd, JSON.stringify({ size, seed, crises, error: String(e.message).slice(0, 200) }) + '\n'); return; }
  const served = playersRecordAtRest ? JSON.parse(JSON.stringify(playersRecordAtRest(s))) : null;
  fs.writeSync(fd, JSON.stringify({ size, seed, crises, record: slim(s), served: slim(served), choice: calls[0] || null, probes: calls.length }) + '\n');
});
fs.closeSync(fd);
await server.close();
