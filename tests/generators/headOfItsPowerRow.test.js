/**
 * headOfItsPowerRow.test.js — COHERENCE-POWERS-8 (round three #723 #725 #1398, MEDIUM, npcStructure.js :: reg): A CARD
 * THAT HEADS ITS POWER IS NEVER "UNDER" ITS OWN BODY'S LEADERS. The faith's, the crews' and the casters' subordinate rows
 * ("Serves the faith under its leaders", "Holds a place in a crew …", "Works spells under the senior casters …") were dealt
 * to the FIRST of a religious, criminal or arcane power whenever that power stood below 0.85 of the ruler: in
 * rr2s-city-calm-rand-1, Malinalxochitl Jalach, Master of the Guild and first of Arcane Orders, "Works spells under the
 * senior casters, among officials who take bribes."; Chimalxochitl Chi, the network's head, "Holds a place in a crew that
 * has bought protection". The cure: the head of the strongest power of its kind reads its kind's head row ("Heads the
 * casters …"); the head of a lesser one takes no row and keeps its own goal (the refusal's rule).
 * Measured at the lane's tip on the census's 720 (probes/COHERENCE-POWERS-8/headsub.mjs): 290 heads in 191 towns read an
 * "under" row (religious 171, criminal 67, magic 52); 0 after (206 take the head row, 84 none).
 * Every expected word is a literal.
 */
import { describe, expect, it } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const UNDER = /^(?:Serves the faith|Holds a place (?:under|in)|Works spells (?:under|that could help))/;
/** The round-three reader's shape (REVIEW-R2-STAGES render.rr2s.jsx :: cfgFor), and p8-<size>-<calm|stress>-<i> fresh. @param {string} seed */
function born(seed) {
  const m = seed.match(/^(?:rr2s|p8)-(thorp|hamlet|village|town|city|metropolis)-([a-z_+]+)-(?:([a-z]+)-)?(\d+)$/);
  if (!m) throw new Error(seed);
  const stresses = m[2] === 'calm' ? [] : m[2].split('+');
  const route = !m[3] || m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] };
  return /** @type {any} */ (generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: stresses, _randomizePriorities: true }), null, { seed, customContent: {} }));
}
/** A card's best rank among its memberships. @param {any} c */
const bestRank = (c) => Math.min(...(c.memberships || []).map((/** @type {any} */ m) => m.rank ?? 99), 99);

describe('COHERENCE-POWERS-8 · the head of its power is not under its leaders', () => {
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): rr2s-city-calm-rand-1's Malinalxochitl Jalach lit reads no row; of
  // rr2s-city-calm-rand 0..199 the first of Arcane Orders heads the casters beside a first of the Thieves' Guild with no row in
  // 33 48 82 88 105, and the lowest that reads the row's own line (among bribe-taking officials) is rand-48 (33 and 105 read
  // the large-place row)
  it('rr2s-city-calm-rand-4: the first of the Arcane heads the casters; the first of Organized Crime holds no place "in a crew"', async () => {
    await loadGenerationLawPayloads();
    const s = born('rr2s-city-calm-rand-4');
    const mage = s.npcs.find((/** @type {any} */ c) => c.name === 'Murakami Yukio');
    const boss = s.npcs.find((/** @type {any} */ c) => c.name === 'Kudō Yuzuru');
    expect(mage.structuralPosition).toBe('Heads the casters in a quiet season; the work is the ordinary run of charms and wards.');
    expect(boss.structuralPosition).toBeUndefined(); // the first of a lesser criminal power: no row (the refusal's rule)
  }, 60000);
  // RE-PICKED 2026-12-22 (names by people, the grid of governments): city 48 -> 4, metropolis 1 -> 3, the lowest of today that hold the case
  // RE-PICKED 2026-12-23 (every major power for every settlement, 81215189b0): the lowest of the family whose guild archmage heads the
  // Arcane and reads the row: port-3 -> port-31
  it('rr2s-metropolis-plague_onset-port-31: Xun Yan, the guild archmage, heads the casters', async () => {
    await loadGenerationLawPayloads();
    const s = born('rr2s-metropolis-plague_onset-port-31');
    const mage = s.npcs.find((/** @type {any} */ c) => c.name === 'Xun Yan');
    // the lit birth's value (THE FLIP, 2026-11-23, both birth laws lit): the seat's state lit is "fails", not contested, so the
    // head row takes the failing seat's words (was "while many doubt the seat's right, and the seat wants their spells.")
    expect(mage.structuralPosition).toBe('Heads the casters while the seat fails; if the seat needs their spells, it now owes them.') // TAIL-TIES-3 (T11): the contested rows claim no rival, re-keyed by identity;
  }, 60000);
  it('fresh births: no card ranked first of its power reads an "under" row; a member below the first still may', async () => {
    await loadGenerationLawPayloads();
    let heads = 0;
    const failures = collectSeedFailures(['p8-town-calm-1', 'p8-city-calm-1', 'p8-city-calm-2', 'p8-metropolis-calm-1', 'p8-city-famine-1', 'p8-metropolis-succession_void-1', 'p8-village-calm-3'], (seed) => {
      const firsts = born(seed).npcs.filter((/** @type {any} */ c) => bestRank(c) === 1);
      heads += firsts.length;
      const under = firsts.filter((/** @type {any} */ c) => UNDER.test(String(c.structuralPosition ?? ''))).map((/** @type {any} */ c) => `${c.name}: ${c.structuralPosition}`);
      expect(under, seed).toEqual([]);
    });
    expectNoSeedFailures(failures, 'no card ranked first of its power reads an "under" row');
    expect(heads).toBeGreaterThan(20);
  }, 120000);
});
