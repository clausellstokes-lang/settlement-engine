/**
 * lib/narrationWords.js: what the page says of a narration that stopped early. Loaded with the narration's own transport,
 * never by the first paint (store/aiSlice.js :: requestNarrative).
 */

/** A run that was not finished and given back (generate-narrative/index.ts says the same). */
export const NOT_FINISHED = 'The enhancement was not finished. Your credits are back.';
/** A narration that did not start, or broke off with nothing arrived (sheet 10, row 1183). */
export const NOT_NARRATED = 'The settlement was not enhanced. Try again.';
/** It fell silent partway (1192); its text came back broken (1193). */
export const NARRATION_STOPPED = 'The enhancement stopped before it was finished. Try again.';
export const NARRATION_NOT_WHOLE = 'The enhancement did not arrive whole. Try again.';

/**
 * What the service sent, if it is a whole sentence written for a reader (its limits, the credits); else the page's own. A
 * code, a status or a program's words are never printed.
 * @param {unknown} sent
 */
export function forReader(sent) {
  return typeof sent === 'string' && /^[A-Z][^_{}<>"]* [^_{}<>"]*\.$/.test(sent) ? sent : NOT_NARRATED;
}

/**
 * What the page prints of a failed run. An error of the browser's or of a program's own (a dropped connection, a file that did
 * not load) is no sentence for a reader, whatever it says.
 * @param {any} error
 */
export function failureWords(error) {
  return error?.name === 'Error' || error?.name === 'AbortError' ? forReader(error.message) : NOT_NARRATED;
}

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
    const stopped = broke ? 'The enhancement broke off' : 'Most of this enhancement could not be written';
    return `${stopped}, so your earlier one stays.${refunded ? ' Its credits are back.' : lost}`;
  }
  const kept = broke
    ? 'The enhancement broke off. What had arrived is kept'
    : 'Most of this enhancement could not be written. What was written is kept';
  return refunded ? `${kept}, and its credits are back.` : `${kept}.${lost}`;
}

/** @param {string} code the spend the server could not give back */
export function creditsNotReturnedWords(code) {
  return `The credits for this enhancement were not returned. Write to Support and give this code: ${code}.`;
}
