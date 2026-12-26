/**
 * config/enhanceChoices.js: THE THREE CHOICES OF AN ENHANCEMENT (the owner's order of 2026-12-26), in the order the page draws them: the key
 * the server knows, the name a reader chooses by, and what writes it. No price stands here: the server works each one out from the settlement
 * and answers with it (lib/enhanceServer.js :: quoteEnhancement).
 */

/** @typedef {'quick' | 'fine' | 'finest'} EnhanceChoice */

export const ENHANCE_CHOICES = Object.freeze([
  Object.freeze({ key: 'quick', name: 'Quick', by: 'Claude Sonnet 5.6' }),
  Object.freeze({ key: 'fine', name: 'Fine', by: 'Claude Opus 5.6' }),
  Object.freeze({ key: 'finest', name: 'Finest', by: 'Claude Opus 5.6, thinking longer' }),
]);

/** Chosen where this browser has chosen nothing yet. */
export const FIRST_CHOICE = 'fine';

/** @param {unknown} key */
export const enhanceChoiceOf = (key) => ENHANCE_CHOICES.find((c) => c.key === key) ?? null;
