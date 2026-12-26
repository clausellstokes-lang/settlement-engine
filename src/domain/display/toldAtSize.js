/**
 * domain/display/toldAtSize.js: A LINE THAT CALLS THE SETTLEMENT BY A SIZE IT NO LONGER HAS, told at the size it has.
 *
 * Asked in two places: by a change of size, of the lines that are stored (townEdit/placeWords.js), and by the print of a house's description,
 * once, on the line as it is printed (institutionDescShown.js; round 2 of 2026-12-25, road.md class 3). A metropolis may stay "the city".
 *
 * Pure: no randomness, no clock.
 */
import { tierNounKeptSpans } from './stateProse/stateProseKernel.js';
import { TIER_WORDS } from '../facts/factVocabulary.js';

/** The nouns a line of a settlement of this size calls it by, that are untrue at the other. @param {string} was @param {string} now */
const oldNouns = (was, now) => (was === 'metropolis' ? ['metropolis', 'city'] : was === 'thorp' ? ['thorpe', 'thorp'] : [was]).filter((noun) => noun !== now && (now !== 'metropolis' || noun !== 'city'));

/**
 * How a line of the settlement's old size is told at its new one.
 * @param {string} was the size before @param {string} now the size after @param {readonly string[]} names the names that stay as they are
 * @returns {(line: string) => string}
 */
export function toldAtSize(was, now, names) {
  const nouns = oldNouns(was, now);
  if (!nouns.length) return (line) => line;
  const said = new RegExp(`(^|[^\\p{L}\\p{N}_-])((?:The|the|This|this)(?: whole| subject| bound)? |[Aa] whole |[Tt]hroughout |[Ff]or |[Ww]ithin |[Aa]ppointed |[Cc]ontrol )(${nouns.join('|')})(?=['’]s|[^\\p{L}\\p{N}_'’-]|$)`, 'gu');
  // "a city this size" speaks of this one
  const ofThisSize = new RegExp(`(^|[^\\p{L}\\p{N}_-])(A|a)n? (?:${nouns.join('|')})(?= this size| of this s)`, 'gu');
  const kept = names.map((name) => name.toLowerCase()).filter((name) => nouns.some((noun) => name.startsWith(`${noun} `)));
  return (told) => {
    const line = told.replace(ofThisSize, `$1$2 ${now}`);
    const spans = tierNounKeptSpans(line, now);
    return line.replace(said, (match, before, article, noun, offset) => {
      const at = offset + before.length;
      const rest = line.slice(at + article.length).toLowerCase();
      if (kept.some((name) => rest.startsWith(name)) || spans.some(([a, b]) => at < b && a < offset + match.length)) return match;
      return `${before}${article}${now}`;
    });
  };
}

/** The village another place is, where a thorp or a hamlet has none of its own. */
const ANOTHER_VILLAGE = /\bthe (?:next )?village(?= house of worship|['’]s must serve|['’]s lies usually|['’]s, (?:a (?:few|long|short|walk)|usually) )/;

/** @type {Map<string, ReadonlyArray<(line: string) => string>>} */
const TELLERS = new Map();
/**
 * A line of the catalogue as it is printed, with every word for the settlement's size told as the size it has, whatever size it was written at.
 * @param {string} line the line as printed @param {string} noun the size's own word; without one the line stays
 * @returns {string}
 */
export function saidAtItsSize(line, noun) {
  if (!noun || ANOTHER_VILLAGE.test(line)) return line;
  let tellers = TELLERS.get(noun);
  if (!tellers) TELLERS.set(noun, (tellers = TIER_WORDS.filter((size) => size !== noun).map((size) => toldAtSize(size, noun, []))));
  return tellers.reduce((told, tell) => tell(told), line);
}
