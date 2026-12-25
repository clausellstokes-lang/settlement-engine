/**
 * domain/compendium/institutionTexts.js: THE COMPENDIUM'S OWN LINE FOR AN INSTITUTION WHOSE STORED TEXTS SPEAK OF ONE SIZE.
 *
 * The catalogue holds a text for each size ("In a village, a stall ..."), and a settlement's pages print the one of its size. The
 * Compendium has one entry for all of them, so an entry whose first text is true of one size alone says this instead. Beside
 * `institutionFacts.js`, which reads the rest of the entry.
 *
 * Pure data and two pure functions.
 * @enforced-by tests/domain/compendium/compendiumTrueLists.test.js (each name stands in the catalogue, and at more than one size)
 */
import { allowsGeneratedContent, GENERATION_CONTENT_PROFILES } from '../generationContentProfile.js';

/** @type {Readonly<Record<string, string>>} by the catalogue's name */
export const INSTITUTION_TEXTS = Object.freeze({
  'Subsistence farming': 'Each household farms its own food, and sells whatever is left over.',
  'Peat cutter': 'Cuts and dries peat, in season, for people to burn at home in winter.',
  'Stone quarry': 'A stone quarry, opened by quarrymen with picks and wedges. The work is slow.',
  'Burial ground': 'A small plot, marked with fieldstones and kept by the households themselves. No priest lives here.',
  'Fish market': 'Where the day’s catch is sold. In a village it is a stall, and in a town a covered market with wardens.',
  'Sewage system': 'Underground drainage. Places that have it are healthier.',
  Mine: 'A shaft or excavation for ore, coal, stone or gemstones. A thorpe could not pay for one, but a village near deposits can.',
});

/**
 * One whose stored text is true of a world with magic alone: a settlement without magic is told another line at its birth
 * (`data/institutionDescVariants.js :: DESC_VARIANT_SIBLINGS`), and the Compendium says which world it speaks of.
 * @type {Readonly<Record<string, string>>}
 */
export const WORLD_TEXTS = Object.freeze({
  'Gambling district': 'A quarter of gaming houses. In a world with magic, spells that compel the truth keep the play honest.',
});

/** The Compendium's own line for an institution, or null where its stored text serves. @param {string} name @returns {string | null} */
export const ownTextOf = (name) => (Object.hasOwn(INSTITUTION_TEXTS, name) ? INSTITUTION_TEXTS[name] : Object.hasOwn(WORLD_TEXTS, name) ? WORLD_TEXTS[name] : null);

const THEMES_LINE = 'It stands only where the Themes chosen in Create allow it.';
/**
 * What an entry says of the Themes: a line where the Themes a new settlement starts with leave the institution out, by the rule the forge
 * itself asks. @param {{ name: string, desc?: string }} inst a catalogue row @returns {string | null}
 */
export const themesLineOf = (inst) => (allowsGeneratedContent(GENERATION_CONTENT_PROFILES.grounded, { name: inst.name, desc: inst.desc }) ? null : THEMES_LINE);
