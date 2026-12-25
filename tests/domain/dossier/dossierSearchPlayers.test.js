/**
 * THE PLAYER'S WORDS (the lane SEARCH WORDS of 2026-12-25): the 637 words of tests/fixtures/dossierSearch/playersWords.js over settlements of
 * every size, some under a crisis, judged by the rows' hand-written answers (judge.js). The bounds hold what was measured over 72 settlements
 * the table was not tuned on (docs/chair/2026-12-25/search-words/STATE.md); a red here says that a player's word lost its answer.
 */
import { describe, it, expect } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { foldSeat } from '../../../src/domain/openSettlement.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { enumerateDossierObjects, rankDossierObjects } from '../../../src/domain/dossier/dossierSearch.js';
import { foldedOf } from '../../../src/domain/dossier/dossierSearchMatch.js';
import { judge } from '../../fixtures/dossierSearch/judge.js';

const PLAN = [['thorp', 'greek', null], ['hamlet', 'latin', 'famine'], ['village', 'norse', null], ['town', 'celtic', 'insurgency'], ['city', 'germanic', null], ['metropolis', 'south_asian', 'under_siege'],
  ['village', 'arabic', 'plague_onset'], ['town', 'east_asian', null], ['city', 'slavic', 'succession_void'], ['town', 'latin', null], ['village', 'celtic', null], ['hamlet', 'east_asian', null]];

describe('the player\'s words find what answers them', () => {
  it('of a hundred words whose answer is there, at least ninety-seven find a right thing, at most two find nothing, and at most two meet a wrong thing first', async () => {
    await loadGenerationLawPayloads();
    const sum = { there: 0, right: 0, NOTHING: 0, MISSED: 0, 'WRONG FIRST': 0 };
    for (const [i, [settType, culture, stress]] of PLAN.entries()) {
      const config = birthConfig({ settType, culture, ...(stress ? { selectedStresses: [stress], selectedStressesRandom: false } : {}) });
      const t = printRecordOf(withHistoryShown(foldSeat(generateSettlementPipeline(config, null, { seed: `players-test-${i}`, customContent: {} }))), { audience: 'owner' });
      const page = enumerateDossierObjects(t, {});
      for (const { verdict } of judge(page.objects, foldedOf, (w) => rankDossierObjects(page, w).groups.flatMap((g) => g.objects))) if (verdict !== 'not there') { sum.there += 1; sum[verdict] += 1; }
    }
    expect(sum.there).toBeGreaterThan(4000);
    expect((sum.right + sum['WRONG FIRST']) / sum.there, JSON.stringify(sum)).toBeGreaterThan(0.97);
    expect(sum.NOTHING / sum.there, JSON.stringify(sum)).toBeLessThan(0.02);
    expect((sum['WRONG FIRST'] + sum.MISSED) / sum.there, JSON.stringify(sum)).toBeLessThan(0.02);
  }, 180_000);
});
