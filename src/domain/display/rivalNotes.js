/**
 * domain/display/rivalNotes.js: A POWER'S DESCRIPTION WITHOUT ITS SENTENCES ON ONE SINGLE RIVAL, for the page and the print where each
 * power says something of every other (2026-12-25; `domain/display/powerSays.js`). The sentences are the one list's
 * (`data/powerPlaceNotes.js`), whole sentence by whole sentence; its broad patterns, any sentence that names a power, are left
 * out here, so a sentence that says how near a power stands to the first stays. The forge, the record and a reader's page keep them all.
 *
 * A description the maker wrote is never handed here (the page's own rule). Pure.
 * @enforced-by tests/domain/display/rivalNotes.test.js (it runs the forge's own writer over every note)
 */
import { ANY_WORDS, RIVAL_NOTES } from '../../data/powerPlaceNotes.js';

/** Every whole sentence of the list, where a sentence begins. */
export const RIVAL_NOTE_PATTERNS = Object.freeze(Object.values(RIVAL_NOTES).flat().filter((note) => !note.startsWith(ANY_WORDS)).map((note) => new RegExp(`(^|\\s)${note}(?=\\s|$)`, 'g')));

/**
 * A description without its notes on one rival. Anything that is no text comes back as it is.
 * @template T @param {T} text @returns {T}
 */
export function withoutRivalNotes(text) {
  if (typeof text !== 'string') return text;
  return /** @type {T} */ (/** @type {unknown} */ (RIVAL_NOTE_PATTERNS.reduce((left, note) => left.replace(note, ''), /** @type {string} */ (text)).trim()));
}
