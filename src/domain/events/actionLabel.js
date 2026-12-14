/**
 * actionLabel.js: THE PRINTED NAME OF AN EVENT ACTION (row 7 of the owner's word W3; E-130 point 3 (d), E-134 point 4, the
 * chair's ruling of 20:43 UTC on 2026-12-12). The registry's `label` is the engine's and the AI's vocabulary: two committed edge
 * bundles carry it, so it stays as stored, like a stored string, and the display words the printed line here, keyed by the
 * action's key (never by the old label's text). Every surface that prints an action's name reads it through this one function:
 * the composer's manifest entry, its stale notice, the batch cart, and the pipeline's and the batch's refusal lines.
 */
import { EVENT_REGISTRY } from './registry.js';

/** The printed name where it differs from the registry's label, by the action's key. */
const PRINTED_NAME = Object.freeze({
  IMPAIR_INSTITUTION: 'Hamper institution',
});

/**
 * @param {string|null|undefined} type the action's key
 * @returns {string} its printed name; the registry's label where none differs; the key itself where the registry has none
 */
export function actionLabel(type) {
  const key = String(type || '');
  return /** @type {Record<string, string>} */ (PRINTED_NAME)[key]
    || /** @type {Record<string, { label?: string }>} */ (EVENT_REGISTRY)[key]?.label
    || key;
}
