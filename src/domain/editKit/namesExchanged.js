/**
 * domain/editKit/namesExchanged.js: A NAME IN THE MAKER'S OWN WORDS EXCHANGED FOR ANOTHER (the owner's words of 2026-12-22: of a tie's page, about
 * 16:01 UTC, "they want to edit which NPCs have what kind of relationship with who"; at 17:01, "if we change the name of something, all of its
 * links' names change as well"). A maker's sentence keeps a name as plain letters and the page makes a link of it, so what stood as a link is
 * what is exchanged, wherever it stands in the words, and nothing else is: the one name reader finds it (dossier/linkMentions.js), a surname
 * alone or a name two things share stays as it was typed. Pure; no word of the forge's goes through here.
 * @enforced-by tests/domain/editKit/namesExchanged.test.js
 */
import { linkMentions } from '../dossier/linkMentions.js';

/** @typedef {{ id: string, entityType: string, value: string }} Mention  a name as it stands in the words, and whose it is */

/**
 * @param {string} text plain words
 * @param {object | null | undefined} index the names the words were written by: the settlement's before its change (`withPrintedNames` of its index)
 * @param {(mention: Mention) => string | null | undefined} next what stands in a name's place, or nothing where it stays
 * @returns {string}
 */
export const namesExchanged = (text, index, next) => linkMentions(text, /** @type {any} */ (index), null, { every: true })
  .map((run) => (run.type === 'link' ? next(run) ?? run.value : run.value)).join('');

/** What the cleaner writes for a letter that markup uses, and the letter. */
const WRITTEN = /** @type {ReadonlyArray<readonly [string, string]>} */ ([['&lt;', '<'], ['&gt;', '>'], ['&nbsp;', '\u00a0'], ['&amp;', '&']]);
const plain = (/** @type {string} */ html) => WRITTEN.reduce((s, [mark, letter]) => s.split(mark).join(letter), html);
const marked = (/** @type {string} */ text) => [...WRITTEN].reverse().reduce((s, [mark, letter]) => s.split(letter).join(mark), text);

/** The same over cleaned markup: the words between its marks alone. @param {string} html @param {object | null | undefined} index @param {(mention: Mention) => string | null | undefined} next */
export const namesExchangedIn = (html, index, next) => String(html).split(/(<[^>]*>)/)
  .map((run) => (run.startsWith('<') ? run : marked(namesExchanged(plain(run), index, next)))).join('');

/**
 * A thing's new name as its old one stood: a sentence may write a thing's name with a small first letter ("the town watch").
 * @param {string} stood the name in the words @param {string} was the thing's old name @param {string} now its new name
 */
export const asItStood = (stood, was, now) => (stood.charAt(0) !== was.charAt(0) && stood.charAt(0) === was.charAt(0).toLowerCase() ? now.charAt(0).toLowerCase() + now.slice(1) : now);
