/**
 * domain/timeProgression.js — Tick-by-tick simulation advancement.
 *
 * Tier 4.12 of the roadmap. The composing tier: applies Phase 14
 * faction deltas, advances Phase 11 escalation clocks, returns a
 * structured "what changed" report. Turns the generator into a
 * campaign engine.
 *
 *   advanceTime(settlement, options) -> { newSettlement, tick, nextTickState }
 *
 * Pure. The input settlement is cloned (deep clone of the bits we
 * mutate); the original is never touched. The tick report is the
 * structured payload Tier 6.1 (AI grounded-in-trace) and the future
 * "what changed since last session" UI will consume.
 *
 * Active conditions are passed in by the caller (Tier 2.3 will own
 * the canonical state for these; for V1 we accept an array of
 * archetype strings like ['plague', 'trade_route_cut']).
 *
 * Clock state — which stage each known clock has advanced to — is
 * threaded explicitly. The caller gets back `nextTickState` from
 * each call and passes it into the next call. Once Tier 2.3 lands,
 * the clock state will live on the settlement; for V1 it's an
 * external concern so this module doesn't need to touch the
 * settlement schema.
 *
 * Pure functions only. No imports from src/lib.
 */

import { recalculateFactionRelationships, summarizeByFaction } from './factionRelationshipUpdate.js';
import { deriveEscalationClocks } from './hookEscalation.js';
import {
  activeArchetypes,
  withTickedConditionDurations,
  withExpiredConditionsRemoved,
  deriveAllActiveConditions,
} from './activeConditions.js';

/** @typedef {import('./settlement.schema.js').TickInterval} TickInterval */

/**
 * A single faction delta as produced by recalculateFactionRelationships
 * (local shape mirror — that module declares its updates only as Array<Object>).
 * @typedef {Object} TickFactionDelta
 * @property {string} factionId
 * @property {string} field
 * @property {number} delta
 * @property {string} reason
 */

/**
 * The externally-threaded clock state ({ clockStages: { [clockId]: stage } }).
 * @typedef {Object} TickState
 * @property {Record<string, number>} [clockStages]
 */

/**
 * The slice of a faction record this module reads/writes.
 * @typedef {Object} TPFaction
 * @property {string} [faction]
 * @property {number} [power]
 * @property {boolean} [isGoverning]
 * @property {unknown} [formerNames]
 * @property {Record<string, number>} [_timePressure]
 */

/**
 * The slice of powerStructure this module reads/writes.
 * @typedef {Object} TPPowerStructure
 * @property {TPFaction[]} [factions]
 * @property {{ score?: number }|null} [publicLegitimacy]
 * @property {string} [governingName]
 */

/**
 * The slice of a settlement this module reads.
 * @typedef {Object} TPSettlement
 * @property {TPPowerStructure|null} [powerStructure]
 * @property {Array<Object>} [activeConditions]
 */

/**
 * Structured single-tick report.
 * A single clock-advancement report entry.
 * @typedef {Object} ClockAdvancement
 * @property {string} clockId
 * @property {string} label
 * @property {number} previousStage
 * @property {number} stage
 * @property {number} totalStages
 * @property {string|null} stageDescription
 * @property {boolean} completed
 * @property {string} [triggerDescription]
 */

/**
 * A clock that fell off (its trigger resolved) between ticks.
 * @typedef {Object} ClockResolution
 * @property {string} clockId
 * @property {number} previousStage
 * @property {boolean} resolved
 */

/**
 * Structured single-tick report.
 * @typedef {Object} TimeProgressionTick
 * @property {string} interval
 * @property {string[]} appliedConditions
 * @property {TickFactionDelta[]} factionDeltas
 * @property {Object} [factionSummary]
 * @property {ClockAdvancement[]} clockAdvancements
 * @property {ClockResolution[]} clockResolutions
 * @property {Array<Object>} conditionsExpired
 * @property {Array<Object>} [activeConditions]
 * @property {string[]} summary
 */

// ── Intervals ────────────────────────────────────────────────────────────
// Each interval scales the intensity of applied conditions. Larger
// intervals compound more, but we don't simply multiply — pressures
// have diminishing returns past a point. Use sub-linear scaling.

