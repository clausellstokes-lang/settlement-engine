/**
 * domain/editKit/ready/character.js: THE LINE IN QUOTES AT THE HEAD (QUILLS 2, pool 3), asked again of its own writer
 * (narrative/historyCoherence.js :: buildStressProfile) over the events that stand; then the house's ready ones (data/readyLines/character.js).
 */
import { buildStressProfile } from '../../../generators/narrative/historyCoherence.js';
import { CHARACTER_LINES } from '../../../data/readyLines/character.js';
import { factsOf } from '../../facts/factsOf.js';
import { asWords, linesHere, saidOver, seedOf } from './handful.js';

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, address, field }) {
  const events = settlement.history?.historicalEvents;
  if (!Array.isArray(events) || !events.length) return [];
  const facts = factsOf(settlement);
  return asWords(field, [
    ...saidOver(`${seedOf(settlement)}::ready::${address}`, 60, () => buildStressProfile(events, settlement.tier, settlement.config, facts)),
    ...linesHere(settlement, CHARACTER_LINES, 'character'),
  ]);
}
