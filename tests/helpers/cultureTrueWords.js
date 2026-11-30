/**
 * tests/helpers/cultureTrueWords.js — POINT 127, CULTURE-TRUE TITLES (the thirteenth chair's ruling 127-2 of 2026-11-30 on
 * the table docs/chair/2026-11-30/culture-titles/TABLE-127.md): THE FROZEN WORDS. A culture-blind FALLBACK — a pool, a
 * display label, a holder's form, a Faith-tab line — prints none of these, because each belongs to one living faith's
 * vocabulary (Christian clergy and buildings) or to one nation's civic offices (English, Dutch-German, Venetian), and the
 * owner's law is "setting agnostic" (2026-11-30). The census that found them: CENSUS-TABLES.txt beside the table.
 *
 * KEPT, and so NOT here (the ruling's KEEP rows, each plain cross-faith or cross-culture English): Abbot, Abbess (A4),
 * Almoner (A10), the foundling home's Mother (A14), Bailiff (D4), Mayor (D7), monastery, monastic, monk, nun (F1),
 * priest, temple, shrine, elder. "Father"/"Mother" are frozen only in a PRIEST's pool (PRIEST_KIN), never elsewhere.
 *
 * Read by tests/data/cultureTrueFallbacks.test.js (arm A, the tables) and tests/components/cultureTrueGrid.*.test.jsx
 * (arm B, the rendered pages). Pure data.
 */

/** The frozen words, one regex (case-blind; whole words). */
export const FROZEN_WORD_RE = /\b(?:Vicars?|Pastors?|Reverend|Curates?|Rectors?|Parsons?|Deacons?|Archdeacons?|Bishops?|Archbishops?|Deans?|Hospitallers?|Prelates?|Chaplains?|Sextons?|Father Abbot|Mother Abbess|Lord Abbot|Lady Abbess|Lord Bishop|parish(?:es|ioners?)?|cathedrals?|friar(?:y|ies|s)?|chapels?|abbeys?|priory|priories|churchyards?|ecclesiastical|church(?:es)?|Goodman|Goodwife|Reeves?|Aldermen|Alderman|Burgomasters?|Doges?)\b/i;

/** In a priest's pool only: the Christian forms of address for clergy. */
export const PRIEST_KIN_RE = /^(?:Father|Mother)$/;

/** Every frozen word a string holds (lower-cased, distinct). @param {string} text @returns {string[]} */
export function frozenWordsIn(text) {
  const re = new RegExp(FROZEN_WORD_RE.source, 'gi');
  return [...new Set([...String(text ?? '').matchAll(re)].map((m) => m[0].toLowerCase()))];
}
