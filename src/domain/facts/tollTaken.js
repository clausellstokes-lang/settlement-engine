/**
 * domain/facts/tollTaken.js: IS THERE ANYBODY HERE WHO TAKES A TOLL (round 2 of 2026-12-25, road.md class 6).
 *
 * A toll needs somebody to take it: a gate where one is taken (`defense/defenseFacts.js :: hasTollGate`), a toll house, a customs house or a
 * bridge. The income's toll row (generators/economy/economicState.js), the toll chain (generators/computeActiveChains.js) and the page that
 * prints a stored chain (display/tradeListDisplay.js :: chainStandingOf) ask it here, so that none of them stands without the others.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/coherence/round2RoadTolls.test.js
 */
import { ACCESS_ONLY, liveInstitutionNames } from './liveInstitutionNames.js';
import { defenseFactsOf } from '../defense/defenseFacts.js';

/** A house that takes a toll or a duty on what passes. */
const TOLL_HOUSE = /toll|customs|bridge/i;

/** @param {{ institutions?: unknown } | null | undefined} settlement a record, or its institutions alone @returns {boolean} */
export const tollTakenHere = (settlement) => defenseFactsOf(settlement).hasTollGate
  || liveInstitutionNames(/** @type {Parameters<typeof liveInstitutionNames>[0]} */ (settlement)).some((name) => !ACCESS_ONLY.test(name) && TOLL_HOUSE.test(name));

/** The chain of the toll taken on what passes, on every route that is a hub. */
export const TOLL_CHAIN = 'crossroads_trade';
/** The chain of the pass, whose toll is taken by its own houses: a pass nobody comes over yields none. */
export const PASS_CHAIN = 'mountain_pass_trade';

/**
 * Does anybody pass here to pay one: every road but none at all. The rows of the docks, of the river, of the crossroads and of the pass ask it among the
 * incomes, and the two chains among the chains, whatever a house may send and fetch by magic. @param {unknown} route the trade route @returns {boolean}
 */
export const passedHere = (route) => String(route ?? '') !== 'isolated';