/** @type {Readonly<Record<string, number>> & { one_month: number }} */
const INTERVAL_SCALES = Object.freeze({
  one_week:   0.25,
  one_month:  1.00,
  one_season: 2.25,    // ~3 months but with diminishing returns
  one_year:   6.00,    // ~12 months but accounting for partial recoveries
});

const VALID_INTERVALS = new Set(Object.keys(INTERVAL_SCALES));

/**
 * @param {string} interval
 * @returns {number}
 */
function intervalScale(interval) {
  return INTERVAL_SCALES[interval] ?? INTERVAL_SCALES.one_month;
}

// ── Legitimacy banding ──────────────────────────────────────────────────
// When a publicLegitimacy.score moves across a band boundary, the
// label / multipliers / boolean flags must update too. Centralized
// here so advance + forecast both produce consistent settlement state.

/**
 * @param {number} score
 * @returns {{ label: string, color: string, govMultiplier: number, crimMultiplier: number }}
 */
function reBand(score) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  if (clamped >= 75) return { label: 'Endorsed',          color: '#1a5a28', govMultiplier: 1.30, crimMultiplier: 0.75 };
  if (clamped >= 60) return { label: 'Approved',          color: '#4a7a2a', govMultiplier: 1.15, crimMultiplier: 0.90 };
  if (clamped >= 45) return { label: 'Tolerated',         color: '#a0762a', govMultiplier: 1.00, crimMultiplier: 1.00 };
  if (clamped >= 30) return { label: 'Contested',         color: '#8a4010', govMultiplier: 0.80, crimMultiplier: 1.15 };
  return { label: 'Legitimacy Crisis', color: '#8b1a1a', govMultiplier: 0.60, crimMultiplier: 1.30 };
}

/**
 * @param {{ score?: number }|null} legitimacy
 * @param {number} delta
 * @returns {({ score?: number } & Record<string, unknown>)|null}
 */
function applyLegitimacyDelta(legitimacy, delta) {
  if (!legitimacy) return legitimacy;
  const newScore = Math.max(0, Math.min(100, Math.round((legitimacy.score || 0) + delta)));
  const band = reBand(newScore);
  return {
    ...legitimacy,
    score: newScore,
    label: band.label,
    color: band.color,
    govMultiplier: band.govMultiplier,
    crimMultiplier: band.crimMultiplier,
    isEndorsed:          newScore >= 75,
    isApproved:          newScore >= 60,
    isTolerated:         newScore >= 45 && newScore < 60,
    isContested:         newScore >= 30 && newScore < 45,
    isLegitimacyCrisis:  newScore < 30,
    governanceFractured: newScore < 30,
  };
}

// ── Clock advancement ───────────────────────────────────────────────────
// Each active condition typically advances exactly one clock per tick.
// Clocks complete at stage 6 and emit a "completion" event in the
// report. Once completed, a clock holds at stage 6 until the trigger
// resolves.

/**
 * @param {TPSettlement} settlement
 * @param {TickState|null|undefined} previousState
 * @returns {{ nextStages: Record<string, number>, advancements: ClockAdvancement[], resolutions: ClockResolution[] }}
 */
function advanceClocks(settlement, previousState) {
  // Re-derive the current clock set from the settlement. Any clock no
  // longer triggered (e.g. supply chain recovered) drops off.
  const liveClocks = deriveEscalationClocks(settlement);
  const liveIds = new Set(liveClocks.map(c => c.id));

  const prevStages = previousState?.clockStages || {};
  /** @type {Record<string, number>} */
  const nextStages = {};
  /** @type {ClockAdvancement[]} */
  const advancements = [];

  for (const clock of liveClocks) {
    const previous = prevStages[clock.id] || 0;
    const nextStage = Math.min(previous + 1, clock.stages.length);
    nextStages[clock.id] = nextStage;
    advancements.push({
      clockId: clock.id,
      label: clock.label,
      previousStage: previous,
      stage: nextStage,
      totalStages: clock.stages.length,
      stageDescription: clock.stages[nextStage - 1] || null,
      completed: nextStage >= clock.stages.length,
      triggerDescription: clock.triggerDescription,
    });
  }

  // Clocks that fell off (no longer triggered) get a 'resolved' note
  // so the report can narrate the recovery.
  /** @type {ClockResolution[]} */
  const resolutions = [];
  for (const oldId of Object.keys(prevStages)) {
    if (!liveIds.has(oldId)) {
      resolutions.push({
        clockId: oldId,
        previousStage: prevStages[oldId],
        resolved: true,
      });
    }
  }

  return { nextStages, advancements, resolutions };
}

