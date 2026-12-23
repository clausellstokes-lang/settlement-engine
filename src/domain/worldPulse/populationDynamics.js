import { activeChannelsFrom } from '../region/index.js';
import { detPow } from '../../kernel/detPow.js';
import { canonicalRelationshipLabel } from '../region/graph.js';
import { hash01 } from '../region/contestMath.js';
import { stablePart } from './worldState.js';
// STYLE-2 C2 (SW-12): the population lines' vantages, chosen by the house idiom — the
// zero-import selection kernel keyed on the candidate's own stable id (no rng draw).
import { pickLine } from './proseSelection.js';
/** The slots a prose line fills (STYLE-2 SW-12). @typedef {Record<string, string|number|boolean>} PopulationLineSlots */
import { intensityMultiplier, normalizeSimulationRules } from './simulationRules.js';
import { integerize } from './demographicsRates.js';
import { residentNamedNpcCount } from './npcReplacement.js';
import { formatCount } from '../formatNumber.js';

// WEEK-denominated interval durations (the canonical grid — mirrors
// worldState.js INTERVAL_WEEKS), converted to month units at the ONE boundary
// below: under the 4-4-5 calendar (52 weeks = 12 months) a week is 12/52 =
// 3/13 of a month, so months = (weeks × 3) / 13 — the identical float
// expression on the production weekly path and on a direct coarse call.
// (Exactness across paths is moot here anyway: the orchestrator only ever
// ticks one_week; the coarse entries are reached solely by direct unit-test
// calls.) A one_year coarse call grows exactly 12 months' worth (156/13 exact).
const INTERVAL_WEEKS = Object.freeze({
  one_week: 1,
  one_month: 4,
  one_season: 13,
  one_year: 52,
});

/** @param {string} interval */
function monthsForInterval(interval) {
  const weeks = /** @type {Record<string, number>} */ (INTERVAL_WEEKS)[interval] ?? INTERVAL_WEEKS.one_month;
  return (weeks * 3) / 13;
}

const MIGRATION_CHANNELS = Object.freeze(['migration_pressure', 'trade_route', 'political_authority', 'military_protection']);

/**
 * @param {any} value
 * @param {number} [fallback]
 */
function finite(value, fallback = 0) {
  return Number.isFinite(value) ? value : fallback;
}

