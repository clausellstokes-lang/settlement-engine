/** @vitest-environment jsdom */
/**
 * economicsGoodsPillsBorneOut.test.jsx — W2-C-LEAVES-4 item 2 (the chair's ruling of 2026-11-13 on the goods pills:
 * the cut's #129 #196 #691 #1038 #1146 #1365 and the increment's seven). A pill prints only where the record bears it
 * out (`tradeListDisplay.js :: pillBorneOut`, the one reader of "Produced locally" and "Exports"): a made good where a
 * chain that makes it works here and the house its making needs stands; a service where a house offers it; a key
 * that is not a good never; a good an entrepôt carries through as a transit export, never as made here.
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
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { birthConfigWith } from '../helpers/bornUnderLawBefore.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { exportsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { expectAbsentWithAnchor, expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** The settlements of the law before (2026-12-24): each was picked for a line that the new law tells of other settlements. */
const bornWith = birthConfigWith(['rww-city-famine-1', 'rww-metropolis-famine-1', 'rr2s-hamlet-under_siege-rand-1']);

/** The app's own shape, as the readers born their towns (rww-: render.rww.jsx; rr2s-: render.rr2s.jsx). @param {string} seed */
const birthApp = (seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^(?:rww|rr2s|rr3w?)-(\w+)-([a-z_+]+)(?:-(rand|port|river|road|isolated|crossroads))?-\d+$/));
  const stresses = m[2] === 'calm' ? [] : m[2].split('+');
  const route = m[3] && m[3] !== 'rand' ? { tradeRouteAccess: m[3] } : {};
  return generateSettlementPipeline(bornWith({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: stresses,
    _randomizePriorities: true }, seed), null, { seed, customContent: {} });
};
/** The pills under a heading of the Trade Profile, as printed. @param {any} town @param {string} heading */
const pillsUnder = (town, heading) => {
  const { container, unmount } = render(<EconomicsTab settlement={town} narrativeNote={null} />);
  /* THE SWITCH (T-19): the kit's Roll, its label then its items */ const head = [...container.querySelectorAll('.lk-roll__label')].find((d) => d.textContent === heading);
  const pills = [...(head?.closest('.lk-roll')?.querySelectorAll('.lk-roll__item') || [])].map((e) => e.textContent || '');
  unmount();
  return pills;
};
/** @param {any} town */
const roster = (town) => town.institutions.map((/** @type {any} */ i) => String(i.name));

afterEach(cleanup);

