/**
 * domain/seat/rulerOfOnePower.js: WHO HOLDS THE SEAT FOR ONE POWER IS FIRST OF NO OTHER (the chair's ruling of 2026-12-22): a page that
 * says "Officials, holds the seat" and "Merchants, could contend" may not name the same person first of both. While anybody else stands
 * in the other power, the ruler gives that rung up: a member there still, unranked, with the house they come from; the others' ranks are
 * dealt again in their order (the ranked first, the unranked after, as the list has them). Where nobody else stands in it they keep it.
 *
 * Only where the ranking decided the seat (`seat.from` 'born'): an older record and a saved place stand as they are. No roll, no clock.
 * @enforced-by tests/domain/seat/rulerOfOnePower.test.js
 */
import { seatPowerOf } from './governmentRecord.js';

/** @typedef {Record<string, any>} Rec */

const RANKS = 3;
/** @param {Rec} card @param {string} power @returns {Rec | null} */
const placeIn = (card, power) => (Array.isArray(card?.memberships) ? card.memberships.find((/** @type {Rec} */ m) => m?.power === power) : null) ?? null;

/** The one in the seat, where the ranking decided it; null for an empty seat and for every other record. @param {Rec | null | undefined} settlement @param {Rec[]} [people] @returns {Rec | null} */
export function rulerInOneSeat(settlement, people = settlement?.npcs) {
  if (settlement?.powerStructure?.seat?.from !== 'born' || !Array.isArray(people)) return null;
  const power = seatPowerOf(settlement);
  return people.find((card) => !card?.ousted && placeIn(card, power)?.rank === 1) ?? null;
}

/**
 * @param {Rec} settlement @param {Rec[]} [people] its cards, whose `memberships` are written again in place
 * @param {ReadonlyArray<string> | null} [only] the powers to look at; null for every one
 * @returns {string[]} the ids of those whose place moved
 */
export function rulerLeavesOtherFirsts(settlement, people = settlement?.npcs, only = null) {
  const ruler = rulerInOneSeat(settlement, people);
  if (!ruler) return [];
  const holds = seatPowerOf(settlement);
  /** @type {Set<string>} */ const moved = new Set();
  const lay = (/** @type {Rec} */ card, /** @type {string} */ power, /** @type {number | null} */ rank) => {
    if (placeIn(card, power)?.rank === rank) return;
    card.memberships = card.memberships.map((/** @type {Rec} */ m) => (m?.power === power ? { ...m, rank } : m));
    moved.add(String(card.id));
  };
  for (const { power, rank } of ruler.memberships) {
    if (rank !== 1 || power === holds || (only && !only.includes(power))) continue;
    const others = people.filter((card) => card !== ruler && !card?.ousted && placeIn(card, power));
    if (!others.length) continue;
    const ranked = others.filter((card) => Number.isInteger(placeIn(card, power)?.rank)).sort((a, b) => placeIn(a, power)?.rank - placeIn(b, power)?.rank);
    lay(ruler, power, null);
    [...ranked, ...others.filter((card) => !ranked.includes(card))].forEach((card, i) => lay(card, power, i < RANKS ? i + 1 : null));
  }
  return [...moved];
}
