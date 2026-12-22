/**
 * data/criminalPowerTuning.js: THE CRIMINAL POWER'S NUMBERS, IN ONE FILE (the chair's ruling R3 of 2026-12-21; the
 * design of the chair's record AB-5 point 4). EVERY NUMBER BELOW IS THE OWNER'S TO STRIKE. The values are the
 * measure's (docs/chair/2026-12-21/twenty-fifth/crime/MEASURE.md); the rules that read them are
 * `src/generators/economy/criminalPower.js`.
 */
export const CRIMINAL_POWER_TUNING = Object.freeze({
  /** THE DIAL, the owner's to strike: how much a point of money buys at the first point (par; never more) */
  dial: 1,
  /** the owner's to strike: the road's ceiling, in points of the hundred, and its rise for each rung of prosperity */
  ceilBase: 20,
  ceilStep: 5,
  /** the owner's to strike: the watch leaves max(watchFloor, 1 - order / watchSpan) of crime */
  watchFloor: 0.12,
  watchSpan: 170,
  /** the owner's to strike: a broken chain of the watch keeps this share of the watch's cut */
  brokenChain: 0.5,
  /** the owner's to strike: the faith leaves min(1, max(faithFloor, 1 - (religion - 50) / faithSpan)) of crime */
  faithFloor: 0.72,
  faithSpan: 290,
  /** the owner's to strike (R1): the reading is 100 x (1 - e^(-points / K)); K keeps today's middle criminal town */
  K: 6.11,
  /** the owner's to strike (R2): S x the maker's crime dial through the brakes, in every town; "none" 0, "as today" 0.55 */
  S: 0.55,
  /** the owner's to strike: what remains of crime cuts order by this share of the reading */
  orderCut: 0.4,
  /** the owner's to strike: the reading never falls below this floor */
  floor: 2,
});

/**
 * R5'S ONE SWITCH (the chair's ruling, a held matter; the owner's to strike): every figure the making lays on the record
 * that a reader's page is served (the criminal power's share, the order score, the safety word) is reckoned from the
 * criminal houses' own part of the capture alone, so none moves with a lawful house's share to the criminal power; the
 * backed part reaches the maker's eyes only. False would count the backed part too.
 */
export const CRIME_READER_FROM_OWN_PART = true;
