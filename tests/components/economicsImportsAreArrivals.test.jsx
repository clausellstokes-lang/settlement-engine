/** @vitest-environment jsdom */
/**
 * economicsImportsAreArrivals.test.jsx — W2-C-LEAVES item 4(b) (2026-11-13; REVIEW-W2A-3 R2; the census's row P6need,
 * "an import printed beside its own unmet need", 642 of 720 at the base).
 *
 * The Economics tab composed its Imports line inline from the trade imports AND the terrain's need list, so "Clay"
 * printed as arriving beside "No clay reaches the potter.". The tab now reads the leaf (`tradeListDisplay.js ::
 * importsAsPrinted`): the Imports pills are what trade brings; a need no import meets, under any name, prints apart
 * as "Needed, and not brought in: …".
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
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { configOf } from './pageCensusWalk.shared.mjs';
import { importsAsPrinted, plainGoodName } from '../../src/domain/display/tradeListDisplay.js';
import { ResourcesTab } from '../../src/components/new/tabs/ResourcesTab.jsx';
import { goodNamePrinted } from '../../src/domain/display/goodNamesPrinted.js';
import { resourceDisplayName } from '../../src/domain/display/resourceDisplayName.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** The census's shape. @param {string} seed */
const birthCensus = (seed) => {
  const parts = seed.split('-');
  const size = parts.at(-2); const crisis = seed.startsWith('r2s-') ? parts.slice(1, -2).join('-') : null;
  return generateSettlementPipeline(configOf({ size, crisis }, DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} });
};
/** The census-3 shape (probes/CENSUS-3/seedcfg.mjs: the dials), for the towns of ruling (15). @param {string} seed */
const birthDials = (seed) => {
  const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
    selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/));
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...dials, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] }),
    null, { seed, customContent: {} });
};
/** The Imports pills and the needs line, as printed. @param {any} town */
const tradeColumn = (town) => {
  const { container, unmount } = render(<EconomicsTab settlement={town} narrativeNote={null} />);
  /* THE SWITCH (T-19): the kit's Roll, its label then its items */ const header = [...container.querySelectorAll('.lk-roll__label')].find((d) => d.textContent === 'Imports');
  const pills = [...(header?.closest('.lk-roll')?.querySelectorAll('.lk-roll__item') || [])].map((x) => (x.textContent || '').trim()).filter(Boolean);
  const needs = container.querySelector('[data-testid="economics-needs-not-met"]')?.textContent || '';
  unmount();
  return { found: Boolean(header), pills, needs };
};

afterEach(cleanup);

