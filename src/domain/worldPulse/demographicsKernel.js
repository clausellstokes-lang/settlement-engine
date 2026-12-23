/**
 * demographicsKernel.js — WAVE P1 (THE DEMOGRAPHIC ENGINE), THE STEP AND THE ONE WRITER.
 * docs/DESIGN_DEMOGRAPHIC_ENGINE.md §3 (natural demography) is this file's contract.
 *
 * ONE LINE OF ARITHMETIC IS THE WHOLE CURE:
 *
 *     next = population + births - deaths
 *
 * with every term an integer, both stochastic terms drawn from ONE keyed fork
 * (`demographics:<settlementId>`) in a FIXED order, and the whole thing named in the
 * receipt in words a person can read. There is no growth term that is not a birth and
 * no shrink that is not a death (law 1). The x1.07 compound dies here: equilibrium is
 * where the rates meet, not where a clamp bites, and nothing in this file clamps a
 * population (J-P5 — brief overshoot is famine lag, and it is narratable).
 *
 * DORMANCY. Gated on the NEW virtual flag `demographicsEnabled` (ABSENT from
 * DEFAULT_SIMULATION_RULES, declared FALSE in the full_simulation preset so the
 * certification totality walker can census it). Dark ⇒ an immediate no-op returning
 * the SAME worldState and settlementUpdates REFERENCES: zero forks, zero keys, zero
 * receipts. The fenced dormancy golden asserts object IDENTITY, not deep equality,
 * exactly as the J1 route-lifecycle precedent does.
 *
 * NAMED SOULS ARE EXEMPT (law 3, H3's floor). The death draw is taken against
 * `population - residentNamedNpcCount(settlement)`, and the result floors at the
 * named count, so the engine starves the NUMBER and never the cast. Nothing here
 * reads or writes an npc roster; it only counts one. The DM's KILL verb remains the
 * only named death.
 *
 * WAVE P2 ADDS THE THIRD AND FOURTH TERMS. `next = pop + births - deaths + arrivals -
 * departures` is the design's §3 line in full, and the two migration terms are owned
 * by demographicsMigration.js, called from this one entry point immediately after the
 * natural step. Births and deaths are what a settlement does to itself; arrivals and
 * departures are what the realm does between settlements, and both halves must land on
 * the same settlementUpdates in one pass or a tick could read its own population two
 * different ways.
 *
 * WAVE P3 ADDS NO TERM AT ALL, WHICH IS THE POINT. The valves (design §5, §5b, §5c)
 * run LAST in this one entry point and move nobody: they read the head count the
 * three terms above have already settled, ask what a settlement should DO about it,
 * and either commit that answer to a persistent plan or hand a founding INTENT back
 * to wave E's one mint. Ordering is load-bearing — the plan lane is handed the
 * homeostat's own receipts, so spare capacity in reachable existing settlements has
 * demonstrably been consumed before any founding could be justified (design §11 P2,
 * acceptance claim 6).
 *
 * WHAT P1/P2 DO NOT DO, recorded so nobody re-finds it as a bug:
 *   • NO NEW worldState key. P1 persists nothing at all; P2's transit accounting rides
 *     the EXISTING `spatialLedgers.migration` columns (design §4: zero new ledger
 *     kinds), and the design's `migrationDebt` is deliberately not built, because per
 *     settlement in and out totals are derivable from those columns and a second
 *     accounting surface could only ever drift from the first.
 *   • NO stressor coupling and NO road mortality. P4.
 *   • NO wizard news. The Herald's demographic lines are P4; the receipt shapes here
 *     are authored honestly now so P4 consumes them rather than re-deriving them.
 *
 * DETERMINISM. The parent pulse rng is already seeded per tick
 * (`<rngSeed>::tick:<n>::<interval>`, pulseKernel.js), so the design's
 * `demographics:<id>` fork key is a distinct stream per settlement PER TICK without
 * embedding the tick a second time. Settlements are visited in codepoint order and
 * each consumes EXACTLY TWO draws from its own fork, births first, deaths second: a
 * settlement skipped for having nobody left consumes none, and because every fork is
 * keyed by its own settlement id, skipping one cannot move another's stream.
 *
 * Pure and headless: no store, no React, no I/O, no clock, no ambient randomness.
 *
 * @enforced-by tests/domain/demographicsKernel.test.js (the step, the seam, the fenced
 *   dormancy golden), tests/domain/demographicsCure.test.js (the 300-year plateau and
 *   its two reverted negative controls)
 */

