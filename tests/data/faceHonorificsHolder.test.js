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

/** [seed, name, gender, the face, the old word (must not open the line), the line that prints instead, the seat law where not today's]. */
const MOVE = Object.freeze([
  ['r2r-town-17', 'Wolfhilt Hofer', 'female', 'the front man', 'Frontman', 'Nominal Owner Wolfhilt Hofer'], // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): was r2r-town-12 (Zaīma al-Khathamiyya), whose house stands no more; the lowest r2r-town with a woman there; before it the names of 2026-12-22: the same card by id, npc_veiled_c6491bd2b633dd93
  ['r2r-village-2', 'Raisa Sviatopolkova', 'female', 'the ferryman', 'Ferryman', 'Ferry Keeper Raisa Sviatopolkova'], // the same card, npc_river_ferry
  ['r2r-thorp-3', 'Yipar of the Burchogli', 'female', 'the boat-headman', 'Headman', 'Boat-Master Yipar of the Burchogli'], // the same card, npc_fishing_community
  ['r2r-thorp-35', 'Daphne daughter of Lucrio', 'female', 'the camp foreman', 'Foreman', 'Overseer Daphne daughter of Lucrio'], // the same card, npc_woodcutter_s_camp
  ['r2r-hamlet-72', 'Aristophosa of Hierapyrgia', 'female', 'the headman', 'Headman', 'Chief Aristophosa of Hierapyrgia'], // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): was r2r-hamlet-207 (Cäcilia); the lowest r2r-hamlet with a woman and the plain word; before it was r2s-insurgency-hamlet-0, whose headman is a man now; the first hamlet with a woman and the plain word
  ['r2s-mass_migration-hamlet-0', 'Juventia', 'female', "the newcomers' spokesman", 'Spokesman', 'Speaker Juventia', 2], // the older seat law (R81: under law 3 the newcomers are no power and give no title)
  ['r2s-indebted-city-0', 'Akinlẹyẹ Ajadi', 'male', 'the foundling-mother', 'Mother', 'Keeper Akinlẹyẹ Ajadi'], // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): was r2s-monster_pressure-town-3 (Landirich Fiedler); the first settlement whose keeper is a man now; before it was r2r-city-3; the first settlement whose keeper is a man now
]);
/** [seed, name, gender, the face, the line that still prints]. */
const KEEP = Object.freeze([
  ['r2r-town-11', "Aibhne O'Reilly", 'male', 'the front man', "Frontman Aibhne O'Reilly"], // the same card, npc_veiled_ac2367ff5d3c26e2
  ['r2r-village-5', 'Bashīr al-Qaysī', 'male', 'the ferryman', 'Ferryman Bashīr al-Qaysī'], // the same card, npc_river_ferry
  // the same cards by id (`npc_fishing_community`, `npc_woodcutter_s_camp`), renamed by the Mesoamerican-inspired row's day-name
  // block (NAME FORMS D 3, N-96 (a))
  ['r2r-thorp-0', 'Isa', 'male', 'the boat-headman', 'Headman Isa'], // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): the same card, was Eight Lizard
  ['r2r-thorp-0', 'Dogo', 'male', 'the camp foreman', 'Foreman Dogo'], // the same, was One Deer
  ['r2r-town-10', 'Asmūna bint Jawhar', 'female', 'the foundling-mother', 'Mother Asmūna bint Jawhar'], // the same card, npc_foundling_home
  // was r2r-hamlet-43; the first hamlet whose woman bears the culture's own word
  ['r2s-wartime-hamlet-13', 'Anangalīlādevī', 'female', 'the headman', 'Mukhiya Anangalīlādevī'], // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): was r2r-hamlet-24 (Kāmasenādevī), who is not there now; no r2r-hamlet of 0 to 199 has her, the lowest crisis hamlet does; the culture's own word, unsexed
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
