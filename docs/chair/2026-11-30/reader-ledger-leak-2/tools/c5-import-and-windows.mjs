#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe c5-import-and-windows: THE IMPORT, AND THE TWO MIXED WINDOWS
 * between the owner's step 3 (the site) and step 4 (the migration).
 *
 *   TOWNS=48 node c5-import-and-windows.mjs <out.json>
 *
 * The import takes the SERVER's answer as it comes (`lib/gallery.js :: fetchDossierForImport`
 * runs no `toPublicSafe`), then `lib/importScrub.js :: scrubImportedEditState`.
 *   A  the cure whole (new server, new client): each entry of the importer's copy is
 *      `{ value, originalValue }` = its field; Revert keeps the field; no original anywhere.
 *   B  NEW SERVER, OLD CLIENT (the migration applied before the site, or a tab left open):
 *      master's import keeps the bare entries; master's Revert writes a missing original into
 *      the field (how many fields would be destroyed); master's two readers of an edit record
 *      (`houseBacksOf`, `effectiveCastOf`) on a bare served record (how many towns move).
 *   C  OLD SERVER, NEW CLIENT (the site deployed, the migration not yet): the importer still
 *      receives the whole ledgers (how many originals), and the new client's reader page.
 */
import { writeFileSync } from 'node:fs';
import { CURE, MASTER, TOWNS, tree, load, configSweep, birth, plant, json, sha, ledgerFacts, addInto, overridesOf, readerPage, now } from './lib.mjs';

const out = process.argv[2] || 'c5-import-and-windows.json';
const C = await tree(CURE); const M = await tree(MASTER); const cfg = configSweep(MASTER);
const more = async (root) => ({ I: await load(root, 'src/lib/importScrub.js'), B: await load(root, 'src/domain/dossier/powerSupport.js'), K: await load(root, 'src/domain/crisis/crisisCast.js') });
const CX = await more(CURE); const MX = await more(MASTER);
const LINES = await load(CURE, 'src/domain/userEditLines.js');
const revertAll = (U, rec) => { const x = json(rec); let n = 0; let destroyed = 0; let kept = 0; for (const { entity, path } of [...U.walkUserEdits(x)]) { const before = path.split('.').reduce((r, k) => (r == null ? r : r[k]), entity); U.revertUserEdit(entity, path); const after = path.split('.').reduce((r, k) => (r == null ? r : r[k]), entity); n += 1; if (before !== undefined && after === undefined) destroyed += 1; if (JSON.stringify(after) === JSON.stringify(before)) kept += 1; } return { n, destroyed, kept, rec: x }; };
const castOf = (X, s) => { const st = s.stress; const entries = Array.isArray(st) ? st : st ? [st] : []; return JSON.stringify(entries.map(e => { try { return X.K.effectiveCastOf(s, e); } catch (err) { return `ERR ${err.message.slice(0, 40)}`; } })); };
const backsOf = (X, s) => { try { return JSON.stringify([...X.B.houseBacksOf(s)]); } catch (err) { return `ERR ${err.message.slice(0, 40)}`; } }; // a Map: spread it, or every answer reads '{}'

const R = { probe: 'c5-import-and-windows', at: now(), towns: TOWNS,
  A: { entries: 0, wholeFromField: 0, revertKeptField: 0, revertDestroyed: 0, marksO: 0, unedited: { identity: 0, of: 0 }, dmShareImportEqualsMaster: 0, reshareBare: { entries: 0, bare: 0 } },
  B: { entries: 0, bareKeptByOldImport: 0, revertDestroyed: 0, backsMovedTowns: 0, castMovedTowns: 0, backsControlMoved: 0, castControlMoved: 0 },
  C: { importerOriginalValues: 0, importerMarksO: 0, readerPageMarksO: 0, readerPageOriginalValues: 0 } };
