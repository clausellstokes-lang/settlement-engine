/**
 * config/enhanceChoices.js: THE THREE SCRIBES OF AN ENHANCEMENT, as its page, its order, its kept rows and its versions name them. Their names and
 * models stand once, in config/pricing.js (ENHANCEMENT_CHOICES); here each gets the one line that says what writes it. `key` is what the server
 * knows a choice by. No price stands here: the server works it out for each settlement (lib/enhanceServer.js :: quoteEnhancement).
 */
import { DEFAULT_ENHANCEMENT_CHOICE, ENHANCEMENT_CHOICES } from './pricing.js';

/** @typedef {{ key: string, name: string, by: string }} EnhanceChoice */

/** @type {ReadonlyArray<EnhanceChoice>} */
export const ENHANCE_CHOICES = Object.freeze(ENHANCEMENT_CHOICES.map((c) => Object.freeze({ key: c.key, name: c.name, by: c.effort === 'high' ? `${c.modelLabel}, thinking longer` : c.modelLabel })));

/** Chosen at first, before this browser remembers one. */
export const FIRST_CHOICE = DEFAULT_ENHANCEMENT_CHOICE;

/** @param {unknown} key @returns {EnhanceChoice | null} */
export const enhanceChoiceOf = (key) => ENHANCE_CHOICES.find((c) => c.key === key) ?? null;

/** "the Apprentice (Claude Sonnet 5.6), the Scribe (Claude Opus 5.6) and the Master Scribe (Claude Opus 5.6, thinking longer)" */
export const SCRIBES_IN_WORDS = ENHANCE_CHOICES.map((c, i) => `${i === 0 ? '' : i === ENHANCE_CHOICES.length - 1 ? ' and ' : ', '}the ${c.name} (${c.by})`).join('');
