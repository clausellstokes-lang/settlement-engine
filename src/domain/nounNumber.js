/**
 * domain/nounNumber.js: whether a name reads as one thing or as many, and the verb and the
 * article that follow from it. A pure leaf with no imports, read by the news of the realm
 * (a power's name has its own home, data/people/powerSentenceName.js).
 *
 * The head of the name decides: what stands before "of", "on", "over" and the like, or before
 * the word that says what became of it ("the drums of war", "the roads gone bad",
 * "coffers running short"). "People" is many without an s; "news" is one with it.
 * @enforced-by tests/domain/nounNumber.test.js
 */
const AFTER_THE_HEAD = /\s(?:and|or|&|of|on|in|over|under|between|among|from|to|for|at|by|with|without|along|beneath|gone|grown|running|faltering|still|remembered|left)\s.*$/;
const MANY_WITHOUT_S = new Set(['people', 'folk', 'men', 'women', 'cattle']);
const ONE_WITH_S = /(?:ss|us|is|news|barracks|gallows|works)$/;
/** Names of a stuff or a place that take no "a". */
const NO_ARTICLE = new Set(['land', 'magic', 'raiding', 'access', 'farmland', 'farming', 'housing', 'labour', 'infrastructure', 'governance']);

/** @param {unknown} name @returns {string} the head word, in small letters */
function headWord(name) {
  const said = ` ${String(name ?? '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()} `;
  return (said.replace(AFTER_THE_HEAD, '').trim().split(' ').pop() || '').replace(/[^a-z']/g, '');
}

/** @param {unknown} name @returns {boolean} */
export function isPluralNoun(name) {
  const said = String(name ?? '').trim().toLowerCase();
  if (/^an?\s/.test(said)) return false;
  const head = headWord(said);
  return MANY_WITHOUT_S.has(head) || (/s$/.test(head) && !/'s$/.test(head) && !ONE_WITH_S.test(head));
}

/** @param {unknown} name @param {string} one @param {string} many @returns {string} */
export function nounVerb(name, one, many) {
  return isPluralNoun(name) ? many : one;
}

/**
 * The name with "a" or "an" before it, or as it stands where it takes neither.
 * @param {unknown} name @returns {string}
 */
export function withIndefinite(name) {
  const said = String(name ?? '').trim();
  if (!said || isPluralNoun(said) || NO_ARTICLE.has(headWord(said))) return said;
  return `${/^(?:[aeio]|u(?!ni))/i.test(said) ? 'an' : 'a'} ${said}`;
}

/** "a", "a and b", "a, b and c". @param {ReadonlyArray<string>} names @returns {string} */
export function listWords(names) {
  const said = [...names];
  return said.length > 1 ? `${said.slice(0, -1).join(', ')} and ${said[said.length - 1]}` : said[0] || '';
}