// ── Faction-delta application ───────────────────────────────────────────
// Power scores live as numbers on each faction (clamped 0-100). Public
// legitimacy lives as a score + band + flags. The other fields the
// deltas reference (wealth, publicTrust, manpower) are reported in
// the tick but not yet stored as numbers on the faction shape —
// they're band-only. Tier 4.16 (custom user content) will add
// numeric storage for those bands.

/**
 * @param {TPSettlement} settlement
 * @param {TickFactionDelta[]} allDeltas
 * @returns {TPSettlement}
 */
function applyFactionDeltasToSettlement(settlement, allDeltas) {
  if (!allDeltas || allDeltas.length === 0) return settlement;

  const cloned = {
    ...settlement,
    powerStructure: settlement.powerStructure ? {
      ...settlement.powerStructure,
      factions: (settlement.powerStructure.factions || []).map(f => ({ ...f })),
      publicLegitimacy: settlement.powerStructure.publicLegitimacy
        ? { ...settlement.powerStructure.publicLegitimacy }
        : null,
    } : null,
  };

  // Aggregate first so we don't churn through partial states.
  const byFaction = summarizeByFaction(allDeltas);

  for (const { factionId, deltas } of Object.values(byFaction)) {
    const targetSlug = factionId.replace(/^faction\./, '');

    // Find the faction by stable id (slug match).
    const rows = cloned.powerStructure?.factions || [];
    const slugged = (/** @type {unknown} */ name) => typeof name === 'string'
      && name.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') === targetSlug;
    // a change laid up under a name the power had before (an old council's, once its row became the power's) still finds it
    const faction = rows.find(f => f && slugged(f.faction))
      || rows.find(f => Array.isArray(f?.formerNames) && f.formerNames.some(slugged));

    if (!faction) continue;

    // Power: directly applied to the numeric field, clamped 0-100.
    if (typeof deltas.power === 'number') {
      const next = Math.max(0, Math.min(100, (faction.power || 0) + deltas.power));
      faction.power = next;
    }

    // Legitimacy: applied to publicLegitimacy.score AND re-banded
    // ONLY when this faction is the governing faction (legitimacy on
    // the settlement is the governing faction's legitimacy).
    if (typeof deltas.legitimacy === 'number' && cloned.powerStructure?.publicLegitimacy) {
      // Exact comparison: governingName is the governing roster faction's exact
      // name; the old first-token substring match misrouted a faction-targeted
      // legitimacy delta into settlement legitimacy for ~26% of rosters
      // (e.g. "Merchant Guilds" deltas hitting a "Merchant League" government).
      const governingName = cloned.powerStructure?.governingName || '';
      const isGoverning = (faction.isGoverning === true)
        || (governingName
          && faction.faction
          && governingName.toLowerCase() === faction.faction.toLowerCase());
      if (isGoverning) {
        cloned.powerStructure.publicLegitimacy = applyLegitimacyDelta(
          cloned.powerStructure.publicLegitimacy,
          deltas.legitimacy,
        );
      }
    }

    // Wealth / publicTrust / manpower: tracked in tick output (see
    // composer below) but not yet stored on the faction. We DO mirror them
    // onto the faction as string-suffixed delta lines so consumers reading
    // the live shape can show "wealth pressure" without a separate surface.
    // Clone _timePressure before writing rather than mutating in place. The
    // faction here is a shallow copy (`{ ...f }`), so an inherited _timePressure
    // still points at the ORIGINAL faction's object — mutating it would leak into
    // the input (corrupting the pre-tick snapshot the pause/resume re-run reads,
    // and throwing on an immer-frozen input). A fresh copy keeps every tick pure.
    let touchedPressure = false;
    const nextPressure = { ...(faction._timePressure || {}) };
    for (const field of ['wealth', 'publicTrust', 'manpower']) {
      if (typeof deltas[field] === 'number') {
        nextPressure[field] = (nextPressure[field] || 0) + deltas[field];
        touchedPressure = true;
      }
    }
    if (touchedPressure) faction._timePressure = nextPressure;
  }

  return cloned;
}

