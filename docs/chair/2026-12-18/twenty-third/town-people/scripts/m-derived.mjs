// TOWN PEOPLE 2, the measure 5d: run from the repository root: node docs/chair/2026-12-18/twenty-third/town-people/scripts/m-derived.mjs
// Each function of the simulator that works a part out from the people, asked again before (the floor) and after each change.
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { forgeTowns } = await imp('tests/domain/townEdit/townEditTowns.js');
const { applyTownChange } = await imp('src/domain/townEdit/door.js');
const { withHallCapture } = await imp('src/generators/narrativeGenerator.js');
const { settleSeatHolderToRecord } = await imp('src/generators/power/factionStanding.js');
const { settleArcaneToPractitioners } = await imp('src/generators/power/claimStanding.js');
const { withConflictRelations } = await imp('src/generators/factionDynamics.js');
const { generateConflicts } = await imp('src/generators/power/conflicts.js');
const { buildGenerationCoherenceReceipt } = await imp('src/generators/generationCoherence.js');
const { createPRNG } = await imp('src/kernel/prng.js');
const { setActiveRng, clearActiveRng } = await imp('src/kernel/rngContext.js');
const J = (v) => JSON.stringify(v ?? null);
const gov = (ps) => (ps?.factions || []).filter((f) => f.isGoverning).map((f) => f.captureState ?? null);
const checks = {
  'hall capture (criminalCaptureState, governing captureState, factionRelationships)': (s) => { const ps = withHallCapture({ ...s }, s.npcs, { rederive: true }); return J([ps.criminalCaptureState, gov(ps), ps.factionRelationships]) !== J([s.powerStructure?.criminalCaptureState, gov(s.powerStructure), s.powerStructure?.factionRelationships]); },
  'quarrel relations (withConflictRelations)': (s) => J(withConflictRelations(s.powerStructure, s.conflicts).factionRelationships) !== J(s.powerStructure?.factionRelationships),
  'seat holder lines (settleSeatHolderToRecord)': (s) => { const c = structuredClone(s); settleSeatHolderToRecord(c); return J(c.powerStructure) !== J(s.powerStructure); },
  'arcane advisory lines (settleArcaneToPractitioners)': (s) => { const c = structuredClone(s); settleArcaneToPractitioners(c.powerStructure.factions, c); return J(c.powerStructure) !== J(s.powerStructure); },
  'conflicts (generateConflicts, its own stream; approximate)': (s) => { const prev = setActiveRng(createPRNG(String(s._seed)).fork('assembleSettlement').fork('faction-conflicts')); try { return J(generateConflicts(s.powerStructure.factions, s.relationships, s.config, s.institutions, s.npcs, s.defenseProfile)) !== J(s.conflicts); } finally { clearActiveRng(prev); } },
  'receipt findings (buildGenerationCoherenceReceipt)': (s) => { const f = (r) => J([(r?.checks || []).map((x) => [x.id, x.status, (x.findings || []).map((y) => [y.path, y.evidence ?? y.detail])]), (r?.judgments || []).map?.((x) => [x.id || x.key, x.status]) ?? r?.judgments]); return f(buildGenerationCoherenceReceipt(s, { seed: s._seed })) !== f(s.generationCoherenceReceipt); },
};
const rows = Object.fromEntries(Object.keys(checks).map((k) => [k, { floorTowns: 0, remove: 0, removeFloor: 0, add: 0, addFloor: 0 }]));
const ask = (k, s) => { try { return checks[k](s); } catch (e) { return 'throw:' + e.message.slice(0, 60); } };
const throws = {};
for (const t of forgeTowns()) {
  const s = t.settlement;
  const floor = Object.fromEntries(Object.keys(checks).map((k) => [k, ask(k, s)]));
  for (const k of Object.keys(checks)) { if (typeof floor[k] === 'string') throws[k] = floor[k]; if (floor[k] === true) rows[k].floorTowns++; }
  const changes = [...s.npcs.map((p) => ['remove', { kind: 'remove-person', id: p.id }]), ['add', { kind: 'add-person', role: 'the fishmonger', institution: null }]];
  for (const [what, ch] of changes) {
    const after = applyTownChange({ id: 'x', settlement: s }, ch).town.settlement;
    for (const k of Object.keys(checks)) { const d = ask(k, after); if (typeof d === 'string') { throws[k] = d; continue; } if (d) { rows[k][what]++; if (floor[k] === true) rows[k][what + 'Floor']++; } }
  }
}
console.log('| part | towns already differing at birth (of 14) | removals differing (of 492) | of which on a town already differing | adds differing (of 14) | of which already |');
console.log('|---|---|---|---|---|---|');
for (const [k, r] of Object.entries(rows)) console.log(`| ${k} | ${r.floorTowns} | ${r.remove} | ${r.removeFloor} | ${r.add} | ${r.addFloor} |`);
console.log('THROWS', throws);
