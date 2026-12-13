// src/data/foodKindsTerm.js: THE KINDS TERM OF FOOD SECURITY, ONE HOME (STAPLE BUILD 2, unit U4; E-143 point 5 (C), a
// STARTING FIGURE of the chair's reading, E-150 point 4 and E-153 point 3 (a)).
// No import. Pure: no branch on anything but its own argument, no PRNG, no clock, no store, no I/O.
// A place short of the kinds of food its size expects (a starch, an animal food, plants: the food record's
// `staple.short`, generators/stapleOf.js) has its food band read this many points of gap lower for each kind it lacks.
// The pounds and their published share (`deficitPct`, the record's `gapPct`) stand: the term moves the band, its label
// and its flags (foodGenerator.js, foodBalance.js :: deriveFoodRecord), and the record's own check reads it too
// (domain/edit/recordInvariants.js :: V-BAND-FOODSEC). It stands beside the band ladders, not in them: their leaf
// spells each cut once (data/bandLadders.js), and this is a term, not a cut.

/** The points of gap one missing kind adds to the band's number. */
export const FOOD_KINDS_TERM = Object.freeze({ gapPctPerKind: 5 });

/**
 * The points of gap a stored staple's shortfall adds to the band's number: 0 for a place that meets its kinds, a lean
 * thorp included, and for an old town with no staple stored.
 * @param {unknown} staple the food record's `staple` @returns {number}
 */
export function foodKindsGapOf(staple) {
  const short = staple && typeof staple === 'object' ? Number(/** @type {{ short?: unknown }} */ (staple).short) : 0;
  return Number.isFinite(short) && short > 0 ? short * FOOD_KINDS_TERM.gapPctPerKind : 0;
}
