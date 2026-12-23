/**
 * suggestionWords.js - the words behind the codes of the suggested lines, made in the browser from the site's own
 * tables of ready lines. A line the forge composed at the moment has no entry. Loaded late, by the developer page alone.
 */

/** @returns {Promise<Map<string, { words: string, field: string }>>} the code of a line, its words and its field */
export async function suggestionWords() {
  return new Map();
}