/**
 * @param {number} value
 * @param {number} min
 * @param {number} max
 */
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * A DEMOGRAPHIC PRESSURE IN A WORD, lightest first (TE-HERALD-1). ⚠ The cuts are the
 * declared quarter convention (see relationshipState.js's note): this axis carries no
 * engine-named interior landmark, nothing branches on them, and they choose a word rather
 * than a behaviour. The scores themselves still ride the pressure index.
 * @type {ReadonlyArray<string>}
 */
export const POPULATION_PRESSURE_WORDS = Object.freeze([
  'no strain', 'a light hand', 'a firm hand', 'a hard grip',
]);

/** A demographic pressure as a word. @param {number} value 0..1 @returns {string} */
export function pressureWordFor(value) {
  const v = clamp(Number(value) || 0, 0, 1);
  if (v < 0.25) return POPULATION_PRESSURE_WORDS[0];
  if (v < 0.5) return POPULATION_PRESSURE_WORDS[1];
  if (v < 0.75) return POPULATION_PRESSURE_WORDS[2];
  return POPULATION_PRESSURE_WORDS[3];
}

/**
 * @param {any} pressureIdx
 * @param {any} settlementId
 * @param {any} kind
 */
function score(pressureIdx, settlementId, kind) {
  return pressureIdx?.get?.(settlementId, kind)?.score || 0;
}

/**
 * @param {any} item
 */
function conditionsFor(item) {
  return item?.activeConditions || item?.settlement?.activeConditions || [];
}

// Conditions classify by archetype id ONLY (the activeConditions.js catalog) —
// prose matching made the siege_lifted RECOVERY condition read as an active
// siege, flipping a freshly broken siege into deterministic mass emigration
// with a self-contradicting explanation. DM-authored custom_crisis conditions
// carry catalog affectedSystems instead of a mapped archetype, so they
// contribute through that systems signal.
const INFLUX_ARCHETYPES = new Set(['regional_migration_pressure']);
const FOOD_CRISIS_ARCHETYPES = new Set(['famine', 'food_anchor_lost', 'regional_import_shortage']);
const DISEASE_CRISIS_ARCHETYPES = new Set(['plague']);
// Population is no longer blind to occupation or to the cost of waging war.
// vassal_extraction is the canonical OCCUPATION condition (conditionPromotion maps
// the 'occupied' stressor AND the conquest aftermath into it): an occupied town
// bleeds people (extraction + a hated garrison). war_drain is the AGGRESSOR's home
// condition: a settlement bankrupting itself abroad sheds people too. Both are
// gated behind warLayerEnabled at the SOURCE (the war evaluator never mints
// war_drain when OFF, and a generation-occupied town already carried
// vassal_extraction before this change — but it never lost population for it until
// now), so a no-war campaign that never stamps either is byte-identical.
// occupation_resistance (the occupied town's ongoing refreshed stressor) and occupation_burden
// (the occupier's overextension) are re-emitted EVERY tick by occupation.js, unlike the one-shot
// vassal_extraction proxy (stamped once at conquest, expiring after 6 ticks): both press the
// population RATE while the occupation stands. All war archetypes are gated behind warLayerEnabled
// at the source, so a no-war campaign never stamps them ⇒ byte-identical.
const WAR_CRISIS_ARCHETYPES = new Set(['war_pressure', 'vassal_extraction', 'war_drain', 'occupation_resistance', 'occupation_burden']);
const BURDEN_ARCHETYPES = new Set(['alliance_burden', 'regional_protection_gap', 'relief_burden']);
// siege_lifted belongs HERE and only here: it is the post-siege recovery bonus.
const RECOVERY_ARCHETYPES = new Set(['siege_lifted', 'occupation_lifted', 'stressor_residual']);
// One crisis-flight class feeds both the severe classifier and the
// mass-emigration gate; recovery archetypes are deliberately absent. Occupation
// drives REFUGEE FLIGHT — the column flees the occupier — so vassal_extraction AND
// the occupied town's ongoing occupation_resistance join the flight set alongside
// war_pressure; occupation_burden (the OCCUPIER's overextension) is austerity, not
// flight — like war_drain it presses the rate, not the emigration gate, so it stays out.
const CRISIS_FLIGHT_ARCHETYPES = new Set(['famine', 'plague', 'war_pressure', 'vassal_extraction', 'occupation_resistance', 'regional_migration_pressure']);

/**
 * @param {any} item
 * @param {Set<string>} archetypes
 * @param {string[]} [systems]
 */
function hasConditionSignal(item, archetypes, systems = []) {
  return conditionsFor(item).some((/** @type {any} */ c) => {
    if (!c) return false;
    if (archetypes.has(c.archetype)) return true;
    return c.archetype === 'custom_crisis'
      && (c.affectedSystems || []).some((/** @type {any} */ s) => systems.includes(s));
  });
}

/**
 * @param {any} interval
 */
function intervalMagnitude(interval) {
  const months = monthsForInterval(interval);
  return Math.max(0.25, detPow(months, 0.85));
}

/**
 * @param {any} saveId
 * @param {any} tick
 */
function migrationChoice(saveId, tick) {
  const text = `${saveId}:${tick}`;
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return ['void', 'distributed', 'concentrated'][hash % 3];
}

/**
 * @param {any} snapshot
 * @param {any} sourceId
 */
function candidateDestinations(snapshot, sourceId) {
  const byId = snapshot?.byId;
  const ids = new Set();
  for (const channel of activeChannelsFrom(snapshot?.regionalGraph, sourceId, { types: [...MIGRATION_CHANNELS] })) {
    if (channel.to && String(channel.to) !== String(sourceId)) ids.add(String(channel.to));
  }
  for (const edge of snapshot?.regionalGraph?.edges || []) {
    const from = String(edge.from || edge.source || '');
    const to = String(edge.to || edge.target || '');
    if (from === String(sourceId) && to) ids.add(to);
    if (to === String(sourceId) && from) ids.add(from);
  }
  return [...ids].map(id => byId?.get?.(id)).filter(Boolean);
}

/**
 * @param {any} item
 * @param {any} pressureIdx
 */
function destinationScore(item, pressureIdx) {
  const id = item.id;
  const safety = 1 - score(pressureIdx, id, 'conflict');
  const food = 1 - score(pressureIdx, id, 'food');
  const trade = 1 - score(pressureIdx, id, 'trade');
  const legitimacy = 1 - score(pressureIdx, id, 'legitimacy');
  return safety * 0.3 + food * 0.3 + trade * 0.22 + legitimacy * 0.18;
}

// Refugees follow their relationships, not just the pressure map: allies and
// the overlord/vassal road take far more of a column than a border under
// cold war, and almost nobody flees INTO a hostile city. Multiplies the
// pressure-based destination score (so a hostile neighbour usually falls
// under the 0.35 admission bar entirely).
const RELATIONSHIP_DISPERSAL_WEIGHTS = Object.freeze({
  allied: 1.5,
  vassal: 1.35,
  patron: 1.35,
  trade_partner: 1.25,
  rival: 0.7,
  cold_war: 0.45,
  hostile: 0.15,
});

// Compatibility shim mirrored from stressorDynamics.relationshipTypeOf: legacy
// saves carry the plural 'trade_partners'; read it as the canonical singular.
/**
 * @param {any} edge
 */
function edgeLabel(edge) {
  return canonicalRelationshipLabel(String(edge?.relationshipType || edge?.type || '').toLowerCase());
}

/**
 * @param {any} snapshot
 * @param {any} sourceId
 * @param {any} destId
 */
function relationshipWeight(snapshot, sourceId, destId) {
  const a = String(sourceId);
  const b = String(destId);
  const weights = [];
  for (const edge of snapshot?.regionalGraph?.edges || []) {
    const from = String(edge?.from || edge?.source || '');
    const to = String(edge?.to || edge?.target || '');
    if (!((from === a && to === b) || (from === b && to === a))) continue;
    const weight = RELATIONSHIP_DISPERSAL_WEIGHTS[/** @type {keyof typeof RELATIONSHIP_DISPERSAL_WEIGHTS} */ (edgeLabel(edge))];
    if (weight != null) weights.push(weight);
  }
  if (!weights.length) return 1;
  // Hostility outranks friendship on the same pair: nobody marches refugees
  // into a city they are at war with just because a trade edge also exists.
  const worst = Math.min(...weights);
  return worst < 1 ? worst : Math.max(...weights);
}

// STYLE-2 C2 (SW-12) — the population lines in plain words. The summary pools carry four
// vantages on the same fact (about n people gained or lost; the onward clause only where the
// migrants were credited to other places); the strain receipt names only the pressures that
// bite, by the same quarter bands as POPULATION_PRESSURE_WORDS, hardest band first.
const POPULATION_LOSS_SUMMARY = Object.freeze([
  (/** @type {PopulationLineSlots} */ x) => `${x.name} has lost about ${x.n} people${x.onward}.`,
  (/** @type {PopulationLineSlots} */ x) => `About ${x.n} people are gone from ${x.name}${x.onward}.`,
  (/** @type {PopulationLineSlots} */ x) => `${x.name}'s rulers count about ${x.n} fewer people than before${x.onward}.`,
  (/** @type {PopulationLineSlots} */ x) => `Fewer people live in ${x.name} now, about ${x.n} fewer${x.onward}.`,
]);
const POPULATION_GROWTH_SUMMARY = Object.freeze([
  (/** @type {PopulationLineSlots} */ x) => `${x.name} has about ${x.n} more people than it had.`,
  (/** @type {PopulationLineSlots} */ x) => `About ${x.n} more people live in ${x.name} now.`,
  (/** @type {PopulationLineSlots} */ x) => `${x.name}'s rulers count about ${x.n} more people than before.`,
  (/** @type {PopulationLineSlots} */ x) => `${x.name} is growing: about ${x.n} more people than it had.`,
]);
/** @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const MIGRATION_MODE_REASON = Object.freeze({
  concentrated: Object.freeze(['They have all gone to the same place.', 'The ones who left have made for a single place.', 'Every one of them has settled in one place nearby.']),
  distributed: Object.freeze(['They have scattered to the places around.', 'They have gone their separate ways to places nearby.', 'They have spread out among the neighbouring places.']),
});
// One plain clause per pressure per band (band 0, "no strain", says nothing).
const STRAIN_CLAUSES = Object.freeze([
  Object.freeze(['', 'food is a little short', 'food is short', 'there is not enough food']),
  Object.freeze(['', 'people feel a little less safe', 'people fear for their safety', 'people fear for their lives']),
  Object.freeze(['', 'trade is a little slow', 'trade is poor', 'trade has all but stopped']),
]);
/**
 * The strain receipt: the pressures that bite, hardest first, or null when none does.
 * @param {string} name @param {string[]} words the granary, walls and roads words @param {string} seed
 * @returns {string|null}
 */
function strainReason(name, words, seed) {
  const bands = words.map(w => Math.max(0, POPULATION_PRESSURE_WORDS.indexOf(w)));
  const clauses = [0, 1, 2]
    .filter(i => bands[i] > 0)
    .sort((a, b) => bands[b] - bands[a] || a - b)
    .map(i => STRAIN_CLAUSES[i][bands[i]]);
  if (!clauses.length) return null;
  const list = clauses.length === 1 ? clauses[0]
    : `${clauses.slice(0, -1).join(', ')} and ${clauses[clauses.length - 1]}`;
  return pickLine([
    `${list[0].toUpperCase()}${list.slice(1)}.`,
    `In ${name}, ${list}.`,
    `In ${name} these days, ${list}.`,
  ], `candidate.population.strain.${seed}`);
}

/**
 * Split `migrants` across candidate destinations. Exported for a focused
 * conservation unit test (the split must never create or destroy population).
 * @param {any} options
 */
export function distributeMigrants({ sourceId, migrants, snapshot, pressureIdx, mode, tick }) {
  const chosenMode = mode === 'roll' ? migrationChoice(sourceId, tick) : mode;
  if (chosenMode === 'void') return { mode: chosenMode, deltas: [] };

  // One weighted scorer everywhere: admission filter, ranking, and split
  // weights all see the same relationship-adjusted desirability.
  const weightedScore = (/** @type {any} */ item) =>
    destinationScore(item, pressureIdx) * relationshipWeight(snapshot, sourceId, item.id);
  const destinations = candidateDestinations(snapshot, sourceId)
    .filter((/** @type {any} */ item) => weightedScore(item) >= 0.35)
    // Codepoint tie-break on id (matching religiousContest.js/tradeSalience.js): without
    // it, two equal-score destinations rank by candidateDestinations' Set-build order, so a
    // refactor that reorders edges/channels would silently perturb the migrant split and
    // break the golden master. The id key makes the ranking order-independent.
    .sort((/** @type {any} */ a, /** @type {any} */ b) => (weightedScore(b) - weightedScore(a))
      || (String(a.id) < String(b.id) ? -1 : String(a.id) > String(b.id) ? 1 : 0));
  if (!destinations.length) return { mode: 'void', deltas: [] };

  if (chosenMode === 'concentrated') {
    return {
      mode: chosenMode,
      deltas: [{ saveId: destinations[0].id, delta: migrants, reason: 'Displaced population concentrates in the most plausible receiving settlement.' }],
    };
  }

  const top = destinations.slice(0, 4);
  const totalWeight = top.reduce((sum, item) => sum + Math.max(0.1, weightedScore(item)), 0);
  let assigned = 0;
  const deltas = top.map((item, index) => {
    const last = index === top.length - 1;
    const remaining = migrants - assigned;
    // Clamp every non-last share to what's LEFT so the running total can never
    // exceed `migrants`. Without this the Math.max(1,…) floor could over-assign
    // when migrants < destinations (e.g. 2 migrants over 4 dests → [1,1,1,-1]),
    // forcing the last delta negative; it was then filtered out, injecting phantom
    // people (a non-conservation leak). Conservation now holds by construction:
    // sum(deltas) === migrants exactly. Unreachable on the live path today (the
    // mass-emigration gate floors migrants ≥ 11) but pinned so a future threshold
    // change can't silently re-open it.
    const delta = last
      ? remaining
      : Math.min(remaining, Math.max(1, Math.round(migrants * (Math.max(0.1, weightedScore(item)) / totalWeight))));
    assigned += delta;
    return { saveId: item.id, delta, reason: 'Displaced population disperses through regional links.' };
  }).filter(d => d.delta > 0);
  return { mode: chosenMode, deltas };
}

/**
 * @param {any} item
 * @param {any} pressureIdx
 * @param {any} rules
 */
function populationPressureRate(item, pressureIdx, rules) {
  const id = item.id;
  const food = score(pressureIdx, id, 'food');
  const disease = score(pressureIdx, id, 'disease');
  const conflict = score(pressureIdx, id, 'conflict');
  const trade = score(pressureIdx, id, 'trade');
  const legitimacy = score(pressureIdx, id, 'legitimacy');
  const crime = score(pressureIdx, id, 'crime');

  const stability = 1 - ((food * 0.26) + (disease * 0.2) + (conflict * 0.22) + (trade * 0.14) + (legitimacy * 0.12) + (crime * 0.06));
  let monthlyRate = 0.0018 + (stability - 0.5) * 0.012;

  if (hasConditionSignal(item, INFLUX_ARCHETYPES)) monthlyRate += 0.012;
  if (hasConditionSignal(item, FOOD_CRISIS_ARCHETYPES, ['food_security'])) monthlyRate -= 0.013;
  if (hasConditionSignal(item, DISEASE_CRISIS_ARCHETYPES, ['healing_capacity'])) monthlyRate -= 0.02;
  if (hasConditionSignal(item, WAR_CRISIS_ARCHETYPES, ['defense_readiness'])) monthlyRate -= 0.016;
  if (hasConditionSignal(item, BURDEN_ARCHETYPES)) monthlyRate -= 0.006;
  if (hasConditionSignal(item, RECOVERY_ARCHETYPES)) monthlyRate += 0.002;

  return monthlyRate * intensityMultiplier(rules);
}

/**
 * @param {any} item
 * @param {any} pressureIdx
 * @param {any} interval
 * @param {any} rules
 * @param {number} tick the dither's second key; typed rather than `any` so wave P1a
 *   adds nothing to the domain any-cast ratchet.
 */
function deltaForSettlement(item, pressureIdx, interval, rules, tick) {
  const pop = Math.max(0, Math.round(finite(item?.settlement?.population, 0)));
  if (pop <= 0) return null;
  const magnitude = intervalMagnitude(interval);
  const rate = populationPressureRate(item, pressureIdx, rules);
  const severe = Math.abs(rate) >= 0.025 || hasConditionSignal(item, CRISIS_FLIGHT_ARCHETYPES);
  const cap = pop * (severe ? 0.18 : 0.055) * intensityMultiplier(rules);
  const expectation = pop * rate * magnitude;
  // ── WAVE P1a, THE FLOOR (docs/DESIGN_DEMOGRAPHIC_ENGINE.md §0 and §11) ────────
  // THE TWO LINES BELOW ARE THE OTHER HALF OF THE 300-YEAR BIFURCATION, and it is ONE
  // defect with the runaway P1 cured: an uncapped proportional rate read through an
  // INTEGER DEADBAND. `Math.round` throws away any expectation under half a person, and
  // the deadband then throws away a whole one, so a shrinking settlement shrinks until
  // its delta rounds to -1 and FREEZES PERMANENTLY at pop* = 1.5 / (|rate| x magnitude).
  // Executed at the soak's own configuration that is 301 people at pressure 0.70, which
  // is exactly the 200-500 band six settlements sat in for two hundred years.
  //
  // MERELY LOWERING THE DEADBAND TO ONE WOULD NOT CURE IT. That moves the fixed point to
  // 0.5 / (|rate| x magnitude), a third of the way down and no further: the same
  // settlement refreezes near 100 people, still far above the thorp ceiling of 60, still
  // unable to descend the tier ladder to the terminal lane. The attractor has to go, not
  // shrink. So when the demographic engine is lit and the expectation is NEGATIVE, the
  // decline is integerized the way the demographic kernel integerizes its own death term:
  // the whole part lands every tick and the FRACTION IS THE PROBABILITY OF ONE MORE,
  // through the wave's single `integerize` primitive. Expected value is preserved exactly
  // (the measured decline curve is unchanged in expectation), and there is no population
  // at which a negative rate stops emitting, so there is no nonzero equilibrium left.
  //
  // THE DRAW IS A HASH, NOT A STREAM. This evaluator is pure over (snapshot, pressures)
  // and holds no rng, and threading one in would open a new per-tick draw in the
  // candidate lane, which is the wave-E stream-theft hazard for no gain. `hash01` over
  // (settlement, tick) is the house deterministic-dither idiom, replays exactly, is
  // identical direct and in the worker, and cannot move any other lane's stream.
  //
  // DARK IS THE LEGACY ARITHMETIC, UNTOUCHED: `demographicsEnabled` is virtual (absent
  // from DEFAULT_SIMULATION_RULES) so this reads `=== true` and is unreachable on every
  // existing campaign, and the expression below is the same float expression in the same
  // order it always was.
  // ⚠ WAVE P4 NARROWED WHAT THIS BRANCH IS FOR. Its shed no longer reaches a settlement
  // as decline — populationCandidate now refuses every lit candidate that is not a
  // conserved transfer — so the integerized magnitude below survives for exactly one
  // purpose: sizing the mass-emigration gate honestly at the weekly cadence. The
  // "no nonzero equilibrium left" sentence above describes the arithmetic of this
  // expression, and it is no longer a description of what the engine does to a
  // population: demographicsRates' death term owns that, and it HAS a fixed point.
  if (expectation < 0 && rules.demographicsEnabled === true) {
    // THE H3 FLOOR COMPOSES STRUCTURALLY (design law 3: named souls are exempt). Dark,
    // this lane never had to think about the cast, because the deadband froze every
    // settlement thousands of souls above it. Removing the freeze is exactly what lets a
    // decline walk down to the roster, so the floor arrives with it: the departure is
    // drawn against the ANONYMOUS POOL, never the whole head count, the same subtraction
    // the demographic kernel takes. The engine starves the number and never the cast.
    const pool = Math.max(0, pop - residentNamedNpcCount(item?.settlement));
    const shed = Math.min(pool, integerize(
      Math.min(-expectation, cap),
      hash01(`population.decline.${String(item?.id ?? '')}.${tick}`),
    ));
    return shed > 0 ? { pop, delta: -shed, severe } : null;
  }
  const rawDelta = Math.round(expectation);
  const delta = Math.round(clamp(rawDelta, -cap, cap));
  if (Math.abs(delta) < Math.max(2, Math.round(pop * 0.001))) return null;
  return { pop, delta, severe };
}

/**
 * @param {any} options
 */
function populationCandidate({ item, interval, pressureIdx, snapshot, rules, tick, spatialActive }) {
  // TE-HERALD-1: the three pressure words are decided HERE, never inside the sentence.
  const granaryWord = pressureWordFor(score(pressureIdx, item.id, 'food'));
  const wallsWord = pressureWordFor(score(pressureIdx, item.id, 'conflict'));
  const roadsWord = pressureWordFor(score(pressureIdx, item.id, 'trade'));
  const result = deltaForSettlement(item, pressureIdx, interval, rules, tick);
  if (!result) return null;
  const { pop, delta, severe } = result;
  // ── WAVE P1, THE DEMOGRAPHIC ENGINE (docs/DESIGN_DEMOGRAPHIC_ENGINE.md law 1:
  // "there is no growth term that is not a birth"). THIS LINE IS THE RUNAWAY. The
  // rate above is proportional to the head count with NO carrying-capacity term, so
  // a settlement under no pressure compounds at a smooth ~x1.07/year forever — the
  // 300-year soak rode it to 29.1 trillion people. When `demographicsEnabled` is lit,
  // demographicsKernel.js owns the growth side (births minus deaths against
  // min(K_food, D_tier)) and the raw proportional growth is REPLACED here rather than
  // added to it, or the two lanes would both mint the same people.
  //
  // ── WAVE P4, THE RECONCILIATION (ODQ §219.3). THE DEFERRAL ABOVE IS DISCHARGED. ──
  // It used to read: "P4 reconciles the decline term with the demographic death term;
  // until then a pressured settlement is answered by both, which is conservative in the
  // direction this wave cares about." IT WAS NOT CONSERVATIVE. Two rolling soaks
  // measured the consequence independently: a realm at 4% of its start, 95.3% of the
  // loss in THIS lane, on settlements holding NINE THOUSAND spare mouths of food and a
  // net-POSITIVE demographic engine. The reason is structural — populationPressureRate
  // reads six pressure scores and six condition signals and NO bound of any kind, the
  // growth side is suppressed here, and P1a removed the integer deadband, so under a
  // sustained condition this lane is a one-way ratchet with no fixed point anywhere
  // above zero. Both halves of the design's own law 1 were being broken at once: a
  // shrink that is not a death, answering a cause the death term was already answering.
  //
  // SO WHEN THE ENGINE IS LIT THIS LANE WRITES POPULATION ONLY AS A CONSERVED TRANSFER.
  // Mass emigration survives, and only when the migration path is actually live to
  // receive it, because emigration is people MOVING and the destinations are credited;
  // bare decline and bare growth are both DEATHS AND BIRTHS by another name and belong
  // to demographicsKernel.js, the design's one writer. The crisis signal this lane used
  // to spend is not thrown away: demographicsRates' crisisStress01 reads the same
  // condition classes with the same relative severities, and the death multiplier
  // applies them against min(K_food, D_tier), which is where the fixed point comes from.
  //
  // `demographicsEnabled` is VIRTUAL (absent from DEFAULT_SIMULATION_RULES, declared
  // false in the full_simulation preset), and normalizeSimulationRules passes unknown
  // keys through its `...input` spread, so this reads `=== true` and is unreachable
  // on every existing campaign: byte-identical dark.
  const sourceId = String(item.id);
  const abs = Math.abs(delta);
  // Scale the mass-emigration bar DOWN for sub-month intervals. The fixed
  // 2.5%-of-pop bar was structurally unreachable at one_week — the GA cadence —
  // where a max-crisis settlement's weekly loss (~2.2%) never crossed it; only
  // one_month+ deltas did. The magnitude factor is clamped to 1 so the bar only
  // ever lowers: at one_month+ it stays at the design 2.5%, because the loss delta
  // is itself capped at pop*0.18 (the severe cap in deltaForSettlement). Letting the
  // bar scale past that — e.g. pop*0.207 at one_year — would push it ABOVE the
  // achievable delta and make mass emigration unreachable at long intervals instead
  // (one_year reachability is pinned by worldPulseExpansion / migrationDispersal).
  const massThreshold = Math.max(25, Math.round(pop * 0.025 * Math.min(1, intervalMagnitude(interval))));
  const isMassEmigration = delta < 0 && abs >= massThreshold && (severe || hasConditionSignal(item, CRISIS_FLIGHT_ARCHETYPES));
  // Hoisted from the dispatch below so the P4 gate and the transfer read ONE expression:
  // "emigration" that no destination can receive is a bare shed wearing a movement's
  // name, and that is exactly what the reconciliation refuses to let this lane write.
  const migrationLive = !!rules.migrationFlowsEnabled && !['off', 'local'].includes(rules.propagationMode);
  if (rules.demographicsEnabled === true && !(isMassEmigration && migrationLive)) return null;
  const populationDeltas = [{ saveId: sourceId, delta, reason: delta > 0 ? 'Organic growth from favourable conditions.' : 'Population loss from cumulative settlement pressure.' }];
  let transferMode = null;
  let migrants = 0;
  // M4 (MIGRATION-WITH-MORTALITY) hand-off: the shed pool the spatial mover consumes.
  let spatialEmigration = null;

  if (isMassEmigration && migrationLive) {
    if (spatialActive) {
      // M4 spatial path (Phase 5.5): the origin sheds the SAME `abs` (byte-parity
      // origin trajectory) but its FATE — the 4-axis route-based destinations, the
      // TWO mortality sinks, the transport-lag arrival — is the migrationKernel's
      // job, dispatched POST-APPLY from this marker. The aspatial `abs*0.45` proxy
      // is RECONCILED into the spatial ORIGIN-MORTALITY stage (never both), so we do
      // NOT distribute here: no same-tick destination credits, no `abs*0.45`. The
      // destinations receive their (mortality-reduced, lagged) arrivals later, via
      // the in-transit column ledger — the conservation invariant holds there.
      spatialEmigration = { loss: abs };
      transferMode = 'spatial';
    } else {
      migrants = Math.max(0, Math.round(abs * 0.45));
      const transfer = distributeMigrants({
        sourceId,
        migrants,
        snapshot,
        pressureIdx,
        mode: rules.migrationMode,
        tick,
      });
      transferMode = transfer.mode;
      populationDeltas.push(...transfer.deltas);
    }
  }

  const major = abs >= Math.max(80, Math.round(pop * 0.04)) || migrants >= Math.max(60, Math.round(pop * 0.025));
  const kind = delta > 0 ? 'growth' : isMassEmigration ? 'emigration' : 'decline';
  return {
    id: `candidate.population.${kind}.${stablePart(sourceId)}.${tick}`,
    type: 'population',
    candidateType: `population_${kind}`,
    ruleId: `population_${kind}`,
    ruleFamily: 'population',
    targetSaveId: sourceId,
    severity: clamp(abs / Math.max(1, pop * 0.12), 0.12, 1),
    probability: 1,
    applyMode: major && rules.majorChangesRequireProposal ? 'proposal' : 'auto',
    // Ordinary population drift remains real weekly state math, but is not itself
    // a Chronicle beat. Mass emigration and every major transition stay visible
    // (including legacy-auto major changes when proposals are disabled).
    ...(!major && kind !== 'emigration' ? { recordMode: 'state_only' } : {}),
    // ⛔ THE HERALD SPEAKS IN DEEDS (owner, 2026-10-02: "Updates like these need to reflect actions not to potential"): under way, then done.
    headline: `${item.name || sourceId}'s population is ${delta > 0 ? 'growing' : 'falling'}`,
    appliedHeadline: `${item.name || sourceId}'s population ${delta > 0 ? 'grows' : 'falls'}`,
    // formatCount (not toLocaleString): a bare toLocaleString() renders `12,000`
    // on en-US ICU but `12 000`/`12.000` elsewhere, so persisted candidate
    // summaries — and any golden over advance output — would drift by the runner's
    // locale. formatCount is the locale-independent grouped formatter the engine
    // pins everywhere (F13/localeFormatGuard); no host-ICU dependence at all.
    // STYLE-2 C2 (SW-12): the change said as people gained or lost, four vantages; the
    // onward clause only where migrants were credited to destinations (never "void").
    summary: pickLine(delta > 0 ? POPULATION_GROWTH_SUMMARY : POPULATION_LOSS_SUMMARY, `candidate.population.${kind}.${stablePart(sourceId)}.${tick}`, {
      name: item.name || sourceId,
      n: formatCount(abs),
      onward: migrants && (transferMode === 'concentrated' || transferMode === 'distributed') ? `; about ${formatCount(migrants)} of them have moved on` : '',
    }),
    reasons: /** @type {string[]} */ ([
      // A drift outcome (one population delta, no transfer) is seeded by the town alone, never
      // the tick: its reasons are the feed's metronome key (worldPulseFeedCuration.js ::
      // isDriftOnlyOutcome / isMetronomeRepeat), so they must not vary from pulse to pulse.
      strainReason(item.name || sourceId, [granaryWord, wallsWord, roadsWord],
        populationDeltas.length > 1 ? `${stablePart(sourceId)}.${tick}` : stablePart(sourceId)),
      transferMode === 'concentrated' || transferMode === 'distributed'
        ? pickLine(MIGRATION_MODE_REASON[transferMode], `candidate.population.${kind}.${stablePart(sourceId)}.${tick}:mode`)
        : null,
    ].filter(Boolean)),
    populationDeltas,
    generatedAtTick: tick,
    // spatialEmigration (M4): the shed-pool marker the migrationKernel reads POST-APPLY
    // to dispatch the spatial migration (destinations + mortality + transport lag).
    // Present ONLY on the spatial path (absent ⇒ the aspatial candidate is byte-identical).
    metadata: { populationKind: kind, transferMode, migrants, ...(spatialEmigration ? { spatialEmigration } : {}) },
    conflictTags: [`population:${sourceId}`],
  };
}

/**
 * @param {any} snapshot
 * @param {any} pressureIdx
 * @param {any} [context]
 */
export function evaluatePopulationDynamics(snapshot, pressureIdx, context = {}) {
  const rules = normalizeSimulationRules(context.simulationRules || snapshot?.worldState?.simulationRules);
  if (!rules.populationDynamicsEnabled) return [];
  const tick = Number.isFinite(context.tick) ? context.tick : snapshot?.worldState?.tick || 0;
  const interval = context.interval || 'one_month';
  // M4 gate: the spatial migration mover owns the DISTRIBUTION when the spatial-canon
  // marker is present (context.spatialActive). Absent/undefined ⇒ the aspatial path
  // runs verbatim (byte-identical) — the injected boolean adds no spatial import here.
  const spatialActive = !!context.spatialActive;
  return (snapshot?.settlements || [])
    .map((/** @type {any} */ item) => populationCandidate({ item, interval, pressureIdx, snapshot, rules, tick, spatialActive }))
    .filter(Boolean);
}

// ── Migration staleness re-verify (self-contained; the same re-verify contract as
// applyTierOutcomeToSettlement). A mass-emigration outcome can be applied MANY ticks
// after it was generated (a long-parked proposal): by then the source may hold fewer
// people than the stored debit. The source side always clamped at zero — but the
// paired destination credits landed IN FULL, minting people out of thin air. The
// apply pass hands every settlement of one outcome the SAME outcome object, source
// first (populationDeltas order → affectedSaveIds order), so the source apply records
// the REALIZED debit fraction here and each destination apply scales its credit by it
// (floored, so Σ scaled credits ≤ the people who actually left). Keyed on outcome
// object identity — scoped to a single apply pass, invisible to persistence. A
// destination applied without a source record (source missing from the settlement
// map) keeps the legacy full credit. Fresh (non-stale) outcomes realize fraction 1 ⇒
// byte-identical.
/** @type {WeakMap<object, number>} */
const migrationRealizedFraction = new WeakMap();

/**
 * @param {import('../settlement.schema.js').SimSettlement} settlement
 * @param {any} outcome
 * @param {any} saveId
 */
export function applyPopulationOutcomeToSettlement(settlement, outcome, saveId) {
  if (!settlement || !outcome?.populationDeltas) return settlement;
  let delta = outcome.populationDeltas
    .filter((/** @type {any} */ item) => String(item.saveId) === String(saveId))
    .reduce((/** @type {any} */ sum, /** @type {any} */ item) => sum + (Number(item.delta) || 0), 0);
  if (!delta) return settlement;
  const current = Math.max(0, Math.round(finite(settlement.population, 0)));
  // Paired source-debit / destination-credit outcomes (a settlement loses people
  // and another gains them) must CONSERVE population even when applied stale — e.g.
  // a parked proposal whose source has since shrunk. The source is the NEGATIVE-delta
  // side: for population_emigration that is targetSaveId, but for flow_migration
  // targetSaveId is the DESTINATION, so key the debit on `delta < 0` (each of these
  // outcomes has exactly one negative side) rather than on targetSaveId. Record how
  // many of the intended departures the depleted source could actually supply, then
  // scale the paired credit by that realized fraction so Σcredits ≤ people who left.
  // Requires source-first apply order (which the emigration guard already relies on
  // and worldPulseFlowMigrationConservation.test pins for flow_migration).
  if (outcome.candidateType === 'population_emigration' || outcome.candidateType === 'flow_migration') {
    if (delta < 0) {
      const debit = Math.abs(Math.round(delta));
      const realized = Math.min(debit, current);
      migrationRealizedFraction.set(outcome, debit > 0 ? realized / debit : 1);
      delta = -realized;
    } else if (delta > 0) {
      const fraction = migrationRealizedFraction.get(outcome);
      if (fraction != null && fraction < 1) delta = Math.floor(delta * fraction);
    }
    if (!delta) return settlement; // fully-stale debit/credit — no phantom history entry
  }
  const nextPopulation = Math.max(0, current + Math.round(delta));
  return {
    ...settlement,
    population: nextPopulation,
    populationHistory: [
      ...(Array.isArray(settlement.populationHistory) ? settlement.populationHistory.slice(-11) : []),
      {
        tick: outcome.generatedAtTick || outcome.tick || null,
        delta,
        population: nextPopulation,
        reason: outcome.headline || outcome.candidateType,
        outcomeId: outcome.id,
      },
    ],
  };
}
