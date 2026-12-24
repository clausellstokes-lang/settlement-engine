/**
 * domain/townEdit/placesMade.js: A TIE ITS MAKER CHOSE IS THEIRS (the owner's word of 2026-12-24: "A tie you wrote yourself stays as you
 * wrote it."). The kinds of change that choose a tie mark it in `townPlaces.made`, by its id, its second person and its kind, so that the
 * rule that fits the ties to the places (generators/people/tiesFollow.js) never asks it. A tie drawn anew under the same id is not theirs.
 */
import { makersMarkOf } from '../../generators/people/tiesFollow.js';

/** @typedef {Record<string, any>} Rec */

/**
 * @param {Rec} settlement written in place @param {Rec} tie the row the maker chose
 * @returns {import('./delta.js').DeltaLine[]} the line of the record's part that keeps the mark
 */
export function makersTie(settlement, tie) {
  const places = settlement.townPlaces ?? {};
  const mark = makersMarkOf(tie);
  settlement.townPlaces = { ...places, made: [...(places.made ?? []).filter((/** @type {Rec} */ m) => m.id !== mark.id), mark] };
  return [{ op: 'change', thing: { kind: 'part', name: 'townPlaces' }, cause: 'attribute_set' }];
}
