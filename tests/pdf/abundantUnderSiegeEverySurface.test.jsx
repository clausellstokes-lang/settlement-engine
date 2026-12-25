/** @vitest-environment jsdom */
/**
 * abundantUnderSiegeEverySurface.test.jsx — SURFACES-3 item 2 (the chair's ruling (r4) of 2026-11-14: THE PDF PRINTS THE
 * GROUPS THE TAB PRINTS, THROUGH THE TAB'S READER). Under a siege in force the Resources tab does not call the grounds
 * around the walls "Abundant" (W2-C-LEAVES-SIDE, the cut's #937): they print as "Available", with the rest
 * (`resourcesSaid.js :: resourcesByState`). The PDF's NEARBY RESOURCES printed "Abundant" in 56 of the 56 siege
 * towns of the 772 births. Towns: a siege thorp (the smallest), a siege metropolis (the largest), a siege hamlet of the
 * calm arm (r2r-hamlet-0), each with every ground set abundant by its maker; the guard: a calm thorp, whose grounds are
 * "Available" as forged, and one of them "Abundant" where its maker set it so, on both surfaces and in the Foundry export.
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

import ResourcesTab from '../../src/components/new/tabs/ResourcesTab.jsx';
import { ResourcesProduction } from '../../src/pdf/sections/ResourcesProduction.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { tradeStoppedHere } from '../../src/domain/display/chainStateShown.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
  selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** The census's r2r- and r2s- births (SURFACES-1's 772). @param {string} seed */
const birth = (seed) => {
  const r = seed.match(/^r2r-(\w+)-\d+$/);
  const s = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  const cfg = r ? { ...DEFAULT_CONFIG, ...DIALS, settType: r[1] }
    : { ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [/** @type {RegExpMatchArray} */ (s)[1]], selectedStressesRandom: false, settType: /** @type {RegExpMatchArray} */ (s)[2] };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} });
};
/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};
/** Whether the PDF's chapter prints the "Abundant" group. @param {any} town */
const pdfAbundant = (town) => leaves(ResourcesProduction({ settlement: town, narrativeMode: false, vm: buildViewModel({ settlement: town }), stateProse: null })).includes('Abundant');
/** Whether the tab prints the "Abundant" group. @param {any} town */
const tabAbundant = (town) => {
  const { container, unmount } = render(<ResourcesTab settlement={town} />);
  // RE-AIMED AT THE SWITCH (TABS SWITCH A 2, T-19 point 2 (c)): the group's label is the kit's roll label
  // RE-AIMED 2026-12-25 (one rule for labels): the roll is a row of the page's field list, its label with the owner's colon
  const has = [...container.querySelectorAll('.lk-roll__label')].some((d) => d.textContent === 'Abundant:');
  unmount();
  return has;
};

/** The same record with these resources set abundant by its maker. @param {any} town @param {string[]} keys */
const setAbundant = (town, keys) => ({ ...town, config: { ...town.config, resourceEdits: { ...town.config.resourceEdits, abundant: keys } } });
/** @param {any} town @returns {string[]} the near and not depleted */
const heldOf = (town) => town.config.nearbyResources.filter((/** @type {string} */ k) => !(town.config.nearbyResourcesDepleted || []).includes(k));

const SIEGES = ['r2s-under_siege-thorp-0', 'r2s-under_siege-metropolis-0', 'r2r-hamlet-0'];
const GUARD = 'r2r-thorp-0';
/** @type {Record<string, any>} */ const TOWNS = {};

describe('the PDF prints the nearby-resource groups the tab prints (SURFACES-3 item 2, r4)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); for (const s of [...SIEGES, GUARD]) TOWNS[s] = birth(s); for (const s of SIEGES) TOWNS[s] = setAbundant(TOWNS[s], heldOf(TOWNS[s])); }, 120000);
  afterEach(cleanup);

  test('each siege town: under a siege neither the tab nor the PDF calls the grounds "Abundant" (every town)', () => {
    expectNoSeedFailures(collectSeedFailures(SIEGES, (seed) => {
      try {
        expect(tradeStoppedHere(TOWNS[seed]), `${seed} is under a siege in force`).toBe(true);
        expect(tabAbundant(TOWNS[seed]), `${seed}: the tab`).toBe(false);
        expect(pdfAbundant(TOWNS[seed]), `${seed}: the PDF`).toBe(false);
      } finally { cleanup(); }
    }), 'every siege town: neither the tab nor the PDF calls the grounds "Abundant"');
  });

  test('guard: a calm town says "Abundant" of what its maker set so and of nothing else, on the tab, in the PDF and in Foundry', () => {
    const town = TOWNS[GUARD];
    expect(tradeStoppedHere(town)).toBe(false);
    expect([tabAbundant(town), pdfAbundant(town)]).toEqual([false, false]);
    const [first, ...rest] = heldOf(town);
    expect(rest.length, 'a second ground, which stays available').toBeGreaterThan(0);
    const set = setAbundant(town, [first]);
    expect([tabAbundant(set), pdfAbundant(set)]).toEqual([true, true]);
    const { nearbyAbundant, nearbyAvailable } = buildViewModel({ settlement: set }).resources;
    expect(nearbyAbundant).toEqual([first]);
    expect([...nearbyAvailable].sort()).toEqual(expect.arrayContaining([...rest].sort()));
    const resources = String(buildJournalPages(buildViewModel({ settlement: set }), { settlement: set }).find((/** @type {any} */ p) => p.name === 'Resources')?.markdown);
    const at = ['Abundant', 'Available'].map((word) => resources.indexOf(`**${word}:**`));
    expect(at[0]).toBeGreaterThan(-1);
    expect(at[1]).toBeGreaterThan(at[0]);
  });
});
