/**
 * domain/search/searchGalleryWords.js: THE WORDS THE GALLERY'S SEARCH SENDS BESIDE THOSE TYPED (SEARCH IDEAS, 2026-12-25). What other people
 * wrote of their settlements stands in the database, which knows no table; so the page hands it, with the words typed, the plain words the
 * site's own table gives for them:
 *   words     another word for the same thing ("pub": tavern, inn, alehouse), and each telling word of a longer question by itself
 *   related   the words people write where an idea lives ("heist": vault, thieves, bank)
 * Together at most twelve, each of at most forty characters, small letters; nothing else of the reader or the page goes with them. The
 * database reads them as plain text (supabase/migrations/269_gallery_search_ideas.sql), and one that does not know them yet ignores them.
 *
 * Pure. Read by the Gallery's own chunk alone, and only once something is typed.
 *
 * @enforced-by tests/domain/search/searchGalleryWords.test.js
 */
import { foldSearchText, singularOf, stemsOf } from '../dossier/dossierSearchMatch.js';
import { SEARCH_HELD_ROWS, SEARCH_WORD_GROUPS } from '../dossier/dossierSearchWords.js';
import { isListAsked, isPlaceWord, tellingWords, wordsAsked, wordsMeant } from './searchList.js';
import { SEARCH_LIST_GROUPS } from './searchListWords.js';
import { loadThemes, wordsOfIdeas } from './searchIdeas.js';
import { searchQueryTwins } from './searchTable.js';

/** How many go with one search, and how long each may be: the database reads no more. */
export const GALLERY_WORDS_MOST = 12;
export const GALLERY_WORD_LENGTH = 40;
/** How many of the twelve are kept for what only belongs to the words. */
const RELATED_MOST = 6;

/** The sizes, as the database keeps them. */
const SIZES = new Set(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
/** Words every settlement's text holds, or that say nothing alone. */
const EVERYWHERE = new Set('town village city settlement place people person thing house man woman good service trade small big old new the and'.split(' '));
const plain = (/** @type {string} */ w) => foldSearchText(w).replace(/[^\p{L}\p{N}' ]+/gu, ' ').trim();
const fits = (/** @type {string} */ w) => w.length > 2 && w.length <= GALLERY_WORD_LENGTH && w.split(' ').length <= 2 && !EVERYWHERE.has(w);
const HELD = new RegExp(`slave|traffick|${SEARCH_HELD_ROWS.houseNames.map((n) => n.toLowerCase()).join('|')}`);

/** The rows of the two tables a word stands in, by what is typed. @type {Map<string, ReadonlyArray<string>[]> | null} */
let rowsBy = null;
/** Another word for the same thing: what else is typed for it, then what the site calls it. @param {string} w @returns {string[]} */
function sameAs(w) {
  if (!rowsBy) {
    rowsBy = new Map();
    for (const g of [...SEARCH_WORD_GROUPS, ...SEARCH_LIST_GROUPS]) {
      // single words first: other people wrote plain words, not the site's full names
      const one = (/** @type {string} */ w) => (w.includes(' ') ? w : singularOf(w));
      const [own, common] = [g.own.slice(0, 6), g.common].map((ws) => ws.map((w) => one(plain(w))));
      const all = [...own.filter((w) => !w.includes(' ')).slice(0, 2), ...common, ...own];
      const of = [...all.filter((w) => !w.includes(' ')), ...all.filter((w) => w.includes(' '))];
      for (const c of g.common) { const key = singularOf(plain(c)); rowsBy.set(key, [...(rowsBy.get(key) || []), of]); }
    }
  }
  const rows = rowsBy.get(singularOf(w)) || stemsOf(w).map((s) => /** @type {Map<string, ReadonlyArray<string>[]>} */ (rowsBy).get(s)).find(Boolean) || [];
  return rows.slice(0, 2).flat();
}

/**
 * @param {unknown} query what is typed
 * @returns {{ words: string[], related: string[] }} both empty where nothing is asked
 */
export function galleryWordsFor(query) {
  if (!isListAsked(query)) return { words: [], related: [] };
  const written = wordsAsked(query);
  const typed = wordsMeant(written); // a slip of the finger is read as the word it meant
  const one = (/** @type {string} */ w) => singularOf(w.replace(/'s?$/, ''));
  const telling = tellingWords(typed).map((w) => w.replace(/'s?$/, ''));
  const said = plain(written.join(' '));
  const taken = new Set([said]);
  const take = (/** @type {string[]} */ from, /** @type {number} */ most) => from.map(plain).filter((w) => {
    if (taken.has(w) || taken.has(singularOf(w)) || !fits(w) || HELD.test(w)) return false;
    taken.add(w); taken.add(singularOf(w));
    return true;
  }).slice(0, Math.max(0, most));
  const own = telling.length > 1 || typed.join(' ') !== said || typed.length > 1 ? telling : [];
  // a size asked for beside another word counts as the size alone (the database looks for it in no text)
  const sizes = typed.map(one).filter((w) => isPlaceWord(w) && !telling.includes(w) && SIZES.has(w));
  const twins = telling.flatMap((w) => searchQueryTwins(w).slice(1));
  const same = telling.length > 1 ? telling.map(sameAs) : [sameAs(said), ...telling.map(sameAs)];
  // a word of each telling word in turn, so that a question of two things keeps both
  const inTurn = Array.from({ length: Math.max(0, ...same.map((s) => s.length)) }, (_, i) => same.map((s) => s[i]).filter(Boolean)).flat();
  // the ideas of what is typed, and where it names none, those of another word for it
  let ideas = wordsOfIdeas(typed.map(one), telling.map(one));
  if (ideas.length < RELATED_MOST) ideas = [...ideas, ...inTurn.map(plain).filter((w) => w && !w.includes(' ')).slice(0, 6).flatMap((w) => wordsOfIdeas([one(w)], [one(w)]).slice(0, 4))];
  const words = [...take([...own, ...twins, ...inTurn], (ideas.length ? GALLERY_WORDS_MOST - RELATED_MOST : GALLERY_WORDS_MOST) - sizes.length), ...sizes];
  const related = take(ideas, GALLERY_WORDS_MOST - words.length);
  return { words, related };
}

/** The same, once the table of themes is there. @param {unknown} query */
export async function galleryWordsSoon(query) {
  await loadThemes();
  return galleryWordsFor(query);
}

/** A text as the database reads it beside the words of the table: small plain letters, every sign a space. @param {unknown} text */
const read = (text) => ` ${foldSearchText(String(text ?? '').replace(/<[^>]*>/g, ' ')).replace(/[^\p{L}\p{N}']+/gu, ' ').trim()} `;
/** @param {string} text @param {string} w */
const holds = (text, w) => text.includes(w.length < 4 ? ` ${w} ` : ` ${w}`) || text.includes(` ${w}s `);
/**
 * Whether a listed settlement holds neither the typed words nor another word for them, so that it stands there for an idea alone: the rule of
 * migration 269, read over what its card prints.
 * @param {{ name?: string, description?: string, tags?: ReadonlyArray<string>, tier?: string, terrain?: string }} item @param {string} search @param {ReadonlyArray<string>} [words]
 */
export function onlyRelated(item, search, words = []) {
  const typed = foldSearchText(search);
  const tags = item.tags || [];
  if ([item.name, item.description, ...tags].some((t) => foldSearchText(t || '').includes(typed))) return false;
  const label = read([item.name, ...tags, item.tier, item.terrain].join(' | '));
  const said = read(item.description);
  return !words.map((w) => read(w).trim()).some((w) => holds(label, w) || (!SIZES.has(w) && holds(said, w)));
}