// ── Composer: single tick ───────────────────────────────────────────────

/**
 * Advance the settlement by one interval. Returns the new settlement,
 * a structured report, and the next clock state.
 *
 * @param {TPSettlement} settlement
 * @param {Object} [options]
 * @param {TickInterval} [options.interval='one_month']
 * @param {string[]}     [options.activeConditions]      Archetype keys (e.g. 'plague').
 *                                                       When omitted, reads from
 *                                                       settlement.activeConditions
 *                                                       (Tier 2.3 canonical state).
 * @param {TickState|null} [options.previousTickState]   { clockStages: { [clockId]: int } }
 * @returns {{ newSettlement: TPSettlement, tick: TimeProgressionTick, nextTickState: TickState|null }}
 */
export function advanceTime(settlement, options = {}) {
  const {
    interval = 'one_month',
    activeConditions: overrideConditions,
    previousTickState = null,
  } = options;

  // Source of truth for "what archetypes apply this tick":
  //   - explicit options.activeConditions wins (allows callers to
  //     simulate hypothetical "what if plague" without mutating state),
  //   - otherwise read from canonical settlement.activeConditions
  //     (Phase 16 Tier 2.3).
  const sourceArchetypes = Array.isArray(overrideConditions)
    ? overrideConditions
    : activeArchetypes(settlement);

  if (!settlement) {
    return {
      newSettlement: settlement,
      tick: {
        interval,
        appliedConditions: [],
        factionDeltas: [],
        clockAdvancements: [],
        clockResolutions: [],
        conditionsExpired: [],
        summary: [],
      },
      nextTickState: previousTickState,
    };
  }

  const usableInterval = VALID_INTERVALS.has(interval) ? interval : 'one_month';
  const scale = intervalScale(usableInterval);

  // ── 1. Collect faction deltas from every active condition ───────────
  /** @type {TickFactionDelta[]} */
  const allDeltas = [];
  for (const conditionArchetype of sourceArchetypes) {
    /** @type {TickFactionDelta[]} */
    // @ts-ignore -- factionRelationshipUpdate.js declares its updates only as
    // Array<Object>; the shape mirror above is the documented update record.
    const deltas = recalculateFactionRelationships(
      settlement,
      { type: `CONDITION_TICK_${conditionArchetype.toUpperCase()}` },
      { archetype: conditionArchetype },
    );
    // Scale by interval (per-week is a quarter as intense as per-month
    // for the same condition).
    for (const d of deltas) {
      allDeltas.push({
        ...d,
        delta: typeof d.delta === 'number' ? Math.round(d.delta * scale) : d.delta,
        reason: `[${usableInterval} tick] ${d.reason}`,
      });
    }
  }

  // ── 2. Apply faction deltas to the cloned settlement ───────────────
  let newSettlement = applyFactionDeltasToSettlement(settlement, allDeltas);

  // ── 3. Age + expire canonical settlement conditions (regardless of
  //      whether the caller passed an override) ────────────────────────
  newSettlement = withTickedConditionDurations(newSettlement, usableInterval);
  const expiryResult = withExpiredConditionsRemoved(newSettlement);
  newSettlement = expiryResult.settlement;
  /** @type {Array<{ label: string, duration: { elapsedTicks: number } }>} */
  // @ts-ignore -- activeConditions.js declares expired only as Array<Object>;
  // canonical conditions always carry label + duration.elapsedTicks.
  const conditionsExpired = expiryResult.expired;

  // ── 4. Advance clocks (against the NEW settlement state so a clock
  //      that lifted in step 2 is correctly seen as resolved) ─────────
  const { nextStages, advancements, resolutions } = advanceClocks(newSettlement, previousTickState);

  // ── 5. Build the report ────────────────────────────────────────────
  const summary = [];
  if (sourceArchetypes.length) {
    summary.push(`${usableInterval.replace(/_/g, ' ')} passed. Active conditions: ${sourceArchetypes.join(', ')}.`);
  } else {
    summary.push(`${usableInterval.replace(/_/g, ' ')} passed under no active conditions.`);
  }
  for (const adv of advancements) {
    if (adv.completed) {
      summary.push(`${adv.label} reached its final stage: "${adv.stageDescription}"`);
    } else {
      summary.push(`${adv.label} advanced to stage ${adv.stage}/${adv.totalStages}: "${adv.stageDescription}"`);
    }
  }
  for (const res of resolutions) {
    summary.push(`Clock resolved: ${res.clockId} (was at stage ${res.previousStage}).`);
  }
  for (const exp of conditionsExpired) {
    summary.push(`Condition expired: ${exp.label} (after ${exp.duration.elapsedTicks.toFixed(2)} ticks).`);
  }

  const tick = {
    interval: usableInterval,
    appliedConditions: [...sourceArchetypes],
    factionDeltas: allDeltas,
    factionSummary: summarizeByFaction(allDeltas),
    clockAdvancements: advancements,
    clockResolutions: resolutions,
    conditionsExpired,
    activeConditions: deriveAllActiveConditions(newSettlement),
    summary,
  };

  return {
    newSettlement,
    tick,
    nextTickState: { clockStages: nextStages },
  };
}

