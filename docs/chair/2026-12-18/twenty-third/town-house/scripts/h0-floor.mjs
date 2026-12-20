// TOWN HOUSE 1, measure (H0) (a): THE FLOOR. Run from the repository root:
//   node docs/chair/2026-12-18/twenty-third/town-house/scripts/h0-floor.mjs [out.json]
// It changes no file of the product. It forges each town with the simulator's own entry
// (generateSettlementPipeline) and an onStep watcher that only reads, then forges it AGAIN with the same seed
// while the watcher HOLDS THE ROSTER: from the step after the crisis confirm (the last step before the economy)
// the context's institutions are set to the record's own final roster, and set back to it after every later step
// that changes the roster. Every part that reads the roster is then worked out over the roster as it stands in
// the record, by the simulator's own functions in their own order on their own streams. A part that differs
// between the record and that re-working is a part the floor does not hold.
// READING A (the roster as it stands, from the economy on) and READING B (the forge's own two rosters: until the
// two late passes, the record's roster less the institutions those passes add, which carry `source:
// 'coherence_repair'` or `source: 'faction_boost'`; from those passes on, the record's roster whole).
// A further sample of towns (argument 2, default 0) is run under reading B alone and counted.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();
const imp = (p) => import(resolve(ROOT, p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');

const SPECS = [
  ['thorp', 'plains', 'road'], ['hamlet', 'forest', 'isolated'], ['village', 'hills', 'river'],
  ['village', 'coastal', 'port'], ['town', 'riverside', 'road'], ['town', 'mountain', 'mountain_pass'],
  ['town', 'desert', 'crossroads'], ['city', 'plains', 'crossroads'], ['city', 'coastal', 'port'],
  ['city', 'forest', 'river'], ['metropolis', 'riverside', 'port'], ['metropolis', 'hills', 'road'],
  ['village', 'mountain', 'isolated'], ['town', 'plains', 'port'],
].map(([settType, terrainOverride, tradeRouteAccess], i) => ({
  label: `${settType}/${terrainOverride}/${tradeRouteAccess}`, seed: `amend-m2-${i}`,
  config: { settType, terrainOverride, tradeRouteAccess, culture: 'germanic', monsterThreat: 'moderate' },
}));
// One forged town of each size, by the forge's defaults for the rest.
for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
  SPECS.push({ label: `${size}/forged`, seed: `town-house-h0-${size}`, config: { settType: size } });
}

const ROSTER_STEPS = new Set(['assembleInstitutions', 'subsumptionPass', 'cascadePass', 'isolationPass',
  'factionCorrelationPass', 'coherenceRepairPass', 'assembleSettlement']);
const names = (list) => (Array.isArray(list) ? list.map((i) => i?.name) : []);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const IGNORED = new Set(['simulationTrace']);

const LATE_SOURCES = new Set(['coherence_repair', 'faction_boost']);
const LATE_STEPS = new Set(['factionCorrelationPass', 'coherenceRepairPass']);
/** Forge again with the roster held: `early` until the two late passes, `late` from them on. */
function reworkOf(spec, early, late) {
  let held = null;
  return generateSettlementPipeline(spec.config, null, { seed: spec.seed, customContent: {}, onStep: (name, ctx) => {
    if (name === 'stressConfirmPass') held = early;
    if (LATE_STEPS.has(name)) held = late;
    if (held && ROSTER_STEPS.has(name) && name !== 'assembleSettlement') ctx.institutions = structuredClone(held);
    if (held && name === 'stressConfirmPass') ctx.institutions = structuredClone(held);
  } });
}
const movedParts = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !IGNORED.has(k) && !same(a[k], b[k]));

