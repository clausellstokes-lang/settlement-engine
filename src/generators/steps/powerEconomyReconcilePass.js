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
 * government's name, and no step after it asks again. Before the roll the past is asked for (the same events the history
 * prints), and handed on as `ctx.past`. After it the house that fits the government may take another's place; the economy is
 * then worked out once more on its own stream, and the shares and the legitimacy projected over it with the seat HELD: the
 * way is not rolled again. A house takes another's place at the birth alone, never where a saved settlement is worked over.
 */

import { chooseOrPin, registerStep } from '../pipeline.js';
import { createPRNG } from '../../kernel/prng.js';
import { clearActiveRng, setActiveRng } from '../../kernel/rngContext.js';
import { slugify } from '../../kernel/slugify.js';
import { institutionalCatalog } from '../../data/institutionalCatalog.js';
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js';
import { decisionOf } from '../../domain/seat/governmentRecord.js';
import { recordTrace } from '../../domain/trace.js';
import { pastBeforeTheGovernment } from '../history/pastBeforeTheGovernment.js';
import { decideTheSeat, fitTheHouse } from '../power/seatDecision.js'; import { institutionToggleFor } from '../institutionToggleReader.js';
import {
  assertPowerEconomyFreshness,
  intentOver,
  reconcilePowerStructure,
  refreshPowerGenerationTraces,
} from '../power/economyReconciliation.js';
import { computeEconomyState } from './generateEconomy.js';
import { reconcileEconomy } from './economyReconcilePass.js';