// ── Forecast helper: multi-tick projection without committing ───────────

/**
 * Run N ticks against a clone and return both the final projected
 * settlement and the accumulated report. Does NOT mutate the input.
 *
 * Useful for "if nothing changes by winter" surfaces and Tier 6.1 AI
 * grounding. The cumulative summary lets the AI overlay narrate the
 * full trajectory rather than a single tick.
 *
 * @param {TPSettlement}  settlement
 * @param {Object}        [options]                       Same as advanceTime, plus `ticks`.
 * @param {number}        [options.ticks=1]               How many tick cycles to run.
 * @param {TickInterval}  [options.interval='one_month']
 * @param {string[]}      [options.activeConditions=[]]
 * @param {TickState|null} [options.previousTickState]
 * @returns {{ projectedSettlement: TPSettlement, ticks: TimeProgressionTick[], finalState: TickState|null }}
 */
export function forecastTime(settlement, options = {}) {
  const { ticks = 1, previousTickState = null, ...tickOptions } = options;
  const safeTicks = Math.max(1, Math.min(24, Math.round(ticks)));

  let current = settlement;
  let state = previousTickState;
  /** @type {TimeProgressionTick[]} */
  const ticksOut = [];

  for (let i = 0; i < safeTicks; i++) {
    const { newSettlement, tick, nextTickState } = advanceTime(current, {
      ...tickOptions,
      previousTickState: state,
    });
    current = newSettlement;
    state = nextTickState;
    ticksOut.push(tick);
  }

  return {
    projectedSettlement: current,
    ticks: ticksOut,
    finalState: state,
  };
}

// ── Diagnostic helpers ──────────────────────────────────────────────────

/**
 * Aggregate forecast across all ticks. Returns:
 *   { totalDeltas: byFaction, summaryLines: string[], clocksAtFinal }
 * @param {{ ticks?: TimeProgressionTick[], finalState?: TickState|null }|null|undefined} forecast
 * @returns {{ totalDeltas: Object, summaryLines: string[], clocksAtFinal: Record<string, number> }}
 */
export function summarizeForecast(forecast) {
  if (!forecast || !Array.isArray(forecast.ticks)) {
    return { totalDeltas: {}, summaryLines: [], clocksAtFinal: {} };
  }

  // Flatten + summarize all faction deltas across ticks.
  const allDeltas = forecast.ticks.flatMap(t => t.factionDeltas || []);
  const totalDeltas = summarizeByFaction(allDeltas);

  // Flat narrative lines.
  const summaryLines = forecast.ticks.flatMap(t => t.summary || []);

  return {
    totalDeltas,
    summaryLines,
    clocksAtFinal: forecast.finalState?.clockStages || {},
  };
}

/** Supported intervals — useful for UI affordances + drift detection. */
export function supportedIntervals() {
  return Array.from(VALID_INTERVALS);
}
