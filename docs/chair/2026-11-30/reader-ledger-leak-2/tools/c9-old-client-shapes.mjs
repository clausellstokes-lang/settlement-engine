#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe c9-old-client-shapes: THE CHAIR's QUESTION OF 13:13.
 * "Is there a small change to 204's BARE edit record that lets the OLD client print the DM's
 * line and not wipe on Revert, WITHOUT serving any original or date?"
 *
 *   TOWNS=24 node c9-old-client-shapes.mjs <out.json>
 *
 * The cure's served record (b1: = the function's answer after 204), with every edit record
 * re-shaped as the server would write it, three ways:
 *   S0  {}                                        as built
 *   S1  { value: <the served field> }             the chair's example
 *   S2  { value: <field>, originalValue: <field> }  the cure's own import shape, made by the server
 * and read by BOTH clients (master's = the old one; the cure's = the new one), with VALID
 * lines typed by a DM (a real power backing every house; a real person cast in every crisis):
 *   the two readers of an edit record (`houseBacksOf`, `effectiveCastOf`) against the right
 *   answer (master's reader on master's record); the import, then Revert on every entry (fields
 *   destroyed); and what the shape puts on the wire (marked originals; dates; the two keys).
 */
import { writeFileSync } from 'node:fs';
import { CURE, MASTER, TOWNS, tree, load, configSweep, birth, plant, json, ledgerFacts, now } from './lib.mjs';

const out = process.argv[2] || 'c9-old-client-shapes.json';
const C = await tree(CURE); const M = await tree(MASTER); const cfg = configSweep(MASTER);
const more = async (root) => ({ I: await load(root, 'src/lib/importScrub.js'), B: await load(root, 'src/domain/dossier/powerSupport.js'), K: await load(root, 'src/domain/crisis/crisisCast.js') });
const CX = await more(CURE); const MX = await more(MASTER);
const LINES = await load(CURE, 'src/domain/userEditLines.js');
const at = (o, p) => p.split('.').reduce((r, k) => (r == null ? r : r[k]), o);
const castOf = (X, s) => { const st = s.stress; const entries = Array.isArray(st) ? st : st ? [st] : []; return JSON.stringify(entries.map(e => { try { return X.K.effectiveCastOf(s, e); } catch (err) { return `ERR ${err.message.slice(0, 40)}`; } })); };
const backsOf = (X, s) => { try { return JSON.stringify([...X.B.houseBacksOf(s)]); } catch (err) { return `ERR ${err.message.slice(0, 40)}`; } };
const revertAll = (U, rec) => { const x = json(rec); let destroyed = 0; let kept = 0; for (const { entity, path } of [...U.walkUserEdits(x)]) { const before = at(entity, path); U.revertUserEdit(entity, path); const after = at(entity, path); if (before !== undefined && after === undefined) destroyed += 1; else kept += 1; } return { destroyed, kept }; };
const SHAPES = { 'S0 {} (as built)': () => ({}), 'S1 { value }': (f) => ({ value: f }), 'S2 { value, originalValue } = the field': (f) => ({ value: f, originalValue: f }) };
const reshape = (rec, make) => { const x = json(rec); for (const { entity, path } of [...C.U.walkUserEdits(x)]) entity._userEdits[path] = make(json(at(entity, path) ?? null)); return x; };
const R = { probe: 'c9-old-client-shapes', at: now(), towns: TOWNS, shapes: {} };
for (const label of Object.keys(SHAPES)) R.shapes[label] = { entries: 0, wire: { markedOriginals: 0, editedAt: 0, originalValueKeys: 0, valueKeys: 0, bytes: 0 }, oldClient: { backsRightTowns: 0, castRightTowns: 0, importRevertDestroyed: 0, importRevertKept: 0 }, newClient: { backsRightTowns: 0, castRightTowns: 0, importRevertDestroyed: 0, importRevertKept: 0, pageEntriesBareAfterItsOwnProjection: 0, pageEntries: 0 }, towns: 0 };
for (let k = 0; k < TOWNS; k += 1) {
  const { rec } = plant(C, birth(C, cfg, k), { route: 'immer' });
  const power = ((rec.powerStructure && rec.powerStructure.factions) || []).map(f => f && (f.faction || f.name)).filter(Boolean)[0];
  const person = (rec.npcs || []).find(n => n && n.id);
  if (power) for (const inst of rec.institutions || []) C.U.applyUserEdit(inst, 'backs', LINES.formatBacksValue([power]), { editedAt: '2026-11-30T10:00:00.000Z' });
  const crises = Array.isArray(rec.stress) ? rec.stress : rec.stress ? [rec.stress] : [];
  if (person) for (const entry of crises) C.U.applyUserEdit(entry, 'castRoles', CX.K.formatCastRoles([{ role: CX.K.CRISIS_ROLES[0], kind: 'npc', id: person.id }]), { editedAt: '2026-11-30T10:00:00.000Z' });
  const servedNew = json(C.P.toPublicSafe(rec)); const servedOld = json(M.P.toPublicSafe(rec));
  const rightBacks = backsOf(MX, servedOld); const rightCast = castOf(MX, servedOld);
  for (const [label, make] of Object.entries(SHAPES)) {
    const o = R.shapes[label]; o.towns += 1;
    const wire = reshape(servedNew, make);
    const f = ledgerFacts(wire); o.entries += f.entries; o.wire.markedOriginals += f.marksO; o.wire.editedAt += f.editedAt; o.wire.originalValueKeys += f.originalValue; o.wire.valueKeys += (JSON.stringify(wire).match(/"value":/g) || []).length; o.wire.bytes += JSON.stringify(wire).length;
    if (backsOf(MX, wire) === rightBacks) o.oldClient.backsRightTowns += 1;
    if (castOf(MX, wire) === rightCast) o.oldClient.castRightTowns += 1;
    const ro = revertAll(M.U, MX.I.scrubImportedEditState(json(wire))); o.oldClient.importRevertDestroyed += ro.destroyed; o.oldClient.importRevertKept += ro.kept;
    if (backsOf(CX, wire) === rightBacks) o.newClient.backsRightTowns += 1;
    if (castOf(CX, wire) === rightCast) o.newClient.castRightTowns += 1;
    const rn = revertAll(C.U, CX.I.scrubImportedEditState(json(wire))); o.newClient.importRevertDestroyed += rn.destroyed; o.newClient.importRevertKept += rn.kept;
    const page = ledgerFacts(C.P.toPublicSafe(json(wire))); o.newClient.pageEntries += page.entries; o.newClient.pageEntriesBareAfterItsOwnProjection += page.bare;
  }
}
writeFileSync(out, JSON.stringify(R, null, 1));
for (const [label, o] of Object.entries(R.shapes)) console.log(`${label}\n   wire: ${JSON.stringify(o.wire)} entries ${o.entries}\n   OLD client: ${JSON.stringify(o.oldClient)} of ${o.towns} towns\n   NEW client: ${JSON.stringify(o.newClient)}`);
