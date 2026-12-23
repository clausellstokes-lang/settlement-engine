/**
 * stewardNoteReadsWhole.test.js — COHERENCE-POWERS-8 (round three #565, MED, broken text; rr2s-town-plague_onset-rand-1,
 * Systems/Power): the steward's standing note (power/factionStanding.js :: annotateFactionStanding) ended "…; both would
 * say themselves." It reads "…; each would say it does." Measured: 1 town of the reader's twenty, 0 of the census's 720
 * and the lane's 4,305 (a rare variant); 0 after. Every expected word is a literal.
 */
import { describe, expect, it } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

describe('COHERENCE-POWERS-8 #565 · the steward\'s note reads whole', () => {
  // RE-AIMED 2026-12-23 (DIAL 5): rr2s-town-calm-rand-9 -> -49, the lowest of the family whose steward's note draws this variant; the powers moved (3d53e4737e)
  it('rr2s-town-calm-rand-49 (the app\'s shape): "each would say it does", never "both would say themselves"', async () => {
    await loadGenerationLawPayloads();
    const cfg = birthConfig({ ...DEFAULT_CONFIG, settType: 'town', selectedStressesRandom: false, selectedStresses: [], _randomizePriorities: true });
    const s = /** @type {any} */ (generateSettlementPipeline(cfg, null, { seed: 'rr2s-town-calm-rand-49', customContent: {} }));
    const text = JSON.stringify(s.powerStructure.factions.map((/** @type {any} */ f) => f.desc));
    expect(text).toContain('Which one actually governs depends on the day and the question; each would say it does.');
    expectAbsentWithAnchor(text, 'both would say themselves', 'each would say it does', 'the steward note reads whole');
  }, 60000);
});