describe('the goods pills print only where the record bears them out (item 2)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('books by Glassmakers alone are not exported; the glass is; silk from distant lands passes through as transit (rww-city-famine-1)', () => {
    const town = birthApp('rww-city-famine-1');
    // Re-keyed by identity (TAIL-DEFECON-C-2, C1-E, the chair's D18): the record exported both, and since C1-E it exports
    // the books no more (no scribe, printer, library, monastery, sage or wizard works them); the glass and the spices it
    // still exports, so the pills below still read the record's own list.
    expect(town.economicState.primaryExports, 'anchored: the record exports the glass and the silk').toEqual(expect.arrayContaining(['Glassware', 'Silk (transit)'])); // RE-KEYED (the economics-true order, E7): was the spices, which are not drawn here; the silk passes, by its own name
    expectAbsentWithAnchor(town.economicState.primaryExports, 'Books and manuscripts', 'Glassware', 'C1-E: the record no longer exports the books');
    expect(roster(town).some((n) => /print|scriptor|librar|bookbind/i.test(n)), 'anchored: no house makes books').toBe(false);
    const exports = pillsUnder(town, 'Exports');
    expect(exports).toContain('Glassware');
    expect(exports).not.toContain('Books and manuscripts'); // anchored: the line above finds Glassware among the same pills
    expect(exports).toContain('Silk (transit)†'); // THE SWITCH (T-19): the ledger adds the transit mark, keyed "† Brought in and sold on"
  }, 60000);

  test('no guild goods without a guild, no barrels by a thatcher, no cloth by a shepherd (rww-village-famine-246)', () => {
    // RE-KEYED 2026-12-23 (RUN 22): was rww-village-famine-1; its herds graze the alpine pasture, which a famine that took the herds now fails too, so no
    // wool is made there; the lowest of the family that shows the case, with that cure and before it
    const town = birthApp('rww-village-famine-246');
    expect(roster(town), 'premise: a thatcher and a shepherd').toEqual(expect.arrayContaining(['Thatcher', 'Shepherd']));
    expect(town.economicState.localProduction, 'anchored: the record lists them').toEqual(expect.arrayContaining(['Guild-manufactured goods']));
    // RE-KEYED BY IDENTITY (TAIL-DEFECON-C-4, D33): the record no longer lists "Fine wool cloth" where no weaver or fuller
    // stands (a Shepherd herds; the table's cloth row); the page claim below is unchanged.
    expectAbsentWithAnchor(town.economicState.localProduction, 'Fine wool cloth', 'Guild-manufactured goods', 'D33: no weaver or fuller, no fine wool cloth on the record');
    // RE-KEYED BY IDENTITY (TAIL-DEFECON-C-3, D30 (a)): the record itself no longer lists barrels where no cooper stands
    // (the whole table, GOOD_WORKING_HOUSES); the page claim below is unchanged.
    expectAbsentWithAnchor(town.economicState.localProduction, 'Barrels and containers', 'Guild-manufactured goods', 'D30 (a): no cooper, no barrels on the record');
    const local = pillsUnder(town, 'Produced locally');
    // the list prints (re-keyed by W2-C-LEAVES-12: its anchor was "Preserved foods", which a Shepherd and Common grazing land
    // made by the default read; ruling (3), a good no house of its maker row makes is not printed, takes it off)
    // ROUND 2, wealth: a good sold as the settlement's own stands there by the name the Exports print, so the anchor is "Raw wool"
    expectAbsentWithAnchor(local, 'Preserved foods', 'Raw wool', 'preserved foods by a shepherd alone (ruling 3)');
    for (const good of ['Guild-manufactured goods', 'Barrels and containers', 'Fine wool cloth']) expect(local, good).not.toContain(good); // anchored: the line above
  }, 60000);

  test('a famine that failed the grain mills no flour and grows no grain (rww-metropolis-famine-1)', () => {
    const town = birthApp('rww-metropolis-famine-1');
    expect(town.economicState.foodSecurity.foodRecord.failedSource, 'anchored: the grain failed').toBe('grain');
    expect(town.economicState.primaryExports, 'anchored: the record exports flour').toContain('Milled flour');
    expect(pillsUnder(town, 'Exports'), 'the exports print').toContain('Quarried stone');
    expect(pillsUnder(town, 'Exports')).not.toContain('Milled flour'); // anchored: the line above finds Quarried stone among the same pills
    const local = pillsUnder(town, 'Produced locally').map((p) => p.toLowerCase());
    expect(local, 'the list prints').toContain('quarried stone'); // ROUND 2, wealth: by the name the Exports print
    expect(local).not.toContain('grain'); // anchored: the line above finds the stone among the same pills

    // W2-C-LEAVES-12, the chair's ruling (3), HIGH (REVIEW-W2-C-LEAVES [13]): A RAW GOOD WHOSE OWN CARD THE PAGE MARKS IMPAIRED BY
    // THE CRISIS IN FORCE IS NOT LISTED AS AN EXPORT ("Raw wool, Livestock" beside "The herds failed this year", 12 towns). The unit:
    const herds = { chainId: 'livestock', resourceKey: 'grazing_land', resourceInputKey: 'grazing_land', status: 'running', processingInstitutions: ['Shepherd'], outputs: ['Leather goods'] };
    /** @param {string[]} stresses */
    const flock = (stresses) => /** @type {any} */ ({ name: 'Testford', config: { nearbyResources: ['grazing_land'] }, stress: stresses.map((type) => ({ type })),
      institutions: [{ name: 'Shepherd' }], economicState: { activeChains: [herds], primaryExports: ['Raw wool', 'Livestock'],
        foodSecurity: { foodRecord: { failedSource: 'livestock' } } } });
    expect(exportsAsPrinted(flock(['famine'])), 'the herds failed: no wool, no beasts sent out').toEqual([]);
    expect(exportsAsPrinted(flock([])), 'no famine: the raw goods leave').toEqual(['Raw wool', 'Livestock']);
    // …and where no card works the failed ground at all, the famine's failed ground says it (the chair, 14:10 UTC; r2s-famine-thorp-1)
    const bare = { ...flock(['famine']), economicState: { ...flock(['famine']).economicState, activeChains: [] } };
    expect(exportsAsPrinted(bare), 'no herd card, the grazing failed: no wool, no beasts').toEqual([]);
    // …and on the births (the reader's towns; a siege port among them, its card stopped by the siege)
    // Re-keyed (PORTS 1, 2026-12-22): river-1 and port-1 are dealt their water's own resources and no longer export these goods; river-0 and port-26 do
    expectNoSeedFailures(collectSeedFailures(/** @type {Array<[string, string[]]>} */ ([['rr3-village-famine-rand-0', ['Raw wool', 'Livestock']],
      ['rr3-hamlet-famine-rand-0', ['Raw wool', 'Livestock']], ['rr3w-village-famine-river-0', ['Raw wool', 'Livestock']],
      ['rr3-town-under_siege-port-26', ['Magical services (naval route only)']]]), ([seed, gone]) => {
      const born = birthApp(seed);
      expect(born.economicState.primaryExports, `${seed}: anchored, the record exports them`).toEqual(expect.arrayContaining(gone));
      const shown = exportsAsPrinted(born);
      expect(shown.length, `${seed}: anchored, the list prints`).toBeGreaterThan(0);
      for (const g of gone) expectPresentThenAbsent(born.economicState.primaryExports, shown, g, `${seed}: ${g} beside its own card stopped by the crisis`);
    }), 'a raw good beside its own card stopped by the crisis is not exported');
    expect(exportsAsPrinted(birthApp('rr3-hamlet-insurgency-rand-0')), 'guard: no famine, no siege: the wool leaves').toContain('Raw wool');
    expect(local).not.toContain('flour'); // anchored: stone was found among the same pills two lines above
  }, 240000);

  test('a key that is not a good never prints as one (rr2s-hamlet-under_siege-rand-1, #196: "Date export")', () => {
    const town = birthApp('rr2s-hamlet-under_siege-rand-1');
    expect(town.economicState.localProduction, 'anchored').toContain('Date export');
    expect(pillsUnder(town, 'Produced locally'), 'the list prints').toContain('Honey and beeswax');
    expect(pillsUnder(town, 'Produced locally')).not.toContain('Date export'); // anchored: the line above finds Honey and beeswax
  }, 60000);

  test('guard: a made good whose house stands still prints (rww-town-slave_revolt-1: an Apothecary, a guild)', () => {
    const town = birthApp('rww-town-slave_revolt-1');
    const local = pillsUnder(town, 'Produced locally');
    expect(local).toContain('Herbal remedies');
    expect(local).toContain('Guild-manufactured goods');
  }, 60000);
});
