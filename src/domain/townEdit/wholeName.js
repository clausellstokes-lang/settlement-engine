/** domain/townEdit/wholeName.js: a name read as whole words (moved out of removePerson.js, so that a leaf can ask it with no cycle). */

/** @param {string} s */
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A test for a name as whole words (a letter or a digit on neither side), or null where no name can be read safely.
 * @param {string} name
 * @returns {RegExp|null}
 */
export function wholeNameTest(name) {
  return name.length > 1 ? new RegExp(`(?<![\\p{L}\\p{N}])${escape(name)}(?![\\p{L}\\p{N}])`, 'u') : null;
}
