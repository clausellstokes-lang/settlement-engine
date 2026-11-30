#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe a3-legacy: TRUE LEGACY SAVES (the records production holds from
 * older generators), through master's projection, the cure's, and the cure's SQL.
 *
 *   OLD=<tree>,<tree>,… TOWNS=24 node a3-legacy.mjs <out.json>
 *
 * Each OLD tree is a detached scratch worktree of a HISTORICAL commit of master (the gallery
 * opened with migration 008 on 2026-05-17); its own `generateSettlementPipeline` births the
 * towns, so the record has the shape that generator wrote and a row stored then still has.
 * Asked of each legacy record:
 *   (1) its shape: do people, roster copies and ties carry ids; is there a roster under
 *       `powerStructure.factions[].members`; what are `defenseProfile.institutions`, `stress`
 *       and `stressors`;
 *   (2) UNEDITED: is it served by the cure byte for byte as master serves it? where it is not,
 *       which paths moved (a role withheld from a reader's page is a LOSS on an old town);
 *   (3) EDITED by today's store road (the marked plant): originals left on the cure's
 *       channels, and where;
 *   (4) the cure's SQL sanitizer against the cure's client, whole document.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CURE, MASTER, TOWNS, tree, load, configSweep, seedOf, indexOf, plant, json, canon, sha, leaves, ledgerFacts, addInto, markHomes, overridesOf, readerPage, now } from './lib.mjs';
import { chain, migrationFiles } from './sqlkit.mjs';

const out = process.argv[2] || 'a3-legacy.json';
const OLD = (process.env.OLD || '').split(',').filter(Boolean);
const C = await tree(CURE);
const M = await tree(MASTER);
const cfg = configSweep(MASTER);
const { db } = await chain(MASTER, { through: 203, extraFiles: [join(CURE, 'supabase', 'migrations', migrationFiles(CURE).find(f => f.startsWith('204')))] });
const sql = async (doc) => (await db.query('select public._gallery_sanitize_public_json($1::jsonb) as j', [JSON.stringify(doc)])).rows[0].j;
const gen = (p) => p.replace(/\[\d+\]/g, '[]');