import { formatCount } from '../formatNumber.js';
import { residentNamedNpcCount } from './npcReplacement.js';
import { advanceDemographicMigration } from './demographicsMigration.js';
import { advanceDemographicPlans } from './demographicsPlans.js';
import { tickStreamSeedOf } from '../advanceEpochLedger.js';
import { demographicNewsEntries } from './demographicsHerald.js';
import {
  crisisStress01,
  demographicsActive,
  demographicRates,
  densityCeilingOf,
  effectiveBoundOf,
  foodCapacityOf,
  foodDeficit01Of,
  integerize,
  pressureOf,
} from './demographicsRates.js';

/** @typedef {import('./demographicsRates.js').DemoSettlement} DemoSettlement */
/** @typedef {import('./demographicsPushPull.js').DemoCausal} DemoCausal */
/** @typedef {import('./demographicsPushPull.js').DemoPressureIndex} DemoPressureIndex */
/** The pulse snapshot item, with the causal scores wave P2's push drivers read.
 *  @typedef {{ id?: (string|number), name?: string, settlement?: DemoSettlement, causal?: DemoCausal }} DemoSnapItem */
/** @typedef {{ settlements?: DemoSnapItem[] }} DemoSnapshot */
/** @typedef {{ saveId?: (string|number), settlement?: DemoSettlement }} DemoUpdate */
/** @typedef {{ fork?: (k: string) => { random: () => number } }} DemoRng */

/**
 * One settlement's demographic line for this tick. The Herald consumes this in P4;
 * P1 authors the shape honestly so nothing downstream has to re-derive it.
 * @typedef {Object} DemographicReceipt
 * @property {string} id
 * @property {string} kind        always 'demographic_step'
 * @property {number} tick
 * @property {number} before
 * @property {number} after
 * @property {number} births
 * @property {number} deaths
 * @property {number} bound       min(K_food, D_tier)
 * @property {string} binding     'granary' or 'walls'
 * @property {number} foodCapacity
 * @property {number} densityCeiling
 * @property {boolean} foodKnown
 * @property {string} importSource
 * @property {number} arteries
 * @property {number} pressure01
 * @property {number} deficit01
 * @property {number} crisis01    WAVE P4: the world's crises, weighted and ledger-checked
 * @property {string} birthBand
 * @property {string} deathBand
 * @property {number} namedFloor
 * @property {string} line        the in-world sentence (legibility law)
 */

