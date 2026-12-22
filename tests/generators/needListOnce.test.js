/**
 * needListOnce.test.js: a deal of goals works the record's need list out once, however many of its
 * houses ask it. Counted by the reads of the one member the list alone reads whole.
 */
import { describe, it, expect } from 'vitest';
import { goalContextOf } from '../../src/generators/people/goals.js';
import { goodNeededNotBroughtIn, goodsNeededNotBroughtIn } from '../../src/domain/facts/needNotBroughtIn.js';

const GOODS = ['Iron ore', 'Raw wool', 'Stone + iron + grain', 'Salt', '', 'Precious metals'];

/** A town that needs three goods, and how often its critical list was read. */
function town() {
  let reads = 0;
  const critical = ['iron ore', 'salt', 'luxury goods'];
  const settlement = {
    tier: 'city', institutions: [], npcs: [], powerStructure: { factions: [] }, config: {},
    economicState: { primaryImports: ['Wool'], primaryExports: [], activeChains: [], tradeDependencies: [] },
    resourceAnalysis: { gaps: [], availableResources: [], imports: { get critical() { reads += 1; return critical; } } },
  };
  return { settlement, reads: () => reads };
}

describe('the need list of a deal', () => {
  it('is worked out once, and answers each good as the reader does on its own', () => {
    const { settlement, reads } = town();
    const ctx = goalContextOf(settlement, [], []);
    const before = reads();
    const unmet = GOODS.map((good) => ctx.needUnmet(good));
    const goods = GOODS.map((good) => ctx.needUnmetGoods(good));
    expect(reads() - before).toBe(1);
    expect(unmet).toEqual(GOODS.map((good) => goodNeededNotBroughtIn(settlement, good)));
    expect(goods).toEqual(GOODS.map((good) => goodsNeededNotBroughtIn(settlement, good)));
    expect(unmet).toContain(true);
    expect(unmet).toContain(false);
  });
});
