/**
 * What an enhancement takes in credits, by size and choice: the lowest and the highest over a number of forged settlements. No model is asked: the price is
 * the plan's. Its lines are what `ENHANCEMENT_EXAMPLES` in src/config/pricing.js holds. `--seeds 20`: how many of each size. `--onward`: what it adds to go on
 * from an earlier enhancement, whose every text was written anew and a tenth longer, with a dozen changes since.
 */
import { birthConfig, generateSettlementPipeline, loadGenerationLawPayloads } from '../../supabase/functions/_shared/engineBundle.js';
import { CHOICE_KEYS, enhanceCredits } from '../../supabase/functions/_shared/enhancePrice.ts';
import { flag } from './claude.ts';
import { planOf } from './lines.ts';

await loadGenerationLawPayloads();
const many = Number(flag('seeds', '20'));
const forged = (size: string, i: number) => JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType: size }), null, { seed: `price-${size}-${i}`, customContent: {} })));
if (Deno.args.includes('--onward')) {
  for (const size of ['village', 'town', 'metropolis']) {
    const adds = CHOICE_KEYS.map(() => [Infinity, 0]);
    for (let i = 0; i < many; i++) {
      const settlement = forged(size, i);
      const plain = planOf({ settlement, choice: 'fine' });
      const words = plain.texts.map((t) => ({ part: t.part, field: t.field, was: t.was, text: `${t.words} ${'x'.repeat(Math.ceil(t.words.length / 10))}` }));
      const narration = { aiSettlement: { thesis: 'x'.repeat(620), narrativeNotes: Object.fromEntries(['economics', 'services', 'power', 'defense', 'npcs', 'history', 'resources', 'viability'].map((k) => [k, 'x'.repeat(240)])) }, enhancement: { words } };
      const changes = Array.from({ length: 12 }, (_, c) => ({ at: `2026-12-${10 + c}`, acts: [{ act: 'change', of: 'person', name: `Somebody ${c}`, was: 'x'.repeat(60) }] }));
      const row = { continues: { data: settlement, narration, changes } };
      CHOICE_KEYS.forEach((key, k) => { const more = enhanceCredits(key, planOf({ settlement, row, choice: key }).calls) - enhanceCredits(key, planOf({ settlement, choice: key }).calls); adds[k] = [Math.min(adds[k][0], more), Math.max(adds[k][1], more)]; });
    }
    console.log(`${size}: ${CHOICE_KEYS.map((key, k) => `${key} +${adds[k][0]} to +${adds[k][1]}`).join(', ')}`);
  }
  Deno.exit(0);
}
for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
  const seen = CHOICE_KEYS.map(() => [Infinity, 0]);
  for (let i = 0; i < many; i++) {
    const settlement = forged(size, i);
    CHOICE_KEYS.forEach((key, k) => { const credits = enhanceCredits(key, planOf({ settlement, choice: key }).calls); seen[k] = [Math.min(seen[k][0], credits), Math.max(seen[k][1], credits)]; });
  }
  console.log(`  { size: '${size}', ${CHOICE_KEYS.map((key, k) => `${key}: [${seen[k].join(', ')}]`).join(', ')} },`);
}
Deno.exit(0);
