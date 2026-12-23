/**
 * faceHonorificsHolder.test.js — TAIL-TITLES-2 KT1 (the chair's ruling of 2026-11-15 02:12 UTC; vetoable by the owner):
 * THE HONORIFIC TAKES THE HOLDER'S WORD. The Institutions tab's connection line prints a face's honorific before its
 * holder's name (domain/people/cardDoor.js :: faceNameOf, from data/faceHonorifics.js :: FACE_HONORIFICS). The pools of
 * seven faces held a sexed word as a plain string, read for every holder: a woman "Frontman", "Ferryman", "Foreman",
 * "Headman", "Spokesman"; a man "Mother" (174 of the census's 720 at b30c1b7aa). K-C's law: ONE FACE, ONE WORD across the
 * title, the role and the honorific: where K-C gave a holder a word (data/holderTitleForms.js), the pool's form for that
 * holder is the same word. Display only: the pick (pickVariant over the card id and the house) and every pool's length
 * are unchanged, so no draw and no record byte moves.
 *
 * Births through the census's births (DEFAULT_CONFIG and the browser's dials; an r2s- seed adds its one stress). MOVE: the
 * line must NOT open on the old word; each names the line that prints instead. KEEP: a holder of the face's own sex, and a
 * woman whose pick is the pool's other, unsexed form, print exactly what they did.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { faceNameOf } from '../../src/domain/people/cardDoor.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const DIALS = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat',
  nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true,
  magicExists: true, contentProfile: 'grounded',
});
/** @type {Map<string, any>} */
const births = new Map();
/** The census's seed r2r-<size>-<i> or r2s-<stress>-<size>-<i>, born once. @param {string} seed @param {number} [law] the seat law */
function born(seed, law) {
  if (!births.has(seed)) {
    const r = seed.match(/^r2r-(\w+)-\d+$/);
    const s = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
    if (!r && !s) throw new Error(seed);
    const cfg = r ? { ...DEFAULT_CONFIG, ...DIALS, settType: r[1] }
      : { ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [s?.[1]], selectedStressesRandom: false, settType: s?.[2] };
    births.set(seed, generateSettlementPipeline(law ? { ...birthConfig(cfg), _seatLawVersion: law } : birthConfig(cfg), null, { seed, customContent: {} }));
  }
  return births.get(seed);
}
/** The connection line's name for the card of `name`, and the card. @param {string} seed @param {string} name @param {number} [law] */
function lineOf(seed, name, law) {
  const s = born(seed, law);
  const card = (s.npcs || []).find((/** @type {any} */ c) => c.name === name) || null;
  return { card, line: card ? faceNameOf(card, s) : null };
}

// RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning): each row below that names an old seed moved to the lowest
// seed of its family whose holder of that face has that sex and takes that word; r2r-thorp-0 keeps both its faces, whose holders are other people now.
/** [seed, name, gender, the face, the old word (must not open the line), the line that prints instead, the seat law where not today's]. */
const MOVE = Object.freeze([
  ['r2r-town-17', 'Wolfhilt Hofer', 'female', 'the front man', 'Frontman', 'Nominal Owner Wolfhilt Hofer'], // was r2r-town-12
  ['r2r-village-2', 'Raisa Sviatopolkova', 'female', 'the ferryman', 'Ferryman', 'Ferry Keeper Raisa Sviatopolkova'], // the same card, npc_river_ferry
  ['r2r-thorp-3', 'Yipar of the Burchogli', 'female', 'the boat-headman', 'Headman', 'Boat-Master Yipar of the Burchogli'], // the same card, npc_fishing_community
  ['r2r-thorp-35', 'Daphne daughter of Lucrio', 'female', 'the camp foreman', 'Foreman', 'Overseer Daphne daughter of Lucrio'], // the same card, npc_woodcutter_s_camp
  ['r2r-hamlet-72', 'Aristophosa of Hierapyrgia', 'female', 'the headman', 'Headman', 'Chief Aristophosa of Hierapyrgia'], // was r2r-hamlet-207; the first hamlet with a woman and the plain word
  ['r2s-mass_migration-hamlet-0', 'Juventia', 'female', "the newcomers' spokesman", 'Spokesman', 'Speaker Juventia', 2], // the older seat law (R81: under law 3 the newcomers are no power and give no title)
  ['r2s-monster_pressure-town-8', 'Ingold Freitag', 'male', 'the foundling-mother', 'Mother', 'Keeper Ingold Freitag'], // was r2s-monster_pressure-town-3; the first of its family whose keeper is a man
]);
/** [seed, name, gender, the face, the line that still prints]. */
const KEEP = Object.freeze([
  ['r2r-town-11', "Aibhne O'Reilly", 'male', 'the front man', "Frontman Aibhne O'Reilly"], // the same card, npc_veiled_ac2367ff5d3c26e2
  ['r2r-village-5', 'Bashīr al-Qaysī', 'male', 'the ferryman', 'Ferryman Bashīr al-Qaysī'], // the same card, npc_river_ferry
  // the same two cards by id (`npc_fishing_community`, `npc_woodcutter_s_camp`); the settlement is of another culture now
  ['r2r-thorp-0', 'Isa', 'male', 'the boat-headman', 'Headman Isa'],
  ['r2r-thorp-0', 'Dogo', 'male', 'the camp foreman', 'Foreman Dogo'],
  ['r2r-town-10', 'Asmūna bint Jawhar', 'female', 'the foundling-mother', 'Mother Asmūna bint Jawhar'], // the same card, npc_foundling_home
  // was r2r-hamlet-24; the first hamlet of 0..631 whose woman bears the culture's own word
  ['r2r-hamlet-631', 'Khādanā daughter of Bharat', 'female', 'the headman', 'Mukhiya Khādanā daughter of Bharat'], // the culture's own word, unsexed
]);

describe('TAIL-TITLES-2 KT1 · the honorific takes the holder\'s word (one face, one word)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  it('MOVE (every row) seed · name (gender, face): the line does not open on the old word', () => {
    expectNoSeedFailures(collectSeedFailures(MOVE, ([seed, name, gender, face, old, now, law]) => {
      const { card, line } = lineOf(seed, name, law);
      expect(card?.gender).toBe(gender);
      expect(card?.institution?.title).toBe(face);
      expect(String(line).startsWith(`${old} `)).toBe(false);
      expect(line).toBe(now);
    }), 'MOVE: each holder\'s line does not open on the old word and prints the line named instead');
  });
  it('KEEP (every row) seed · name (gender, face) prints the line it printed', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([seed, name, gender, face, still]) => {
      const { card, line } = lineOf(seed, name);
      expect(card?.gender).toBe(gender);
      expect(card?.institution?.title).toBe(face);
      expect(line).toBe(still);
    }), 'KEEP: each holder\'s line still prints exactly what it did');
  });
});
