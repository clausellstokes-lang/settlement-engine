/** @vitest-environment jsdom */
/**
 * bar2MagicWords.test.jsx — BAR2-LABELS batch 2 (REVIEW-BAR-2's DISPLAY-CIVIC, DISPLAY-ECON and DEFECON rows of the magic
 * words; the chair's ruling LB1 of 2026-11-15, vetoable by the owner). ONE HOME FOR THE MAGIC FACTS
 * (`domain/display/magicProvisionShown.js`): every magic word the page prints reads what the record shows magic DOES here.
 *   · C0031 C15424 C15425 C20948: the Overview's "Reliance on magic" is never above what the page shows magic doing
 *     (`relianceReadingShown`: a chain note the card does not print is not a dependent);
 *   · C11391 C17170 C22429: the Magic tab's headline word is the record's own level (`magicHeadlineWord`), the
 *     availability printing in the envelope below it;
 *   · C17182 C25208: a role row prints "absent" only where the record holds nothing of that role (`magicRoleHeld`);
 *   · C1229: "No arcane practitioners on the rolls" is not printed where a magical service is made here
 *     (`defenseDisplay.js :: ARCANE_NONE_WITH_SERVICE`).
 * Births of the census's own seeds (CENSUS-3 seedcfg.mjs, the r2r- arm). Each NOT pair is red at the batch's base
 * (f8042b61a); each KEEP pair is green before and after.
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

import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { deriveMagicRelianceView } from '../../src/domain/display/dossierViewModel.js';
import { ARCANE_NONE, ARCANE_NONE_WITH_SERVICE, deriveSupportingCapabilities } from '../../src/domain/display/defenseDisplay.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** @type {Map<string, any>} */ const towns = new Map();
const town = (/** @type {string} */ seed) => {
  if (!towns.has(seed)) {
    const size = /** @type {RegExpMatchArray} */ (seed.match(/^r2r-(\w+)-\d+$/))[1];
    towns.set(seed, generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: size }), null, { seed, customContent: {} }));
  }
  return towns.get(seed);
};
/** @param {any} t @returns {string[]} the Magic tab's lines: a line over its first section, were there one, and its role rows */
const magicTab = (t) => {
  const { container, unmount } = render(<MagicTab settlement={t} />);
  const head = container.querySelector('[data-testid="magic-tab"] > p')?.textContent || '';
  const roles = [...container.querySelectorAll('[data-role-line]')].map((n) => n.textContent || '');
  unmount();
  return [head, ...roles];
};
const arcaneNote = (/** @type {any} */ t) => (deriveSupportingCapabilities(t).find((c) => c.label === 'Arcane Support') || {}).note || '';

// [seed, what must not print, what prints instead]
const RELIANCE = [
  ['r2r-village-11', 'Relied upon', 'None'], // its one dependent a divine note on a town holding no divine tradition
  ['r2r-village-20', 'Relied upon', 'None'],
  // RE-KEYED 2026-12-23 (RUN 22): was r2r-town-45; it leans on its magic less now; the lowest of the family that shows it: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
  ['r2r-town-25', 'Integral', 'Relied upon'], // one printed dependent
  ['r2r-city-21', 'Integral', 'Relied upon'],
];
const RELIANCE_KEEP = [['r2r-village-13', 'Relied upon'], ['r2r-village-12', 'Relied upon']];
// [seed, the role row that must not print, a sibling role row that still prints there (the liveness anchor)]
const ROLES = [
  ['r2r-village-13', 'Economy:Absent', 'Infrastructure:Absent'], ['r2r-village-13', 'Healing:Absent', 'Infrastructure:Absent'],
  // round 1, magic: their anchors were Infrastructure:Common; a wizard carries nothing and builds nothing, so the row is Absent
  ['r2r-hamlet-27', 'Defence:Absent', 'Infrastructure:Absent'], ['r2r-town-5', 'Defence:Absent', 'Infrastructure:Absent'],
];
const ROLES_KEEP = [['r2r-village-3', 'Defence:Absent'], ['r2r-village-16', 'Defence:Absent']];
// the towns whose headline read the record's level and not the availability, while there was a headline: [seed, availability, level]
const HEADLINE = [['r2r-city-14', 'Moderate', 'Low'], ['r2r-city-0', 'Moderate', 'Low'], ['r2r-thorp-8', 'Limited', 'Medium']];
const ARCANE = ['r2r-village-12', 'r2r-village-14', 'r2r-village-23'];
// RE-KEYED 2026-12-23 (RUN 22): was r2r-village-0; it has some arcane support now; the lowest of the family that shows it (village-1 stands here already): the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
const ARCANE_KEEP = ['r2r-village-3', 'r2r-village-1'];

describe('BAR2-LABELS batch 2: every magic word reads what the record shows magic doing (LB1)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  afterEach(() => cleanup());

  test('NOT: the reliance word above what the page shows; KEEP: a printed dependent keeps it', () => {
    const failures = collectSeedFailures(RELIANCE.map((r) => r[0]), (seed) => {
      const [, not, instead] = /** @type {string[]} */ (RELIANCE.find((r) => r[0] === seed));
      const { word } = deriveMagicRelianceView(town(seed));
      expect(word, `${seed}: prints "${instead}", not "${not}"`).toBe(instead);
    });
    expectNoSeedFailures(failures, 'the reliance word reads the page');
    for (const [seed, word] of RELIANCE_KEEP) expect(deriveMagicRelianceView(town(seed)).word, `${seed} keeps its word`).toBe(word);
  }, 240_000);

  test('NOT: a role "absent" where the record holds the role (the row is left out); KEEP: absent where it holds none', () => {
    const failures = collectSeedFailures([...new Set(ROLES.map((r) => r[0]))], (seed) => {
      const lines = magicTab(town(seed));
      for (const [, row, anchor] of ROLES.filter((r) => r[0] === seed)) expectAbsentWithAnchor(lines, row, anchor, `${seed}: "${row}" left out (silent by design)`);
    });
    expectNoSeedFailures(failures, 'the role rows read the record');
    for (const [seed, row] of ROLES_KEEP) expect(magicTab(town(seed)), `${seed} keeps "${row}"`).toContain(row);
  }, 240_000);

  // RE-AIMED 2026-12-25 (the owner: "it is not for us to decide magic in the world at large just for the settlement"): the headline is gone,
  // so neither the envelope's availability nor the record's own level stands over the page; the roles under it are drawn as before.
  test('NOT: a headline, the envelope\'s availability or the record\'s level, over the settlement\'s own magic', () => {
    for (const [seed] of HEADLINE) {
      const [head, ...roles] = magicTab(town(seed));
      expect(roles.length, `${seed}: anchor, the page is drawn`).toBeGreaterThan(0);
      expect(head, seed).toBe('');
    }
  }, 240_000);

  test('NOT: "No arcane practitioners on the rolls" beside a made magical service (its twin prints); KEEP: no service, the line', () => {
    for (const seed of ARCANE) expect(arcaneNote(town(seed)), `${seed}: the twin prints`).toBe(ARCANE_NONE_WITH_SERVICE);
    for (const seed of ARCANE_KEEP) expect(arcaneNote(town(seed)), `${seed} keeps the line`).toBe(ARCANE_NONE);
  }, 240_000);
});
