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
