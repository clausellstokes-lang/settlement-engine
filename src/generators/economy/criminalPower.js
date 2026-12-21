/**
 * generators/economy/criminalPower.js: THE CRIMINAL POWER'S RULES AND ITS BRAKES (CRIME 2; the design the owner approved,
 * the chair's record AB-5 point 4, as the chair's rulings R1 and R2 change it; the owner's words of 2026-12-21, 07:02
 * UTC: "Rather than subtract make it a multiplier by percentages of what crime power remains."). The road is laid on the
 * record by `weightPass.js :: layCriminalPower` (step (iii)); defence's crime part reads the reading (step (iv) c).
 *
 * The pure rules live in `crimeReading.js` (CRIME 4, step (iv) c, R6's knot: defence may import that module, and this
 * one reads defence's order before crime), re-exported here unchanged.
 *
 * Pure: no draw, no store, no write.
 */
import { CRIMINAL_POWER_TUNING } from '../../data/criminalPowerTuning.js';
import { crimeReadingAt } from './crimeReading.js';
import { defenceOrderBeforeCrimeOf } from '../defenseGenerator.js';
import { getInstFlags } from '../priorityHelpers.js';
import { CRIME_READER_FROM_OWN_PART } from '../../data/criminalPowerTuning.js';

export { crimePointsBoughtOf, watchLeavesOf, faithLeavesOf, crimeReadingOf, orderAfterCrimeOf, criminalRoadOf, crimeReadingAt } from './crimeReading.js';

/** @typedef {import('./crimeReading.js').CriminalPowerNumbers} CriminalPowerNumbers */

/**
 * THE BRAKES ON A SETTLED RECORD (CRIME 3, step (iv) a; the design of AB-5 point 4 (f), (g)). A reader, no write, in the
 * one fixed order: order before crime (the existing order score without its crime part, as defence derives it:
 * `defenseGenerator.js :: defenceOrderBeforeCrimeOf`); then the reading of `crimeReading.js :: crimeReadingAt`: the
 * watch's share, read on it, the part of the guard's weight that backs the criminal power not cutting, a broken chain of
 * the watch (the garrison's) halving the cut; the faith's share; the points that remain; the reading (R1, R2); order
 * after crime by a share. R5 (the chair's ruling, held): with `{ part: 'own' }` the capture is the criminal houses' own
 * part alone (what a reader's order and safety word are reckoned from); the lawful houses' backed part reaches the
 * maker's eyes only.
 * @param {any} town @param {{ part?: 'all' | 'own' }} [opts] @param {import('./crimeReading.js').CriminalPowerNumbers} [t]
 */
export function criminalBrakesOf(town, opts = {}, t = CRIMINAL_POWER_TUNING) {
  return crimeReadingAt(town, defenceOrderBeforeCrimeOf(town), opts, t);
}

/**
 * THE RUNGS' SAFETY RATIO (CRIME 4, step (vi); the design of AB-5 point 4 (b), (f): the five rungs are kept and read from
 * the new sum, in one fixed order: order, crime, order after crime, the safety word and the rungs). On a settled record
 * (its opening, the shadow figure, stands): the military over THE NEW CRIME READING (the brakes', from the criminal
 * houses' own part by R5's switch), floored at 8 as the power step's own ratio is. On a record with no opening yet (the
 * seam before the economy is settled), or with no roster: null, and the climate rung reads the power step's own ratio
 * (`rulingStructure.js :: captureClimateOf`). Draw-free.
 * @param {any} settlement @returns {number | null}
 */
export function captureSafetyRatioOf(settlement) {
  if (!Number.isFinite(Number(settlement?.economicState?.safetyProfile?.blackMarketCapture))) return null;
  const flags = getInstFlags(settlement?.config || {}, settlement?.institutions || []);
  if (!flags?.inst) return null;
  return flags.militaryEffective / Math.max(8, criminalBrakesOf(settlement, { part: CRIME_READER_FROM_OWN_PART ? 'own' : 'all' }).crime);
}
