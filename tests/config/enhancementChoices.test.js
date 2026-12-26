/**
 * enhancementChoices.test.js: the page's list of the three choices (src/config/pricing.js) and the server's table (_shared/enhancePrice.ts)
 * say the same, and the server's scrub of a text is the page's own, so that what is kept is what is shown.
 */
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ENHANCEMENT_CHOICE, ENHANCEMENT_CHOICES, modelNameOf,
} from '../../src/config/pricing.js';
import { CHOICE_KEYS, CLAUDE_RATES, DEFAULT_CHOICE, ENHANCE_CHOICES } from '../../supabase/functions/_shared/enhancePrice.ts';
import { scrubRegister } from '../../supabase/functions/generate-narrative/register.ts';
import { scrubClerkRegister } from '../../src/lib/ai.js';

describe('the choices of an enhancement', () => {
  it('are the same three on the page and on the server, in the same order', () => {
    expect(ENHANCEMENT_CHOICES.map(({ key, model, effort }) => ({ key, model, effort })))
      .toEqual(CHOICE_KEYS.map((key) => ({ key, model: ENHANCE_CHOICES[key].model, effort: ENHANCE_CHOICES[key].effort })));
    expect(DEFAULT_ENHANCEMENT_CHOICE).toBe(DEFAULT_CHOICE);
    expect(ENHANCEMENT_CHOICES.map(({ name }) => name)).toEqual(['Apprentice', 'Scribe', 'Master Scribe']);
  });
  it('are served by Claude alone, by models whose rates are known, and each has a name a reader knows', () => {
    for (const { model, modelLabel } of ENHANCEMENT_CHOICES) {
      expect(Object.keys(CLAUDE_RATES)).toContain(model);
      expect(modelNameOf(model)).toBe(modelLabel);
    }
  });
});

it('the server scrubs a text exactly as the page does', () => {
  const text = { a: 'It stands — still! Yes!', b: ['x—y', { c: 'ok', n: 3, z: null }], ['__proto__x']: 'a !' };
  expect(scrubRegister(text)).toEqual(scrubClerkRegister(text));
});
