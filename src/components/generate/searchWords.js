/**
 * THE SEARCH'S ONE RULE OF WORDS (SITE-PAGE CREATE R, cures (f) and (j); the owner's word of 2026-12-11, E-48 point 2).
 * The text of Create's one search is cut into words at its spaces, so the spaces at its ends and a run of spaces inside it
 * count for nothing; a row matches when EVERY word is found, in any order, in one of the strings the row is searched by;
 * letters' case and their accents count for nothing. A text of one word matches exactly as before. The three panels'
 * own filters (Institutions, Available Services, Trade Dynamics) decide a match through this rule alone.
 * @enforced-by tests/components/sectionSearch.test.jsx
 */
import { searchLetters } from '../../lib/searchLetters.js';

import { foldNameMarks } from '../../domain/display/institutionDisplayName.js'; // a curled mark and a straight one are one (row 336)

// The words of a text, lowercased; none for a text of spaces.
export function wordsOf(text) {
  return foldNameMarks(searchLetters(text)).split(/\s+/).filter(Boolean);
}

// The text as the search reads it: its words joined by one space ('' for a text of spaces).
export function searchText(text) {
  return wordsOf(text).join(' ');
}

// Whether every word is found in one of the strings (an absent string is skipped).
export function everyWord(words, strings) {
  const low = strings.filter(Boolean).map((s) => foldNameMarks(searchLetters(s)));
  return words.every((w) => low.some((s) => s.includes(w)));
}
