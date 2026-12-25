/** @vitest-environment jsdom */
/**
 * displayEconCrisisMarks.test.jsx — TAIL-DISPLAY-ECON-4 batch 4 (the chair's ruling X25.1, 2026-11-15; vetoable by the
 * owner): ONE VOICE. The Economics tab's income rows and flow cards call the crisis leaf
 * (`domain/display/crisisStoppedRow.js :: rowStoppedBy`, through `domain/display/economicsCrisisMarks.js`) and print its
 * mark in the Services tab's form (the mark, then the description of ordinary times), as the Foundry journal already
 * does; the tab says once at its head that its descriptions are of ordinary times. Births of the census's own seeds.
 * Each NOT pair and each TWIN is red at the batch's base (fcab8b63d: the tab printed no mark); each KEEP is green before
 * and after.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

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
import { serviceCardShown } from '../../src/domain/display/economicsCrisisMarks.js';
import { chainsOnPage } from '../../src/domain/display/chainsOnPage.js';
import { chainLineShown } from '../../src/domain/display/supplyShown.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { olderSettlement } from '../helpers/olderSettlement.js'; // what these pages say of a lack is read from the facts

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** The census's own birth (CENSUS-3 seedcfg.mjs, its r2r-/r2s- arms). @param {string} seed */
const birth = (seed) => {
  const calm = seed.match(new RegExp(`^r2r-${SIZE}-(\\d+)$`));
  const crisis = seed.match(new RegExp(`^r2s-(\\w+)-${SIZE}-(\\d+)$`));
  const cfg = calm ? { ...DEFAULT_CONFIG, ...DIALS, settType: calm[1] }
    : { ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [/** @type {RegExpMatchArray} */ (crisis)[1]], selectedStressesRandom: false, settType: /** @type {RegExpMatchArray} */ (crisis)[2] };
  return generateSettlementPipeline(olderSettlement(birthConfig(cfg)), null, { seed, customContent: {} });
};
/** @type {Map<string, any>} */ const towns = new Map();
const town = (/** @type {string} */ seed) => { if (!towns.has(seed)) towns.set(seed, birth(seed)); return towns.get(seed); };
/** The tab with every folded section opened (the census's walk). @param {any} t */
const page = (t) => {
  const view = render(<EconomicsTab settlement={t} narrativeNote={null} />);
  for (let pass = 0; pass < 4; pass++) {
    const shut = [...view.container.querySelectorAll('button[aria-expanded="false"]')];
    if (shut.length === 0) break;
    shut.forEach((b) => fireEvent.click(b));
  }
  return view;
};
/** @param {any} t @returns {string} */
const textOf = (t) => { const v = page(t); v.container.querySelectorAll('.lk-account__note').forEach((n) => n.before(' ')); // THE SWITCH (T-19): an account row's note is its own block; read as one line
  const out = v.container.textContent || ''; v.unmount(); return out; };

