/**
 * history/pastBeforeTheGovernment.js: THE PAST, ASKED FOR BEFORE THE GOVERNMENT (the governments, TWO 4).
 *
 * History is written late, and the way a place is ruled leans on it. So the great events are asked for early, just
 * before the one roll, and they are THE SAME events the town prints: the same function
 * (`historyGenerator.js :: openingOfHistory`) on history's own stream (`<seed>::generateNarratives`), with the houses
 * as they stand at that moment. Those houses are handed back as `houses` and go to `generateHistory` too (its last
 * argument), because the house that fits the government may change between the two; so both agree by construction.
 *
 * It takes nothing out of a stream: the stream is made here, read, and dropped, and history reads its own from the
 * start again. Nor does it note a line in the open presumption ledger: what is drawn here is printed by nobody.
 */
import { createPRNG } from '../../kernel/prng.js';
import { clearActiveRng, setActiveRng } from '../../kernel/rngContext.js';
import { withPresumptionLedger } from '../../domain/facts/presumptionLedger.js';
import { pastReasonsOf } from '../../domain/seat/pastReasons.js';
import { openingOfHistory } from '../historyGenerator.js';

/** The step whose stream history is drawn on (`steps/generateNarratives.js`; the runner forks by the step's name). */
export const HISTORY_STREAM = 'generateNarratives';

/**
 * @typedef {object} PastBefore
 * @property {any[]} houses the houses the past was read on; hand the whole object to `generateHistory`
 * @property {Array<{ templateType: string|null, name: string, severity: string, yearsAgo: number }>} events the great events, oldest first
 * @property {import('../../domain/seat/pastReasons.js').PastReason[]} reasons what of it leans on the way of ruling
 */

/**
 * @param {object} birth
 * @param {string} birth.seed the settlement's own seed (`ctx._seed`)
 * @param {string} birth.tier
 * @param {any} birth.config the effective config
 * @param {any[]} birth.institutions the houses as they stand now, BEFORE any swap
 * @param {any} birth.economicState the last economy
 * @param {any} birth.powerStructure
 * @param {unknown} [birth.generationContext]
 * @returns {PastBefore}
 */
export function pastBeforeTheGovernment({ seed, tier, config, institutions, economicState, powerStructure, generationContext = null }) {
  const houses = Object.freeze([...(institutions || [])]);
  const previous = setActiveRng(createPRNG(seed).fork(HISTORY_STREAM));
  try {
    const { result } = withPresumptionLedger(() => openingOfHistory(
      tier, { ...config, _seed: seed }, institutions || [], economicState, powerStructure, generationContext, null,
    ));
    const events = result.timeline.map((/** @type {any} */ e) => ({
      templateType: e.templateType ?? null, name: e.name, severity: e.severity, yearsAgo: e.yearsAgo,
    }));
    return Object.freeze({ houses: /** @type {any[]} */ (houses), events, reasons: pastReasonsOf(events) });
  } finally {
    clearActiveRng(previous);
  }
}
