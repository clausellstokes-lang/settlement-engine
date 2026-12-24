/** @vitest-environment jsdom */
/**
 * displayEconStoresFacetTimber.test.jsx — TAIL-DISPLAY-ECON-3 batch 3 (the READ-ALL worklist DISPLAY-ECON; the chair's
 * rulings X21 and X22, 2026-11-15), births of the census's own seeds (r2r-/r2s-, the SECOND-WAVE-CENSUS dials):
 *   · X21 (K7, row 18671's kin on the Economics tab): the tab's stores sentence takes the town's crisis, as the Tonight
 *     sheet's call does (`tonightSheet.js :: foodStoresWords(record, crisis)`): ONE HOME, one sentence on both surfaces;
 *   · 11782: the Magic tab's posture facet prints a stored key as words ("guild_controlled" -> "guild controlled");
 *   · 23037: the timber branch's druid note claims no "sustainable yield" on a ground the record holds depleted.
 * Each NOT pair is red at the batch's base (e1cd689e6); each KEEP pair is green before and after.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { foodStoresWords } from '../../src/domain/summary/tonightSheet.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
// RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement): the arcane power's share of a longer list falls under the 30 that gives control, so of r2r-town and r2r-city
// 0..59 none reads "Guild" today; r2r-town-1 is born under law 2, where it does.
const LAW_TWO = new Set(['r2r-town-1']);
/** The census's own birth (CENSUS-3 seedcfg.mjs, its r2r-/r2s- arms). @param {string} seed */
const birth = (seed) => {
  const calm = seed.match(new RegExp(`^r2r-${SIZE}-(\\d+)$`));
  const crisis = seed.match(new RegExp(`^r2s-(\\w+)-${SIZE}-(\\d+)$`));
  const cfg = calm ? { ...DEFAULT_CONFIG, ...DIALS, settType: calm[1] }
    : { ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [/** @type {RegExpMatchArray} */ (crisis)[1]], selectedStressesRandom: false, settType: /** @type {RegExpMatchArray} */ (crisis)[2] };
  return generateSettlementPipeline({ ...birthConfig(cfg), ...(LAW_TWO.has(seed) ? { _seatLawVersion: 2 } : {}) }, null, { seed, customContent: {} });
};
/** @type {Map<string, any>} */ const towns = new Map();
const town = (/** @type {string} */ seed) => { if (!towns.has(seed)) towns.set(seed, birth(seed)); return towns.get(seed); };
/** @param {any} t @param {'economics'|'magic'} tab @returns {string} */
const textOf = (t, tab) => {
  const { container, unmount } = render(tab === 'economics' ? <EconomicsTab settlement={t} narrativeNote={null} /> : <MagicTab settlement={t} />);
  const out = container.textContent || '';
  unmount();
  return out;
};

/** [seed, tab, the line that must NOT print, what prints instead (or the slot's silence by design), the liveness anchor:
 *  the twin the test claims for the same town, else the row's own instead] */
