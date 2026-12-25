/**
 * sampleForkPriorities.test.js: A SAMPLE STANDS AT ITS CARD'S OWN FIVE PRIORITIES, AND THE FORGE ROLLS OR KEEPS THE READER'S BY THEIR OWN SWITCH ALONE.
 *
 * THE DEFECT (measured 2026-11-10, FOUNDING-WORLDS rehearsal): each card states its five priority dials, yet the forge rolled them over for every fresh
 * visitor's "Visit", and the promises those dials carry fell with them (Black Crag's guild government 5 of 20 at the card's dials, 3 of 20 rolled). The cure
 * (the chair's ruling N5b) was one condition of the forge, for a sample's visit alone.
 *
 * RE-AIMED 2026-12-25 (SAMPLE WORDS I8). OLD each card was forged through the store as a visit forged it, and its dials were read off the result. NEW a visit
 * forges nothing: the settlement every visitor sees is the sample's record, so the dials are read off the record; and the forge's condition is gone, so an
 * old visit's options roll the reader's own priorities like any other forge.
 */
import { describe, test, expect } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { SAMPLE_SETTLEMENTS, sampleConfigOf } from '../../src/data/sampleSettlements.js';
import { readRecord } from '../../scripts/sample-records.mjs';

/** @param {Record<string, unknown>} config @param {boolean | null} randomSliderMode */
function storeWith(config, randomSliderMode) {
  const stub = {
    auth: { user: null, tier: 'free', loading: false }, config, randomSliderMode,
    institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
    campaigns: [], campaignsLoaded: true, setCampaignRegionalGraph: () => {}, isTierAllowed: () => true, canCustomizePreGeneration: () => true,
    canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
  };
  return create(immer((/** @type {any[]} */ ...a) => ({ ...stub, ...createSettlementSlice(...a) })));
}

const PRIORITY_KEYS = ['priorityEconomy', 'priorityMilitary', 'priorityReligion', 'priorityCriminal', 'priorityMagic'];
/** The resolved dials the pipeline used, as the dossier's economy records them. */
const resolvedOf = (/** @type {any} */ s) => {
  const p = s.economicState.priorities;
  return { priorityEconomy: p.economy, priorityMilitary: p.military, priorityReligion: p.religion, priorityCriminal: p.criminal, priorityMagic: p.magic };
};
/** @param {any} sample */
const cardDials = (sample) => Object.fromEntries(PRIORITY_KEYS.map((k) => [k, sample.config[k]]));

describe('a sample keeps its card\'s five priorities', () => {
  test('every record stands at its card\'s own five dials', () => {
    expect(SAMPLE_SETTLEMENTS.length).toBe(3);
    for (const sample of SAMPLE_SETTLEMENTS) {
      // Anchored: the card states all five dials, so equality below is not vacuous.
      expect(PRIORITY_KEYS.every((k) => typeof sample.config[k] === 'number'), sample.id).toBe(true);
      expect(resolvedOf(readRecord(sample)), sample.id).toEqual(cardDials(sample));
    }
  });

  test('the forge follows the reader\'s own switch, whatever an old visit\'s options say, and leaves the switch as it was', async () => {
    const sample = SAMPLE_SETTLEMENTS.find((s) => s.id === 'sample-blackcrag');
    for (const [mode, kept] of /** @type {const} */ ([[true, false], [false, true]])) {
      const store = storeWith({ ...DEFAULT_CONFIG, ...sampleConfigOf(sample), _forkedFromSample: sample.id }, mode);
      const forged = await store.getState().generateSettlement('blackcrag-045-visitor1234', { intent: 'sampleFork', config: sampleConfigOf(sample), forkPriorities: mode ? undefined : 'rolled' });
      expect(JSON.stringify(resolvedOf(forged)) === JSON.stringify(cardDials(sample)), `the switch at ${mode}`).toBe(kept);
      expect(store.getState().randomSliderMode).toBe(mode);
    }
  });
});
