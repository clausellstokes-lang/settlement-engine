/**
 * enhancementChoices.test.js: the page's list of the three choices (src/config/pricing.js) and the server's table (_shared/enhancePrice.ts)
 * say the same, and the server's scrub of a text is the page's own, so that what is kept is what is shown.
 */
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ENHANCEMENT_CHOICE, ENHANCEMENT_CHOICES, ENHANCEMENT_EXAMPLES, modelNameOf,
} from '../../src/config/pricing.js';
import { CHOICE_KEYS, CLAUDE_RATES, DEFAULT_CHOICE, ENHANCE_CHOICES, enhanceCredits, MOST_CREDITS } from '../../supabase/functions/_shared/enhancePrice.ts';
import { scrubRegister } from '../../supabase/functions/generate-narrative/register.ts';
import { scrubClerkRegister } from '../../src/lib/ai.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { planEnhancement } from '../../supabase/functions/generate-narrative/enhancePlan.ts';
import { augmentSummaryWithGrounding, preservationBlockFor, summarizeSettlement } from '../../supabase/functions/generate-narrative/prompts.ts';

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

it('the examples are what the server asks for forged settlements of each size, dearer with the size and the choice, and never more than a spend may be', async () => {
  await loadGenerationLawPayloads();
  expect(ENHANCEMENT_EXAMPLES.map(({ size }) => size)).toEqual(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
  for (const example of ENHANCEMENT_EXAMPLES) {
    for (let i = 0; i < 3; i++) {
      const settlement = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType: example.size }), null, { seed: `price-${example.size}-${i}`, customContent: {} })));
      const run = { settlement, summary: augmentSummaryWithGrounding(settlement, summarizeSettlement(settlement)), dynamicPreservation: preservationBlockFor(settlement) };
      for (const key of CHOICE_KEYS) {
        const credits = enhanceCredits(key, planEnhancement(run, key).calls);
        expect(credits, `${example.size} ${key} ${i}`).toBeGreaterThanOrEqual(example[key][0]);
        expect(credits, `${example.size} ${key} ${i}`).toBeLessThanOrEqual(example[key][1]);
      }
    }
    const most = CHOICE_KEYS.map((key) => example[key][1]);
    expect(most).toEqual([...most].sort((a, b) => a - b));
    expect(most.at(-1)).toBeLessThan(MOST_CREDITS);
  }
});

it('the server scrubs a text exactly as the page does', () => {
  const text = { a: 'It stands — still! Yes!', b: ['x—y', { c: 'ok', n: 3, z: null }], ['__proto__x']: 'a !' };
  expect(scrubRegister(text)).toEqual(scrubClerkRegister(text));
});
