/**
 * domain/shortNames.js: A NAME INSIDE A LONGER NAME, AND A NAME SAID SHORT (ROUND 3, COPIES). Two questions a rename asks of the words around it
 * (`factionRename.js`). A power called "Arcane" stands inside the name of "the Arcane Circle", a power of its own, whose name stays. And a sentence
 * that names a person in full and then short means the same person both times, so the short name goes with the long one.
 *
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round3CopiesNames.test.jsx
 */
import { powerNameHits } from './powerNameMatch.js';

const bare = (/** @type {unknown} */ name) => String(name ?? '').replace(/^the\s+/i, '');
/** The names, without their article, that hold `name` inside them, whichever of the two bears an article. @param {ReadonlyArray<unknown>} names @param {string} name @returns {string[]} */
export const namesHolding = (names, name) => names.map(bare).filter((n) => n.length > bare(name).length && powerNameHits(n, bare(name)));

/** An article before a word makes it a thing's name: "the Weber road" is a road and stays. */
const AFTER_AN_ARTICLE = /\b(?:the|a|an) $/i;

/**
 * The part of a sentence with every short name of the person marked, from the end of the first full name on, outside every other name.
 * @param {string} part @param {ReadonlyArray<string>} words the short names nobody else bears @param {number} from
 * @param {ReadonlyArray<readonly [number, number]>} named where a name stands in full @param {string} mark @returns {string}
 */
export function shortNamesMarked(part, words, from, named, mark) {
  const at = words.flatMap((w) => [...part.matchAll(new RegExp(`(?<![\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'gu'))].map((m) => /** @type {const} */ ([m.index, m.index + w.length])))
    .filter(([x, y]) => x >= from && !AFTER_AN_ARTICLE.test(part.slice(0, x)) && !named.some(([p, q]) => x < q && y > p)).sort((p, q) => q[0] - p[0]);
  return at.reduce((said, [x, y]) => said.slice(0, x) + mark + said.slice(y), part);
}
