/**
 * domain/editKit/textEyes.js: THE EYES OF THE SINGLE TEXTS (QUILLS 1, (f)). A text that is no card has an eye of its own, by an
 * address that begins with `block:`; the kit draws, closes and opens it as a card's. Each row: the eye's address, the text's
 * place in the record. The ties between the powers have one eye for the section. Pure; a leaf.
 */

/** The eye of the ties between the powers: one for the section. */
export const POWER_TIES_EYE = 'block:power.ties';

/** Each eye with the path of what it holds back. */
export const TEXT_EYES = Object.freeze(/** @type {Record<string, readonly string[]>} */ ({
  'block:history.founding': ['history', 'founding'],
  'block:history.character': ['history', 'historicalCharacter'],
  'block:overview.arrival': ['arrivalScene'],
  'block:overview.origin': ['settlementReason'],
  'block:overview.pressure': ['pressureSentence'],
  'block:power.conflict': ['powerStructure', 'recentConflict'],
  [POWER_TIES_EYE]: ['powerStructure', 'factionRelationships'],
  'block:defense.guard': ['economicState', 'safetyProfile', 'guardEffectivenessDesc'],
  'block:defense.order': ['economicState', 'safetyProfile', 'safetyDesc'],
}));

/** Whether an address is a single text's eye. @param {unknown} address @returns {address is string} */
export const isTextEye = (address) => typeof address === 'string' && Object.hasOwn(TEXT_EYES, address);

/** Whether the record holds the text an eye is for. @param {unknown} record @param {string} address @returns {boolean} */
export function textEyeStands(record, address) {
  const v = TEXT_EYES[address]?.reduce((/** @type {any} */ o, k) => (o != null && typeof o === 'object' ? o[k] : undefined), record);
  return typeof v === 'string' ? !!v.trim() : Array.isArray(v) ? v.length > 0 : !!v && typeof v === 'object';
}
