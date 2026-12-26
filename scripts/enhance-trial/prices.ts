/**
 * What an enhancement takes in credits, by size and choice: the lowest and the highest over a number of forged settlements. No model is asked: the price is
 * the plan's. Its lines are what `ENHANCEMENT_EXAMPLES` in src/config/pricing.js holds. `--seeds 20`: how many of each size.
 */
import { birthConfig, generateSettlementPipeline, loadGenerationLawPayloads } from '../../supabase/functions/_shared/engineBundle.js';
import { CHOICE_KEYS, enhanceCredits } from '../../supabase/functions/_shared/enhancePrice.ts';
import { flag } from './claude.ts';
import { planOf } from './lines.ts';

await loadGenerationLawPayloads();
const many = Number(flag('seeds', '20'));
for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
  const seen = CHOICE_KEYS.map(() => [Infinity, 0]);
  for (let i = 0; i < many; i++) {
    const settlement = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType: size }), null, { seed: `price-${size}-${i}`, customContent: {} })));
    const { calls } = planOf({ settlement });
    CHOICE_KEYS.forEach((key, k) => { const credits = enhanceCredits(key, calls); seen[k] = [Math.min(seen[k][0], credits), Math.max(seen[k][1], credits)]; });
  }
  console.log(`  { size: '${size}', ${CHOICE_KEYS.map((key, k) => `${key}: [${seen[k].join(', ')}]`).join(', ')} },`);
}
Deno.exit(0);
