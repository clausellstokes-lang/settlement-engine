/**
 * aCityIsNarrated.test.js: a town of every size the site makes, its largest among them, fits what the narration
 * accepts: the request as the page sends it, and the longest prompt built from it by the server's own builders.
 */
import { beforeAll, describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import {
  augmentSummaryWithGrounding, buildRefinementPrompt, buildThesisPrompt, preservationBlockFor, REFINEMENT_PASSES, summarizeSettlement,
} from '../../supabase/functions/generate-narrative/prompts.ts';
import { planEnhancement } from '../../supabase/functions/generate-narrative/enhancePlan.ts';
import { CHOICE_KEYS, enhanceCredits, MOST_CREDITS } from '../../supabase/functions/_shared/enhancePrice.ts';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const SRC = readFileSync(resolve(process.cwd(), 'supabase/functions/generate-narrative/index.ts'), 'utf8');
const maxBody = SRC.match(/^export const MAX_BODY_BYTES = (\d+) \* (\d+);/m).slice(1).reduce((a, b) => a * Number(b), 1);
const maxPrompt = Number(SRC.match(/^export const MAX_PROMPT_CHARS = ([\d_]+);/m)[1].replaceAll('_', ''));
const maxEnhancementPrompt = Number(SRC.match(/^export const MAX_ENHANCEMENT_PROMPT_CHARS = ([\d_]+);/m)[1].replaceAll('_', ''));
const guidance = 'g'.repeat(4000);
const chronicleContext = { items: Array.from({ length: 12 }, () => ({ when: 'w'.repeat(40), what: 'x'.repeat(200), detail: 'd'.repeat(400), source: 'pulse', party: true })) };

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
beforeAll(async () => { await loadGenerationLawPayloads(); });

describe.each(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'])('a %s', (settType) => {
  it('is accepted, with its campaign\'s words and its chronicle beside it, narrated or changed after its narration', () => {
    expectNoSeedFailures(collectSeedFailures(['a1', 'b2', 'c3'], (seed) => {
      const settlement = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...RIDERS, settType }), null, { seed, customContent: {} });
      const bytes = (body) => new TextEncoder().encode(JSON.stringify(body)).length;
      expect(bytes({ type: 'narrative', settlement, aiGuidance: guidance, chronicleContext })).toBeLessThan(maxBody);
      expect(bytes({ type: 'progression', settlement, priorNarrative: settlement, aiGuidance: guidance })).toBeLessThan(maxBody);
      const summary = augmentSummaryWithGrounding(settlement, summarizeSettlement(settlement));
      const prompts = Object.values(REFINEMENT_PASSES).map((p) => {
        const payload = p.extract(settlement, { pinnedNpcIds: [] });
        return buildRefinementPrompt(p.instruction, 't'.repeat(2400), summary, payload, payload, 'a change', preservationBlockFor(settlement), guidance);
      });
      expect(Math.max(buildThesisPrompt(summary, guidance, chronicleContext).length, ...prompts.map((p) => p.length))).toBeLessThan(maxPrompt);
      // An enhancement is priced with a full field and a full chronicle, and its last reading holds every text: its longest prompt and its price fit too.
      for (const choice of CHOICE_KEYS) {
        const plan = planEnhancement({ settlement, summary, dynamicPreservation: preservationBlockFor(settlement) }, choice);
        expect(plan.longestPrompt).toBeLessThan(maxEnhancementPrompt);
        expect(enhanceCredits(choice, plan.calls)).toBeLessThanOrEqual(MOST_CREDITS);
      }
    }), 'each seed\u0027s bodies and prompts stay under the caps');
  });
});
