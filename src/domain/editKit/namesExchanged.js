/**
 * domain/editKit/namesExchanged.js: A NAME IN THE MAKER'S OWN WORDS EXCHANGED FOR ANOTHER (the owner's words of 2026-12-22: of a tie's page, about
 * 16:01 UTC, "they want to edit which NPCs have what kind of relationship with who"; at 17:01, "if we change the name of something, all of its
 * links' names change as well"). A maker's sentence keeps a name as plain letters and the page makes a link of it, so what stood as a link is
 * what is exchanged, wherever it stands in the words, and nothing else is: the one name reader finds it (dossier/linkMentions.js), a surname
 * alone or a name two things share stays as it was typed. Pure; no word of the forge's goes through here.
 * @enforced-by tests/domain/editKit/namesExchanged.test.js
 */
import { linkMentions } from '../dossier/linkMentions.js';
import { powerNameWithArticle, powerPossessive } from '../../data/people/powerSentenceName.js';

/** @typedef {{ id: string, entityType: string, value: string }} Mention  a name as it stands in the words, and whose it is */
/** @typedef {{ said: string, value: string, plural?: boolean }} Placed  the words before a name as they stand beside the new one, and the new one; `plural`: its possessive is a bare mark */

/** A quotation in single marks that is still open: a mark after a name closes it. */
const QUOTED = /(?:^|[\s(\u2014])['\u2018][^'\u2019]*$/u;
/** The possessive after a name that changed: "the Merchants' guards", "the Purse's guards". @param {string} after @param {string} was @param {Placed} now */
function possessed(after, was, now) {
  if (now.plural) return after.replace(/^(['\u2019])s(?![\p{L}\p{N}])/u, '$1');
  return /s$/i.test(was) && !/s$/i.test(now.value) && !QUOTED.test(now.said) ? after.replace(/^(['\u2019])(?=\s+\p{Ll})/u, '$1s') : after;
}

/**
 * @param {string} text plain words
 * @param {object | null | undefined} index the names the words were written by: the settlement's before its change (`withPrintedNames` of its index)
 * @param {(mention: Mention, said: string) => string | Placed | null | undefined} next what stands in a name's place, or nothing where it stays; `said`: the words before it
 * @returns {string}
 */
export function namesExchanged(text, index, next) {
  let said = '';
  /** @type {{ was: string, now: Placed } | null} the name that has just changed */
  let last = null;
  for (const run of linkMentions(text, /** @type {Parameters<typeof linkMentions>[1]} */ (index), null, { every: true })) {
    const value = last ? possessed(run.value, last.was, last.now) : run.value;
    last = null;
    const put = run.type === 'link' ? next(run, said) : null;
    if (put == null) { said += value; continue; }
    const now = typeof put === 'string' ? { said, value: put } : put;
    last = { was: run.value, now };
    said = now.said + now.value;
  }
  return said;
}

/** An NPC's name in another's place. @param {string} said @param {string} _was @param {string} now @returns {Placed} */
export const personInItsPlace = (said, _was, now) => ({ said, value: now });

/**
 * A power's name in another's place. In a sentence a power takes its article ("the Merchants"; "Religion" takes none), so the article that stood
 * with the old name goes, and the new one comes with its own; a name the maker wrote bare, though it takes one ("a Merchants man"), stays bare.
 * @param {string} said the words before it @param {string} was the name as it stood @param {string} now the new power's stored name @returns {Placed}
 */
export function powerInItsPlace(said, was, now) {
  const full = powerNameWithArticle(now);
  const bare = full.replace(/^the /, '');
  const its = full === bare ? null : 'he ';
  const plural = !/s$/.test(powerPossessive(now));
  const inside = /^([Tt])he\s+/.exec(was); // "The Arcane Circle" holds its own
  const before = inside ? null : /(?<![\p{L}\p{N}])([Tt])he\s+$/u.exec(said);
  const stood = inside ?? before;
  if (stood) return { said: before ? said.slice(0, before.index) : said, value: its ? `${stood[1]}${its}${bare}` : bare, plural };
  if (!its || powerNameWithArticle(was) !== was) return { said, value: bare, plural };
  return { said, value: `${/(?:^|[.!?]["'\u201d\u2019]?\s+)$/.test(said) ? 'T' : 't'}${its}${bare}`, plural };
}

/** What the cleaner writes for a letter that markup uses, and the letter. */
const WRITTEN = /** @type {ReadonlyArray<readonly [string, string]>} */ ([['&lt;', '<'], ['&gt;', '>'], ['&nbsp;', '\u00a0'], ['&amp;', '&']]);
const plain = (/** @type {string} */ html) => WRITTEN.reduce((s, [mark, letter]) => s.split(mark).join(letter), html);
const marked = (/** @type {string} */ text) => [...WRITTEN].reverse().reduce((s, [mark, letter]) => s.split(letter).join(mark), text);

/** The same over cleaned markup: the words between its marks alone. @param {string} html @param {object | null | undefined} index @param {(mention: Mention, said: string) => string | Placed | null | undefined} next */
export const namesExchangedIn = (html, index, next) => String(html).split(/(<[^>]*>)/)
  .map((run) => (run.startsWith('<') ? run : marked(namesExchanged(plain(run), index, next)))).join('');

/**
 * A thing's new name as its old one stood: a sentence may write a thing's name with a small first letter ("the town watch").
 * @param {string} stood the name in the words @param {string} was the thing's old name @param {string} now its new name
 */
export const asItStood = (stood, was, now) => (stood.charAt(0) !== was.charAt(0) && stood.charAt(0) === was.charAt(0).toLowerCase() ? now.charAt(0).toLowerCase() + now.slice(1) : now);
