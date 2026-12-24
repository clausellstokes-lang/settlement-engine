/**
 * ageWords.js: THE WORDS THAT TELL A PERSON'S AGE (RANKS A, the owner's order of 2026-12-24: nobody's age is shown or said).
 *
 * What is refused is a word that says or presumes how old one person is, and a count of the years of a person's own life.
 * What stays: an office's name ("the eldest"), kin ("their eldest child"), a child or an apprentice, a crowd ("the young
 * ones"), a thing or a house that is old, and the settlement's own years.
 */
const DECADES = 'twenties|thirties|forties|fifties|sixties|seventies|eighties|nineties';
const COUNTS = 'seven|eight|nine|ten|eleven|twelve|fifteen|twenty|twenty-five|thirty|forty|fifty|sixty|seventy';

/** Refused wherever a person is told of. */
export const PERSON_AGE_WORDS = Object.freeze([
  new RegExp(`\\b(?:${DECADES})\\b`, 'i'),
  /\b(?:gr[ea]y|white|silver)(?:ing)?[- ]hair(?:ed)?\b/i, /(?:^|[.;] )(?:Gr[ea]y|Old|Young|Aged),/, /\bwrinkl/i, /\bprematurely\b/i,
  /\b(?:elderly|middle-aged|youthful|teenage[a-z]*|adolescen[a-z]*|septuagenarian|octogenarian)\b/i,
  /\b(?:old|young|younger|older|aged|elderly) (?:man|woman|person|lord|lady|trader|widow|widower|resident|relative|couple)\b/i,
  /\bin (?:his|her|their|my) (?:youth|old age|prime)\b/i, /\btoo (?:old|young)\b/i, /\bgr(?:ow|ows|own|owing|ew) old(?:er)?\b/i, /\bold age\b/i,
  /\bwhen (?:\S+ ){1,3}was (?:young|a boy|a girl)\b/i, /\b(?:die|dies|died|born) (?:old|young)\b/i, /\byoung enough\b/i, /\bold enough to\b/i,
  /\b(?:came|come|coming|arriving|brought) here young\b/i, /\bsomeone (?:younger|older)\b/i, /\banyone (?:younger|older)\b/i,
  /\bof an age\b/i, /\bcome of age\b/i, /\ba generation (?:apart|younger|older|out of date)\b/i, /\bgrows? younger\b/i, /\boldest (?:resident|neighbour)/i,
]);

/** Refused in the pools of a person's own lines alone: a count of a person's own years. */
export const PERSON_YEAR_COUNTS = Object.freeze([
  new RegExp(`\\b(?:for|in|spent|stayed) (?:over |nearly |almost |about )?(?:${COUNTS}|a hundred) years\\b`, 'i'),
  /\buntil the age of\b/i,
]);

/** Each refused word a text holds. @param {string} text @param {readonly RegExp[]} [words] @returns {string[]} */
export function ageWordsIn(text, words = PERSON_AGE_WORDS) {
  return words.map((w) => w.exec(text)?.[0]).filter(Boolean);
}

/** Every string leaf of a value with its path, a person's stored `physical.age` left out. @param {any} value @param {string} [path] @param {Array<[string, string]>} [out] */
export function textsOf(value, path = '', out = []) {
  if (typeof value === 'string') out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => textsOf(v, `${path}[${i}]`, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) if (!(k === 'age' && path.endsWith('.physical'))) textsOf(v, `${path}.${k}`, out);
  return out;
}