// RE-AIMED 2026-12-22 (RUN 2, row 575): an income source's name stands in sentence case, here and in the two tables below.
/** [seed, the unmarked line that must NOT print, what prints instead] */
const NOT = /** @type {const} */ ([
  ['r2r-town-37', 'Port duties Ships pay to anchor, and everything landed or loaded is inspected and taxed.', 'Port duties Curtailed by the outbreak. Ships pay to anchor, and everything landed or loaded is inspected and taxed.'],
  ['r2r-town-37', 'Market taxes Market day stall fees', 'Market taxes Curtailed by the outbreak. Market day stall fees'],
  // RE-KEYED BY IDENTITY (TAIL-CLOSE-DISPLAY-1) to the nearest town of the same shape that still shows the claim (a row
  // the crisis marks, then its description): the economy family's DECLARED MOVES on the joined line left both rows
  // with no description (TAIL-DEFECON-3 2ac50c55d: the fish row's line where the record holds none, in every famine birth
  // of the census's r2s- arm; TAIL-DEFECON-2 5f67f382d: Pilgrim Trade only where a house of pilgrimage stands, its line
  // off under a siege): the famine's grain row in a town, the siege's magical trade row in a town
  // RE-KEYED 2026-12-25 (ROUND 1, wealth): was r2s-famine-town-5; it sells no grain, so the row of an income nothing bears out is gone there; the lowest town of the family that shows it
  ['r2s-famine-town-63', 'Grain sales Grain bought in farming country, to be sold again or made into other goods here.', 'Grain sales Scarce in the famine. Grain bought in farming country, to be sold again or made into other goods here.'],
  // RE-AIMED 2026-12-22 (RUN 2; INCOME SHARES, unit 3, the owner's "Build it." of 2026-12-20: a town cut off by a siege earns nothing by a trade
  // line, and a line none of whose houses works goes): the same town, whose circle and closed road stand as before, prints no row of magical
  // trade at all, bare or marked (none of the 200 first besieged towns of the family does); the row the siege does mark there prints instead.
  ['r2s-under_siege-town-2', 'Magical trade revenue', 'Iron and metalwork Curtailed by the siege. Local ore feeds the smithy, so metalwork here does not depend on the trade route.'],
  // RE-KEYED 2026-12-25: r2s-plague_onset-thorp-2 -> town-4, and r2r-hamlet-0 below -> r2s-under_siege-town-19: a toll needs somebody to take it since b04432ed7a, so no thorp, hamlet or village of the first 150 takes one; the lowest of the family that shows it
  ['r2s-plague_onset-town-4', 'Toll revenue Tolls taken on the roads that cross here.', 'Toll revenue Curtailed by the outbreak. Tolls taken on the roads that cross here.'],
  // PINNED 2026-11-18 (LEFT-KEYS K3, the chair's rulings BR11 and BR12): the TRUE claim on the anchor of the retired KEEP row
  // below. Under a siege the town's own ground is curtailed too, and so are the houses that work its material (BR11), so the
  // besieged forge's share prints the siege's mark. Measured on the census: of the 720's 31 besieged towns 15 print the
  // Iron & Metalwork share marked "Curtailed by the siege." and 16 print no such share; of the 150's 30, 16 and 14. NONE
  // prints it bare (a bare one would be a fault to name, BR12).
  // RE-KEYED 2026-12-23 (RUN 22): was r2s-under_siege-city-0; it works no iron now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2s-under_siege-city-1', 'Iron and metalwork Metal is smelted or worked here.', 'Iron and metalwork Curtailed by the siege. Metal is smelted or worked here.'],
]);
/** [seed, the twin true in the state that made the unmarked row false] (red at the base by design) */
const TWIN = /** @type {const} */ ([
  ...NOT.map(([seed, , instead]) => [seed, instead]),
  ['r2s-under_siege-town-19', 'Toll revenue Stopped by the siege.'], // a share the siege closes prints no description: the mark alone
  ['r2s-under_siege-town-1', 'The descriptions here are of ordinary times. What the siege touches is marked.'],
  ['r2r-town-37', 'The descriptions here are of ordinary times. What the outbreak touches is marked.'],
  ['r2s-famine-hamlet-0', 'The descriptions here are of ordinary times. What the famine touches is marked.'],
]);
/** [seed, the true sibling that must still print] (green before and after) */
const KEEP = /** @type {const} */ ([
  // RETIRED 2026-11-18 (LEFT-KEYS K3, the chair's rulings BR11 and BR12): the row ['r2s-under_siege-city-0', 'Iron & Metalwork
  // Metal is smelted or worked here.'] ("the siege stops no forge"; re-keyed 2026-11-16 by BAR6-ECON from r2s-under_siege-town-1)
  // claimed what no besieged town can bear under BR11: the siege curtails the town's own ground and the houses that work its
  // material. Its true claim is pinned on the same anchor among the NOT rows above; the same line keeps its KEEP row in a
  // state that cuts no supply and stops no forge: r2r-city-31, no crisis, its iron its own (none bought in).
  // RE-KEYED 2026-12-23 (RUN 22): was r2r-city-31; it works no iron now; the lowest of the family with no crisis and its iron its own: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2r-city-4', 'Iron and metalwork Metal is smelted or worked here.'],
  ['r2r-town-37', 'Guild fees Licence fees paid once a year, and fines for breaking guild rules.'],
  // re-keyed by identity (TAIL-CLOSE-DISPLAY-1): the same claim in a famine hamlet that still holds the rents row (TAIL-DEFECON-2
  // df2fa5ca: r2s-famine-hamlet-0's own-fields share is "Harvest" now, the rents row only where a lord's steward or reeve stands)
  ['r2s-famine-hamlet-2', 'Agricultural rents Payments in kind or coin from tenant farmers'],
]);
/** Towns whose flow cards the leaf marks: the cards print exactly the leaf's count of marks. */
const CARD_TOWNS = ['r2r-town-37', 'r2s-famine-hamlet-0', 'r2s-under_siege-town-1', 'r2r-metropolis-14'];

afterEach(cleanup);

describe('TAIL-DISPLAY-ECON-4 batch 4: the Economics tab marks what the crisis stops, by the one leaf', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('each NOT row does not print the unmarked line; instead: the marked one (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(NOT, ([seed, line, instead]) => {
      try {
        expectAbsentWithAnchor(textOf(town(seed)), line, instead, `${seed}: the marked row prints in the unmarked one's place`);
      } finally { cleanup(); }
    }), 'every NOT row: the Economics tab does not print the unmarked line');
  }, 120000);

  test('each TWIN row prints its line (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(TWIN, ([seed, line]) => {
      try {
        expect(textOf(town(seed)), `${seed} prints "${line}"`).toContain(line);
      } finally { cleanup(); }
    }), 'every TWIN row: the Economics tab prints the twin');
  }, 120000);

  test('each KEEP row still prints its line (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([seed, line]) => {
      try {
        expect(textOf(town(seed)), `${seed} still prints "${line}"`).toContain(line);
      } finally { cleanup(); }
    }), 'every KEEP row: the Economics tab still prints the true sibling');
  }, 120000);

  test('each card town: the flow cards print the leaf\'s own count of chain marks (every town)', () => {
    expectNoSeedFailures(collectSeedFailures(CARD_TOWNS, (seed) => {
      try {
        const t = town(seed);
        const leaf = chainsOnPage(t) // 2026-12-25: the chains as the page reads them, each under those whose work it is (chainWorkers.js), not as they are stored
          .filter((/** @type {any} */ c) => chainLineShown(t, c).mark).length
          + (t.economicState.institutionalServices || []).filter((/** @type {any} */ svc) => serviceCardShown(t, svc).mark).length;
        expect(leaf, `${seed}: the leaf marks a chain`).toBeGreaterThan(0);
        const v = page(t);
        expect(v.container.querySelectorAll('[data-testid="flow-crisis-mark"]').length, `${seed}: the flow cards print the leaf's own count of chain marks`).toBe(leaf);
        v.unmount();
      } finally { cleanup(); }
    }), 'every card town: the flow cards print the leaf\'s own count of chain marks');
  }, 120000);

  test('a calm town marks nothing and says nothing of ordinary times', () => {
    const v = page(town('r2r-thorp-0'));
    expect(v.container.querySelectorAll('[data-testid="flow-crisis-mark"]').length).toBe(0);
    expect(v.container.querySelector('[data-testid="economics-ordinary-times"]')).toBeNull();
    v.unmount();
  }, 120000);
});
