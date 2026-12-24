/**
 * domain/seat/rulerOfOnePower.js: WHO HOLDS THE SEAT FOR ONE POWER IS FIRST OF NO OTHER (the chair's ruling of 2026-12-22): a page that
 * says "Officials, holds the seat" and "Merchants, could contend" may not name the same person first of both. Nobody leads two powers
 * (the owner's word of 2026-12-24): the one sum lays every place so (generators/people/standing.js). Here, who sits in the seat, where the
 * ranking decided it (`seat.from` 'born'). No roll, no clock.
 * @enforced-by tests/domain/seat/rulerOfOnePower.test.js
 */
import { seatPowerOf } from './governmentRecord.js';

/** @typedef {Record<string, any>} Rec */

/** @param {Rec} card @param {string} power @returns {Rec | null} */
const placeIn = (card, power) => (Array.isArray(card?.memberships) ? card.memberships.find((/** @type {Rec} */ m) => m?.power === power) : null) ?? null;

/** The one in the seat, where the ranking decided it; null for an empty seat and for every other record. @param {Rec | null | undefined} settlement @param {Rec[]} [people] @returns {Rec | null} */
export function rulerInOneSeat(settlement, people = settlement?.npcs) {
  if (settlement?.powerStructure?.seat?.from !== 'born' || !Array.isArray(people)) return null;
  const power = seatPowerOf(settlement);
  return people.find((card) => !card?.ousted && placeIn(card, power)?.rank === 1) ?? null;
}
