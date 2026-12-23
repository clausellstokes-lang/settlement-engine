/**
 * tests/generators/arrivalRedrawDeclared.test.js — CENSUS-1f unit 2: the arrival scene's ⚠
 * redraw-once enforces the beats' declarations (CENSUS-2b/2d/2e's rows in `arrivalProse.js`,
 * `narrativeData.js`, the culture profiles). The pilgrims' queue declares `no crisis: threat,
 * unrest` (the chair's R-F(3)); on the merged base it printed under a siege, an insurgency, a
 * slave revolt, a war and an occupation (soak1k-255, -317, -353, -416, -639, -741, -785, -815, -992).
 * A birth whose first draws are all admitted draws exactly what it drew (the redraw happens only on
 * a refusal, on the scene's own substream).
 *
 * @enforced-by npx vitest run tests/generators/arrivalRedrawDeclared.test.js
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
// RE-KEYED 2026-12-23 (RUN 14; the forge's figures were set for the opening, and every seed deals another settlement): soak1k-95 -> 153, the lowest of 1,000 that prints the queue (153 183 263 305; its crisis is neither a threat nor unrest)

// DIAL 2 (2026-12-23, the chair's cure d): the line whole, since its new twin under a siege ends in the same words; the twin is asked for beside it.
const PILGRIMS = /Pilgrims in travel-stained cloaks queue patiently for their turn at the holy places/;
const SIEGE_TWIN = /Pilgrims the siege has kept from going home queue patiently/;
const SEEDS = [255, 317, 353, 416, 639, 741, 785, 815, 992];

describe('the arrival scene redraws a refused line once (CENSUS-1f unit 2)', () => {
  beforeAll(async () => { await ensureLaws(); });

  it('the pilgrims queue never prints under a threat or unrest crisis', () => {
    const failures = collectSeedFailures(SEEDS, (i) => {
      const s = birth(i).settlement;
      const crisis = factsOf(s).crisis;
      expect(crisis.has('threat') || crisis.has('unrest'), `soak1k-${i} carries threat or unrest`).toBe(true);
      expect(PILGRIMS.test(s.arrivalScene || ''), `soak1k-${i}`).toBe(false);
      if (SIEGE_TWIN.test(s.arrivalScene || '')) expect(crisis.has('under_siege'), `soak1k-${i}: the twin only under a siege`).toBe(true);
    });
    expectNoSeedFailures(failures, 'no threat or unrest birth prints the pilgrims queue');
  }, 60_000);

  it('the pilgrims queue still prints where nothing refuses it (soak1k-153, an outbreak of disease)', () => {
    expect(PILGRIMS.test(birth(153).settlement.arrivalScene || '')).toBe(true);
  }, 30_000);
});