registerStep('powerEconomyReconcilePass', {
  deps: ['economyReconcilePass'],
  reads: ['economicState', 'effectiveConfig', 'generationContext', 'institutions', 'powerIntent', 'powerStructure', 'stress', 'tier'],
  readsVersion: { economicState: 'reconciled', stress: 'reconciled' }, // the whole point of this pass
  provides: [],
  // the grid's law alone writes the houses and, where one took another's place, the economy over them
  mutates: ['powerStructure', 'institutions', 'economicState', 'spatialLayout', 'availableServices', 'powerIntent'],
  scratch: ['past'], // the great events the way of ruling leaned on, for generateNarratives (the grid's law)
  phase: 'power',
}, (ctx) => {
  // The runner hands the pins through the context under its reserved key; absent pins mean
  // today's behaviour exactly. The same spelling `generatePopulation.js` and
  // `assembleInstitutions.js` already carry.
  const pins = ctx.__pins || null;
  if (ruledByTheGrid(ctx.effectiveConfig)) return governTheBirth(ctx, pins);
  const { beforeFactions } = reconcilePowerStructure(
    ctx.powerStructure,
    ctx.economicState,
    ctx.powerIntent,
    { pins },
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

/**
 * The pass under the grid's law. @param {any} ctx @param {any} pins @returns {Record<string, any>} the step's patch
 */
function governTheBirth(ctx, pins) {
  const { tier, effectiveConfig: config, institutions, _seed: seed } = ctx;
  let powerIntent = intentOver(ctx.powerIntent, institutions); // the powers are weighed over the houses that stand now
  const crisis = (Array.isArray(ctx.stress) ? ctx.stress : ctx.stress ? [ctx.stress] : []).map((/** @type {any} */ e) => e?.type).filter(Boolean);
  const demanding = ctx.powerStructure.factions.map((/** @type {any} */ f) => ({ ...f })); // whose wants the economy reckoned
  /** @type {any} */ let past = null;
  const { beforeFactions } = reconcilePowerStructure(ctx.powerStructure, ctx.economicState, powerIntent, {
    pins, housesMoved: true,
    decide: (/** @type {any} */ told) => {
      past = pastBeforeTheGovernment({ seed, tier, config, institutions, economicState: ctx.economicState, powerStructure: ctx.powerStructure, generationContext: ctx.generationContext });
      return decideTheSeat({ told, tier, seed, config, institutions, economicState: ctx.economicState, crisis, past: past.reasons });
    },
  });
  // a HELD power structure decided nothing here: no past was asked for and no house gives way; and HELD houses are the maker's: none is swapped.
  // A saved settlement worked over for a change holds its own (`_housesAreTheRecords`, domain/townEdit/houseWorking.js): the swap is the birth's alone
  const housesHeld = ctx._housesAreTheRecords === true || chooseOrPin(pins, 'institutions', () => null) !== null;
  const decision = past && !housesHeld ? decisionOf(ctx.powerStructure) : null;
  const swap = decision ? fitTheHouse(institutions, decision, tier, ({ category, name }) => {
    const row = /** @type {any} */ (institutionalCatalog)[tier]?.[category]?.[name];
    const house = row ? { category, name, ...row, source: 'generated' } : null;
    return house && ctx.generationContext.worldLaw.allowsInstitution(house) ? house : null;
  }, (name) => { const asked = institutionToggleFor(config._institutionToggles, [tier], 'Government', name); return !!asked && asked.require !== true && (asked.allow === false || asked.forceExclude === true); }) : null;
  /** @type {Record<string, any>} */ let patch = {};
  if (swap) {
    for (const [name, result] of [[swap.leaves, 'gave_way'], [swap.comes, 'speaks_for_the_government']]) {
      if (name) recordTrace(ctx, {
        targetType: 'institution', targetId: `institution.${slugify(name, { sep: '_', asciiLower: true })}`,
        step: 'powerEconomyReconcilePass', result,
        causes: [{ source: 'powerStructure.seat', effect: 'the house that fits', reason: 'A government house stands only where its own words agree with the government.' }],
      });
    }
    patch = economyOverTheHouses({ ...ctx, powerStructure: { factions: demanding } }, seed);
    if (Array.isArray(ctx.simulationTrace)) {
      const first = ctx.simulationTrace.findIndex((/** @type {any} */ t) => t.step === 'economyReconcilePass');
      const again = ctx.simulationTrace.filter((/** @type {any} */ t) => t.step === 'economyReconcilePass').slice(patch.traced);
      const others = ctx.simulationTrace.filter((/** @type {any} */ t) => t.step !== 'economyReconcilePass');
      if (first >= 0) {
        // the receipts keep one unbroken count in the order they stand, as a trace nothing was taken from does
        const kept = [...others.slice(0, first), ...again, ...others.slice(first)].map((entry, ts) => ({ ...entry, ts }));
        ctx.simulationTrace.splice(0, ctx.simulationTrace.length, ...kept);
        if (typeof ctx._traceClock === 'number') ctx._traceClock = kept.length;
      }
    }
    delete patch.traced;
    powerIntent = intentOver(powerIntent, institutions);
    reconcilePowerStructure(ctx.powerStructure, patch.economicState, powerIntent, { pins, housesMoved: true });
  }
  refreshPowerGenerationTraces(ctx, beforeFactions, ctx.powerStructure, powerIntent);
  assertPowerEconomyFreshness(ctx.powerStructure, patch.economicState ?? ctx.economicState, tier, { pins });
  return { ...patch, past, powerIntent };
}

/**
 * The economy worked out once more over the houses as they now stand, each part on the stream it was first drawn on.
 * @param {any} ctx @param {string} seed @returns {any} the economy's keys, and how many receipts it had before
 */
function economyOverTheHouses(ctx, seed) {
  const traced = (ctx.simulationTrace || []).filter((/** @type {any} */ t) => t.step === 'economyReconcilePass').length;
  const root = createPRNG(seed);
  /** @template T @param {string} step @param {(rng: any) => T} work @returns {T} */
  const on = (step, work) => {
    const rng = root.fork(step);
    const previous = setActiveRng(rng);
    try { return work(rng); } finally { clearActiveRng(previous); }
  };
  const economicState = ctx._rosterChangedAfterEconomy ? ctx.economicState : on('generateEconomy', () => computeEconomyState(ctx));
  return { ...on('economyReconcilePass', () => reconcileEconomy({ ...ctx, economicState })), traced };
}
