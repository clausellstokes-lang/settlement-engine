#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe a1-channels: every CLIENT channel a non-owner is served from,
 * master against the cure, in one process, on my own births, the marked plant by three roads.
 *
 *   TOWNS=96 node a1-channels.mjs <out.json>
 *
 * A mark ⟦O…⟧ in a served document is an original a reader can read. Counted per channel:
 * ledger entries, entries that are bare, `originalValue` / `editedAt` / `value` keys, marks
 * inside a ledger and OUTSIDE any ledger, the typed words inside a ledger, `_authored` with
 * no ledger. And: the owner's record made by each tree's own edit module (sha), every edit
 * reverted by each tree's own Revert (sha), `full: true` and the DM share (sha), an unedited
 * town on each channel (sha), the births themselves (sha, 7a).
 */
import { writeFileSync } from 'node:fs';
import {
  CURE, MASTER, TOWNS, tree, configSweep, birth, seedOf, plant, ledgerFacts, addInto, markHomes, json, sha,
  overridesOf, readerPage, readerPageMatchesTree, resolverMatchesTree, keyCount, now,
} from './lib.mjs';

const out = process.argv[2] || 'a1-channels.json';
const C = await tree(CURE);
const M = await tree(MASTER);
const cfg = configSweep(MASTER);
const ROUTES = ['immer', 'saved', 'shared'];
const R = {
  probe: 'a1-channels', at: now(), towns: TOWNS, cure: CURE, master: MASTER,
  resolverMatches: { cure: resolverMatchesTree(CURE), master: resolverMatchesTree(MASTER) },
  readerPageMatches: { cure: readerPageMatchesTree(CURE), master: readerPageMatchesTree(MASTER) },
  birthsEqual: 0, tiers: {}, plants: 0, plantsWithGeneratedWords: 0,
  routesSameBytes: { immerEqualsSaved: 0 },
  channels: {}, markHomes: {}, ownerRecordEqual: {}, ownerRevertEqual: {}, fullEqual: {}, shareDmEqual: {},
  unedited: { toPublicSafe: 0, snapshot: 0, perMemberReveal: 0, full: 0, shareDm: 0, freshShareAtRest: 0, freshShareAtRestDiffer: [] },
  secretKeys: {},
};
const tally = (route, side, channel, doc) => {
  addInto(((R.channels[route] ||= {})[side] ||= {})[channel] ||= {}, ledgerFacts(doc));
  if (side === 'cure') markHomes(doc, ((R.markHomes[route] ||= {})[channel] ||= {}));
  const key = `${route}/${side}/${channel}`;
  R.secretKeys[key] = (R.secretKeys[key] || 0) + keyCount(doc, 'secret');
};

