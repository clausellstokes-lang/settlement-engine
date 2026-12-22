/**
 * data/people/crownFaceWords.js: WHAT ONE BORN TO A CROWN IS IN THEIR OWN POWER (R90). The seat's face of a crown is minted from the
 * power, and this is the word its card keeps under the title: the word they go by again when a maker gives the seat to another. The
 * head of the Nobility, the Gentry, the Manor and the Officials; the rest by the words the mint's own tables print.
 * A leaf of the data layer: no import, pure.
 */

/** @type {Readonly<Record<string, string>>} */
const CROWN_FACE_WORDS = Object.freeze({
  Military: 'the commander', Religion: 'the high priest', Merchants: 'the guild master', Artisans: 'the craft-guild master',
  Arcane: 'the magister', Elders: 'the eldest',
});

/** The word of a power's born ruler, or null for a power whose ruler is its head. @param {unknown} power @returns {string | null} */
export const crownFaceWordOf = (power) => (Object.hasOwn(CROWN_FACE_WORDS, String(power)) ? CROWN_FACE_WORDS[String(power)] : null);

/** Is this the word of a face a crown was born with, whatever its power is called now? @param {unknown} title @returns {boolean} */
export const isCrownFaceWord = (title) => typeof title === 'string' && (title.startsWith('the head of ') || Object.values(CROWN_FACE_WORDS).includes(title));