for (let k = 0; k < TOWNS; k += 1) {
  const { rec } = plant(C, birth(C, cfg, k), { route: 'immer' });
  const clean = json(birth(C, cfg, k));
  const servedNew = json(C.P.toPublicSafe(rec));   // = the dossier after 204 (b1: equal on every row)
  const servedOld = json(M.P.toPublicSafe(rec));   // = the dossier on 203 (master's sanitizer = master's client)
  // A
  const imp = CX.I.scrubImportedEditState(servedNew);
  for (const { entity, path, record } of C.U.walkUserEdits(imp)) {
    R.A.entries += 1;
    const field = path.split('.').reduce((r, key) => (r == null ? r : r[key]), entity);
    if (record && 'value' in record && 'originalValue' in record && JSON.stringify(record.value) === JSON.stringify(field) && JSON.stringify(record.originalValue) === JSON.stringify(field)) R.A.wholeFromField += 1;
  }
  const ra = revertAll(C.U, imp); R.A.revertKeptField += ra.kept; R.A.revertDestroyed += ra.destroyed;
  R.A.marksO += ledgerFacts(imp).marksO;
  R.A.unedited.of += 1; const servedClean = json(C.P.toPublicSafe(clean)); if (CX.I.scrubImportedEditState(servedClean) === servedClean) R.A.unedited.identity += 1;
  if (sha(CX.I.scrubImportedEditState(json(C.P.toPublicSafe(rec, { full: true })))) === sha(MX.I.scrubImportedEditState(json(M.P.toPublicSafe(rec, { full: true }))))) R.A.dmShareImportEqualsMaster += 1;
  addInto(R.A.reshareBare, (({ entries, bare }) => ({ entries, bare }))(ledgerFacts(C.P.toPublicSafe(imp))));
  // B: new server, old client
  const impOld = MX.I.scrubImportedEditState(json(servedNew));
  const fb = ledgerFacts(impOld); R.B.entries += fb.entries; R.B.bareKeptByOldImport += fb.bare;
  R.B.revertDestroyed += revertAll(M.U, impOld).destroyed;
  if (backsOf(MX, servedNew) !== backsOf(CX, servedNew)) R.B.backsMovedTowns += 1;
  if (castOf(MX, servedNew) !== castOf(CX, servedNew)) R.B.castMovedTowns += 1;
  if (backsOf(MX, servedOld) !== backsOf(CX, servedNew)) R.B.backsControlMoved += 1; // the cure's reader on the cure's record against master's on master's: must be 0
  if (castOf(MX, servedOld) !== castOf(CX, servedNew)) R.B.castControlMoved += 1;
  // B2: the two readers with VALID lines (a real power for `backs`, a real person for the cast):
  // the junk my plant types names nobody, so both readers answer "no one" either way.
  const rec2 = json(rec);
  const power = ((rec2.powerStructure && rec2.powerStructure.factions) || []).map(f => f && (f.faction || f.name)).filter(Boolean)[0];
  const person = (rec2.npcs || []).find(n => n && n.id);
  if (power) for (const inst of rec2.institutions || []) C.U.applyUserEdit(inst, 'backs', LINES.formatBacksValue([power]), { editedAt: '2026-11-30T10:00:00.000Z' });
  const crises = Array.isArray(rec2.stress) ? rec2.stress : rec2.stress ? [rec2.stress] : [];
  if (person) for (const entry of crises) C.U.applyUserEdit(entry, 'castRoles', CX.K.formatCastRoles([{ role: CX.K.CRISIS_ROLES[0], kind: 'npc', id: person.id }]), { editedAt: '2026-11-30T10:00:00.000Z' });
  const new2 = json(C.P.toPublicSafe(rec2)); const old2 = json(M.P.toPublicSafe(rec2));
  R.B.valid ||= { towns: 0, housesSpokenFor: 0, crises: 0, backsMovedOldClientNewServer: 0, castMovedOldClientNewServer: 0, backsCureEqualsMaster: 0, castCureEqualsMaster: 0, ownerBacksEqual: 0, ownerCastEqual: 0 };
  R.B.valid.towns += 1; R.B.valid.housesSpokenFor += power ? (rec2.institutions || []).length : 0; R.B.valid.crises += person ? crises.length : 0;
  if (backsOf(MX, new2) !== backsOf(CX, new2)) R.B.valid.backsMovedOldClientNewServer += 1;
  if (castOf(MX, new2) !== castOf(CX, new2)) R.B.valid.castMovedOldClientNewServer += 1;
  if (backsOf(MX, old2) === backsOf(CX, new2)) R.B.valid.backsCureEqualsMaster += 1;
  if (castOf(MX, old2) === castOf(CX, new2)) R.B.valid.castCureEqualsMaster += 1;
  if (backsOf(MX, rec2) === backsOf(CX, rec2)) R.B.valid.ownerBacksEqual += 1;
  if (castOf(MX, rec2) === castOf(CX, rec2)) R.B.valid.ownerCastEqual += 1;
  // C: old server, new client
  const impC = CX.I.scrubImportedEditState(json(servedOld));
  const fc = ledgerFacts(impC); R.C.importerOriginalValues += fc.originalValue; R.C.importerMarksO += fc.marksO;
  const page = readerPage(C, { data: servedOld, gallery_member_overrides: overridesOf(C), gallery_share_dm: false });
  const fp = ledgerFacts(page); R.C.readerPageMarksO += fp.marksO; R.C.readerPageOriginalValues += fp.originalValue;
}
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R, null, 1));
