/**
 * domain/people/secretSentence.js: A PERSON'S SECRET IN PRINT (row 1546 of the second pass). The secret and
 * what would follow from it are two sentences, each with its capital and its stop; never one run into the other by a colon.
 * The print and the Foundry file read it. Pure.
 */

/** @param {unknown} v @returns {string} the words as one sentence, its capital and its stop with it ('' for none) */
const sentence = (v) => {
  const words = typeof v === 'string' ? v.trim() : '';
  if (!words) return '';
  const opened = words.charAt(0).toUpperCase() + words.slice(1);
  return /[.!?…]["'”’)]?$/.test(opened) ? opened : `${opened}.`;
};

/** @param {unknown} what the secret @param {unknown} [stakes] what would follow @returns {string} */
export const secretSentences = (what, stakes) => [sentence(what), sentence(stakes)].filter(Boolean).join(' ');

/** A stored secret in any of its forms (words, or a record of them) as printed. @param {string | { text?: unknown, description?: unknown, what?: unknown, stakes?: unknown, label?: unknown } | null | undefined} secret @returns {string} */
export function secretPrinted(secret) {
  if (!secret) return '';
  if (typeof secret === 'string') return sentence(secret);
  return secretSentences(secret.text || secret.description || secret.what || (secret.stakes ? '' : secret.label), secret.stakes);
}
