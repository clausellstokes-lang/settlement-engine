/**
 * narrative/siegeCapability.js — turns a recent military or political event
 * into the history-informed tension sentence used by the coherence pass.
 */

import { isOrAre } from '../../domain/facts/shapingEvent.js';

/**
 * Return a string describing the current state of tensions when recent history
 * supports one. Historical pass-through behavior is preserved for callers
 * that provide no qualifying event; generateCoherence deliberately filters
 * those non-string returns before storing `history.siegeNarrative`.
 */
export const generateSiegeCapability = (
  historicalEvents,
  currentTensions,
  age,
) => {
  if (!historicalEvents || historicalEvents.length === 0) {
    return currentTensions;
  }

  const recentEvents = historicalEvents
    .slice(0, 3)
    // COHERENCE-PRESUME (the chair's ruling B): the line says "still present in living memory", so its
    // event is inside sixty years (heraldCausalGrammar.js :: TIME_BANDS, "older than its bearers")
    // however old the town is; thirty per cent of an old town's age reached ninety.
    .filter(event => event.yearsAgo < Math.max(30, age * 0.3) && event.yearsAgo <= 60);
  if (!recentEvents.length) return currentTensions;

  const hasMilitaryHistory = recentEvents.some(
    event => event.type === 'political' || event.type === 'disaster',
  );
  if (!hasMilitaryHistory) return currentTensions;

  const recentEvent = recentEvents[0];
  if (!recentEvent?.name) return currentTensions;

  // currentTensions is normally an array of history tension records. Rendering
  // that array directly produced "[object Object]"; choose the first usable
  // piece of authored prose and retain the legacy fallback when none exists.
  const tensionList = Array.isArray(currentTensions)
    ? currentTensions
    : [currentTensions];
  // The `tension?.title` arm was deleted as writerless (see dailyLifeLogic.js for the
  // key-set proof); `description` is the authored prose and `type` the token, both
  // written unconditionally, so the prose this picks is unchanged for every record.
  const primaryTension = tensionList
    .map(tension =>
      typeof tension === 'string'
        ? tension
        : tension?.description || tension?.type
    )
    .find(Boolean);
  const eventName = String(recentEvent.name).replace(
    /^(?:the|a|an)\s+/i,
    '',
  );
  const tensionClause = String(
    primaryTension || 'Its effects shape current decisions',
  ).trim().replace(/^[a-z]/, (letter) => letter.toUpperCase()); // it stands as a sentence of its own
  const punctuatedTension = /[.!?]$/.test(tensionClause)
    ? tensionClause
    : `${tensionClause}.`;

  return (
    `The ${eventName} ${isOrAre(eventName)} still present in living memory. ` +
    punctuatedTension
  );
};

/**
 * The store's plural event names: the two a page prints as one thing (domain/display/historyShown.js :: EVENT_NAMES_SHOWN, whose keys they
 * are; tests/generators/eventVerb.test.js holds the two lists to each other). Written here and not read from that file: the first page loads
 * it, and a generator that imported it would carry this side of the forge onto the first page (tests/build).
 */
export const PLURAL_EVENT_NAMES = Object.freeze(['The Plague Years', 'The Heresy Trials']);

/**
 * THE VERB AN EVENT'S NAME TAKES (the chair's order of 2026-12-25): "is" for one thing, "are" where the name is one of the store's plural
 * names. With or without its article. A page that prints such a name as one thing sets the verb to it again (historyShown.js :: `spelled`).
 * @param {unknown} name @param {string} [one] @param {string} [many] @returns {string}
 */
export function eventVerb(name, one = 'is', many = 'are') {
  const bare = String(name ?? '').trim().replace(/^(?:the|a|an)\s+/i, '').toLowerCase();
  return PLURAL_EVENT_NAMES.some((plural) => plural.replace(/^The\s+/, '').toLowerCase() === bare) ? many : one;
}
