// TOWN FIT 3, THE MEASURE OF THE KINDS TO COME: the shared helpers of the scripts beside this file.
// The working copies the approach of `src/domain/townEdit/houseWorking.js :: workTown` on `lane/town-house-2026-12-18`
// (read by `git show`, unchanged): the forge's own run from the record's settings, with a watcher that sets the held
// parts back after each step that would draw them again. Nothing under `src` is changed or imported for writing.
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { STRESS_TYPE_MAP } from '../../../../../../src/data/stressTypes.js';

export const AMEND_TOWNS = [
  ['thorp', 'plains', 'road'], ['hamlet', 'forest', 'isolated'], ['village', 'hills', 'river'],
  ['village', 'coastal', 'port'], ['town', 'riverside', 'road'], ['town', 'mountain', 'mountain_pass'],
  ['town', 'desert', 'crossroads'], ['city', 'plains', 'crossroads'], ['city', 'coastal', 'port'],
  ['city', 'forest', 'river'], ['metropolis', 'riverside', 'port'], ['metropolis', 'hills', 'road'],
  ['village', 'mountain', 'isolated'], ['town', 'plains', 'port'],
].map(([settType, terrainOverride, tradeRouteAccess], i) => ({
  seed: `amend-m2-${i}`,
  config: { settType, terrainOverride, tradeRouteAccess, culture: 'germanic', monsterThreat: 'moderate' },
}));

export const forge = ({ seed, config }) => generateSettlementPipeline(config, null, { seed, customContent: {} });
const copy = (v) => (v === undefined ? v : structuredClone(v));
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

const ROSTER_STEPS = ['assembleInstitutions', 'subsumptionPass', 'cascadePass', 'isolationPass',
  'factionCorrelationPass', 'coherenceRepairPass'];
const LAND = [
  ['nearbyResources', 'nearbyResources'], ['nearbyResourcesNative', 'nearbyResources'],
  ['nearbyResourcesDepleted', 'nearbyResourcesDepleted'], ['nearbyResourcesNativeDepleted', 'nearbyResourcesNativeDepleted'],
  ['nearbyResourcesCustom', 'nearbyResourcesCustom'], ['nearbyResourceDefinitions', 'nearbyResourceDefinitions'],
  ['nearbyResourceDefinitionsDepleted', 'nearbyResourceDefinitionsDepleted'],
];
export const CRISIS_STEPS = ['resolveStress', 'isolationPass', 'stressConfirmPass'];

export const entriesOf = (stress) => (Array.isArray(stress) ? stress : stress ? [stress] : []);
export const shapeOf = (list) => (list.length === 0 ? null : list.length === 1 ? list[0] : list);

/**
 * The forge's own run from the record's settings, every held part set back after the steps that would draw it again.
 * `opts.stress`: the crisis container to hold (default: the record's own); the effective settings' crisis keys are set
 * to it with it, as the confirm pass sets them. `opts.onStep(name, ctx)`: one more watcher, after the holds.
 * `opts.holdPeople: false`: the people and ties are dealt again by the forge (no pins), to see what a crisis writes on them.
 */
export function work(settlement, opts = {}) {
  const config = rec(settlement.config);
  const receipt = rec(settlement.generationCoherenceReceipt);
  const roster = opts.roster ?? settlement.institutions;
  const stress = Object.hasOwn(opts, 'stress') ? opts.stress : settlement.stress;
  const pins = { npcs: copy(settlement.npcs ?? []), relationships: copy(settlement.relationships ?? []), name: settlement.name };
  const hold = (name, ctx) => {
    if (name === 'resolveResources') for (const [key, from] of LAND) if (config[from] !== undefined) ctx[key] = copy(config[from]);
    if (CRISIS_STEPS.includes(name)) {
      ctx.stress = copy(stress ?? null);
      const types = entriesOf(stress).map((e) => e?.type).filter((t) => t && STRESS_TYPE_MAP[t]);
      ctx.stressTypes = types;
      if (ctx.effectiveConfig) { ctx.effectiveConfig.stressType = types[0] || null; ctx.effectiveConfig.stressTypes = types; }
    }
    if (name === 'isolationPass' || name === 'coherenceRepairPass') {
      if (settlement.isolationSupport !== undefined) ctx.isolationSupport = copy(settlement.isolationSupport);
      ctx.generationRepairs = copy(Array.isArray(receipt.repairs) ? receipt.repairs : []);
    }
    if (ROSTER_STEPS.includes(name)) ctx.institutions = copy(roster);
    if (opts.onStep) opts.onStep(name, ctx);
  };
  const seed = settlement._seed ?? settlement.id ?? 'town-edit';
  const options = { seed: String(seed), customContent: {}, onStep: hold };
  if (opts.holdPeople !== false) options.pins = pins;
  return generateSettlementPipeline(copy(config), undefined, options);
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** The paths where two records differ, to `depth` keys deep (a list is walked by index to that depth). */
export function diffPaths(a, b, depth = 2, path = [], out = []) {
  if (same(a, b)) return out;
  const bothObj = a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b);
  if (!bothObj || path.length >= depth) { out.push(path.join('.')); return out; }
  if (Array.isArray(a)) {
    if (a.length !== b.length) { out.push(`${path.join('.')}[len ${a.length}->${b.length}]`); return out; }
    for (let i = 0; i < a.length; i++) diffPaths(a[i], b[i], depth, [...path, `[]`], out);
    return out;
  }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diffPaths(a[k], b[k], depth, [...path, k], out);
  return out;
}

/** The same, folded to a count per path. */
export function tally(list) {
  const m = {};
  for (const p of list) m[p] = (m[p] || 0) + 1;
  return m;
}

/** The top-level parts that differ. */
export const partsDiffering = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !same(a[k], b[k]));
