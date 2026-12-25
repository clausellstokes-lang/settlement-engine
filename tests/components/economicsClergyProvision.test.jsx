/** @vitest-environment jsdom */
/**
 * economicsClergyProvision.test.jsx — W2-C-LEAVES-5 item 5 (the round-three cut's #1153; record 387: one home for "the
 * town has clergy with powers", the defence's tradition facts in domain/facts/magic.js). Where the defence holds no
 * divine (or druidic) tradition, the Economics tab claims no divine (or druidic) provision in words: a chain card's magic
 * note of that tradition leaves (the note's tradition is facts/magicSource.js :: MAGIC_NOTE_TRADITION), and the food
 * row and sentence do not name the provision's kind. The "N% recovery" chip (chain.magicRecovery, a model's fraction)
 * leaves everywhere. The figures stand as the record's.
 */
import { printedName } from '../../src/domain/display/printedNames.js';
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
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
import { defenceHoldsDivine, defenceHoldsDruidic } from '../../src/domain/facts/magic.js';
import { MAGIC_NOTE_TRADITION } from '../../src/domain/facts/magicSource.js';

/** The app's own shape (the readers' cfgFor). @param {string} seed */
const birthApp = (seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^(?:rww|rr2s|fr4)-(\w+)-([a-z_+]+)(?:-(rand|port|river|road|isolated|crossroads))?-\d+$/));
  const stresses = m[2] === 'calm' ? [] : m[2].split('+');
  const route = m[3] && m[3] !== 'rand' ? { tradeRouteAccess: m[3] } : {};
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: stresses,
    _randomizePriorities: true }), null, { seed, customContent: {} });
};
/** @param {any} town @returns {string} the tab's text with every flow card shown */
const tabText = (town) => {
  const { container, unmount } = render(<EconomicsTab settlement={town} narrativeNote={null} />);
  const t = container.textContent || '';
  unmount();
  return t;
};
/** @param {any} town @param {string} tradition @returns {string[]} the notes of that tradition the record's chains carry */
const notesOf = (town, tradition) => (town.economicState.activeChains || []).map((/** @type {any} */ c) => c.magicNote)
  .filter((/** @type {any} */ n) => n && MAGIC_NOTE_TRADITION[n] === tradition);

/** @param {any} town @param {string} tradition @returns {string[]} those notes as the card prints them (`magicNoteShown`), the silent left out */
const shownNotesOf = (town, tradition) => (town.economicState.activeChains || []).filter((/** @type {any} */ c) => c.magicNote && MAGIC_NOTE_TRADITION[c.magicNote] === tradition)
  .map((/** @type {any} */ c) => magicNoteShown(c, town)).filter(Boolean);
import { magicNoteShown } from '../../src/domain/display/magicNoteShown.js';

afterEach(cleanup);

describe('the clergy\'s provision reads the defence\'s tradition (item 5)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('no divine provision in words where the defence holds no divine tradition (#1153, rr2s-metropolis-calm-rand-1)', () => {
    const town = birthApp('rr2s-metropolis-calm-rand-1');
    expect(defenceHoldsDivine(town), 'anchored: no clergy with powers').toBe(false);
    const divine = notesOf(town, 'divine');
    expect(divine, 'anchored: the record writes divine notes').toContain('Blessed stores; divine provision fills the gap');
    const t = tabText(town);
    expect(t, 'the same cards print: the card whose note left').toContain('Divine and magical healing');
    for (const n of divine) expect(t, n).not.toContain(n); // anchored: the line above finds the note's own card in this text
  }, 60000);

  test('a town whose clergy have powers keeps its divine notes (rww-metropolis-calm-1), and a druid\'s note stands beside a denied divine one (rww-metropolis-infiltrated-1)', () => {
    const calm = birthApp('rww-metropolis-calm-1');
    expect(defenceHoldsDivine(calm), 'anchored').toBe(true);
    const kept = shownNotesOf(calm, 'divine'); // TAIL-DISPLAY-ECON X3: a kept note prints as the card words it (magicNoteShown: the food record's provision)
    expect(kept.length, 'anchored: divine notes').toBeGreaterThan(0);
    const t = tabText(calm);
    for (const n of kept) expect(t, n).toContain(n);
    // RE-KEYED 2026-12-23 (RUN 22): was rww-metropolis-infiltrated-1; its defence holds no druids now; the lowest of the family that holds druids and no clergy with powers and whose record writes a divine note: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
    const mixed = birthApp('rww-metropolis-infiltrated-94');
    expect([defenceHoldsDivine(mixed), defenceHoldsDruidic(mixed)], 'anchored').toEqual([false, true]);
    expect(notesOf(mixed, 'divine').length, 'premise: the record writes a divine note').toBeGreaterThan(0);
    const tm = tabText(mixed);
    expect(shownNotesOf(mixed, 'druid').length, 'anchored: a druid\'s note the card prints').toBeGreaterThan(0);
    for (const n of shownNotesOf(mixed, 'druid')) expect(tm, 'the druid\'s note prints in the same text').toContain(n);
    for (const n of notesOf(mixed, 'divine')) expect(tm, n).not.toContain(n); // anchored: the line above finds a druid's note in this text
    for (const n of shownNotesOf(mixed, 'druid')) expect(tm, n).toContain(n);
  }, 120000);

  test('no "N% recovery" chip on any card (rr2s-metropolis-calm-rand-1, rww-metropolis-famine-1, rww-city-under_siege-1)', () => {
    expectNoSeedFailures(collectSeedFailures(['rr2s-metropolis-calm-rand-1', 'rww-metropolis-famine-1', 'rww-city-under_siege-1'], (seed) => {
      const town = birthApp(seed);
      expect((town.economicState.activeChains || []).some((/** @type {any} */ c) => c.magicRecovery), `anchored: ${seed} carries a recovery fraction`).toBe(true);
      const recovering = (town.economicState.activeChains || []).find((/** @type {any} */ c) => c.magicRecovery);
      expect(tabText(town), `${seed}: the recovering chain's card prints`).toContain(printedName(recovering.label));
      expect(tabText(town), seed).not.toMatch(/\d+% recovery/); // anchored: the line above finds the recovering card in this text
    }), 'no seed\'s card prints a recovery chip');
  }, 120000);

  test('the food row names no kind of provision the defence denies (rww-village-famine-1, its tradition taken away)', () => {
    const town = birthApp('rww-village-famine-1');
    expect(town.economicState.foodSecurity.magicOffset, 'anchored: the record counts a provision').toBeGreaterThan(0);
    expect(defenceHoldsDivine(town), 'anchored: and its clergy have powers').toBe(true);
    expect(tabText(town)).toMatch(/by divine provision/i); // THE SWITCH (T-19): the account's row prints it with its first letter in capitals
    const denied = { ...town, defenseProfile: { ...town.defenseProfile, traditions: { ...town.defenseProfile.traditions, hasDivine: false } } };
    const t = tabText(denied);
    expect(t).not.toMatch(/divine provision/i); // anchored: the next line finds the row's own figure in this text
    expect(t, 'the figure stands').toContain(`By magical provision${town.economicState.foodSecurity.magicOffset.toLocaleString('en-US')}`); // THE SWITCH (T-19): the account's row, its name then its figure
  }, 60000);
});
