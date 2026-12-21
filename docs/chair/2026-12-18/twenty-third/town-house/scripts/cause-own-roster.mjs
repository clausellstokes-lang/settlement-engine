// TOWN HOUSE 2: the cause on a town that, worked over its own roster in its stored order, does not come back as its
// record (the chair's word of 23:12 UTC, point (2)). A measure, not a gate. For each town it runs the forge once with
// a watcher that keeps each step's context, then the working of houseWorking.js :: workTown over the record's own
// roster with the same watcher beside the working's own holds, and prints the first step after which a key of the
// context differs (the pinned people and ties and the name aside), with the keys, and the settings that differ.
// Run: node docs/chair/2026-12-18/twenty-third/town-house/scripts/cause-own-roster.mjs [first] [count] [sample]
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { workTown, WORKED_PARTS, sameJson } = await imp('src/domain/townEdit/houseWorking.js');
const { TOWN_SPECS } = await imp('tests/domain/townEdit/townEditTowns.js');
const SKIP = new Set(['npcs', 'relationships', 'name', '_traceClock', 'simulationTrace', 'config', 'effectiveConfig']);
// the settings the record stores differ from the request by design (the forge writes what it worked out into them);
// they are compared apart, as `settings differing`
const snap = (ctx) => { const o = {}; for (const [k, v] of Object.entries(ctx)) if (!k.startsWith('__') && !SKIP.has(k)) { try { o[k] = JSON.stringify(v); } catch { o[k] = '?'; } } return o; };
/** The keys the working sets back from the record (its holds): a difference there is the hold, not a cause. */
const HELD = new Set(['stress', 'institutions', 'isolationSupport', 'generationRepairs', 'nearbyResources', 'nearbyResourcesNative', 'nearbyResourcesDepleted', 'nearbyResourcesNativeDepleted', 'nearbyResourcesCustom', 'nearbyResourceDefinitions', 'nearbyResourceDefinitionsDepleted']);
HELD.add('_subsumed'); // a scratch key read by the trace alone (stepMetadata.js)
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];

function measure(config, seed) {
  const forged = [];
  const s = generateSettlementPipeline(config, null, { seed, customContent: {}, onStep: (name, ctx) => forged.push([name, snap(ctx)]) });
  const own = workTown(s, s.institutions);
  const parts = WORKED_PARTS.filter((k) => !sameJson(own[k], s[k]));
  if (!parts.length) return { parts };
  // the same working again, its steps kept: wrap the run by a second watcher through the pipeline's own option
  const worked = [];
  const orig = generateSettlementPipeline;
  const opts = { seed: s._seed, customContent: {}, pins: { npcs: s.npcs, relationships: s.relationships, name: s.name } };
  // reproduce workTown's holds by running workTown with a spy on onStep: workTown builds its own options, so the
  // steps are read by re-running the forge with the same holds here
  const config2 = structuredClone(s.config);
  const receipt = s.generationCoherenceReceipt || {};
  const LAND = [['nearbyResources', 'nearbyResources'], ['nearbyResourcesNative', 'nearbyResources'], ['nearbyResourcesDepleted', 'nearbyResourcesDepleted'], ['nearbyResourcesNativeDepleted', 'nearbyResourcesNativeDepleted'], ['nearbyResourcesCustom', 'nearbyResourcesCustom'], ['nearbyResourceDefinitions', 'nearbyResourceDefinitions'], ['nearbyResourceDefinitionsDepleted', 'nearbyResourceDefinitionsDepleted']];
  const ROSTER = ['assembleInstitutions', 'subsumptionPass', 'cascadePass', 'isolationPass', 'factionCorrelationPass', 'coherenceRepairPass'];
  const CRISIS = ['resolveStress', 'isolationPass', 'stressConfirmPass'];
  opts.onStep = (name, ctx) => {
    if (name === 'resolveResources') for (const [k, f] of LAND) if (config2[f] !== undefined) ctx[k] = structuredClone(config2[f]);
    if (CRISIS.includes(name) && s.stress !== undefined) ctx.stress = structuredClone(s.stress);
    if (name === 'isolationPass' || name === 'coherenceRepairPass') { if (s.isolationSupport !== undefined) ctx.isolationSupport = structuredClone(s.isolationSupport); ctx.generationRepairs = structuredClone(receipt.repairs || []); }
    if (ROSTER.includes(name)) ctx.institutions = structuredClone(s.institutions);
    worked.push([name, snap(ctx)]);
  };
  const again = orig(structuredClone(config2), undefined, opts);
  const parity = WORKED_PARTS.every((k) => sameJson(again[k], own[k]));
  let first = null;
  let firstFree = null;
  const trail = [];
  for (let i = 0; i < forged.length && i < worked.length; i += 1) {
    const [name, a] = forged[i]; const b = worked[i][1];
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]);
    if (keys.length && !first) first = { step: name, index: i, keys };
    const free = keys.filter((k) => !HELD.has(k));
    if (free.length) { if (!firstFree) firstFree = { step: name, index: i, keys: free }; trail.push(`${name}:${free.join('+')}`); }
  }
  const cfgKeys = [...new Set([...Object.keys(config), ...Object.keys(s.config)])].filter((k) => JSON.stringify(config[k]) !== JSON.stringify(s.config[k]));
  return { parts, parity, first, firstFree, trail, cfgKeys, s, forged, worked };
}

const [firstArg, countArg, sampleArg] = process.argv.slice(2).map(Number);
const specs = TOWN_SPECS.slice(firstArg || 0, (firstArg || 0) + (countArg || TOWN_SPECS.length));
for (const spec of specs) {
  const r = measure(spec.config, spec.seed);
  if (!r.parts.length) { console.log(`${spec.label}: equal`); continue; }
  console.log(`  trail: ${r.trail.slice(0, 12).join(' ; ')}`);
  console.log(`${spec.label}: parts ${r.parts.join(',')} | spy parity ${r.parity} | first step ${r.first && r.first.step} keys ${r.first && r.first.keys.join(',')} | first step off the holds ${r.firstFree && r.firstFree.step} keys ${r.firstFree && r.firstFree.keys.join(',')} | settings differing ${r.cfgKeys.join(',')}`);
}
if (sampleArg) {
  const tally = {};
  let unequal = 0;
  for (let n = 0; n < sampleArg; n += 1) {
    const r = measure({ settType: SIZES[n % 6] }, `town-house-h0-sample-${n}`);
    if (!r.parts.length) continue;
    unequal += 1;
    const key = r.firstFree ? `${r.firstFree.step}:${r.firstFree.keys.join('+')}` : 'none';
    tally[key] = (tally[key] || 0) + 1;
  }
  console.log(`sample ${sampleArg}: unequal ${unequal} ${JSON.stringify(tally)}`);
}
