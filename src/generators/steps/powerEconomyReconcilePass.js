/**
 * Step 12c: powerEconomyReconcilePass
 *
 * Finalizes the economy -> power edge after economyReconcilePass has produced
 * the final economic state. It replays the original power intent on its original
 * named RNG stream, refreshes economy-dependent legitimacy/power/relationship
 * projections, and preserves any neighbour factions already rolled.
 *
 * This is deliberately a one-way, bounded closeout. It does not mutate the
 * institution roster and factionCorrelationPass does not run again, so the
 * institutions -> economy -> power -> institutions loop cannot become an
 * unbounded fixpoint.
 *
 * UNDER THE GRID'S LAW (seat law 3) THE GOVERNMENT IS DECIDED HERE, ONCE: over the last economy the contest says who holds the
 * seat, one roll says how, and the answer is laid on the structure (`power/seatDecision.js`). No step before this one knows a
 * government's name, and no step after it asks again.
 */

import { registerStep } from '../pipeline.js';
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js';
import { decideTheSeat } from '../power/seatDecision.js';
import {
  assertPowerEconomyFreshness,
  reconcilePowerStructure,
  refreshPowerGenerationTraces,
} from '../power/economyReconciliation.js';

registerStep('powerEconomyReconcilePass', {
  deps: ['economyReconcilePass'],
  reads: ['economicState', 'effectiveConfig', 'institutions', 'powerIntent', 'powerStructure', 'stress', 'tier'],
  readsVersion: { economicState: 'reconciled', stress: 'reconciled' }, // the whole point of this pass
  provides: [],
  mutates: ['powerStructure'],
  phase: 'power',
}, (ctx) => {
  // The runner hands the pins through the context under its reserved key; absent pins mean
  // today's behaviour exactly. The same spelling `generatePopulation.js` and
  // `assembleInstitutions.js` already carry.
  const pins = ctx.__pins || null;
  const { beforeFactions } = reconcilePowerStructure(
    ctx.powerStructure,
    ctx.economicState,
    ctx.powerIntent,
    ruledByTheGrid(ctx.effectiveConfig) ? { pins, decide: (/** @type {any} */ told) => decideTheSeat({
      told, tier: ctx.tier, seed: ctx._seed, config: ctx.effectiveConfig, institutions: ctx.institutions, economicState: ctx.economicState,
      crisis: (Array.isArray(ctx.stress) ? ctx.stress : ctx.stress ? [ctx.stress] : []).map((/** @type {any} */ e) => e?.type).filter(Boolean),
    }) } : { pins },
  );
  refreshPowerGenerationTraces(
    ctx,
    beforeFactions,
    ctx.powerStructure,
    ctx.powerIntent,
  );
  assertPowerEconomyFreshness(
    ctx.powerStructure,
    ctx.economicState,
    ctx.tier,
    { pins },
  );
  return {};
});