const R = { probe: 'a3-legacy', at: now(), towns: TOWNS, trees: {} };
for (const root of OLD) {
  const name = root.split('wt-old-').pop();
  const T = { births: 0, birthErrors: {}, shape: {}, unedited: { equal: 0, of: 0, moved: {}, examples: [] }, edited: { towns: 0, plants: 0, channels: {}, markHomes: {} }, sqlEqualsClient: { unedited: 0, edited: 0, of: 0 }, clientThrows: {} };
  let G;
  try { G = await load(root, 'src/generators/generateSettlementPipeline.js'); } catch (e) { T.loadError = e.message.slice(0, 200); R.trees[name] = T; continue; }
  const count = (key, n = 1) => { T.shape[key] = (T.shape[key] || 0) + n; };
  for (let k = 0; k < TOWNS; k += 1) {
    let born;
    try { born = G.generateSettlementPipeline({ ...cfg(indexOf(k)) }, null, { seed: seedOf(k), customContent: {} }); } catch (e) { const m = e.message.slice(0, 80); T.birthErrors[m] = (T.birthErrors[m] || 0) + 1; continue; }
    if (!born || typeof born !== 'object') { T.birthErrors['no record'] = (T.birthErrors['no record'] || 0) + 1; continue; }
    const clean = json(born);
    T.births += 1;
    // (1) the shape
    const people = Array.isArray(clean.npcs) ? clean.npcs : [];
    count('people', people.length); count('people without an id', people.filter(p => !p || !p.id).length);
    const members = (Array.isArray(clean.factions) ? clean.factions : []).flatMap(f => (f && Array.isArray(f.members) ? f.members : []));
    count('roster copies (factions[].members[])', members.length); count('roster copies without an id', members.filter(m => !m || !m.id).length);
    const ids = new Set(people.map(p => p && p.id).filter(Boolean));
    count('roster copies whose id is no person\'s', members.filter(m => m && m.id && !ids.has(m.id)).length);
    const deep = ((clean.powerStructure && Array.isArray(clean.powerStructure.factions)) ? clean.powerStructure.factions : []).flatMap(f => (f && Array.isArray(f.members) ? f.members : []));
    count('ROSTER UNDER powerStructure.factions[].members', deep.length);
    const ties = Array.isArray(clean.relationships) ? clean.relationships : [];
    count('ties', ties.length); count('ties without npc1Id or npc2Id', ties.filter(t => !t || !t.npc1Id || !t.npc2Id).length);
    count('ties with a party role', ties.filter(t => t && (t.npc1Role || t.npc2Role)).length);
    const di = clean.defenseProfile && clean.defenseProfile.institutions;
    count(`defenseProfile.institutions is ${Array.isArray(di) ? 'a LIST' : di === undefined ? 'absent' : typeof di}`);
    if (di && typeof di === 'object' && !Array.isArray(di)) for (const [b, rows] of Object.entries(di)) if (!Array.isArray(rows)) count(`defence bucket ${b} is ${typeof rows}`);
    count(`stress is ${Array.isArray(clean.stress) ? 'a list' : typeof clean.stress}`); count(`stressors is ${Array.isArray(clean.stressors) ? 'a list' : typeof clean.stressors}`);
    count(`schemaVersion ${clean.schemaVersion}`);
    // (2) unedited, byte for byte
    T.unedited.of += 1;
    let pm; let pc;
    try { pm = json(M.P.toPublicSafe(clean)); pc = json(C.P.toPublicSafe(clean)); } catch (e) { T.clientThrows[e.message.slice(0, 60)] = (T.clientThrows[e.message.slice(0, 60)] || 0) + 1; continue; }
    if (canon(pm) === canon(pc)) T.unedited.equal += 1; else {
      const a = new Map(leaves(pm, { indexed: true })); const b = new Map(leaves(pc, { indexed: true }));
      for (const [p, v] of a) if (!b.has(p)) { T.unedited.moved[`withheld by the cure: ${gen(p)}`] = (T.unedited.moved[`withheld by the cure: ${gen(p)}`] || 0) + 1; if (T.unedited.examples.length < 5) T.unedited.examples.push(`${seedOf(k)} ${p} = ${v.slice(0, 50)}`); } else if (b.get(p) !== v) T.unedited.moved[`changed by the cure: ${gen(p)}`] = (T.unedited.moved[`changed by the cure: ${gen(p)}`] || 0) + 1;
      for (const p of b.keys()) if (!a.has(p)) T.unedited.moved[`added by the cure: ${gen(p)}`] = (T.unedited.moved[`added by the cure: ${gen(p)}`] || 0) + 1;
    }
    T.sqlEqualsClient.of += 1;
    if (canon(await sql(clean)) === canon(pc)) T.sqlEqualsClient.unedited += 1;
    // (3) edited by today's store road
    let rec;
    try { const p = plant(C, G.generateSettlementPipeline({ ...cfg(indexOf(k)) }, null, { seed: seedOf(k), customContent: {} }), { route: 'immer' }); rec = p.rec; T.edited.plants += p.plants.length; } catch (e) { T.clientThrows[`plant: ${e.message.slice(0, 50)}`] = (T.clientThrows[`plant: ${e.message.slice(0, 50)}`] || 0) + 1; continue; }
    T.edited.towns += 1;
    const all = Object.fromEntries((rec.npcs || []).filter(Boolean).map(n => [C.P.galleryMemberKey(n), { revealDm: true }]));
    for (const [side, X] of [['master', M], ['cure', C]]) {
      const docs = {
        '1 toPublicSafe': X.P.toPublicSafe(rec),
        '3 reader page at rest': readerPage(X, { data: X.P.toPublicSafe(rec), gallery_member_overrides: overridesOf(X), gallery_share_dm: false }),
        '4 every person revealed': X.P.toPublicSafe(rec, { memberOverrides: all }),
      };
      for (const [ch, doc] of Object.entries(docs)) { addInto(((T.edited.channels[ch] ||= {})[side] ||= {}), ledgerFacts(doc)); if (side === 'cure') markHomes(doc, (T.edited.markHomes[ch] ||= {})); }
    }
    if (canon(await sql(rec)) === canon(json(C.P.toPublicSafe(rec)))) T.sqlEqualsClient.edited += 1;
    const s = ledgerFacts(await sql(rec));
    addInto((T.edited.channels['SQL sanitizer (204)'] ||= { cure: {} }).cure, s);
  }
  R.trees[name] = T;
  console.error(`${name}: ${T.births} births`);
}
writeFileSync(out, JSON.stringify(R, null, 1));
for (const [name, T] of Object.entries(R.trees)) {
  console.log(`\n===== generator at ${name}: births ${T.births}${T.loadError ? ` LOAD ERROR ${T.loadError}` : ''} ${JSON.stringify(T.birthErrors)}`);
  console.log('shape:', JSON.stringify(T.shape));
  console.log(`UNEDITED, the cure = master byte for byte: ${T.unedited.equal} of ${T.unedited.of}`, JSON.stringify(T.unedited.moved), JSON.stringify(T.unedited.examples.slice(0, 3)));
  for (const [ch, sides] of Object.entries(T.edited.channels)) for (const [side, f] of Object.entries(sides)) console.log(`   ${ch.padEnd(28)} ${side.padEnd(6)} entries ${f.entries} bare ${f.bare} originalValue ${f.originalValue} editedAt ${f.editedAt} marks in ledgers ${f.marksOInLedger} OUTSIDE ${f.marksOOutside}`);
  console.log('   mark homes left on the cure:', JSON.stringify(T.edited.markHomes));
  console.log(`SQL = client: unedited ${T.sqlEqualsClient.unedited}, edited ${T.sqlEqualsClient.edited}, of ${T.sqlEqualsClient.of}; client throws ${JSON.stringify(T.clientThrows)}`);
}
await db.close();
