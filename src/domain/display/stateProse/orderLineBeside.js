import { isCompoundSafetyLabel } from './defenseStateProse.js';

/**
 * Does the desk's own line on public order stand beside the stored one? Not where a crisis has written the label: the
 * stored sentence is then the crisis's, and the desk's would say the same matter again, often in the same words.
 * Asked by the page and the print alike.
 * @param {{safetyLabel?: unknown, safetyDesc?: unknown}|null|undefined} safety @returns {boolean}
 */
export function orderLineStandsBeside(safety) {
  return !(isCompoundSafetyLabel(safety?.safetyLabel) && safety?.safetyDesc);
}