// RE-KEYED 2026-12-22 (RUN 2, the law of the seat and the names re-dealt every birth): the hall of r2s-famine-town-3 will not
// open its granary; the first famine town whose stores stand at about three months and are being eaten is r2s-famine-town-4.
// RE-AIMED 2026-12-23 (RUN 22), the same settlements: r2r-metropolis-14 15 -> 14 months, r2s-under_siege-town-0 seven -> six months.
// RE-KEYED with them, here and in TWIN: r2s-under_siege-metropolis-2 -> -75, the lowest of the family where the grove keepers tend a spent reed bed
// (no longer metropolis-2; none of the South-Asian-inspired of 0..299 does; -75 is of another people with the same words). Cause: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
const NOT = /** @type {const} */ ([
  ['r2r-metropolis-14', 'economics', 'Stores: a granary, about 14 months of grain.', 'Stores: a granary, about 14 months of grain, and the siege is eating into them.', 'Stores: a granary, about 14 months of grain, and the siege is eating into them.'],
  ['r2s-under_siege-town-0', 'economics', 'Stores: a granary, about six months of grain.', 'Stores: a granary, about six months of grain, and the siege is eating into them.', 'Stores: a granary, about six months of grain, and the siege is eating into them.'],
  ['r2s-famine-town-4', 'economics', 'Stores: a granary, about three months of grain.', 'Stores: a granary, about three months of grain, and the famine is eating into them.', 'Stores: a granary, about three months of grain, and the famine is eating into them.'],
  ['r2r-town-1', 'magic', 'guild_controlled', 'Control:Guild', 'Control:Guild'],
  ['r2r-city-57', 'magic', 'Timber & lumber: druidic forest management accelerates regrowth and sustainable yield', 'Timber & Lumber: Druidic forest management speeds the regrowth of the cleared woodland', 'druidic forest management speeds the regrowth of the cleared woodland.'],
  ['r2s-under_siege-metropolis-75', 'magic', 'Reed & marsh harvest: druidic forest management accelerates regrowth and sustainable yield', 'Reed & Marsh Harvest: The grove keepers\' tending speeds the regrowth of the depleted ground', 'the grove keepers\' tending speeds the regrowth of the depleted ground.'], // SOUTH ASIAN BUILD 2, 2026-12-13, signed at N-13 point 2 (b): the town is of the five, and prints the culture's words (U1b (3))
]);
/** [seed, tab, the twin true in the state that made the old line false] (new or newly reached lines: red at the base by design) */
const TWIN = /** @type {const} */ ([
  ['r2r-metropolis-14', 'economics', 'Stores: a granary, about 14 months of grain, and the siege is eating into them.'],
  ['r2s-famine-town-4', 'economics', 'Stores: a granary, about three months of grain, and the famine is eating into them.'],
  ['r2r-town-1', 'magic', 'Control:Guild'],
  ['r2r-city-57', 'magic', 'druidic forest management speeds the regrowth of the cleared woodland.'],
  ['r2s-under_siege-metropolis-75', 'magic', 'the grove keepers\' tending speeds the regrowth of the depleted ground.'], // SOUTH ASIAN BUILD 2, 2026-12-13, signed at N-13 point 2 (b): the town is of the five, and prints the culture's words (U1b (3))
]);
/** [seed, tab, the true sibling that must still print] (green before and after) */
const KEEP = /** @type {const} */ ([
  ['r2r-town-6', 'economics', 'Stores: a granary, about seven months of grain.'],
  ['r2r-town-1', 'magic', 'Control:'],
  // RE-KEYED 2026-12-23 (RUN 22): was r2s-under_siege-metropolis-25; its people have other words now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2s-under_siege-metropolis-3', 'magic', 'Bowyer & fletcher: druidic forest management accelerates regrowth and sustainable yield.'], // JOIN CURES 6, row H (the chair's message of 06:37 UTC, 2026-12-14): re-keyed from metropolis-3, whose roster ENGINE STEP 1 unit 2 moved (729fde6502, deposit withholding, ruled (A)); the nearest of the family that prints the line
]);

afterEach(cleanup);

describe('TAIL-DISPLAY-ECON-3 batch 3: the stores sentence takes the crisis; a facet key prints as words; the timber note on a depleted ground', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('one home: the tab prints the Tonight sheet\'s own stores sentence, crisis and all', () => {
    const failures = collectSeedFailures(['r2r-metropolis-14', 'r2s-famine-town-4', 'r2r-town-6'], (seed) => {
      const t = town(seed);
      const tonight = foodStoresWords(t.economicState.foodSecurity.foodRecord, factsOf(t).crisis);
      expect(tonight, seed).toMatch(/^Stores: /);
      expect(textOf(t, 'economics'), seed).toContain(tonight);
    });
    expectNoSeedFailures(failures, 'the tab prints the Tonight sheet\'s own stores sentence');
  }, 120000);

  test('every NOT row: its seed\'s tab does not print the line (every row runs; each failure names its seed, tab, line and what prints instead)', () => {
    expectNoSeedFailures(collectSeedFailures(NOT, ([seed, tab, line, instead, anchor]) => {
      try {
        expectAbsentWithAnchor(textOf(town(seed), tab), line, anchor, `${seed} (${tab}) does not print "${line}"; instead: ${instead}`);
      } finally { cleanup(); }
    }), 'every NOT row: the false line does not print');
  }, 120000);

  test('every TWIN row: its seed\'s tab prints the twin (every row runs; each failure names its seed, tab and twin)', () => {
    expectNoSeedFailures(collectSeedFailures(TWIN, ([seed, tab, line]) => {
      try {
        expect(textOf(town(seed), tab), `${seed} (${tab}) prints the twin "${line}"`).toContain(line);
      } finally { cleanup(); }
    }), 'every TWIN row: the twin prints');
  }, 120000);

  test('every KEEP row: its seed\'s tab still prints the line (every row runs; each failure names its seed, tab and line)', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([seed, tab, line]) => {
      try {
        expect(textOf(town(seed), tab), `${seed} (${tab}) still prints "${line}"`).toContain(line);
      } finally { cleanup(); }
    }), 'every KEEP row: the true sibling still prints');
  }, 120000);
});
