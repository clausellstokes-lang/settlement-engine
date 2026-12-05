/**
 * domain/display/resourceKeysInLine.js — A RESOURCE KEY INSIDE A STORED LINE PRINTS AS ITS LABEL (PDF-CURE AR-25a, the
 * fifteenth chair's ruling of 2026-12-04; vetoable by the owner).
 *
 * A person's goal is written at birth (`generators/people/goals.js :: resourceFill`), and its `{resource}` fill lower-cases
 * the need it is handed, which can be a raw catalogue key: Palaiopetra's wharfinger wants "bringing mountain_timber in for
 * the work at the docks". The birth's bytes do not move in this release, so the line is read through this leaf where it
 * prints: a token that is EXACTLY a key of the resource label table (`resourceDisplayName.js :: RESOURCE_DISPLAY_LABELS`)
 * prints as its label, in the case the goal writes its goods (lower, `resourceFill`'s own rule). A token the table does not
 * know is left as it stands: no guess, no de-underscoring of an unknown word. Pure.
 */
import { RESOURCE_DISPLAY_LABELS } from './resourceDisplayName.js';

/** A run of lower-case words joined by underscores, whole. */
const KEY_TOKEN = /(?<![A-Za-z0-9_])[a-z]+(?:_[a-z]+)+(?![A-Za-z0-9_])/g;

/**
 * @template {unknown} T
 * @param {T} line a stored line (a goal, a motivation)
 * @returns {T} the line with each known resource key read as its label; anything not a string as given
 */
export function resourceKeysInLine(line) {
  if (typeof line !== 'string' || line === '') return line;
  return /** @type {T} */ (/** @type {unknown} */ (line.replace(KEY_TOKEN, (token) => (
    Object.prototype.hasOwnProperty.call(RESOURCE_DISPLAY_LABELS, token)
      ? RESOURCE_DISPLAY_LABELS[/** @type {keyof typeof RESOURCE_DISPLAY_LABELS} */ (token)].toLowerCase()
      : token
  ))));
}