/** @param {unknown} v @param {number} fallback @returns {number} */
function num(v, fallback) {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}
/** @param {unknown} v @returns {Record<string, unknown>} */
function asObject(v) {
  return v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, unknown>} */ (v) : {};
}
/** Codepoint comparator (device/locale-stable ordering). @param {string} a @param {string} b */
function codepoint(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
/** @param {number} v @returns {number} 4dp, so a receipt compares by value across machines */
function round4(v) {
  return Math.round(v * 10000) / 10000;
}

/**
 * THE IN-WORLD SENTENCE. Names every term the step used, in the order a person reads
 * them: who, how many, how many born, how many buried, which wall, how close to it.
 * Locale-independent counts (formatCount, never toLocaleString).
 * @param {{ name: string, after: number, births: number, deaths: number,
 *   binding: string, bound: number, pressure01: number, foodKnown: boolean }} f
 * @returns {string}
 */
function demographicLine(f) {
  const wall = !f.foodKnown
    ? `The ground itself holds about ${formatCount(f.bound)} souls`
    : f.binding === 'granary'
      ? `The granaries are the wall at ${formatCount(f.bound)} mouths`
      : `The walls are the wall at ${formatCount(f.bound)} souls`;
  const share = Math.round(f.pressure01 * 100);
  const born = `${formatCount(f.births)} born`;
  const buried = `${formatCount(f.deaths)} buried`;
  return `${f.name} counts ${formatCount(f.after)} souls this week, ${born} and ${buried}. `
    + `${wall}, and the place stands at ${share} per cent of it.`;
}

/**
 * @typedef {Object} DemographicAdvanceResult
 * @property {DemoUpdate[]} settlementUpdates
 * @property {Record<string, unknown>} worldState
 * @property {boolean} changed
 * @property {DemographicReceipt[]} receipts
 * @property {Array<Record<string, unknown>>} migrationReceipts WAVE P2: the homeostat's
 *   own per-origin and per-destination lines, kept in their own list so the natural
 *   step's receipt vocabulary stays exactly what P1 declared.
 * @property {{ departures: number, arrivals: number, inTransit: number, returned: number,
 *   lost: number, unplaced: number }} accounting WAVE P2, law 4: departures equals
 *   arrivals plus in transit plus returned plus lost, and a pin adds it up.
 * @property {Array<Record<string, unknown>>} planReceipts WAVE P3: the valve lane's own
 *   opened/closed lines, kept in their own list so P1's and P2's receipt vocabularies
 *   stay exactly what they declared.
 * @property {ReadonlyArray<import('./demographicsPlans.js').FoundIntent>} foundIntents
 *   WAVE P3: completed satellite plans, for the ONE founding path to execute. This lane
 *   never mints a steading itself.
 * @property {{ opened: number, completed: number, failed: number, abandoned: number,
 *   provisionRaised: number, provisionSpent: number, provisionForfeited: number }}
 *   planAccounting WAVE P3: raised equals spent plus forfeited plus what plans still
 *   hold, and a pin adds it up.
 * @property {Array<Record<string, unknown>>} newsEntries WAVE P4: the Herald's demographic
 *   lines, built by demographicsHerald.js from the receipts above under the NEWS ADDRESS
 *   LAW. Banded rather than per settlement per tick, so the Herald stays a newspaper.
 */

/** The accounting a dormant or unmoved tick reports. @returns {{ departures: number,
 *  arrivals: number, inTransit: number, returned: number, lost: number, unplaced: number }} */
function stillAccounting() {
  return { departures: 0, arrivals: 0, inTransit: 0, returned: 0, lost: 0, unplaced: 0 };
}

/** The plan accounting a dormant tick reports (WAVE P3). @returns {{ opened: number,
 *  completed: number, failed: number, abandoned: number, provisionRaised: number,
 *  provisionSpent: number, provisionForfeited: number }} */
function stillPlanAccounting() {
  return {
    opened: 0, completed: 0, failed: 0, abandoned: 0,
    provisionRaised: 0, provisionSpent: 0, provisionForfeited: 0,
  };
}

/**
 * ADVANCE THE DEMOGRAPHIC STEP ONE TICK for every settlement in the snapshot that the
 * apply pass can still write.
 *
 * DORMANT (flag absent) ⇒ the SAME references back, immediately.
 *
 * @param {Object} args
 * @param {DemoSnapshot} args.snapshot
 * @param {Record<string, unknown>} args.worldState
 * @param {DemoUpdate[]} args.settlementUpdates
 * @param {DemoRng|null} [args.rng]
 * @param {number} args.tick
 * @param {DemoPressureIndex|null} [args.pIndex] WAVE P2: the pressure index the pulse
 *   already built. Optional and total: absent, the push drivers fall back to the
 *   generation-time causal scores and the threat guard fails closed.
 * @param {string|null} [args.season] WAVE P2: the road season, for the hop pricing.
 * @param {boolean} [args.satelliteLaneLit] WAVE P3: is wave E's founding path present
 *   at all. TOLD rather than read, so this lane never opens a second dormancy gate on
 *   another layer's flag and the two modules stay free of an import cycle.
 * @param {import('./demographicsLand.js').LandDigest|null} [args.digest] WAVE P3: the
 *   FROZEN spatial rasters, READ-ONLY, for the §5b proximity band. Absent ⇒ aspatial ⇒
 *   the land law is inapplicable and wave E's own behaviour stands.
 * @param {Record<string, number>} [args.satelliteCaps] WAVE P3: wave E's per-tier cap
 *   table, passed in rather than re-declared, so the two lanes can never disagree
 *   about which parents may seed at all.
 * @returns {DemographicAdvanceResult}
 */
export function advanceDemographics({
  snapshot, worldState, settlementUpdates, rng, tick, pIndex, season,
  satelliteLaneLit, digest, satelliteCaps,
}) {
  const updates = Array.isArray(settlementUpdates) ? settlementUpdates : [];
  // ── DORMANCY GATE: flag absent ⇒ an immediate no-op. No fork, no key, no clone. ──
  if (!demographicsActive(worldState)) {
    return {
      worldState,
      settlementUpdates: updates,
      changed: false,
      receipts: [],
      migrationReceipts: [],
      accounting: stillAccounting(),
      planReceipts: [],
      foundIntents: Object.freeze([]),
      planAccounting: stillPlanAccounting(),
      newsEntries: [],
    };
  }

  const items = Array.isArray(asObject(snapshot).settlements)
    ? /** @type {DemoSnapItem[]} */ (asObject(snapshot).settlements)
    : [];
  /** @type {Map<string, number>} */
  const updateIndex = new Map();
  updates.forEach((u, i) => updateIndex.set(String(u.saveId), i));
  /** @type {Map<string, string>} */
  const nameById = new Map(items.map((it) => [String(it.id), String(it.name || it.id)]));

  let nextUpdates = updates;
  let cloned = false;
  const ensureCloned = () => { if (!cloned) { nextUpdates = updates.slice(); cloned = true; } };

  /** @type {DemographicReceipt[]} */
  const receipts = [];
  const stepTick = Math.max(0, Math.round(num(tick, 0)));

  for (const id of items.map((it) => String(it.id)).sort(codepoint)) {
    const ui = updateIndex.get(id);
    if (ui === undefined) continue;                       // nothing to write into
    const settlement = /** @type {DemoSettlement} */ (asObject(nextUpdates[ui]).settlement || {});
    const raw = asObject(settlement);
    // A remnant is frozen history: the first-class terminal lane owns it, unchanged.
    if (raw.lifecycleStatus || asObject(raw.config).lifecycleStatus) continue;
    const before = Math.max(0, Math.round(num(settlement.population, 0)));
    // An empty settlement is the zombie cure's territory, not demography's: births
    // against nobody are zero anyway, and forking here would spend a stream to
    // compute two zeroes. Skipping is stream-safe because every fork is keyed by its
    // own settlement id.
    if (before <= 0) continue;

    const named = residentNamedNpcCount(settlement);
    const food = foodCapacityOf(settlement, worldState, id);
    const bound = effectiveBoundOf(food, densityCeilingOf(settlement, worldState, id));
    const pressure01 = pressureOf(before, bound.bound);
    const deficit01 = foodDeficit01Of(settlement);
    // WAVE P4, THE RECONCILIATION. The world's crises reach the population HERE and
    // nowhere else once this engine is lit: populationDynamics' pressure-decline lane
    // now writes only conserved transfers, so the settlement is answered by ONE channel
    // instead of two, and that channel is the one that knows what the place can hold.
    const crisis01 = crisisStress01({ settlement, worldState, settlementId: id });
    const rates = demographicRates({ settlement, pressure01, deficit01, crisis01 });

    // ONE fork per settlement per tick; EXACTLY TWO draws, births then deaths.
    const fork = rng && typeof rng.fork === 'function' ? rng.fork(`demographics:${id}`) : null;
    const draw = () => (fork && typeof fork.random === 'function' ? fork.random() : 1);
    const births = integerize(before * rates.birth01, draw());
    // THE H3 FLOOR COMPOSES STRUCTURALLY: the draw is taken against the anonymous
    // pool, so the cast is never in the lottery.
    const pool = Math.max(0, before - named);
    const deaths = Math.min(pool, integerize(pool * rates.death01, draw()));
    // CS-B2 (cs-4): floor WITHOUT the mint. deaths <= pool = before - named, so the old
    // Math.max(named, ...) could only bind when named > before — and then it MINTED people,
    // breaking this module's own law 1 ('no growth term that is not a birth') and making the
    // receipt line ('counts N souls this week, 1 born and 0 buried') arithmetically false.
    // Clamping the floor to `before` keeps the named cast protected without inventing anyone:
    // where named <= before this is byte-identical to the old expression, which is every
    // ordinary settlement; where named > before (a DM population edit, or a terminal-decline
    // town reduced toward its cast) population now moves by births - deaths alone.
    const after = Math.max(Math.min(named, before), before + births - deaths);

    if (births === 0 && deaths === 0) continue;           // a still week writes nothing

    const name = nameById.get(id) || String(settlement.name || id);
    receipts.push({
      id,
      kind: 'demographic_step',
      tick: stepTick,
      before,
      after,
      births,
      deaths,
      bound: bound.bound,
      binding: bound.binding,
      foodCapacity: bound.foodCapacity,
      densityCeiling: bound.densityCeiling,
      foodKnown: bound.foodKnown,
      importSource: food.importSource,
      arteries: food.arteries,
      pressure01: round4(pressure01),
      deficit01: round4(deficit01),
      crisis01: round4(rates.crisis01),
      birthBand: rates.birthBand,
      deathBand: rates.deathBand,
      namedFloor: named,
      line: demographicLine({
        name, after, births, deaths,
        binding: bound.binding, bound: bound.bound, pressure01, foodKnown: bound.foodKnown,
      }),
    });

    if (after === before) continue;                        // births matched deaths exactly
    ensureCloned();
    const live = /** @type {DemoSettlement} */ (asObject(nextUpdates[ui]).settlement || {});
    const history = Array.isArray(asObject(live).populationHistory)
      ? /** @type {Array<Record<string, unknown>>} */ (asObject(live).populationHistory)
      : [];
    nextUpdates[ui] = {
      ...nextUpdates[ui],
      settlement: {
        ...live,
        population: after,
        populationHistory: [
          ...history.slice(-11),
          {
            tick: stepTick,
            delta: after - before,
            population: after,
            reason: `${formatCount(births)} born and ${formatCount(deaths)} buried.`,
            outcomeId: `demographics.${id}.${stepTick}`,
          },
        ],
      },
    };
  }

  // ── WAVE P2, THE HOMEOSTAT (design §4). Arrivals and departures, on the SAME
  // settlementUpdates the natural step just wrote, so a tick can never hold two
  // readings of one settlement's head count. Runs after the rates because a column is
  // drawn against the population the births and deaths have already settled. ──
  const moved = advanceDemographicMigration({
    snapshot: /** @type {import('./demographicsMigration.js').MigSnapshot} */ (
      /** @type {unknown} */ (snapshot)),
    worldState,
    settlementUpdates: /** @type {import('./demographicsMigration.js').MigUpdate[]} */ (
      /** @type {unknown} */ (nextUpdates)),
    tick: stepTick,
    pIndex: pIndex || null,
    season: season || null,
  });

  // ── WAVE P3, THE VALVES AND THE PLANS (design §5, §5b, §5c). Runs LAST and moves
  // NOBODY: it reads the head count the three terms above have settled and decides
  // what the settlement should DO about it. Handed the homeostat's OWN receipts, so
  // "ask P2 first" is structural rather than a comment — a founding can only ever be
  // weighed by what the existing realm could not absorb. ──
  const planned = advanceDemographicPlans({
    snapshot: /** @type {import('./demographicsPlans.js').PlanSnapshot} */ (
      /** @type {unknown} */ (snapshot)),
    worldState: moved.worldState,
    settlementUpdates: /** @type {import('./demographicsPlans.js').PlanUpdate[]} */ (
      /** @type {unknown} */ (moved.settlementUpdates)),
    tick: stepTick,
    migrationReceipts: moved.receipts,
    satelliteLaneLit: satelliteLaneLit === true,
    digest: digest || null,
    satelliteCaps: satelliteCaps || {},
    // RS-10 — THE RE-ROOT (advance epoch, EP-3 slice A); this is where the epoch enters the
    // demographics family, upstream of row 22. `base` is this site's OWN coercion and its
    // guard is a TYPEOF-STRING test, so a NUMERIC seed renders 'realm' here — which the
    // accessor could not have reproduced from an `absent` fallback alone, and which the
    // dormancy suite asserts as a literal.
    realmId: tickStreamSeedOf(worldState, { base: typeof asObject(worldState).rngSeed === 'string' ? String(asObject(worldState).rngSeed) : 'realm' }),
  });

  return {
    worldState: planned.worldState,
    settlementUpdates: /** @type {DemoUpdate[]} */ (/** @type {unknown} */ (moved.settlementUpdates)),
    changed: cloned || moved.changed || planned.changed,
    receipts,
    migrationReceipts: moved.receipts,
    accounting: moved.accounting,
    planReceipts: planned.receipts,
    foundIntents: planned.foundIntents,
    planAccounting: planned.accounting,
    // ── WAVE P4, THE HERALD (design §8, the NEWS ADDRESS LAW). The receipts above were
    // authored honestly by P1 and P2 precisely so this slice could CONSUME them rather
    // than re-derive them, and it does: the lines are a pure function of what the step
    // and the homeostat already recorded, so the newspaper and the engine can never
    // disagree about what happened. ──
    newsEntries: demographicNewsEntries({
      receipts,
      migrationReceipts: moved.receipts,
      tick: stepTick,
      now: null,
      nameOf: (id) => nameById.get(String(id)) || String(id),
    }),
  };
}
