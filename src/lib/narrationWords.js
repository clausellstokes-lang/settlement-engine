/**
 * lib/narrationWords.js: what the page says of a narration that stopped early. Loaded with the narration's own transport,
 * never by the first paint (store/aiSlice.js :: requestNarrative).
 */

/**
 * WHAT IS SAID WHEN A NARRATION STOPPED EARLY (MEND 2 (Q)): the text that arrived is kept in every case, and its credits
 * are called back only when the server says that they are.
 * @param {{ broke: boolean, earlier?: boolean, refunded?: boolean, code?: string|null }} ending
 *   broke: it broke off (false: it ended with most of its parts missing); earlier: an earlier narration stays in its place;
 *   refunded: the server gave the credits back; code: the server tried to and could not, and Support finds it by this code
 */
export function narrationEndingWords({ broke, earlier = false, refunded = false, code = null }) {
  const lost = code ? ` ${creditsNotReturnedWords(code)}` : '';
  if (earlier) {
    const stopped = broke ? 'The narration broke off' : 'Most of this narration could not be written';
    return `${stopped}, so your earlier one stays.${refunded ? ' Its credits are back.' : lost}`;
  }
  const kept = broke
    ? 'The narration broke off. What had arrived is kept'
    : 'Most of this narration could not be written. What was written is kept';
  return refunded ? `${kept}, and its credits are back.` : `${kept}.${lost}`;
}

/** @param {string} code the spend the server could not give back */
export function creditsNotReturnedWords(code) {
  return `The credits for this narration were not returned. Write to Support and give this code: ${code}.`;
}
