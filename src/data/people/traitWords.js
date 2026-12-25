/**
 * data/people/traitWords.js: A TRAIT LINE'S WORDS (TRAIT CHOICES; the owner's words of 2026-12-25: "temperament and flaw and other characteristics can
 * have multiple more than one"). A person's temperament (`personality.dominant`) and flaw (`personality.flaw`) are stored as one line, "honest, pious":
 * the words in the order chosen, a comma and a space between. Every rule that looks a trait up by its word reads the line through here.
 *
 * NO IMPORTS: `domain/corruption.js` loads with the first page and reads it. A line of one word, as every birth writes it, comes back as that word
 * alone, and an empty line as the empty word it was, so that a reader that counts its words counts what it counted.
 * @enforced-by tests/data/traitWords.test.js
 */

/** @param {unknown} line @returns {string[]} its words, trimmed, in lower case; none where it is no string */
export const traitWords = (line) => {
  if (typeof line !== 'string') return [];
  const words = line.toLowerCase().split(',').map((w) => w.trim());
  return words.length > 1 ? words.filter(Boolean) : words;
};

/** A line as it is stored: its words in the order chosen, a comma and a space between, each as it was written. @param {string} line @returns {string} */
export const traitLine = (line) => line.split(',').map((w) => w.trim()).filter(Boolean).join(', ');
