/**
 * domain/townEdit/typedWords.js: THE NAMES THE ADD AND A PERSON'S ATTRIBUTES SHARE (addPerson.js, personAttribute.js), in one
 * small module both import, so neither imports the other (the town chair's order of 18:13 UTC on 2026-12-19: the cycle broken,
 * no behaviour moved): a typed name's bound and the unseen class (A4), the maker's own words' bounds and guard ((PT)), and the
 * town's names (the name's pool).
 */
import { checkCivility } from '../../lib/civility.js';
import { NAMING_DATA } from '../../data/namingData.js';

/** @typedef {Record<string, unknown>} Rec */
/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});

/** A typed person's name is 1 to this many characters (A4, the chair's ruling of 21:32 UTC on 2026-12-18). */
export const TYPED_NAME_MAX = 60;
/** A character of the format class, which does not show (A4: a name is visible characters). */
export const FORMAT_CLASS = /\p{Cf}/u;
/**
 * THE MAKER'S OWN WORDS ((PT), the twenty-third chair's ruling of 17:05 UTC, re-ruled on the owner's word of about 17:39 UTC
 * on 2026-12-19): the bound of each line, in visible characters, passed at 17:25 UTC. A BOUND NEVER CUTS A POOL OPTION: the
 * line's bound is the larger of this and the longest option offered there (`typedBound`).
 */
export const TYPED_BOUNDS = Object.freeze(/** @type {Record<string, number>} */ ({ role: 40, temperament: 30, flaw: 30, 'goal-short': 160, 'goal-long': 160, secret: 200, presentation: 160, hook: 180 }));
/** @param {string} line a line's key (TYPED_BOUNDS) @param {unknown[]} [options] the options offered on it @returns {number} */
export function typedBound(line, options = []) {
  return Math.max(TYPED_BOUNDS[line] || 0, ...options.map((o) => [...String(o)].length));
}
/** A line break, a control character or one that does not show. @param {string} raw */
const unseenIn = (raw) => [...raw].some((ch) => { const c = ch.codePointAt(0) ?? 0; return c < 0x20 || (c >= 0x7f && c <= 0x9f) || c === 0x2028 || c === 0x2029 || FORMAT_CLASS.test(ch); });
/**
 * The maker's words on a line, under the guard a typed name passes: a line break, a control or an unseen character
 * `bad_words`; past the bound `words_too_long` (detail: the bound); the civility guard `words_refused`. Spaces trimmed and
 * folded; empty words are an empty line.
 * @param {unknown} raw @param {number} bound @returns {{ code: string, detail?: number } | { words: string }}
 */
export function typedWords(raw, bound) {
  const s = typeof raw === 'string' ? raw : '';
  if (unseenIn(s)) return { code: 'bad_words' };
  const words = s.trim().replace(/ {2,}/g, ' ');
  if ([...words].length > bound) return { code: 'words_too_long', detail: bound };
  if (words && checkCivility(words).blocked) return { code: 'words_refused' };
  return { words };
}
/** The share of a culture's family names a town of each size draws from (`npcGenerator.js :: pickFirst`, as it slices). */
const SURNAME_SHARE = Object.freeze(/** @type {Record<string, number>} */ ({ thorp: 0.12, hamlet: 0.2, village: 0.35, town: 0.6, city: 0.8, metropolis: 1 }));

/**
 * THE NAME'S POOL: the names the simulator draws a person's from (`npcGenerator.js :: pickFirst`): the culture's given
 * names for the person's gender with the culture's family names as the town's size slices them; a 'mixed' town's every
 * culture (the simulator picks one by a draw). Drawing nothing. @param {Rec} settlement @param {Rec} card @returns {string[]}
 */
export function namePoolOf(settlement, card) {
  const data = /** @type {Record<string, { maleNames?: string[], femaleNames?: string[], surnames?: string[] }>} */ (/** @type {unknown} */ (NAMING_DATA));
  const culture = String(rec(settlement.config).culture || 'germanic');
  const usable = Object.keys(data).filter((k) => Array.isArray(data[k].maleNames) && Array.isArray(data[k].femaleNames) && Array.isArray(data[k].surnames));
  const cultures = culture === 'mixed' ? usable : [data[culture] ? culture : 'germanic'];
  const share = SURNAME_SHARE[String(settlement.tier)] || 0.6;
  /** @type {Set<string>} */
  const out = new Set();
  for (const c of cultures) {
    const d = data[c];
    // a person with no gender (a person added blank, addPerson.js (PB)) draws from both lists of given names
    const given = (card.gender === 'female' ? d.femaleNames : card.gender === 'male' || card.gender ? d.maleNames : [...(d.maleNames || []), ...(d.femaleNames || [])]) || [];
    const all = d.surnames || [];
    const family = all.slice(0, Math.max(3, Math.round(all.length * share)));
    for (const g of given) for (const f of family) out.add(`${g} ${f}`);
  }
  return [...out];
}

