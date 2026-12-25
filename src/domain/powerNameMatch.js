/**
 * powerNameMatch.js — THE ONE MATCHER OF A POWER's NAME IN TEXT (point 124e; the fourteenth chair's rulings 124e-12 (2) and
 * 124e-13): the substitution the power's rename cascade runs over every prose leaf (`factionRename.js :: substituteName`, which
 * holds the narrative server's id tokens out and hands every other part here), and the HIT the rename's door asks before a
 * name is given (`powerNameHeld.js :: powerNameHeldBy`): a rename to N is refused where the matcher the cascade WOULD RUN for N
 * as an old name hits inside the name of another named entity of the town. One function, so the door can never refuse less,
 * or other, than the cascade would later move (held one by `tests/store/powerRenameGuardCarried.test.jsx`).
 *
 * THE FORMS, ONE PASS (point 124e U1; NAMES-1, the seventh chair's ruling CN1; ruling 124e-6): the article written lower
 * ("the Guard"), the article written with its capital ("The Guard"), the whole stored name, the said form (`powerSentenceName`), as ONE
 * regular expression over the text as it stood, so nothing written is read again; the whole name goes before the head's
 * article where it is the longer of two that start at one place. Where the old and the new name share their body the two
 * article forms are written as they stand. A text that IS the old name takes the new name whole, as typed.
 *
 * THE ARTICLE IS KEPT AS WRITTEN (ruling 124e-16): "The <body>" is the capital article form WHEREVER it is written, not only at
 * a sentence's head ("Ask anyone; The Guard answers" -> "; The Zyx Quorum answers" -> "; The Guard answers"), so a said form
 * comes back as itself, its article's case kept, and never as the bare label; the written article is all the memory it needs.
 * Where the old name IS "The <body>" the whole name stood mid-sentence, so there the article form keeps to a sentence's head.
 * An articleless said form written bare ("Monster Hunters answer") cannot be told from its label on the way back (named).
 * AN ACCENT IS NOT (R92): both names and the text are read by their plain letters (`lib/wholeWord.js :: replaceByPlainLetters`).
 * CASE IS THE MATCHER's OWN (a named limit): case-sensitive, so "watch" stays open beside "Watch".
 * A leaf: it reads only the prose-form leaf, the whole-word leaf and the plain letters, so the door's lazy chunk and the cascade share it with no new edge.
 */
import { replaceByPlainLetters } from '../lib/wholeWord.js';
import { oneLetter, plainLetters } from './display/plainLetters.js';
import { powerNameAfterArticle, powerSentenceName } from './display/powerSentenceName.js';

/** NAMES-1 (CN1): a sentence's head (its start, or after its stop and a space), as a regex literal (the copy's voice count reads no '\u0021') */
const SENTENCE_HEAD = /(^|[.?\u0021…]["”')]?\s+)/u.source;
/** a word's end, as a regex literal */
export const WORD_ENDS = /(?![\p{L}\p{N}\p{M}_])/u.source;
/** a word's start, the whole-word leaf's own boundary (`lib/wholeWord.js :: substituteWholeWord`) */
export const WORD_STARTS = /(?<![\p{L}\p{N}\p{M}_])/u.source;
/** @param {string} s @returns {string} */
const plain = (s) => plainLetters(oneLetter(s));
/** @param {string} s @returns {string} */
export const escapeForRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The cascade's substitution of a power's name over a text holding no id token.
 * @param {string} text @param {string} oldName @param {string} newName @returns {string}
 */
export function substitutePowerName(text, oldName, newName) {
  if (!oldName || oldName === newName) return text;
  if (text.trim() === oldName) return text.replace(oldName, () => newName);
  if (plain(text.trim()) === plain(oldName)) return text.replace(text.trim(), () => newName);
  const { re, bodyNew, saidNew } = formsOf(oldName, newName);
  return replaceByPlainLetters(text, re, (/** @type {unknown[]} */ ...m) => {
    const g = /** @type {{ inside?: string, head?: string, whole?: string }} */ (m[m.length - 1]);
    if (g.inside !== undefined) return `the ${bodyNew}`;
    if (g.head !== undefined) return `The ${bodyNew}`;
    if (g.whole !== undefined) return newName;
    return saidNew;
  });
}

/** the compiled forms of the last few (old, new) pairs: a rename runs one pair over every leaf, the door two @type {Map<string, { re: RegExp, bodyNew: string, saidNew: string }>} */
const FORMS = new Map();
/** @param {string} oldName @param {string} newName */
function formsOf(oldName, newName) {
  const key = `${oldName}\u0000${newName}`;
  const hit = FORMS.get(key);
  if (hit) return hit;
  const bodyOld = powerNameAfterArticle(oldName);
  const bodyNew = powerNameAfterArticle(newName);
  const saidOld = powerSentenceName(oldName);
  const articles = !!(bodyOld && bodyNew);
  // the capital article form stands wherever it is written (124e-16), save where the old name IS "The <body>": there, inside a
  // sentence, the whole name is what stood, and the article form keeps to a sentence's head (NAMES-1)
  const headAt = oldName === `The ${bodyOld}` ? `(?<=${SENTENCE_HEAD})` : WORD_STARTS;
  const head = articles ? `${headAt}(?<head>The ${escapeForRegex(plain(bodyOld))})${WORD_ENDS}` : null;
  const whole = `${WORD_STARTS}(?<whole>${escapeForRegex(plain(oldName))})${WORD_ENDS}`;
  const wholeFirst = oldName.length > `The ${bodyOld}`.length && oldName.startsWith(`The ${bodyOld}`);
  const forms = [
    articles ? `${WORD_STARTS}(?<inside>the ${escapeForRegex(plain(bodyOld))})${WORD_ENDS}` : null,
    ...(wholeFirst ? [whole, head] : [head, whole]),
    saidOld && saidOld !== oldName ? `${WORD_STARTS}(?<said>${escapeForRegex(plain(saidOld))})${WORD_ENDS}` : null,
  ].filter(Boolean);
  const out = { re: new RegExp(forms.join('|'), 'gu'), bodyNew, saidNew: powerSentenceName(newName) };
  if (FORMS.size >= 16) FORMS.clear();
  FORMS.set(key, out);
  return out;
}

/**
 * THE FORGE'S OWN LINES THAT OPEN WITH ORDINARY WORDS a power is also called by ("Gentry families with land nearby; ...": families of
 * gentry, whatever the power is named). A power's description keeps such an opening through a rename, and the rename's door does not
 * read a name in it, so the way back gives the line letter for letter. One entry a line of `generators/power/` and `data/blocNames.js`.
 */
const ORDINARY_OPENING = /^(?:Gentry families with|Merchants with local reach|Merchants who act together|Merchants trade here in number|Merchants, clergy, and common voices|Arcane institutions hold|Elders guide|Military officers|Military commanders)(?![\p{L}\p{N}\p{M}_])/u;
/** Those words, where a power's description opens with them; '' where it does not. @param {unknown} desc @returns {string} */
export const ordinaryOpeningOf = (desc) => (typeof desc === 'string' ? ORDINARY_OPENING.exec(desc)?.[0] ?? '' : '');

/** a new name no text holds (a control character), so every hit shows as a change */
const PROBE = '\u0001';

/**
 * Whether the cascade, renaming a power called `oldName`, would move anything in `text`: the cascade's own substitution, run
 * to a name no text holds.
 * @param {string} text @param {string} oldName @returns {boolean}
 */
export function powerNameHits(text, oldName) {
  return typeof text === 'string' && !!oldName && substitutePowerName(text, oldName, PROBE) !== text;
}