for (let k = 0; k < TOWNS; k += 1) {
  const bornM = birth(M, cfg, k);
  const clean = json(bornM);
  if (sha(clean) === sha(json(birth(C, cfg, k)))) R.birthsEqual += 1;
  R.tiers[clean.tier] = (R.tiers[clean.tier] || 0) + 1;

  // An unedited town, byte for byte, master against the cure.
  const allClean = Object.fromEntries((clean.npcs || []).map(n => [C.P.galleryMemberKey(n), { revealDm: true }]));
  const same = (f) => sha(f(M)) === sha(f(C));
  if (same(T => T.P.toPublicSafe(clean))) R.unedited.toPublicSafe += 1;
  if (same(T => T.V.galleryPayloadFor(clean, {}))) R.unedited.snapshot += 1;
  if (same(T => T.P.toPublicSafe(clean, { memberOverrides: allClean }))) R.unedited.perMemberReveal += 1;
  if (same(T => T.P.toPublicSafe(clean, { full: true }))) R.unedited.full += 1;
  if (same(T => T.V.galleryPayloadFor(clean, { shareDm: true }))) R.unedited.shareDm += 1;
  if (same(T => T.V.projectShareVeil(T.V.galleryPayloadFor(clean, {}), overridesOf(T)))) R.unedited.freshShareAtRest += 1;
  else R.unedited.freshShareAtRestDiffer.push(seedOf(k));

  const bytes = {};
  for (const route of ROUTES) {
    // Each tree's own edit module makes the owner's record (the births are the same object shape).
    const pm = plant(M, birth(M, cfg, k), { route });
    const pc = plant(C, birth(C, cfg, k), { route });
    const rec = pc.rec;
    bytes[route] = sha(rec);
    if (route === 'immer') {
      R.plants += pc.plants.length;
      R.plantsWithGeneratedWords += pc.plants.filter(p => p.original != null && p.original !== '').length;
    }
    (R.ownerRecordEqual[route] ||= { equal: 0 }).equal += sha(rec) === sha(pm.rec) ? 1 : 0;
    const revertAll = (r, U) => { const x = json(r); for (const { entity, path } of [...U.walkUserEdits(x)]) U.revertUserEdit(entity, path); return x; };
    (R.ownerRevertEqual[route] ||= { equal: 0 }).equal += sha(revertAll(rec, C.U)) === sha(revertAll(pm.rec, M.U)) ? 1 : 0;
    (R.fullEqual[route] ||= { equal: 0 }).equal += sha(M.P.toPublicSafe(rec, { full: true })) === sha(C.P.toPublicSafe(rec, { full: true })) ? 1 : 0;
    (R.shareDmEqual[route] ||= { equal: 0 }).equal += sha(M.V.galleryPayloadFor(rec, { shareDm: true })) === sha(C.V.galleryPayloadFor(rec, { shareDm: true })) ? 1 : 0;

    const all = Object.fromEntries((rec.npcs || []).map(n => [C.P.galleryMemberKey(n), { revealDm: true }]));
    // What MASTER's client stored before the cure (a public frozen copy; a DM-wide one).
    const storedPublicByMaster = overridesOf(M, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: M.V.galleryPayloadFor(rec, {}) });
    const storedDmWideByMaster = overridesOf(M, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: M.V.galleryPayloadFor(rec, { shareDm: true }) });
    for (const [side, T] of [['master', M], ['cure', C]]) {
      const pub = T.V.galleryPayloadFor(rec, {});
      tally(route, side, '1 toPublicSafe (anon result, preview, player screens)', T.P.toPublicSafe(rec));
      tally(route, side, '2 galleryPayloadFor (the copy a snapshot share stores)', pub);
      tally(route, side, '3 fresh share, the veil at rest (reader page, live row)', readerPage(T, { data: T.P.toPublicSafe(rec), gallery_member_overrides: overridesOf(T), gallery_share_dm: false }));
      tally(route, side, '4 every person revealed per member (toPublicSafe)', T.P.toPublicSafe(rec, { memberOverrides: all }));
      tally(route, side, '5 party link / pre-veil share (unmarked overrides)', readerPage(T, { data: T.P.toPublicSafe(rec), gallery_member_overrides: {}, gallery_share_dm: false }));
      tally(route, side, '6 reader page of a snapshot share this client froze', readerPage(T, { data: T.P.toPublicSafe(rec), gallery_member_overrides: overridesOf(T, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: pub }), gallery_share_dm: false }));
      tally(route, side, '7 reader page of a PUBLIC copy stored by MASTER before the cure', readerPage(T, { data: T.P.toPublicSafe(rec), gallery_member_overrides: storedPublicByMaster, gallery_share_dm: false }));
      tally(route, side, '8 reader page of a DM-WIDE copy stored by master, the switch now off', readerPage(T, { data: T.P.toPublicSafe(rec), gallery_member_overrides: storedDmWideByMaster, gallery_share_dm: false }));
      tally(route, side, '9 the held DM-wide copy as the details save sends it (clamp, switch off)', T.V.clampHeldSnapshot ? T.V.clampHeldSnapshot(storedDmWideByMaster, false) : storedDmWideByMaster);
      tally(route, side, 'A owner record', rec);
      tally(route, side, 'B full: true', T.P.toPublicSafe(rec, { full: true }));
    }
  }
  if (bytes.immer === bytes.saved) R.routesSameBytes.immerEqualsSaved += 1;
  if ((k + 1) % 16 === 0) console.error(`${k + 1}/${TOWNS}`);
}
writeFileSync(out, JSON.stringify(R, null, 1));
const row = (o) => `${String(o.entries).padStart(6)} ${String(o.bare).padStart(6)} ${String(o.originalValue).padStart(6)} ${String(o.editedAt).padStart(6)} ${String(o.value).padStart(6)} ${String(o.marksOInLedger).padStart(7)} ${String(o.marksOOutside).padStart(7)} ${String(o.typedInLedger).padStart(6)}`;
console.log(JSON.stringify({ towns: R.towns, tiers: R.tiers, birthsEqual: R.birthsEqual, plants: R.plants, withWords: R.plantsWithGeneratedWords, resolver: R.resolverMatches, readerPage: R.readerPageMatches, immerEqualsSaved: R.routesSameBytes.immerEqualsSaved }));
for (const route of ROUTES) {
  console.log(`\nROUTE ${route}: owner record equal ${R.ownerRecordEqual[route].equal}/${TOWNS}, revert equal ${R.ownerRevertEqual[route].equal}/${TOWNS}, full ${R.fullEqual[route].equal}/${TOWNS}, shareDm ${R.shareDmEqual[route].equal}/${TOWNS}`);
  console.log(`${'channel'.padEnd(78)} side   entries   bare  origV editAt  value O-inLed O-outside T-inLed`);
  for (const ch of Object.keys(R.channels[route].cure)) for (const side of ['master', 'cure']) console.log(`${ch.padEnd(78)} ${side.padEnd(6)} ${row(R.channels[route][side][ch])}`);
}
console.log('\nunedited byte-equal master=cure:', JSON.stringify(R.unedited));
console.log('mark homes left on the cure (route immer):', JSON.stringify(Object.fromEntries(Object.entries(R.markHomes.immer).filter(([ch]) => !/^[AB] /.test(ch)).map(([ch, h]) => [ch.slice(0, 2), h]))));
