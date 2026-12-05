/**
 * design/organic/deviceChoices.js — THE OWNER'S CHOICES for the dossier's devices (the foundation F1, 2026-12-05).
 *
 * The look samples put six questions to the owner (docs/samples/organic-craft/look-*.html; the roadmap's section 6).
 * Each is a PROP of a device in components/organic/Devices.jsx, never a fork; its default lives here, ONE place, so his
 * answer flips a default in this file and nowhere else. The defaults are the forms the samples' main pages use today:
 *   accent      'a' today's coloured left stripe · 'b' the kind as a word in the margin · 'c' a stripe only where the
 *               tab prints its key (the houses with a status word)
 *   measure     'none' the rating word alone · 'boxes' with a short track of five boxes · 'rule' with a graduated rule
 *   headCase    'today' the heads as the live page spells them · 'sentence' sentence case
 *   headOrder   'today' kind, population, the rest · 'book' kind and size, government, population (the game books')
 *   total       'figure' the sum alone under the double rule · 'word' the sum under the label TOTAL_WORD
 * Lazy like the rest of design/organic: nothing in the eager first-paint graph imports it.
 */
export const DEVICE_CHOICES = Object.freeze({
  accent: 'a',
  measure: 'none',
  headCase: 'today',
  headOrder: 'today',
  total: 'figure',
});

export const ACCENTS = Object.freeze(['a', 'b', 'c']);
export const MEASURES = Object.freeze(['none', 'boxes', 'rule']);
export const HEAD_CASES = Object.freeze(['today', 'sentence']);
export const HEAD_ORDERS = Object.freeze(['today', 'book']);
export const TOTALS = Object.freeze(['figure', 'word']);

/** The one new word the account may print, vetoable by the owner (roadmap 6.4). */
export const TOTAL_WORD = 'Total';

/** A head in sentence case: every capital that opens a later word is lowered ("Systems Health" → "Systems health"). */
export function sentenceCase(head) {
  return String(head).replace(/(\s)([A-Z])([a-z])/g, (m, s, a, b) => `${s}${a.toLowerCase()}${b}`);
}

/** A head as the choice spells it. */
export const headIn = (head, headCase = DEVICE_CHOICES.headCase) => (headCase === 'sentence' ? sentenceCase(head) : head);

/**
 * The sheet head's particulars in the chosen order. `parts` = { kind, population, government, rest: [] }; 'today' keeps the
 * government out of the formula (the page prints it on its own line), 'book' sets it second.
 */
export function orderParticulars(parts, headOrder = DEVICE_CHOICES.headOrder) {
  const { kind, population, government = null, rest = [] } = parts;
  return (headOrder === 'book' ? [kind, government, population, ...rest] : [kind, population, ...rest]).filter((p) => p != null);
}

/**
 * Where an entry's kind and edge go under an accent form: { particulars, margin, stripe }. `todayStripe` is the colour the
 * live card draws; `keyed` is the colour of form C's one keyed edge, drawn only on an entry that carries a status word.
 */
export function accentOf({ kind, status = null, todayStripe = null, keyed = 'var(--lk-keyed)' },
  accent = DEVICE_CHOICES.accent) {
  if (accent === 'b') return { particulars: null, margin: kind, stripe: null };
  if (accent === 'c') return { particulars: kind, margin: null, stripe: status ? keyed : null };
  return { particulars: kind, margin: null, stripe: todayStripe };
}

/** How many of five boxes a level (a live bar's per-cent fill) fills. */
export const boxesFor = (level) => Math.round(level / 20);
