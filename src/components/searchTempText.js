/**
 * The temporary text of a search field (FIXES 8): what the field searches, then ONE example that, typed as it stands, finds
 * at least one thing by that field's own rule. A trailing ellipsis of the words it had is dropped before the example. With no
 * example the words stand as they were. The field's spoken name stays the words it had (it is never this text).
 * @param {string} words
 * @param {string} [example]
 */
export function temporaryText(words, example = '') {
  if (!example) return words;
  return `${String(words).replace(/(…|\.\.\.)$/, '')}, e.g. ${example}`;
}
