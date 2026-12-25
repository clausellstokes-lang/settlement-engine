/**
 * data/institutionDescNeeds.js: WHAT A HOUSE'S DESCRIPTION NEEDS OF THE PLACE IT STANDS IN TODAY, asked where it prints (round 2 of
 * 2026-12-25, docs/chair/2026-12-25/round-2/road.md class 1).
 *
 * The catalogue holds a house to its land and its road only when it is drawn. A change of place keeps the house, so its line is asked
 * again, by `domain/display/descForThePlace.js` through `institutionDescShown.js`, over the settlement as it stands: a settlement saved
 * before is told right too, and the stored line never moves. THE DRAW NEVER READS THIS TABLE, so no birth moves by it.
 *
 * HOW A ROW IS LAID: `row(lines, { needs, excludes }, plain)`.
 *   lines   the stored lines, letter for letter as the catalogue or a table of `institutionDescVariants.js` holds them (a twin too)
 *   needs   atoms of `domain/facts/factVocabulary.js` that must all hold; `excludes` those that must not
 *   plain   the line that takes their place where nothing else of the house's own pool fits: one sentence or a list of them, each a
 *           string or `{ text, needs, excludes }`; the first that fits is printed. Left out, the stored line stays.
 * A line may stand in several rows: all its needs are asked, and the plain lines of the rows that refuse it are tried in their order.
 * The needs already declared for the draw (`DESC_VARIANT_DECLARATIONS`, and the first line of a sibling set) are asked too and need no row,
 * unless they want a plain line. A plain line says "the town" for the place: the size's own word is put in where it prints.
 *
 * Data only: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/descForThePlace.test.js
 */

/** @typedef {{ text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }} PlainLine */
/** @typedef {Readonly<{ lines: ReadonlyArray<string>, needs: ReadonlyArray<string>, excludes: ReadonlyArray<string>, plain: ReadonlyArray<Readonly<PlainLine>> }>} NeedsRow */

/**
 * @param {ReadonlyArray<string>} lines @param {{ needs?: string[], excludes?: string[] }} asks @param {string | ReadonlyArray<string | PlainLine>} [plain]
 * @returns {NeedsRow}
 */
const row = (lines, { needs = [], excludes = [] }, plain = []) => Object.freeze({
  lines: Object.freeze([...lines]), needs: Object.freeze(needs), excludes: Object.freeze(excludes),
  plain: Object.freeze((typeof plain === 'string' ? [plain] : plain).map((p) => Object.freeze(typeof p === 'string' ? { text: p } : p))),
});

/** @type {ReadonlyArray<NeedsRow>} */
export const DESC_NEEDS = Object.freeze([
  // THE LAND
  row([
    'A walled waystation of the desert trade, with secure overnight lodging for merchants, animals, and goods. Without one, caravans cannot safely cross the surrounding terrain. Water, fodder, and protection can be had for a fee.',
    'A walled waystation where merchants, their beasts, and their goods can spend a night in safety. Water, fodder, and protection all cost a fee, and no caravan crosses the country around safely without stopping here.',
    'Behind its walls, merchants shelter their animals and cargo overnight, and pay for water, fodder, and guard. The country around is too dangerous to cross without such a stop.',
  ], { needs: ['terrain: desert'] }, 'A walled yard where merchants, their animals, and their goods can spend the night in safety. Water, fodder, and a guard can be had for a fee.'),
  row([
    'A large walled compound for desert merchants: stabling for camels, locked storage, a well, and sleeping quarters for fifty. Any desert settlement on a caravan route does most of its trade in one.',
    "A large walled compound built for desert traders: camel stabling, storage under lock, a well, and beds for fifty. Where caravans come, most of the settlement's trade goes on in here.",
    'A stout walled enclosure for desert merchants, with stabling for camels, locked stores, a well, and sleeping room for fifty.',
  ], { needs: ['terrain: desert'] }, 'A large walled compound for overland merchants: stabling for horses and mules, locked storage, a well, and sleeping quarters for fifty.'),
]);
