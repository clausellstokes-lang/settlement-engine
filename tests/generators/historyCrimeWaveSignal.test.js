/**
 * NO CRIME WAVE WITHOUT CRIME (lane RUNG1B-F4 unit 3b, 2026-11-04; docs/F4_CRIME_SIGNAL_2026-11-04.md §1).
 *
 * `historyGenerator.js :: buildHistoricalEvent` filled its tension slots from the whole template
 * pool, so a place with no criminal faction and no criminal house could draw `crime_wave`: "the
 * criminal network" in its factions and "A guard captain is on the payroll of the criminal
 * network" in its hooks, printed beside the Defense tab's "No criminal infrastructure has been
 * identified" (soak1k-134, -830, -842: three of A-06's 16). The fill now reads the crime signal's
 * one home and sets the drawn template aside where none exists.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { crimeSignalOf } from '../../src/domain/crimeSignal.js';

describe('the crime-wave tension reads the crime signal', () => {
  beforeAll(async () => { await ensureLaws(); });

  // RE-PICKED 2026-12-23 (every major power for every settlement, 81215189b0): soak1k-134 now lists Organized Crime. 134 -> 102, the lowest of the
  // 1,000 with no crime signal that tells a crime wave once the writer's own refusal is taken out (102 115 447 471 528 534 608 610 830 842)
  // RE-KEYED 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a, so every seed deals another settlement):
  // soak1k-830 now holds a criminal power. 830 -> 82, by the same measure (the refusal taken out in a scratch copy: 82, 102, ...)
  for (const i of [82, 102]) {
    it(`soak1k-${i}: a place with no criminal faction or house tells no crime wave`, () => {
      const { settlement } = birth(i);
      expect(crimeSignalOf({ seats: settlement.powerStructure.factions, estate: settlement.institutions }).present).toBe(false);
      const tensions = settlement.history?.currentTensions || [];
      expect(tensions.filter((t) => /criminal network/i.test(JSON.stringify(t))).map((t) => t.name)).toEqual([]);
      expect(tensions.length).toBeGreaterThan(0);
    });
  }
});
