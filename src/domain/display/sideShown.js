/**
 * domain/display/sideShown.js: A SIDE OF A TENSION IN THE LIST OF ITS SIDES, as every page prints it: its first letter raised ("The criminal
 * network · Those who would take the law into their own hands"). Four of the stored sides open with a small letter, since a sentence may hold them;
 * the stored words stay as they are.
 */

/** @param {unknown} side @returns {string} */
export const sideShown = (side) => { const words = typeof side === 'string' ? side : ''; return `${words.charAt(0).toUpperCase()}${words.slice(1)}`; };