describe('the Imports line prints what trade brings; a need prints as a need (item 4(b))', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  // RE-KEYED BY IDENTITY (BIRTH-1, 2026-11-17): the birth now brings clay in for a potter on a connected road no siege
  // shuts (`resourceGenerator.js :: importsBroughtAtBirth`), so r2r-city-2's clay is an import; the same claim stands on a
  // census city on no road whose potter has no clay and whose need list names it: r2r-city-20.
  test('r2r-city-20 (re-keyed from the review\'s town, r2r-city-2): clay is a need, not an import', () => {
    const town = birthCensus('r2r-city-20');
    expect(importsAsPrinted(town).needed, 'anchored: clay is a need no trade meets').toContain('clay');
    const { found, pills, needs } = tradeColumn(town);
    expect(found, 'anchored: the Imports column is printed').toBe(true);
    expect(pills.filter((p) => /^clay$/i.test(p))).toEqual([]);
    expect(needs).toMatch(/^Needed, and not brought in: .*\bclay\b.*\.$/);
  }, 60000);

  test('the grid\'s towns: no pill is a need, every need is said, and a need met under another name is not', () => {
    const seeds = ['r2r-city-0', 'r2r-town-17', 'r2r-metropolis-11', 'r2s-under_siege-town-1', 'r2r-village-6', 'r2r-hamlet-31'];
    expectNoSeedFailures(collectSeedFailures(seeds, (seed) => {
      const town = birthCensus(seed);
      const { needed } = importsAsPrinted(town);
      const { pills, needs } = tradeColumn(town);
      // RE-AIMED 2026-12-22 (RUN 2, row 407): the needs line prints a good in the one spelling, so the name asked for is the printed one
      const shown = needed.map((n) => goodNamePrinted(plainGoodName(resourceDisplayName(n) || n)).toLowerCase()); // W2-C-LEAVES-13 (15): the plain name, by identity
      expect(pills.filter((p) => shown.includes(p.toLowerCase())), `${seed}: a need printed as an import`).toEqual([]);
      expect(shown.filter((n) => !needs.toLowerCase().includes(n)), `${seed}: a need not said`).toEqual([]);
    }), 'the Imports line and the needs disagree');
    // r2r-city-0 brings in luxury textiles: its luxury-goods need is met and is not said
    expect(tradeColumn(birthCensus('r2r-city-0')).needs.includes('luxury goods')).toBe(false);
  }, 240000);
  // W2-C-LEAVES-13, the chair's ruling (15): NO SURFACE PRINTS A CATALOGUE LABEL WITH A SLASH ("Needed, and not brought in:
  // … gold/silver ore", 60 towns of the census's 720 at f82214b96; the Resources card's "Gold/silver ore→gold/silver bars",
  // 13): the plain name ("gold and silver ore") through one leaf (tradeListDisplay.js :: plainGoodName) over the pills' seam.
  test('the needs line and the Resources card print the plain name, never a slash label (15)', () => {
    expect(plainGoodName('Gold/silver ore')).toBe('Gold and silver ore');
    expect(plainGoodName('gold/silver bars')).toBe('gold and silver bars');
    expect(plainGoodName('Copper ore')).toBe('Copper ore');
    // the smallest and the largest towns that print the need, an occupation, a famine and a siege among them
    // RE-KEYED 2026-12-23 (RUN 22): was r2s-infiltrated-town-1; it shows no such import now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
    expectNoSeedFailures(collectSeedFailures(['r2s-infiltrated-town-21', 'r2s-famine-town-0', 'r2s-under_siege-town-13', // ROUND 2, wealth: in a city the jeweller's own want, precious metals, now stands in the ore's place, so the three are the lowest of their family that print the ore. RE-KEYED 2026-12-25: r2s-under_siege-city-0 -> city-3; it lacks copper ore alone now; the joined lanes of 2026-12-24 and 25 (goods, trade and the people of a conflict) dealt the births anew; the lowest of the family that shows it
      // RE-KEYED 2026-12-23 (RUN 22): was r2s-mass_migration-metropolis-3; it shows no such import now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
      'r2s-occupied-town-10', 'r2s-mass_migration-city-21'], (seed) => {
      const town = birthDials(seed);
      expect(importsAsPrinted(town).needed, `${seed}: anchored, the record's need`).toContain('gold/silver ore');
      const { needs } = tradeColumn(town);
      expect(needs, `${seed}: the plain name`).toMatch(/\bgold and silver ore\b/);
      // anchored: the line above finds the plain name on this same needs line
      expect(needs, `${seed}: no slash label`).not.toMatch(/\//);
    }), 'a slash label on the needs line');
    // the Resources card: the smallest and the largest towns that print the precious-metals card (an occupied hamlet among them)
    // RE-KEYED 2026-12-23 (RUN 22): r2s-succession_void-town-1 was the largest; its smiths work the ore now, and no town of that crisis (0..399) leaves it
    // unworked, the card that prints the whole chain. The largest that does is a village of the same crisis, the lowest of its family. Cause: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
    expectNoSeedFailures(collectSeedFailures(['r2s-wartime-thorp-1', 'r2s-occupied-hamlet-1', 'r2s-succession_void-village-350'], (seed) => {
      const town = /** @type {any} */ (birthDials(seed));
      const { container, unmount } = render(<ResourcesTab settlement={town} narrativeNote={null} />);
      // RE-AIMED AT THE SWITCH (TABS SWITCH A 2, T-19 point 2 (c)): the kit's flow line spaces its arrows; read as the old card ran them
      const t = (container.textContent || '').replace(/ → /g, '→'); unmount();
      expect(t, `${seed}: anchored, the card's chain`).toMatch(/Gold and silver ore→gold and silver bars→/);
      // (the tab's prose fills, "No one here works the gold/silver ore …", are the next row's: economyStateProse / validationOnPage)
      // anchored: two lines above, the card's chain is found in this same Resources text
      expect(t, `${seed}: no slash label on the card`).not.toMatch(/Gold\/silver ore→|→gold\/silver bars/i);
    }), 'a slash label on the Resources card');
  }, 240000);
});
