/**
 * tests/helpers/goalWording.mjs: THE WORDING OF A PRINTED GOAL, derived from the cells (src/data/people/goalFamilies.js) and never from the
 * deal's own code. Moved whole out of goalsNoRepeatedWording.test.js (2026-12-23), so that goalSentencesOnceInTown.test.js reads the same one.
 */
import * as goalFamilies from '../../src/data/people/goalFamilies.js';

/** The name slots: a person, a power, a house (the rule masks them); every other slot is its fill. */
export const NAME_SLOTS = new Set(['above', 'below', 'other', 'handler', 'agent', 'target', 'priest', 'power', 'rival', 'guild',
  'house', 'otherHouse', 'front', 'targetHouse', 'shrine', 'arcaneHouse']);

/** Every line of every cell (the main cells and the reserve lines, if any). */
const LINES = [];
for (const table of [goalFamilies.GOAL_FAMILY_LINES, /** @type {any} */ (goalFamilies).GOAL_RESERVE_LINES || {}]) {
  for (const kinds of Object.values(table)) for (const vantages of Object.values(kinds)) for (const cell of Object.values(vantages)) {
    for (const l of cell) LINES.push(typeof l === 'string' ? l : l.line);
  }
}
const esc = (/** @type {string} */ s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Each template as a matcher: its fixed text, its regex (a slot is any fill; a name's "'s" may have become a pronoun). */
export const TEMPLATES = [...new Set(LINES)].map((line) => {
  const tokens = [...line.matchAll(/\{([^}]+)\}(?:'s)?/g)];
  const fixed = line.split(/\{[^}]+\}(?:'s)?/);
  const source = fixed.map((p, i) => esc(p) + (i < tokens.length ? (NAME_SLOTS.has(tokens[i][1]) || tokens[i][1].includes('|') ? '.+?' : '(.+?)') : '')).join('');
  return { line, fixedLength: fixed.join('').length, re: new RegExp(`^${source}$`, 'u') };
});

/** The wording of a printed goal: its template, names masked, other fills kept; else the text itself. @param {string} text */
export function wordingOf(text) {
  let best = null; let match = null;
  for (const t of TEMPLATES) { const m = t.re.exec(text); if (m && (!best || t.fixedLength > best.fixedLength)) { best = t; match = m; } }
  if (!best || !match) return text;
  let g = 0;
  return best.line.replace(/\{([^}]+)\}/g, (whole, slot) => (NAME_SLOTS.has(slot) ? '§' : slot.includes('|') ? whole : match[++g]));
}