const rows = [];
for (const spec of SPECS) {
  const seen = {};
  const forge = (onStep) => generateSettlementPipeline(spec.config, null, { seed: spec.seed, customContent: {}, onStep });
  const record = forge((name, ctx) => { seen[name] = names(ctx.institutions); });
  const again = forge(() => {});
  const finalRoster = structuredClone(record.institutions);
  const finalNames = names(finalRoster);
  // THE HELD RE-WORKING, reading A: the roster held from the economy on.
  const rework = reworkOf(spec, finalRoster, finalRoster);
  const early = finalRoster.filter((i) => !LATE_SOURCES.has(i?.source));
  const reworkB = reworkOf(spec, early, finalRoster);
  // Which steps that read the roster saw another roster than the record's final one in the forge.
  const drift = {};
  for (const step of ['generateEconomy', 'generatePower', 'economyReconcilePass', 'structuralValidationPass', 'generatePopulation', 'generateNarratives']) {
    // a step's view is the roster after the step before it; onStep reports after the step, so take the step's own
    const view = seen[step];
    if (!same(view, finalNames)) drift[step] = { added: finalNames.filter((n) => !view.includes(n)), dropped: view.filter((n) => !finalNames.includes(n)) };
  }
  const parts = [...new Set([...Object.keys(record), ...Object.keys(rework)])].filter((k) => !IGNORED.has(k));
  const moved = parts.filter((k) => !same(record[k], rework[k]));
  const fieldsMoved = {};
  for (const k of moved) {
    const a = record[k]; const b = rework[k];
    if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) {
      fieldsMoved[k] = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((f) => !same(a[f], b[f]));
    }
  }
  rows.push({ label: spec.label, seed: spec.seed, reproducible: same(record, again), institutions: finalNames.length,
    duplicateNames: finalNames.filter((n, i) => finalNames.indexOf(n) !== i), drift, moved, fieldsMoved,
    late: finalRoster.filter((i) => LATE_SOURCES.has(i?.source)).map((i) => `${i.name} (${i.source})`),
    movedB: movedParts(record, reworkB) });
}
const sample = Number(process.argv[3] || 0);
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const sampleRows = [];
for (let i = 0; i < sample; i += 1) {
  const spec = { label: `${SIZES[i % 6]}/sample`, seed: `town-house-h0-sample-${i}`, config: { settType: SIZES[i % 6] } };
  const record = generateSettlementPipeline(spec.config, null, { seed: spec.seed, customContent: {} });
  const finalRoster = structuredClone(record.institutions);
  const lateCount = finalRoster.filter((x) => LATE_SOURCES.has(x?.source)).length;
  const movedA = movedParts(record, reworkOf(spec, finalRoster, finalRoster));
  const movedB = movedParts(record, reworkOf(spec, finalRoster.filter((x) => !LATE_SOURCES.has(x?.source)), finalRoster));
  sampleRows.push({ seed: spec.seed, size: SIZES[i % 6], lateCount, movedA, movedB });
}
const out = process.argv[2];
if (out) writeFileSync(out, JSON.stringify({ rows, sampleRows }, null, 2));
for (const r of rows) {
  console.log(`${r.label} (${r.seed}) repro=${r.reproducible} inst=${r.institutions} dup=${JSON.stringify(r.duplicateNames)}`);
  console.log('  drift', JSON.stringify(r.drift));
  console.log('  late', JSON.stringify(r.late));
  console.log('  moved A', JSON.stringify(r.fieldsMoved), JSON.stringify(r.moved.filter((k) => !r.fieldsMoved[k])));
  console.log('  moved B', JSON.stringify(r.movedB));
}
if (sample) {
  const tally = (key) => { const t = {}; for (const r of sampleRows) for (const k of r[key]) t[k] = (t[k] || 0) + 1; return t; };
  console.log(`SAMPLE of ${sample} towns: with a late institution ${sampleRows.filter((r) => r.lateCount).length}; `
    + `a part moved under A in ${sampleRows.filter((r) => r.movedA.length).length}, under B in ${sampleRows.filter((r) => r.movedB.length).length}`);
  console.log('  parts under A', JSON.stringify(tally('movedA')));
  console.log('  parts under B', JSON.stringify(tally('movedB')));
}
